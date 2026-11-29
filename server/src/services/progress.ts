import { Question, QuestionState, Session } from '../models.js';
import { ApiError, readSession, sweepExpired } from './sessions.js';
import { reviewSummary } from './review.js';
import { topicInsights } from './insights.js';
export const availableFilter={reviewReasons:{$size:0},retired:{$ne:true}};
export type Filter={subject?:string;subjects?:string[];topic?:string;subtopic?:string;difficulty?:number;source?:string;search?:string;mode?:string;fromSession?:string};
export type Attempt={id:string;correct:boolean;at:Date;kind:'practice'|'mock';marked:boolean;timeMs?:number};
export function collectAttempts(sessions:any[]):Attempt[]{return sessions.flatMap(s=>(s.kind==='mock'&&!s.submittedAt)?[]:s.answers.filter((a:any)=>a.submittedAt&&a.selectedKey&&typeof a.correct==='boolean').map((a:any)=>({id:String(a.questionId),correct:a.correct,at:new Date(a.submittedAt),kind:s.kind,marked:Boolean(a.marked),timeMs:s.kind==='practice'&&typeof a.timeMs==='number'&&a.timeMs>0?a.timeMs:undefined}))).sort((a:Attempt,b:Attempt)=>+a.at-+b.at||a.id.localeCompare(b.id));}
export function evidence(questions:any[],sessions:any[]){
 const attempts=collectAttempts(sessions),byQuestion=new Map<string,typeof attempts>();
 for(const a of attempts){const rows=byQuestion.get(a.id)??[];rows.push(a);byQuestion.set(a.id,rows);}
 const qMap=new Map(questions.map(q=>[String(q._id??q.id),q])),topics=new Map<string,{subject:string;topic:string;unique:number;correct:number}>();
 for(const [id,rows] of byQuestion){const q=qMap.get(id);if(!q)continue;const key=JSON.stringify([q.subject,q.topic]);const row=topics.get(key)??{subject:q.subject,topic:q.topic,unique:0,correct:0};row.unique++;row.correct+=Number(rows.at(-1)!.correct);topics.set(key,row);}
 const weak=[...topics].filter(([,v])=>v.unique>=5&&v.correct/v.unique<0.6);
 return {attempts,byQuestion,qMap,topics,weak};
}
export async function history(userId:string){const [sessions,questions]=await Promise.all([Session.find({userId}).lean(),Question.find(availableFilter).select('subject topic').lean()]);const e=evidence(questions,sessions);return {...e,ids:new Set(e.byQuestion.keys()),incorrect:new Set([...e.byQuestion].filter(([,a])=>!a.at(-1)!.correct).map(([id])=>id))};}
export async function eligible(filter:Filter,userId:string){
 const query:any={...availableFilter};if(filter.subject)query.subject=filter.subject;if(filter.subjects?.length)query.subject={$in:filter.subjects};if(filter.topic)query.topic=filter.topic;if(filter.subtopic)query.subtopic=filter.subtopic;if(filter.difficulty)query.difficulty=filter.difficulty;if(filter.source)query.sourceFile=filter.source;
 // Search stems only; searching explanations can disclose the key before submission.
 if(filter.search)query.statement={$regex:filter.search.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),$options:'i'};
 if(['bookmarked','revision'].includes(filter.mode??'')){const states=await QuestionState.find({userId,bookmarked:true}).lean();const ids=states.map(s=>String(s.questionId));if(filter.mode==='revision'){const h=await history(userId);ids.push(...h.ids);}query._id={$in:[...new Set(ids)]};}
 if(filter.mode==='incorrect'){
  if(filter.fromSession){const s=await readSession(filter.fromSession,userId);if(!s.submittedAt)throw new ApiError(400,'Finish the source session before retrying');query._id={$in:s.answers.filter(a=>a.correct===false&&a.submittedAt).map(a=>a.questionId)};}
  else query._id={$in:[...(await history(userId)).incorrect]};
 }
 if(filter.mode==='unanswered')query._id={$nin:[...(await history(userId)).ids]};
 if(filter.mode==='review'){const h=await history(userId);query._id={$in:reviewSummary(h.attempts,[...h.qMap.values()]).dueIds};}
 if(filter.mode==='weak'){const h=await history(userId);const weak=h.weak.map(([,v])=>({subject:v.subject,topic:v.topic}));query.$and=[{$or:weak.length?weak:[{_id:{$in:[]}}]}];}
 return query;
}
export async function analytics(userId:string){
 await sweepExpired(userId);
 const [questions,sessions,states]=await Promise.all([Question.find(availableFilter).select('subject topic statement').lean(),Session.find({userId}).lean(),QuestionState.find({userId,bookmarked:true}).lean()]);
 const {attempts,byQuestion,qMap,weak}=evidence(questions,sessions);
 const first=[...byQuestion.values()].map(a=>a[0]),correct=attempts.filter(a=>a.correct).length,firstCorrect=first.filter(a=>a.correct).length;
 const percent=(n:number,d:number)=>d?Math.round(100*n/d):0;
 const subjects=[...new Set(questions.map(q=>q.subject??'Unknown'))].map(subject=>{const rows=questions.filter(q=>q.subject===subject);const studied=rows.filter(q=>byQuestion.has(String(q._id)));return {subject,total:rows.length,attempted:studied.length,correct:studied.filter(q=>byQuestion.get(String(q._id))![0].correct).length};});
 const missed=[...byQuestion].map(([id,rows])=>({id,misses:rows.filter(a=>!a.correct).length,statement:qMap.get(id)?.statement?.slice(0,140),subject:qMap.get(id)?.subject})).filter(x=>x.misses&&x.statement).sort((a,b)=>b.misses-a.misses).slice(0,5);
 const retests=new Map<string,{topic:string;first:number;recent:number;sample:number}>();
 for(const [id,rows] of byQuestion){if(rows.length<2||!qMap.has(id))continue;const q=qMap.get(id)!;const topic=`${q.subject} / ${q.topic}`;const row=retests.get(topic)??{topic,first:0,recent:0,sample:0};row.first+=Number(rows[0].correct);row.recent+=Number(rows.at(-1)!.correct);row.sample++;retests.set(topic,row);}
 const summary=(s:any)=>({id:String(s._id),kind:s.kind,mode:s.mode,startedAt:s.startedAt,submittedAt:s.submittedAt,score:s.score,maxScore:s.maxScore,count:s.questionIds.length});
 const recent=[...sessions].sort((a,b)=>+new Date(b.startedAt)-+new Date(a.startedAt));
 const review=reviewSummary(attempts,questions);
 return {review:{due:review.due,scheduled:review.scheduled,graduated:review.graduated,nextDueAt:review.nextDueAt},totalQuestions:questions.length,uniqueAttempted:byQuestion.size,totalAttempts:attempts.length,accuracy:percent(correct,attempts.length),firstAccuracy:percent(firstCorrect,first.length),repeatAccuracy:percent(correct-firstCorrect,attempts.length-first.length),correctAnswers:correct,incorrectAnswers:attempts.length-correct,bookmarks:states.length,subjectProgress:subjects,weakTopics:weak.map(([,x])=>({topic:`${x.subject} / ${x.topic}`,attempted:x.unique,correct:x.correct})),weakTopicMinimumUnique:5,topMissedQuestions:missed,topicImprovement:[...retests.values()].filter(x=>x.sample>=3).map(x=>({...x,first:percent(x.first,x.sample),recent:percent(x.recent,x.sample)})),mockScores:sessions.filter(s=>s.kind==='mock'&&s.submittedAt).sort((a,b)=>+new Date(a.startedAt)-+new Date(b.startedAt)).map(s=>({date:s.startedAt,score:s.score,maxScore:s.maxScore,percentage:s.maxScore?Math.round((s.score??0)/s.maxScore*10000)/100:0})),recentSessions:recent.slice(0,6).map(summary),unfinishedSession:recent.find(s=>!s.submittedAt)?summary(recent.find(s=>!s.submittedAt)):null,practiceTimeMs:sessions.filter(s=>s.kind==='practice').reduce((n,s)=>n+s.answers.reduce((sum,a)=>sum+(a.timeMs??0),0),0)};
}
async function learnerData(userId:string){
 await sweepExpired(userId);
 return Promise.all([Question.find(availableFilter).select('subject topic statement').lean(),Session.find({userId}).select('kind submittedAt answers').lean()]);
}
export async function reviewQueue(userId:string,now=new Date()){const [questions,sessions]=await learnerData(userId);return reviewSummary(collectAttempts(sessions),questions,now);}
export async function topicAnalytics(userId:string,now=new Date()){const [questions,sessions]=await learnerData(userId);return topicInsights(collectAttempts(sessions),questions,now);}
