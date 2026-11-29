import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Play } from 'lucide-react';
import { api } from './api';
import { useData, message, Loading, ErrorBox, Empty, PageHeader, Stat } from './ui';

export type ReviewBrief={due:number;scheduled:number;graduated:number;nextDueAt:string|null};
export type ReviewItem={id:string;subject:string;topic:string;statement:string;box:number;dueAt:string;lastAttemptAt:string;lapses:number};
export type ReviewQueue=ReviewBrief&{intervalsDays:number[];boxes:{box:number;intervalDays:number;count:number;due:number}[];upcoming:string[];items:ReviewItem[]};
export const REVIEW_SESSION_SIZE=20;
const DAY=86400000;

/** Groups upcoming due times into the learner's local calendar days, starting today. */
export function forecastByDay(upcoming:string[],now=new Date(),days=7){
 const midnight=(d:Date)=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
 const start=midnight(now);
 const buckets=Array.from({length:days},(_,i)=>({date:new Date(start.getFullYear(),start.getMonth(),start.getDate()+i),count:0}));
 // Math.round absorbs the one-hour shift on daylight-saving transition days.
 for(const value of upcoming){const index=Math.round((+midnight(new Date(value))-+start)/DAY);if(index>=0&&index<days)buckets[index].count++;}
 return buckets;
}
export function relativeDue(value:string,now=Date.now()){
 const diff=+new Date(value)-now,abs=Math.abs(diff);
 const [unit,size]:[Intl.RelativeTimeFormatUnit,number]=abs>=DAY?['day',DAY]:abs>=3600000?['hour',3600000]:['minute',60000];
 return new Intl.RelativeTimeFormat(undefined,{numeric:'auto'}).format(Math.round(diff/size),unit);
}
function useStartReview(){
 const navigate=useNavigate();const [busy,setBusy]=useState(false),[error,setError]=useState('');
 async function start(count:number){setBusy(true);setError('');try{const r=await api.post('/sessions',{kind:'practice',mode:'review',count,shuffle:true});navigate(`/session/${r.data.id}`);}catch(e){setError(message(e));setBusy(false);}}
 return {start,busy,error};
}

export function ReviewSummaryCard({review}:{review?:ReviewBrief}){
 const {start,busy,error}=useStartReview();
 if(!review)return null;
 const size=Math.min(review.due,REVIEW_SESSION_SIZE);
 return <section className="card review-card">
  <div className="card-head"><h2>Spaced review</h2><Link to="/review">Review queue →</Link></div>
  {review.scheduled?<div className="review-card-body">
   <div className="review-due"><strong>{review.due}</strong><span>{review.due===1?'question due now':'questions due now'}</span></div>
   <p className="muted">{review.scheduled} in your queue · {review.graduated} graduated{review.due===0&&review.nextDueAt?` · next review ${relativeDue(review.nextDueAt)}`:''}</p>
   {size>0&&<button className="button primary" disabled={busy} onClick={()=>start(size)}><Play size={16}/>{busy?'Starting…':`Review ${size} now`}</button>}
  </div>:<p className="muted">Questions you miss, or answer correctly but mark for review, come back here after 1, 3, 7, 14 and 30 days until you recall them reliably.</p>}
  {error&&<ErrorBox error={error}/>}
 </section>;
}

export function ReviewQueuePage(){
 const {data:q,loading,error}=useData<ReviewQueue|null>('/review',null);
 const {start,busy,error:startError}=useStartReview();
 if(loading)return <Loading/>;
 if(error||!q)return <ErrorBox error={error||'The review queue is unavailable.'}/>;
 const size=Math.min(q.due,REVIEW_SESSION_SIZE),forecast=forecastByDay(q.upcoming);
 const peak=Math.max(1,...forecast.map(d=>d.count)),largestBox=Math.max(1,...q.boxes.map(b=>b.count));
 return <>
  <PageHeader eyebrow="SPACED REPETITION" title="Review before you forget." body="Missed questions return on a Leitner schedule. Recall one when it is due and it moves up a box, so it waits longer next time. Miss it and it goes back to box 1." action={<button className="button primary" disabled={!size||busy} onClick={()=>start(size)}><Play size={16}/>{busy?'Starting…':size?`Review ${size} due`:'Nothing due'}</button>}/>
  {startError&&<ErrorBox error={startError}/>}
  <div className="stats-grid">
   <Stat label="Due now" value={q.due} foot={q.due>size?`${size} per session, most overdue first`:'Most overdue first'}/>
   <Stat label="In queue" value={q.scheduled} foot={`Across ${q.boxes.length} boxes`}/>
   <Stat label="Graduated" value={q.graduated} foot={`Recalled from the ${q.intervalsDays.at(-1)}-day box`}/>
   <Stat label="Next review" value={q.nextDueAt?relativeDue(q.nextDueAt):'None'} foot={q.nextDueAt?new Date(q.nextDueAt).toLocaleString(undefined,{weekday:'short',hour:'numeric',minute:'2-digit'}):'No future reviews scheduled'}/>
  </div>
  {!q.scheduled?<section className="card"><Empty title="Your review queue is empty" body="Answer practice or mock questions. Anything you miss, or answer correctly but mark for review, is scheduled here automatically."/></section>:<>
   <div className="dashboard-grid">
    <section className="card"><h2>Leitner boxes</h2><p className="muted">The higher the box, the longer a question waits before it comes back.</p>
     <div className="box-list">{q.boxes.map(b=><div className="box-row" key={b.box}>
      <span>Box {b.box}<small>every {b.intervalDays} {b.intervalDays===1?'day':'days'}</small></span>
      <div className="progress-track" role="img" aria-label={`Box ${b.box}: ${b.count} questions, ${b.due} due`}><i style={{width:`${b.count/largestBox*100}%`}}/></div>
      <strong>{b.count}{b.due>0&&<small>{b.due} due</small>}</strong>
     </div>)}</div>
    </section>
    <section className="card"><h2>Coming up</h2><p className="muted">Reviews becoming due over the next 7 days.</p>
     <ol className="forecast" aria-label="Reviews due per day">{forecast.map((d,i)=>{const day=i===0?'Today':d.date.toLocaleDateString(undefined,{weekday:'short'});return <li key={i} className="forecast-day" title={`${day}: ${d.count} due`}>
      <span className="forecast-count">{d.count}</span><div className="forecast-bar" aria-hidden="true"><i style={{height:`${d.count/peak*100}%`}}/></div><small>{day}</small>
     </li>;})}</ol>
    </section>
   </div>
   <section className="card"><div className="card-head"><h2>Due now</h2>{q.due>q.items.length&&<span className="muted">Showing the {q.items.length} most overdue</span>}</div>
    {q.items.length?<ul className="review-queue-list">{q.items.map(item=><li className="review-queue-item" key={item.id}>
     <div className="review-queue-meta"><span className="pill">BOX {item.box}</span><small>{item.subject} · {item.topic}</small></div>
     <p>{item.statement}</p>
     <small className="muted">Due {relativeDue(item.dueAt)}{item.lapses>1?` · missed ${item.lapses} times`:''}</small>
    </li>)}</ul>:<Empty title="All caught up" body={q.nextDueAt?`Your next review is ${relativeDue(q.nextDueAt)}.`:'Nothing is scheduled.'}/>}
   </section>
  </>}
 </>;
}
