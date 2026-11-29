import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import path from 'node:path';
import { readFileSync } from 'node:fs';
import {resourceRoot} from './paths.js';
import {allowedOrigins,requestBoundary,requireUser,sessionStatus,register,login,logout} from './access.js';
import { z } from 'zod';
import { Question, QuestionState, Session } from './models.js';
import { shuffled } from './shuffle.js';
import { ApiError, snapshot, publicQuestion, readSession, sessionView, resultView, updateAnswer, updateCursor, finalize, sweepExpired } from './services/sessions.js';
import { eligible, history, analytics, availableFilter, reviewQueue, topicAnalytics } from './services/progress.js';
import { exportProgress, restoreProgress } from './services/backup.js';
import { askFollowUp, tutorStatus } from './services/tutor.js';
export { publicQuestion } from './services/sessions.js';

export const app=express();
app.disable('x-powered-by');
if(process.env.NODE_ENV==='production')app.set('trust proxy',1);
app.use(requestBoundary);
app.use(cors({origin:(origin,callback)=>callback(null,!origin||allowedOrigins().has(origin)),credentials:true}));
// Only backup restore needs large bodies, and only for a signed-in account. Every
// other route, including the public sign-in endpoints, gets a much smaller ceiling.
app.use('/api/restore',requireUser,express.json({limit:'5mb'}));
app.use(express.json({limit:'256kb'}));
app.use('/api',(_req,res,next)=>{res.setHeader('Cache-Control','no-store');next();});
const route=(fn:(req:Request,res:Response)=>Promise<unknown>)=>(req:Request,res:Response,next:NextFunction)=>{Promise.resolve(fn(req,res)).catch(next);};
const objectId=z.string().regex(/^[a-f\d]{24}$/i);
const text=z.string().max(200);
const modes=z.enum(['mixed','subject','topic','quick','difficulty','incorrect','bookmarked','unanswered','weak','revision','review']);
const filterSchema=z.object({subject:text.optional(),subjects:z.preprocess(v=>typeof v==='string'?v.split(',').filter(Boolean):v,z.array(text).max(20).optional()),topic:text.optional(),subtopic:text.optional(),difficulty:z.coerce.number().int().min(1).max(5).optional(),search:text.optional(),source:text.optional(),mode:z.enum(['all','incorrect','bookmarked','unanswered','weak','revision','review']).optional(),fromSession:objectId.optional()});
const paging=z.object({page:z.coerce.number().int().min(1).max(100000).default(1),limit:z.coerce.number().int().min(1).max(50).default(20)});
const startSchema=z.object({kind:z.enum(['practice','mock']),mode:modes.default('mixed'),subjects:z.array(text).max(20).optional(),subject:text.optional(),topic:text.optional(),subtopic:text.optional(),difficulty:z.number().int().min(1).max(5).optional(),fromSession:objectId.optional(),count:z.number().int().min(1).max(100),durationMinutes:z.number().int().min(1).max(240).default(30),correct:z.number().positive().max(10).default(1),incorrect:z.number().min(-10).max(0).default(0),shuffle:z.boolean().default(false),distribution:z.enum(['bank','balanced']).default('bank')}).superRefine((v,ctx)=>{if(v.mode==='subject'&&!v.subject)ctx.addIssue({code:'custom',path:['subject'],message:'Choose a subject'});if(v.mode==='topic'&&(!v.subject||!v.topic))ctx.addIssue({code:'custom',path:['topic'],message:'Choose a subject and topic'});});

