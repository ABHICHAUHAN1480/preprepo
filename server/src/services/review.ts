/**
 * Spaced-repetition review queue (Leitner system).
 *
 * The schedule is derived by replaying a learner's graded attempts in time order, so it
 * needs no extra collection, works for existing history, and stays consistent with
 * progress backups and restores.
 *
 * Rules:
 * - A wrong answer puts the question in box 1, wherever it was.
 * - A correct answer the learner marked for review counts as low confidence. A question
 *   outside the queue enters box 1. A queued question that was due keeps its box and is
 *   rescheduled.
 * - A correct, unmarked answer to a due question moves it up one box. Leaving the last
 *   box graduates it out of the queue.
 * - A correct answer before the due time does not promote: it was seen too recently to
 *   test recall. A wrong answer always counts.
 */
export const LEITNER_INTERVALS_DAYS=[1,3,7,14,30] as const;
export const LEITNER_BOXES=LEITNER_INTERVALS_DAYS.length;
const DAY=86400000;

export type ReviewAttempt={id:string;correct:boolean;at:Date;marked?:boolean};
export type ReviewCard={id:string;box:number;dueAt:Date;lastAttemptAt:Date;lapses:number};

const dueAfter=(at:Date,box:number)=>new Date(+at+LEITNER_INTERVALS_DAYS[box-1]*DAY);

export function leitnerSchedule(attempts:ReviewAttempt[]){
 const cards=new Map<string,ReviewCard>(),graduated=new Set<string>(),lapses=new Map<string,number>();
 const enter=(a:ReviewAttempt)=>{graduated.delete(a.id);cards.set(a.id,{id:a.id,box:1,dueAt:dueAfter(a.at,1),lastAttemptAt:a.at,lapses:lapses.get(a.id)??0});};
 for(const a of [...attempts].sort((x,y)=>+x.at-+y.at||x.id.localeCompare(y.id))){
  const card=cards.get(a.id);
  if(!a.correct){lapses.set(a.id,(lapses.get(a.id)??0)+1);enter(a);continue;}
  if(!card){if(a.marked)enter(a);continue;}
  card.lastAttemptAt=a.at;
  if(+a.at<+card.dueAt)continue;
  if(a.marked){card.dueAt=dueAfter(a.at,card.box);continue;}
  if(card.box>=LEITNER_BOXES){cards.delete(a.id);graduated.add(a.id);continue;}
  card.box++;card.dueAt=dueAfter(a.at,card.box);
 }
 return {cards,graduated};
}

const preview=(text:unknown)=>typeof text==='string'?text.replace(/```[\s\S]*?```/g,' [code] ').replace(/[*`#>|$]/g,'').replace(/\s+/g,' ').trim().slice(0,160):'';

/** Summarises the queue for questions that are still available to practise. */
export function reviewSummary(attempts:ReviewAttempt[],questions:any[],now=new Date(),itemLimit=25){
 const {cards,graduated}=leitnerSchedule(attempts);
 const qMap=new Map(questions.map(q=>[String(q._id??q.id),q]));
 const active=[...cards.values()].filter(c=>qMap.has(c.id)).sort((a,b)=>+a.dueAt-+b.dueAt||a.id.localeCompare(b.id));
 // Eight days, so a client can bucket "today + next 6 days" in any local timezone.
 const due=active.filter(c=>+c.dueAt<=+now),horizon=+now+8*DAY;
 return {
  intervalsDays:[...LEITNER_INTERVALS_DAYS],
  due:due.length,
  scheduled:active.length,
  graduated:[...graduated].filter(id=>qMap.has(id)).length,
  nextDueAt:active.find(c=>+c.dueAt>+now)?.dueAt??null,
  boxes:LEITNER_INTERVALS_DAYS.map((intervalDays,i)=>({box:i+1,intervalDays,count:active.filter(c=>c.box===i+1).length,due:due.filter(c=>c.box===i+1).length})),
  upcoming:active.filter(c=>+c.dueAt>+now&&+c.dueAt<=horizon).map(c=>c.dueAt),
  dueIds:due.map(c=>c.id),
  items:due.slice(0,itemLimit).map(c=>{const q=qMap.get(c.id);return {id:c.id,subject:q.subject,topic:q.topic,statement:preview(q.statement),box:c.box,dueAt:c.dueAt,lastAttemptAt:c.lastAttemptAt,lapses:c.lapses};}),
 };
}
export type ReviewSummary=ReturnType<typeof reviewSummary>;
