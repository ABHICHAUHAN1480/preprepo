import {createHash,createHmac,randomBytes,timingSafeEqual} from 'node:crypto';
import type {Request,Response,NextFunction} from 'express';
import {z} from 'zod';
const cookieName='isro_owner';
const production=()=>process.env.NODE_ENV==='production';
export const authRequired=()=>production()||Boolean(process.env.OWNER_PASSWORD);
export function allowedOrigins(){return new Set((process.env.CLIENT_ORIGIN??'http://127.0.0.1:5173,http://localhost:5173').split(',').map(s=>s.trim()).filter(Boolean).concat(production()?[]:[`http://127.0.0.1:${process.env.PORT??4000}`,`http://localhost:${process.env.PORT??4000}`]));}
export function validateDeploymentConfig(){
 if(!authRequired())return;
 if((process.env.OWNER_PASSWORD?.length??0)<16||(process.env.SESSION_SECRET?.length??0)<32)throw new Error('Hosted/private access requires OWNER_PASSWORD (at least 16 characters) and SESSION_SECRET (at least 32 characters).');
 if(production()&&(!process.env.CLIENT_ORIGIN||[...allowedOrigins()].some(s=>{try{return new URL(s).origin!==s||!s.startsWith('https://');}catch{return true;}})))throw new Error('Set CLIENT_ORIGIN to the exact HTTPS Vercel origin (no trailing slash).');
}
export function requestBoundary(req:Request,res:Response,next:NextFunction){
 const origin=req.headers.origin;
 if(!production()&&!['127.0.0.1','localhost','[::1]'].includes(req.hostname))return res.status(403).json({error:'Unrecognized local host'});
 if(origin&&!allowedOrigins().has(origin))return res.status(403).json({error:'Origin not allowed'});
 if(production()&&!['GET','HEAD','OPTIONS'].includes(req.method)&&!origin)return res.status(403).json({error:'Origin is required for browser mutations'});
 next();
}
function signature(value:string){return createHmac('sha256',process.env.SESSION_SECRET??'').update(value).digest('base64url');}
export function ownerToken(now=Date.now()){const body=`${now+8*3600000}.${randomBytes(24).toString('base64url')}`;return `${body}.${signature(body)}`;}
export function validOwnerToken(token:string,now=Date.now()){
 if(!process.env.SESSION_SECRET||token.length>256)return false;
 const parts=token.split('.');if(parts.length!==3||!/^\d+$/.test(parts[0]))return false;
 const expiry=Number(parts[0]);if(expiry<=now||expiry>now+8*3600000)return false;
 const expected=signature(parts.slice(0,2).join('.')),provided=parts[2];
 return expected.length===provided.length&&timingSafeEqual(Buffer.from(expected),Buffer.from(provided));
}
export function authenticated(req:Request){if(!authRequired())return true;const token=req.headers.cookie?.split(';').map(x=>x.trim()).find(x=>x.startsWith(cookieName+'='))?.slice(cookieName.length+1);return Boolean(token&&validOwnerToken(token));}
export function requireOwner(req:Request,res:Response,next:NextFunction){if(!authenticated(req))return res.status(401).json({error:'Sign in to access your practice lab'});next();}
const cookieOptions=()=>({httpOnly:true,secure:production(),sameSite:'lax' as const,path:'/api',maxAge:8*3600000});
const attempts=new Map<string,{count:number;until:number}>();
export function login(req:Request,res:Response){
 try{validateDeploymentConfig();}catch{return res.status(503).json({error:'Private access is not configured on the server'});}
 if(!authRequired())return res.json({authenticated:true});
 const parsed=z.object({password:z.string().min(1).max(256)}).strict().safeParse(req.body);if(!parsed.success)return res.status(400).json({error:'Enter your owner password'});
 const now=Date.now();for(const [ip,row] of attempts)if(row.until<=now)attempts.delete(ip);
 const ip=req.ip??'unknown',row=attempts.get(ip)??{count:0,until:now+15*60000};
 if(row.count>=5||attempts.size>=1000&&!attempts.has(ip))return res.status(429).json({error:'Too many sign-in attempts. Try again in 15 minutes.'});
 row.count++;attempts.set(ip,row);
 const hash=(s:string)=>createHash('sha256').update(s).digest();
 if(!timingSafeEqual(hash(parsed.data.password),hash(process.env.OWNER_PASSWORD!)))return res.status(401).json({error:'Incorrect owner password'});
 attempts.delete(ip);res.cookie(cookieName,ownerToken(),cookieOptions());return res.json({authenticated:true});
}
export function logout(_req:Request,res:Response){res.clearCookie(cookieName,{...cookieOptions(),maxAge:undefined});res.json({authenticated:false});}
