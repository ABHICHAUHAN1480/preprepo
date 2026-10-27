import {createHash,randomBytes,scrypt,timingSafeEqual} from 'node:crypto';
import type {Request,Response,NextFunction} from 'express';
import {z} from 'zod';
import {AuthSession,AuthRateLimit,User} from './models.js';
const cookieName='isro_session';
const lifetime=8*3600000;
const production=()=>process.env.NODE_ENV==='production';
export function allowedOrigins(){return new Set((process.env.CLIENT_ORIGIN??'http://127.0.0.1:5173,http://localhost:5173').split(',').map(s=>s.trim()).filter(Boolean).concat(production()?[]:[`http://127.0.0.1:${process.env.PORT??4000}`,`http://localhost:${process.env.PORT??4000}`]));}
export function validateDeploymentConfig(){
 if(production()&&(!process.env.CLIENT_ORIGIN||[...allowedOrigins()].some(s=>{try{return new URL(s).origin!==s||!s.startsWith('https://');}catch{return true;}})))throw new Error('Set CLIENT_ORIGIN to the exact HTTPS Vercel origin (no trailing slash).');
}
export function requestBoundary(req:Request,res:Response,next:NextFunction){
 const origin=req.headers.origin;
 if(!production()&&!['127.0.0.1','localhost','[::1]'].includes(req.hostname))return res.status(403).json({error:'Unrecognized local host'});
 if(origin&&!allowedOrigins().has(origin))return res.status(403).json({error:'Origin not allowed'});
 if(production()&&!['GET','HEAD','OPTIONS'].includes(req.method)&&!origin)return res.status(403).json({error:'Origin is required for browser mutations'});
 next();
}
const digest=(value:string)=>createHash('sha256').update(value).digest('hex');
const derive=(password:string,salt:string)=>new Promise<Buffer>((resolve,reject)=>scrypt(password,salt,64,{N:32768,r:8,p:3,maxmem:64*1024*1024},(error,key)=>error?reject(error):resolve(key)));
export async function hashPassword(password:string){const salt=randomBytes(16).toString('hex');return `scrypt-v1:${salt}:${(await derive(password,salt)).toString('hex')}`;}
export async function verifyPassword(password:string,encoded:string){
 const [version,salt,hash]=encoded.split(':');if(version!=='scrypt-v1'||!salt||!hash||!/^[a-f0-9]{128}$/.test(hash))return false;
 return timingSafeEqual(await derive(password,salt),Buffer.from(hash,'hex'));
}
const email=z.string().trim().toLowerCase().email().max(254);
const password=z.string().min(12,'Use at least 12 characters').max(128);
const credentials=z.object({email,password:z.string().min(1).max(128)}).strict();
const registration=z.object({name:z.string().trim().min(1).max(80),email,password}).strict();
const cookieOptions=()=>({httpOnly:true,secure:production(),sameSite:'lax' as const,path:'/api',maxAge:lifetime});
function tokenFrom(req:Request){const token=req.headers.cookie?.split(';').map(x=>x.trim()).find(x=>x.startsWith(cookieName+'='))?.slice(cookieName.length+1);return token&&/^[a-f0-9]{64}$/.test(token)?token:undefined;}
function publicUser(user:any){return {id:String(user._id),name:user.name,email:user.email};}
export async function currentUser(req:Request){
 const token=tokenFrom(req);if(!token)return null;
 const session=await AuthSession.findOne({tokenHash:digest(token),expiresAt:{$gt:new Date()}}).lean();
 if(!session)return null;
 const user=await User.findById(session.userId).lean();return user?publicUser(user):null;
}
export async function requireUser(req:Request,res:Response,next:NextFunction){
 try{const user=await currentUser(req);if(!user)return res.status(401).json({error:'Sign in to access your practice lab'});res.locals.user=user;next();}catch(error){next(error);}
}
export async function sessionStatus(req:Request,res:Response){const user=await currentUser(req);res.json({required:true,authenticated:Boolean(user),user});}
// Mongo-backed fixed windows work across API instances. TTL is cleanup, never authorization.
async function allowAttempt(req:Request,res:Response){
 const now=Date.now(),windowMs=15*60000,bucket=Math.floor(now/windowMs);
 const _id=digest(`${req.ip??'unknown'}:${bucket}`);
 const row=await AuthRateLimit.findOneAndUpdate({_id},{$inc:{count:1},$setOnInsert:{expiresAt:new Date((bucket+1)*windowMs)}},{upsert:true,returnDocument:'after'});
 if((row?.count??0)>30){res.setHeader('Retry-After',String(Math.ceil(((bucket+1)*windowMs-now)/1000)));res.status(429).json({error:'Too many sign-in or registration attempts. Try again in 15 minutes.'});return false;}return true;
}
async function issueSession(req:Request,res:Response,user:any,status=200){
 const old=tokenFrom(req);if(old)await AuthSession.deleteOne({tokenHash:digest(old)});
 const token=randomBytes(32).toString('hex');await AuthSession.create({tokenHash:digest(token),userId:user._id,expiresAt:new Date(Date.now()+lifetime)});
 res.cookie(cookieName,token,cookieOptions());res.status(status).json({required:true,authenticated:true,user:publicUser(user)});
}
export async function register(req:Request,res:Response){
 const input=registration.parse(req.body);if(!await allowAttempt(req,res))return;
 const passwordHash=await hashPassword(input.password);
 try{const user=await User.create({name:input.name,email:input.email,passwordHash});await issueSession(req,res,user,201);}
 catch(error:any){if(error.code===11000)return res.status(409).json({error:'Unable to create an account with this email. Try signing in.'});throw error;}
}
export async function login(req:Request,res:Response){
 const input=credentials.parse(req.body);if(!await allowAttempt(req,res))return;
 const user=await User.findOne({email:input.email}).select('+passwordHash');
 // Unknown accounts still pay the password derivation cost.
 const encoded=user?.passwordHash??`scrypt-v1:${'0'.repeat(32)}:${'0'.repeat(128)}`;
 if(!await verifyPassword(input.password,encoded)||!user)return res.status(401).json({error:'Email or password is incorrect'});
 await issueSession(req,res,user);
}
export async function logout(req:Request,res:Response){
 const token=tokenFrom(req);if(token)await AuthSession.deleteOne({tokenHash:digest(token)});
 res.clearCookie(cookieName,{...cookieOptions(),maxAge:undefined});res.json({required:true,authenticated:false,user:null});
}
