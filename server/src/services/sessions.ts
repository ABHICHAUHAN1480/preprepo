import { Question, Session } from '../models.js';
import { scoreAnswers } from '../scoring.js';
import { shuffled } from '../shuffle.js';
export class ApiError extends Error { constructor(public status:number,message:string){super(message)} }
export function snapshot(q:any){return {id:String(q._id??q.id),sourceId:q.sourceId,fingerprint:q.fingerprint,statement:q.statement,options:q.options.map((o:any)=>({key:o.key,text:o.text})),correctKey:q.correctKey,explanation:q.explanation,takeaway:q.takeaway,subject:q.subject,topic:q.topic,subtopic:q.subtopic,difficulty:q.difficulty,type:q.type,sourceFile:q.sourceFile,classification:q.classification,topicBasis:q.topicBasis,quality:q.provenance?.editorial?.action==='correct'?'editorially-corrected':q.provenance?.origin==='audit-original'?'checked-original':'source-key'};}
export function publicQuestion(q:any,seed?:string){return {id:String(q._id??q.id),statement:q.statement,options:seed?shuffled(q.options,seed+String(q._id??q.id)):q.options,subject:q.subject,topic:q.topic,subtopic:q.subtopic,difficulty:q.difficulty,type:q.type,sourceFile:q.sourceFile,classification:q.classification,topicBasis:q.topicBasis,quality:q.quality};}
const version=(s:any)=>({_id:s._id,userId:s.userId,__v:s.__v??0});
export async function ensureSnapshots(id:string,userId?:string){
 for(let retry=0;retry<8;retry++){
  const s=await Session.findOne({_id:id,...(userId?{userId}:{})}).lean();if(!s)throw new ApiError(404,'Session not found');
  if(s.questionSnapshots?.length===s.questionIds.length)return s;
  const qs=await Question.find({_id:{$in:s.questionIds}}).lean();const byId=new Map(qs.map(q=>[String(q._id),q]));
  if(s.questionIds.some(qid=>!byId.has(String(qid))))throw new ApiError(409,'This legacy session references missing questions. Restore its bank before continuing.');
  const snapshots=s.questionIds.map(qid=>snapshot(byId.get(String(qid))));
  const updated=await Session.findOneAndUpdate(version(s),{$set:{questionSnapshots:snapshots,snapshotOrigin:'legacy-bank-at-migration'},$inc:{__v:1}},{returnDocument:'after'}).lean();
  if(updated)return updated;
 }
 throw new ApiError(409,'Session changed concurrently. Reload and try again.');
}
export async function preserveLegacySessions(userId?:string){const rows=await Session.find({... (userId?{userId}:{}),$or:[{questionSnapshots:{$exists:false}},{questionSnapshots:{$size:0}}]}).select('_id').lean();for(const s of rows)await ensureSnapshots(String(s._id),userId);return rows.length;}
export async function finalize(id:string,kind:'mock'|'practice',repeatIsError=true,userId?:string){
 for(let retry=0;retry<10;retry++){
  const s=await ensureSnapshots(id,userId);
  if(s.kind!==kind)throw new ApiError(400,`Expected a ${kind} session`);
  if(s.submittedAt){if(repeatIsError)throw new ApiError(409,'Session already submitted');return s;}
  const now=new Date();const submittedAt=s.deadline&&now>s.deadline?s.deadline:now;
  const byId=new Map(s.questionSnapshots.map((q:any)=>[q.id,q]));
  const answers=s.answers.map(a=>({...a,...(kind==='mock'&&a.selectedKey?{correct:a.selectedKey===(byId.get(String(a.questionId)) as any).correctKey,submittedAt}: {})}));
  const graded=s.questionSnapshots.map((q:any)=>({correctKey:q.correctKey,selectedKey:answers.find(a=>String(a.questionId)===q.id)?.selectedKey??undefined}));
  const result=kind==='mock'?scoreAnswers(graded,s.settings?.correct??1,s.settings?.incorrect??0):undefined;
  const updated=await Session.findOneAndUpdate({...version(s),submittedAt:null},{$set:{submittedAt,answers,result,score:result?.score,maxScore:result?.maxScore,negativeMarks:result?.negativeMarks},$inc:{__v:1}},{returnDocument:'after'}).lean();
  if(updated)return updated;
 }
 throw new ApiError(409,'Session changed concurrently. Reload and try again.');
}
export async function readSession(id:string,userId:string){const s=await ensureSnapshots(id,userId);if(s.kind==='mock'&&!s.submittedAt&&s.deadline&&s.deadline.getTime()<=Date.now())return finalize(id,'mock',false,userId);return s;}
const unfinalizable=new Set<string>();
// One legacy mock that cannot be finalized (e.g. its questions were removed) must not
// block the sweep for every other session or break that learner's history pages.
export async function sweepExpired(userId?:string){
 const rows=await Session.find({...(userId?{userId}:{}),kind:'mock',submittedAt:null,deadline:{$lte:new Date()}}).select('_id').lean();
 for(const s of rows){
  const id=String(s._id);
  try{await finalize(id,'mock',false);}
  catch(error){if(!(error instanceof ApiError))throw error;if(!unfinalizable.has(id)){unfinalizable.add(id);console.error(`Expired mock ${id} could not be finalized: ${error.message}`);}}
 }
}
export async function updateAnswer(id:string,qid:string,input:{selectedKey?:string|null;marked?:boolean;submit:boolean;timeMs?:number},userId:string){
 for(let retry=0;retry<10;retry++){
  const s=await readSession(id,userId);if(s.submittedAt)throw new ApiError(409,'Session already submitted');
  const q=s.questionSnapshots.find((q:any)=>q.id===qid);if(!q)throw new ApiError(404,'Question not in session');
  const answers=s.answers.map(a=>({...a}));const a=answers.find(a=>String(a.questionId)===qid)!;
  if(a.submittedAt&&(input.submit||input.selectedKey!==undefined))throw new ApiError(409,'Answer already graded');
  if(input.submit&&s.kind==='mock')throw new ApiError(400,'Submit the entire mock to see answers');
  if(input.selectedKey!==undefined){if(input.selectedKey!==null&&!q.options.some((o:any)=>o.key===input.selectedKey))throw new ApiError(400,'Option not in question');a.selectedKey=input.selectedKey??undefined;}
  if(input.marked!==undefined)a.marked=input.marked;
  if(input.submit){if(!a.selectedKey)throw new ApiError(400,'Select an option first');a.correct=a.selectedKey===q.correctKey;a.submittedAt=new Date();a.timeMs=input.timeMs;}
  // Deadline is checked by MongoDB at the write, not only by the preceding read.
  const guard:any={...version(s),submittedAt:null};if(s.kind==='mock')guard.$expr={$gt:['$deadline','$$NOW']};
  const updated=await Session.findOneAndUpdate(guard,{$set:{answers},$inc:{__v:1}},{returnDocument:'after'}).lean();
  if(updated)return {selectedKey:a.selectedKey,marked:a.marked,submittedAt:a.submittedAt,correct:s.kind==='practice'?a.correct:undefined};
 }
 throw new ApiError(409,'Answer changed concurrently. Reload and try again.');
}
export async function updateCursor(id:string,index:number,userId:string){const s=await readSession(id,userId);if(index>=s.questionIds.length)throw new ApiError(400,'Question index out of range');await Session.updateOne({_id:id,userId},{$set:{currentIndex:index}});return {currentIndex:index};}
export function sessionView(s:any){const closed=Boolean(s.submittedAt);return {id:String(s._id),kind:s.kind,mode:s.mode,startedAt:s.startedAt,deadline:s.deadline,serverNow:new Date(),currentIndex:s.currentIndex??0,submittedAt:s.submittedAt,score:s.score,maxScore:s.maxScore,settings:s.settings,answers:s.answers.map((a:any)=>({questionId:String(a.questionId),selectedKey:a.selectedKey,submittedAt:a.submittedAt,correct:closed||s.kind==='practice'?a.correct:undefined,marked:a.marked})),questions:s.questionSnapshots.map((q:any)=>({...publicQuestion(q,s.shuffle?(s.shuffleSeed??String(s._id)):undefined),...((closed||(s.kind==='practice'&&s.answers.find((a:any)=>String(a.questionId)===q.id)?.submittedAt))?{correctKey:q.correctKey,explanation:q.explanation,takeaway:q.takeaway}:{})}))};}
export function resultView(s:any){
 if(s.kind!=='mock'||!s.submittedAt)throw new ApiError(404,'Result not available');
 const questions=s.questionSnapshots.map((q:any)=>{const a=s.answers.find((a:any)=>String(a.questionId)===q.id);return {...publicQuestion(q,s.shuffle?(s.shuffleSeed??String(s._id)):undefined),correctKey:q.correctKey,explanation:q.explanation,selectedKey:a?.selectedKey,correct:a?.selectedKey===q.correctKey};});
 const groups=(field:'subject'|'topic')=>Object.values(questions.reduce((acc:any,q:any)=>{const name=field==='topic'?`${q.subject} / ${q.topic}`:q.subject;acc[name]??={name,total:0,attempted:0,correct:0};acc[name].total++;if(q.selectedKey)acc[name].attempted++;if(q.correct)acc[name].correct++;return acc;},{}));
 const result=s.result??scoreAnswers(questions,s.settings?.correct??1,s.settings?.incorrect??0);
 // For legacy results the original persisted score remains authoritative; historical keys cannot be reconstructed retroactively.
 return {...result,score:s.score??result.score,maxScore:s.maxScore??result.maxScore,id:String(s._id),startedAt:s.startedAt,submittedAt:s.submittedAt,timeTakenMs:Math.max(0,Math.min(+new Date(s.submittedAt),s.deadline?+new Date(s.deadline):Infinity)-+new Date(s.startedAt)),subjectPerformance:groups('subject'),topicPerformance:groups('topic'),questions,snapshotOrigin:s.snapshotOrigin};
}
