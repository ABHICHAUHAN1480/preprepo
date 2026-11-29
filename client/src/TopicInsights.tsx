import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData, Loading, ErrorBox, Empty } from './ui';

export type Trend={week:string;attempts:number;accuracy:number|null;avgTimeMs:number|null};
export type TopicRow={key:string;subject:string;topic:string;bankSize:number;unique:number;coverage:number|null;attempts:number;correct:number;accuracy:number|null;latestAccuracy:number|null;firstAccuracy:number|null;avgTimeMs:number|null;timedAttempts:number;mastery:number;weak:boolean;lastAttemptAt:string;trend:Trend[]};
export type TopicInsightsData={weeks:string[];overall:Trend[];topics:TopicRow[];weakest:string[]};
type Point={label:string;value:number|null;detail:string};

export const TABLE_PREVIEW_ROWS=10;
export const formatDuration=(ms:number|null)=>ms===null?'–':ms<60000?`${Math.round(ms/1000)} s`:`${(ms/60000).toFixed(1)} min`;
const percent=(v:number|null)=>v===null?'–':`${v}%`;
const weekLabel=(week:string)=>new Date(week).toLocaleDateString(undefined,{day:'numeric',month:'short',timeZone:'UTC'});
export const practiceLink=(t:{subject:string;topic:string})=>`/practice?${new URLSearchParams({mode:'topic',subject:t.subject,topic:t.topic})}`;
/** Rounds an axis maximum up to 1, 2 or 5 times a power of ten. */
export function niceMax(value:number){if(value<=0)return 1;const power=10**Math.floor(Math.log10(value));return ([1,2,5,10].find(step=>step*power>=value)??10)*power;}
/** Splits a series into polyline point lists, leaving gaps for weeks without answers. */
export function lineSegments(values:(number|null)[],x:(i:number)=>number,y:(v:number)=>number){
 const segments:string[]=[];let run:string[]=[];
 values.forEach((v,i)=>{if(v===null){if(run.length)segments.push(run.join(' '));run=[];}else run.push(`${x(i).toFixed(1)},${y(v).toFixed(1)}`);});
 if(run.length)segments.push(run.join(' '));return segments;
}

