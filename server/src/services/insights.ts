/**
 * Topic-wise analytics: accuracy, time per answer and weekly trends per subject/topic.
 *
 * - Accuracy counts every graded attempt. "Latest" accuracy uses each question's most
 *   recent answer, the same evidence as the weak-topic practice mode.
 * - Time comes from practice answers only. Mock answers record no per-question time.
 * - Weeks start on Monday (UTC).
 * - Weakest-first ordering uses a Laplace-smoothed latest accuracy, (correct+1)/(n+2),
 *   so one unlucky answer does not outrank a consistently weak topic.
 */
import type {Attempt} from './progress.js';

const WEEK=7*86400000;
export function weekStart(date:Date){const day=(date.getUTCDay()+6)%7;return new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate()-day));}

type Tally={attempts:number;correct:number;timeMs:number;timed:number};
const tally=():Tally=>({attempts:0,correct:0,timeMs:0,timed:0});
const add=(t:Tally,a:Attempt)=>{t.attempts++;t.correct+=Number(a.correct);if(a.timeMs){t.timeMs+=a.timeMs;t.timed++;}};
const percent=(n:number,d:number)=>d?Math.round(100*n/d):null;
const view=(t:Tally)=>({attempts:t.attempts,accuracy:percent(t.correct,t.attempts),avgTimeMs:t.timed?Math.round(t.timeMs/t.timed):null});
export const WEAK_TOPIC_MINIMUM_UNIQUE=5,WEAK_TOPIC_ACCURACY=0.6,WEAKEST_MINIMUM_UNIQUE=3;

export function topicInsights(attempts:Attempt[],questions:any[],now=new Date(),weekCount=12){
 const qMap=new Map(questions.map(q=>[String(q._id??q.id),q]));
 const key=(q:any)=>`${q.subject} / ${q.topic}`;
 const bank=new Map<string,number>();for(const q of questions)bank.set(key(q),(bank.get(key(q))??0)+1);
 const current=+weekStart(now),weeks=Array.from({length:weekCount},(_,i)=>new Date(current-(weekCount-1-i)*WEEK));
 const slot=(at:Date)=>{const i=weekCount-1-Math.round((current-+weekStart(at))/WEEK);return i>=0&&i<weekCount?i:-1;};
 const overall=weeks.map(tally);
 const rows=new Map<string,{subject:string;topic:string;total:Tally;weekly:Tally[];first:Map<string,boolean>;latest:Map<string,boolean>;lastAttemptAt:Date}>();
 for(const a of [...attempts].sort((x,y)=>+x.at-+y.at)){
  const q=qMap.get(a.id);if(!q)continue;
  const k=key(q),row=rows.get(k)??{subject:q.subject,topic:q.topic,total:tally(),weekly:weeks.map(tally),first:new Map(),latest:new Map(),lastAttemptAt:a.at};
  add(row.total,a);const i=slot(a.at);if(i>=0){add(row.weekly[i],a);add(overall[i],a);}
  if(!row.first.has(a.id))row.first.set(a.id,a.correct);row.latest.set(a.id,a.correct);row.lastAttemptAt=a.at;rows.set(k,row);
 }
 const topics=[...rows].map(([k,r])=>{
  const unique=r.latest.size,latestCorrect=[...r.latest.values()].filter(Boolean).length,firstCorrect=[...r.first.values()].filter(Boolean).length,bankSize=bank.get(k)??0;
  return {key:k,subject:r.subject,topic:r.topic,bankSize,unique,coverage:percent(unique,bankSize),...view(r.total),correct:r.total.correct,timedAttempts:r.total.timed,
   firstAccuracy:percent(firstCorrect,unique),latestAccuracy:percent(latestCorrect,unique),mastery:Math.round(100*(latestCorrect+1)/(unique+2)),
   weak:unique>=WEAK_TOPIC_MINIMUM_UNIQUE&&latestCorrect/unique<WEAK_TOPIC_ACCURACY,lastAttemptAt:r.lastAttemptAt,
   trend:weeks.map((week,i)=>({week,...view(r.weekly[i])}))};
 }).sort((a,b)=>a.mastery-b.mastery||b.unique-a.unique||a.key.localeCompare(b.key));
 return {weeks,overall:weeks.map((week,i)=>({week,...view(overall[i])})),topics,weakest:topics.filter(t=>t.unique>=WEAKEST_MINIMUM_UNIQUE).slice(0,3).map(t=>t.key)};
}
export type TopicInsights=ReturnType<typeof topicInsights>;
