import mongoose from 'mongoose';
import { z } from 'zod';
import { Question, QuestionState, Session } from '../models.js';
import { ApiError, preserveLegacySessions, snapshot } from './sessions.js';
import { scoreAnswers } from '../scoring.js';
const id=z.string().regex(/^[a-f\d]{24}$/i);
const date=z.coerce.date();
const option=z.object({key:z.enum(['A','B','C','D']),text:z.string().min(1)});
const snapshotSchema=z.object({id,sourceId:z.string(),fingerprint:z.string(),statement:z.string().min(1),options:z.array(option).length(4),correctKey:z.enum(['A','B','C','D']).optional(),explanation:z.string().optional(),takeaway:z.string().optional(),subject:z.string(),topic:z.string(),subtopic:z.string().optional(),difficulty:z.number().optional(),type:z.string().optional(),sourceFile:z.string(),classification:z.string(),topicBasis:z.string().optional(),quality:z.string().optional()});
const answerSchema=z.object({questionId:id,selectedKey:z.enum(['A','B','C','D']).nullish(),submittedAt:date.nullish(),correct:z.boolean().optional(),marked:z.boolean().optional(),timeMs:z.number().int().min(0).max(3600000).optional()});
const sessionSchema=z.object({_id:id,kind:z.enum(['practice','mock']),mode:z.string().optional(),questionIds:z.array(id).min(1).max(100),answers:z.array(answerSchema).min(1).max(100),startedAt:date,deadline:date.nullish(),submittedAt:date.nullish(),settings:z.object({correct:z.number().positive().max(10),incorrect:z.number().min(-10).max(0)}),shuffle:z.boolean().optional(),shuffleSeed:id.optional(),currentIndex:z.number().int().min(0).optional(),questionSnapshots:z.array(snapshotSchema).optional(),snapshotOrigin:z.string().optional()});
const stateSchema=z.object({questionId:id,bookmarked:z.boolean().optional(),note:z.string().max(5000).optional(),flag:z.boolean().optional(),flagReason:z.string().max(1000).optional()});
const backupSchema=z.object({format:z.literal('isro-cse-practice-lab'),version:z.union([z.literal(1),z.literal(2)]),questionManifest:z.record(id,z.string()).optional(),states:z.array(stateSchema).max(10000),sessions:z.array(sessionSchema).max(10000)});
export async function exportProgress(userId:string){
 await preserveLegacySessions(userId);
 const [questions,states,sessions]=await Promise.all([Question.find().select('sourceId').lean(),QuestionState.find({userId}).lean(),Session.find({userId}).lean()]);
 return {format:'isro-cse-practice-lab',version:2,exportedAt:new Date().toISOString(),questionManifest:Object.fromEntries(questions.map(q=>[String(q._id),q.sourceId])),states,sessions:sessions.map(s=>({...s,userId:undefined,questionSnapshots:s.questionSnapshots.map((q:any)=>{if(s.submittedAt)return q;const {correctKey,explanation,takeaway,...publicFields}=q;return publicFields;}),answers:s.answers.map(a=>s.kind==='mock'&&!s.submittedAt?{questionId:a.questionId,selectedKey:a.selectedKey,marked:a.marked}:a)}))};
}
export function prepareRestore(value:unknown,questions:any[]){
 const data=backupSchema.parse(value);const byId=new Map(questions.map(q=>[String(q._id),q])),bySource=new Map(questions.map(q=>[q.sourceId,q]));
 const mapId=(oldId:string)=>{const source=data.questionManifest?.[oldId];const q=source?bySource.get(source):byId.get(oldId);if(!q)throw new ApiError(400,`Backup references a missing question (${source??oldId}). Import its source before restoring.`);return String(q._id);};
 if(new Set(data.sessions.map(s=>s._id)).size!==data.sessions.length)throw new ApiError(400,'Duplicate session IDs in backup');
 const states=data.states.map(s=>({...s,questionId:mapId(s.questionId)}));
 if(new Set(states.map(s=>s.questionId)).size!==states.length)throw new ApiError(400,'Duplicate question states in backup');
 const sessions=data.sessions.map(s=>{
  const ids=s.questionIds.map(mapId),answerIds=s.answers.map(a=>mapId(a.questionId));
  if(new Set(ids).size!==ids.length||new Set(answerIds).size!==ids.length||answerIds.some(x=>!ids.includes(x))||s.answers.length!==ids.length)throw new ApiError(400,'Backup must contain exactly one answer record per session question');
  if(s.currentIndex!==undefined&&s.currentIndex>=ids.length)throw new ApiError(400,'Invalid saved question position');
  if(+s.startedAt>Date.now()+60000||s.submittedAt&&(+s.submittedAt<+s.startedAt||+s.submittedAt>Date.now()+60000))throw new ApiError(400,'Invalid session timestamps');
  if(s.kind==='mock'&&(!s.deadline||+s.deadline<=+s.startedAt||+s.deadline-+s.startedAt>240*60000||s.submittedAt&&+s.submittedAt>+s.deadline))throw new ApiError(400,'Invalid or missing exam deadline');
  const snapshots=ids.map((qid,i)=>{
   const current=snapshot(byId.get(qid));const saved=s.questionSnapshots?.find(q=>q.id===s.questionIds[i]);
   if(!saved)return current;
   if(saved.sourceId!==current.sourceId)throw new ApiError(400,'Snapshot source mismatch');
   if(!s.submittedAt){if(saved.fingerprint!==current.fingerprint)throw new ApiError(400,'The active session uses an older question revision. Restore its matching bank first.');return current;}
   if(!saved.correctKey||!saved.explanation||!saved.options.some(o=>o.key===saved.correctKey)||new Set(saved.options.map(o=>o.key)).size!==4)throw new ApiError(400,'Invalid historical question snapshot');
   return {...saved,id:qid};
  });
  const answers=s.answers.map(a=>{
   const qid=mapId(a.questionId);const q=snapshots.find(q=>q.id===qid)!;
   if(a.submittedAt&&(+a.submittedAt>Date.now()+60000||+a.submittedAt<+s.startedAt||s.submittedAt&&+a.submittedAt>+s.submittedAt))throw new ApiError(400,'Invalid answer timestamp');
   if(a.submittedAt&&!a.selectedKey)throw new ApiError(400,'A graded answer must have a selection');
   if(s.kind==='mock'&&!s.submittedAt&&a.submittedAt)throw new ApiError(400,'An active mock cannot contain graded answers');
   const graded=s.kind==='mock'?Boolean(s.submittedAt&&a.selectedKey):Boolean(a.submittedAt);
   return {...a,questionId:qid,selectedKey:a.selectedKey??undefined,submittedAt:graded?(a.submittedAt??s.submittedAt):undefined,correct:graded?a.selectedKey===q.correctKey:undefined};
  });
  const result=s.kind==='mock'&&s.submittedAt?scoreAnswers(snapshots.map(q=>({correctKey:q.correctKey!,selectedKey:answers.find(a=>a.questionId===q.id)?.selectedKey})),s.settings.correct,s.settings.incorrect):undefined;
  return {...s,deadline:s.deadline??undefined,submittedAt:s.submittedAt??undefined,questionIds:ids,answers,questionSnapshots:snapshots,snapshotOrigin:s.snapshotOrigin??(data.version===1?'legacy-restore-current-bank':'backup'),result,score:result?.score,maxScore:result?.maxScore,negativeMarks:result?.negativeMarks};
 });
 return {states,sessions};
}
export async function restoreProgress(value:unknown,userId:string){
 const prepared=prepareRestore(value,await Question.find().lean());
 let restoredStates=0,restoredSessions=0;
 const transaction=await mongoose.startSession();
 try{await transaction.withTransaction(async()=>{
  restoredStates=0;restoredSessions=0;
  for(const state of prepared.states){const {questionId,...data}=state;const r=await QuestionState.updateOne({userId,questionId},{$setOnInsert:data},{upsert:true,session:transaction});restoredStates+=r.upsertedCount;}
  for(const s of prepared.sessions){
   // Backup IDs cannot overwrite or probe another account's sessions.
   if(await Session.exists({_id:s._id,userId}).session(transaction))continue;
   const {_id,...data}=s;
   const r=await Session.updateOne({userId,restoredFrom:_id},{$setOnInsert:{...data,userId,shuffleSeed:data.shuffleSeed??_id}},{upsert:true,session:transaction});restoredSessions+=r.upsertedCount;
  }
 });}catch(error:any){if(error.code===20)throw new ApiError(503,'Atomic restore requires MongoDB Atlas or a replica set. No progress was restored.');throw error;}finally{await transaction.endSession();}
 return {restoredStates,restoredSessions,skippedExisting:prepared.states.length+prepared.sessions.length-restoredStates-restoredSessions};
}