app.get('/api/health',(_req,res)=>res.json({ok:mongoose.connection.readyState===1,database:mongoose.connection.readyState===1?'connected':'disconnected'}));
app.get('/api/auth/session',sessionStatus);
app.post('/api/auth/register',register);
app.post('/api/auth/login',login);
app.post('/api/auth/logout',logout);
app.use('/api',requireUser);
app.get('/api/ai/status',(_req,res)=>res.json(tutorStatus()));
app.post('/api/sessions/:id/questions/:questionId/follow-up',route(async(req,res)=>{
 res.json(await askFollowUp(objectId.parse(req.params.id),objectId.parse(req.params.questionId),req.body,res.locals.user.id));
}));
const revisionText=readFileSync(path.join(resourceRoot,'chapters/95_master_revision.md'),'utf8');
const revisionSections=[...revisionText.matchAll(/^## (95\.\d+) (.+)$/gm)].map((m,i,all)=>({id:m[1],title:m[2],content:revisionText.slice(m.index,all[i+1]?.index??revisionText.indexOf('## Quick Revision',m.index)).trim()}));
app.get('/api/references',(_req,res)=>res.json(revisionSections.map(({id,title})=>({id,title}))));
app.get('/api/references/:id',(req,res)=>{const item=revisionSections.find(x=>x.id===req.params.id);if(!item)return res.status(404).json({error:'Reference section not found'});res.json(item)});
app.get('/api/catalog',route(async(_req,res)=>{const rows=await Question.aggregate([{$match:availableFilter},{$group:{_id:{subject:'$subject',topic:'$topic',subtopic:'$subtopic'},count:{$sum:1}}},{$sort:{'_id.subject':1,'_id.topic':1}}]);res.json(rows.map(r=>({...r._id,count:r.count})));}));
app.get('/api/questions',route(async(req,res)=>{const f=filterSchema.parse(req.query),{page,limit}=paging.parse(req.query),query=await eligible(f,res.locals.user.id);const [total,rows]=await Promise.all([Question.countDocuments(query),Question.find(query).sort({sourceId:1}).skip((page-1)*limit).limit(limit).lean()]);res.json({total,page,items:rows.map(q=>publicQuestion(snapshot(q)))});}));
app.get('/api/eligible',route(async(req,res)=>res.json({count:await Question.countDocuments(await eligible(filterSchema.parse(req.query),res.locals.user.id))})));
app.post('/api/sessions',route(async(req,res)=>{
 const input=startSchema.parse(req.body);if(input.kind==='mock'&&input.mode==='review')throw new ApiError(400,'Spaced-repetition review is a practice mode');const mode=['incorrect','bookmarked','unanswered','weak','revision','review'].includes(input.mode)?input.mode:'all';
 let questions=await Question.find(await eligible({...input,mode},res.locals.user.id)).lean();
 if(questions.length<input.count)throw new ApiError(409,`Only ${questions.length} eligible questions are available.`);
 const h=await history(res.locals.user.id);questions=shuffled(questions,`${Date.now()}-${Math.random()}`).sort((a,b)=>Number(h.ids.has(String(a._id)))-Number(h.ids.has(String(b._id))));
 if(input.kind==='mock'&&input.distribution==='balanced'){
  const groups=new Map<string,typeof questions>();for(const q of questions){const key=q.subject??'Unknown';const group=groups.get(key)??[];group.push(q);groups.set(key,group);}const balanced:typeof questions=[];
  while(balanced.length<input.count)for(const group of groups.values()){if(group.length&&balanced.length<input.count)balanced.push(group.shift()!);}questions=balanced;
 }
 // Review sessions serve the most overdue questions first.
 if(input.mode==='review'){const order=new Map((await reviewQueue(res.locals.user.id)).dueIds.map((id,i)=>[id,i]));questions.sort((a,b)=>(order.get(String(a._id))??0)-(order.get(String(b._id))??0));}
 questions=questions.slice(0,input.count);const ids=questions.map(q=>q._id),startedAt=new Date();
 const s=await Session.create({userId:res.locals.user.id,kind:input.kind,mode:input.mode,questionIds:ids,questionSnapshots:questions.map(snapshot),snapshotOrigin:'session-start',answers:ids.map(questionId=>({questionId,marked:false})),startedAt,deadline:input.kind==='mock'?new Date(+startedAt+input.durationMinutes*60000):undefined,durationMinutes:input.durationMinutes,settings:{correct:input.correct,incorrect:input.kind==='mock'?input.incorrect:0},shuffle:input.shuffle});res.status(201).json({id:s.id});
}));
app.get('/api/sessions/:id',route(async(req,res)=>res.json(sessionView(await readSession(objectId.parse(req.params.id),res.locals.user.id)))));
app.patch('/api/sessions/:id/answers/:questionId',route(async(req,res)=>{const input=z.object({selectedKey:z.enum(['A','B','C','D']).nullable().optional(),marked:z.boolean().optional(),timeMs:z.number().int().min(0).max(3600000).optional(),submit:z.boolean().default(false)}).parse(req.body);res.json(await updateAnswer(objectId.parse(req.params.id),objectId.parse(req.params.questionId),input,res.locals.user.id));}));
app.patch('/api/sessions/:id/position',route(async(req,res)=>res.json(await updateCursor(objectId.parse(req.params.id),z.object({index:z.number().int().min(0).max(99)}).parse(req.body).index,res.locals.user.id))));
app.post('/api/sessions/:id/submit',route(async(req,res)=>{const s=await finalize(objectId.parse(req.params.id),'mock',true,res.locals.user.id);res.json({id:String(s._id),score:s.score});}));
app.post('/api/sessions/:id/finish',route(async(req,res)=>{const s=await finalize(objectId.parse(req.params.id),'practice',true,res.locals.user.id);res.json({id:String(s._id),submittedAt:s.submittedAt});}));
app.get('/api/sessions',route(async(req,res)=>{const kind=z.enum(['practice','mock']).default('practice').parse(req.query.kind);const {page,limit}=paging.parse({...req.query,limit:req.query.limit??50});await sweepExpired(res.locals.user.id);const rows=await Session.find({kind,userId:res.locals.user.id}).sort({startedAt:-1}).skip((page-1)*limit).limit(limit).lean();res.json(rows.map(s=>({id:String(s._id),kind:s.kind,mode:s.mode,startedAt:s.startedAt,deadline:s.deadline,submittedAt:s.submittedAt,score:s.score,maxScore:s.maxScore,count:s.questionIds.length})));}));
app.get('/api/results/:id',route(async(req,res)=>res.json(resultView(await readSession(objectId.parse(req.params.id),res.locals.user.id)))));
app.get('/api/states',route(async(_req,res)=>res.json(await QuestionState.find({userId:res.locals.user.id}).lean())));
app.put('/api/states/:id',route(async(req,res)=>{const id=objectId.parse(req.params.id),input=z.object({bookmarked:z.boolean().optional(),note:z.string().max(5000).optional(),flag:z.boolean().optional(),flagReason:z.string().max(1000).optional()}).parse(req.body);if(!await Question.exists({_id:id}))throw new ApiError(404,'Question not found');res.json(await QuestionState.findOneAndUpdate({userId:res.locals.user.id,questionId:id},{$set:{...input,updatedAt:new Date()}},{upsert:true,returnDocument:'after'}));}));
app.get('/api/analytics',route(async(_req,res)=>res.json(await analytics(res.locals.user.id))));
app.get('/api/analytics/topics',route(async(_req,res)=>res.json(await topicAnalytics(res.locals.user.id))));
app.get('/api/review',route(async(_req,res)=>{const {dueIds,...summary}=await reviewQueue(res.locals.user.id);res.json(summary);}));
app.get('/api/export',route(async(_req,res)=>{res.setHeader('Content-Disposition','attachment; filename="isro-progress.json"');res.json(await exportProgress(res.locals.user.id));}));
app.post('/api/restore',route(async(req,res)=>res.json(await restoreProgress(req.body,res.locals.user.id))));
app.get('/api/coverage',route(async(_req,res)=>{const rows=await Question.aggregate([{$match:availableFilter},{$group:{_id:{subject:'$subject',topic:'$topic',difficulty:'$difficulty',basis:'$topicBasis'},count:{$sum:1}}},{$sort:{'_id.subject':1,'_id.topic':1}}]);res.json({groups:rows.map(r=>({...r._id,count:r.count})),quarantined:await Question.countDocuments({retired:{$ne:true},'reviewReasons.0':{$exists:true}})});}));
app.use('/api',(_req,res)=>res.status(404).json({error:'API endpoint not found'}));
app.use((_req,res)=>res.status(404).json({error:'Not found. The React app is deployed separately.'}));
app.use((error:any,req:Request,res:Response,_next:NextFunction)=>{
 if(error instanceof z.ZodError)return res.status(400).json({error:'Invalid request',details:error.issues.map(i=>({path:i.path,message:i.message}))});
 if(error instanceof ApiError)return res.status(error.status).json({error:error.message});
 if(error.type==='entity.parse.failed')return res.status(400).json({error:'Malformed JSON'});
 if(error.type==='entity.too.large')return res.status(413).json({error:req.path.startsWith('/api/restore')?'Backup exceeds the 5 MB request limit':'Request body is too large'});
 console.error('API failure:',error.name);res.status(500).json({error:'Internal server error'});
});
