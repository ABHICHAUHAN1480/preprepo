import {describe,expect,it} from 'vitest';
import {topicInsights,weekStart} from './services/insights.js';
import type {Attempt} from './services/progress.js';

const DAY=86400000,now=new Date('2026-03-18T12:00:00Z');// a Wednesday
const ago=(days:number)=>new Date(+now-days*DAY);
const attempt=(id:string,daysAgo:number,correct:boolean,timeMs?:number,kind:'practice'|'mock'='practice'):Attempt=>({id,at:ago(daysAgo),correct,kind,marked:false,timeMs});
const questions=[
 ...['a1','a2','a3','a4','a5','a6'].map(id=>({_id:id,subject:'OS',topic:'Paging'})),
 ...['b1','b2','b3'].map(id=>({_id:id,subject:'DBMS',topic:'SQL'})),
 {_id:'c1',subject:'CN',topic:'TCP'},
];

describe('topic insights',()=>{
 it('aligns weeks to Monday UTC',()=>{
  expect(weekStart(now).toISOString()).toBe('2026-03-16T00:00:00.000Z');
  expect(weekStart(new Date('2026-03-16T00:00:00Z')).toISOString()).toBe('2026-03-16T00:00:00.000Z');
  expect(weekStart(new Date('2026-03-15T23:59:59Z')).toISOString()).toBe('2026-03-09T00:00:00.000Z');
 });
 it('computes accuracy, latest accuracy, coverage and practice-only average time per topic',()=>{
  const r=topicInsights([attempt('b1',1,false,30000),attempt('b1',0,true,10000),attempt('b2',0,true,undefined,'mock'),attempt('zz',0,false)],questions,now);
  const sql=r.topics.find(t=>t.key==='DBMS / SQL')!;
  expect(sql).toMatchObject({attempts:3,correct:2,accuracy:67,unique:2,bankSize:3,coverage:67,firstAccuracy:50,latestAccuracy:100,avgTimeMs:20000,timedAttempts:2});
  expect(r.topics).toHaveLength(1);
 });
 it('buckets attempts into weekly trends and drops attempts older than the window',()=>{
  const r=topicInsights([attempt('a1',0,true,4000),attempt('a2',8,false,8000),attempt('a3',200,true)],questions,now,4);
  expect(r.weeks.map(w=>w.toISOString().slice(0,10))).toEqual(['2026-02-23','2026-03-02','2026-03-09','2026-03-16']);
  const paging=r.topics[0];expect(paging.attempts).toBe(3);
  expect(paging.trend.map(w=>[w.attempts,w.accuracy,w.avgTimeMs])).toEqual([[0,null,null],[0,null,null],[1,0,8000],[1,100,4000]]);
  expect(r.overall.at(-1)).toMatchObject({attempts:1,accuracy:100});
 });
 it('ranks weakest topics by smoothed latest accuracy and flags the weak-topic rule',()=>{
  const paging=['a1','a2','a3','a4','a5'].map((id,i)=>attempt(id,1,i===0));// 1/5 correct
  const sql=['b1','b2','b3'].map(id=>attempt(id,1,true));
  const r=topicInsights([...paging,...sql,attempt('c1',1,false)],questions,now);
  expect(r.topics.map(t=>t.key)).toEqual(['OS / Paging','CN / TCP','DBMS / SQL']);
  expect(r.topics[0]).toMatchObject({mastery:29,weak:true});expect(r.topics[1]).toMatchObject({mastery:33,weak:false});
  expect(r.weakest).toEqual(['OS / Paging','DBMS / SQL']);
 });
 it('returns empty topics with a full week axis for a new learner',()=>{
  const r=topicInsights([],questions,now);expect(r.topics).toEqual([]);expect(r.weeks).toHaveLength(12);expect(r.overall.every(w=>w.attempts===0&&w.accuracy===null)).toBe(true);
 });
});