const W=560,H=190,PAD={left:46,right:14,top:14,bottom:30};
export function TrendChart({title,points,format,max}:{title:string;points:Point[];format:(v:number)=>string;max?:number}){
 const [hover,setHover]=useState<number|null>(null);
 const values=points.map(p=>p.value),present=values.filter((v):v is number=>v!==null);
 const top=max??niceMax(Math.max(0,...present)),step=(W-PAD.left-PAD.right)/Math.max(1,points.length-1);
 const x=(i:number)=>PAD.left+i*step,y=(v:number)=>PAD.top+(H-PAD.top-PAD.bottom)*(1-v/top);
 const ticks=[0,top/2,top],labelled=new Set([0,Math.floor((points.length-1)/2),points.length-1]);
 const active=hover===null?null:points[hover];
 return <figure className="trend-chart">
  <figcaption>{title}</figcaption>
  {present.length===0?<p className="muted trend-empty">No answers in the last {points.length} weeks.</p>:<div className="trend-frame" onMouseLeave={()=>setHover(null)}>
   <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}. ${points.filter(p=>p.value!==null).map(p=>`${p.label}: ${format(p.value!)}`).join('; ')}`}>
    {ticks.map(t=><g key={t} className="trend-grid-line"><line x1={PAD.left} x2={W-PAD.right} y1={y(t)} y2={y(t)}/><text x={PAD.left-8} y={y(t)} dy="0.32em" textAnchor="end">{format(t)}</text></g>)}
    {points.map((p,i)=>labelled.has(i)&&<text key={i} className="trend-axis" x={x(i)} y={H-8} textAnchor={i===0?'start':i===points.length-1?'end':'middle'}>{p.label.replace('Week of ','')}</text>)}
    {active&&<line className="trend-crosshair" x1={x(hover!)} x2={x(hover!)} y1={PAD.top} y2={H-PAD.bottom}/>}
    {lineSegments(values,x,y).map(s=><polyline key={s} className="trend-line" points={s}/>)}
    {points.map((p,i)=>p.value!==null&&<circle key={i} className={'trend-dot'+(hover===i?' active':'')} cx={x(i)} cy={y(p.value)} r={4}/>)}
    {points.map((p,i)=><rect key={i} className="trend-hit" x={x(i)-step/2} y={0} width={step} height={H} tabIndex={0} aria-label={`${p.label}: ${p.value===null?'no answers':format(p.value)}, ${p.detail}`} onMouseEnter={()=>setHover(i)} onFocus={()=>setHover(i)} onBlur={()=>setHover(null)}/>)}
   </svg>
   {active&&<div role="tooltip" className="chart-tooltip" style={{left:`${Math.min(82,Math.max(12,x(hover!)/W*100))}%`}}><strong>{active.value===null?'No answers':format(active.value)}</strong><span>{active.label}</span><small>{active.detail}</small></div>}
  </div>}
 </figure>;
}

export function Sparkline({values,label}:{values:(number|null)[];label:string}){
 const w=96,h=26,step=w/Math.max(1,values.length-1),x=(i:number)=>i*step,y=(v:number)=>h-2-(h-4)*v/100;
 const last=values.reduce<number>((found,v,i)=>v===null?found:i,-1);
 return <svg className="sparkline" width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label}>
  {lineSegments(values,x,y).map(s=><polyline key={s} points={s}/>)}
  {values.map((v,i)=>v!==null&&(i===last||values[i-1]==null&&values[i+1]==null)&&<circle key={i} cx={x(i)} cy={y(v)} r={2.5}/>)}
 </svg>;
}

export function TopicInsights(){
 const {data,loading,error}=useData<TopicInsightsData|null>('/analytics/topics',null);
 const [selected,setSelected]=useState(''),[showAll,setShowAll]=useState(false);
 if(loading)return <section className="card"><Loading/></section>;
 if(error||!data)return <section className="card"><ErrorBox error={error||'Topic analytics are unavailable.'}/></section>;
 const topic=data.topics.find(t=>t.key===selected),series=topic?.trend??data.overall,scope=topic?topic.key:'all topics';
 const accuracy=series.map(w=>({label:`Week of ${weekLabel(w.week)}`,value:w.accuracy,detail:`${w.attempts} ${w.attempts===1?'answer':'answers'}`}));
 const time=series.map(w=>({label:`Week of ${weekLabel(w.week)}`,value:w.avgTimeMs===null?null:w.avgTimeMs/1000,detail:w.avgTimeMs===null?'No timed practice answers':'Practice answers only'}));
 const rows=showAll?data.topics:data.topics.slice(0,TABLE_PREVIEW_ROWS);
 return <section className="card topic-insights">
  <div className="card-head topic-head">
   <div><h2>Topic insights</h2><p className="muted">Accuracy and time per answer for every topic you have practised, weakest first. Weeks start on Monday (UTC). Time comes from practice answers only.</p></div>
   {data.topics.length>0&&<label className="topic-select">Chart topic<select value={selected} onChange={e=>setSelected(e.target.value)}><option value="">All topics</option>{data.topics.map(t=><option key={t.key} value={t.key}>{t.key}</option>)}</select></label>}
  </div>
  {!data.topics.length?<Empty title="No topic data yet" body="Submit practice answers or finish a mock to see accuracy and timing for each topic."/>:<>
   {data.weakest.length>0&&<div className="focus-row"><span className="eyebrow">FOCUS NEXT</span>{data.weakest.map(key=>{const t=data.topics.find(x=>x.key===key)!;return <Link className="chip" key={key} to={practiceLink(t)}>{key} · {percent(t.latestAccuracy)} latest</Link>;})}</div>}
   <div className="trend-grid">
    <TrendChart title={`Weekly accuracy · ${scope}`} points={accuracy} format={v=>`${Math.round(v)}%`} max={100}/>
    <TrendChart title={`Average time per answer · ${scope}`} points={time} format={v=>`${Math.round(v)} s`}/>
   </div>
   <div className="table-scroll"><table className="topic-table">
    <caption className="sr-only">Per-topic accuracy, time and coverage, weakest first</caption>
    <thead><tr><th scope="col">Topic</th><th scope="col">Answers</th><th scope="col">Accuracy</th><th scope="col">Latest</th><th scope="col">Avg time</th><th scope="col">Seen</th><th scope="col">12-week accuracy</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
    <tbody>{rows.map(t=><tr key={t.key} className={t.key===selected?'selected':''}>
     <th scope="row"><button type="button" className="topic-name" aria-pressed={t.key===selected} onClick={()=>setSelected(t.key===selected?'':t.key)}>{t.topic}</button><small>{t.subject}</small>{t.weak&&<span className="pill weak-pill">Weak topic</span>}</th>
     <td>{t.attempts}</td><td>{percent(t.accuracy)}</td><td>{percent(t.latestAccuracy)}</td><td>{formatDuration(t.avgTimeMs)}</td><td>{t.unique} / {t.bankSize}</td>
     <td><Sparkline values={t.trend.map(w=>w.accuracy)} label={`${t.key} weekly accuracy: ${t.trend.filter(w=>w.accuracy!==null).map(w=>`${weekLabel(w.week)} ${w.accuracy}%`).join(', ')||'no recent answers'}`}/></td>
     <td><Link to={practiceLink(t)}>Practice →</Link></td>
    </tr>)}</tbody>
   </table></div>
   {data.topics.length>TABLE_PREVIEW_ROWS&&<button type="button" className="text-link" aria-expanded={showAll} onClick={()=>setShowAll(!showAll)}>{showAll?'Show the weakest 10 only':`Show all ${data.topics.length} topics`}</button>}
  </>}
 </section>;
}
