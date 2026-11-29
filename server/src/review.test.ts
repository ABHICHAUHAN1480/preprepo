import {describe,expect,it} from 'vitest';
import {leitnerSchedule,reviewSummary,LEITNER_INTERVALS_DAYS,type ReviewAttempt} from './services/review.js';
import {collectAttempts} from './services/progress.js';

const DAY=86400000,start=Date.UTC(2026,0,5,9);
const at=(days:number)=>new Date(start+days*DAY);
const attempt=(id:string,days:number,correct:boolean,marked=false):ReviewAttempt=>({id,at:at(days),correct,marked});
const card=(attempts:ReviewAttempt[],id='q1')=>leitnerSchedule(attempts).cards.get(id);

describe('Leitner spaced-repetition schedule',()=>{
 it('queues a wrong answer in box 1 for the next day and ignores confident correct answers',()=>{
  const {cards}=leitnerSchedule([attempt('q1',0,false),attempt('q2',0,true)]);
  expect(cards.get('q1')).toMatchObject({box:1,lapses:1,dueAt:at(1)});
  expect(cards.has('q2')).toBe(false);
 });
 it('promotes only when a due question is recalled, using the box intervals',()=>{
  expect(card([attempt('q1',0,false),attempt('q1',1,true)])).toMatchObject({box:2,dueAt:at(1+LEITNER_INTERVALS_DAYS[1])});
  expect(card([attempt('q1',0,false),attempt('q1',1,true),attempt('q1',4,true)])).toMatchObject({box:3,dueAt:at(4+7)});
 });
 it('does not promote an early correct answer, but an early wrong answer still resets to box 1',()=>{
  expect(card([attempt('q1',0,false),attempt('q1',0.1,true)])).toMatchObject({box:1,dueAt:at(1)});
  expect(card([attempt('q1',0,false),attempt('q1',1,true),attempt('q1',2,false)])).toMatchObject({box:1,lapses:2,dueAt:at(3)});
 });
 it('treats correct-but-marked answers as low confidence',()=>{
  expect(card([attempt('q1',0,true,true)])).toMatchObject({box:1,lapses:0,dueAt:at(1)});
  expect(card([attempt('q1',0,false),attempt('q1',1,true),attempt('q1',4,true,true)])).toMatchObject({box:2,dueAt:at(4+3)});
 });
 it('graduates after recall from the last box and re-queues a later lapse',()=>{
  const ladder=[attempt('q1',0,false)];let day=0;
  for(const interval of LEITNER_INTERVALS_DAYS){day+=interval;ladder.push(attempt('q1',day,true));}
  const done=leitnerSchedule(ladder);expect(done.cards.has('q1')).toBe(false);expect(done.graduated.has('q1')).toBe(true);
  const lapsed=leitnerSchedule([...ladder,attempt('q1',day+40,false)]);
  expect(lapsed.graduated.has('q1')).toBe(false);expect(lapsed.cards.get('q1')).toMatchObject({box:1,lapses:2});
 });
 it('replays attempts in time order regardless of input order',()=>{
  const ordered=[attempt('q1',0,false),attempt('q1',1,true),attempt('q1',4,false)];
  expect(card([...ordered].reverse())).toEqual(card(ordered));
 });
});

describe('review queue summary',()=>{
 const questions=[{_id:'q1',subject:'OS',topic:'Paging',statement:'**Which** `page` is evicted?\n```c\nint x;\n```'},{_id:'q2',subject:'DBMS',topic:'SQL',statement:'Pick the join.'},{_id:'q3',subject:'CN',topic:'TCP',statement:'Window size?'}];
 it('counts due, scheduled and per-box cards, orders due items by urgency and builds a 7-day forecast',()=>{
  const attempts=[attempt('q2',0,false),attempt('q1',1,false),attempt('q3',5,false)];
  const s=reviewSummary(attempts,questions,at(3));
  expect(s).toMatchObject({due:2,scheduled:3,graduated:0,dueIds:['q2','q1']});
  expect(s.nextDueAt).toEqual(at(6));expect(s.upcoming).toEqual([at(6)]);
  expect(s.boxes[0]).toMatchObject({box:1,intervalDays:1,count:3,due:2});expect(s.boxes).toHaveLength(LEITNER_INTERVALS_DAYS.length);
  expect(s.items[1]).toMatchObject({id:'q1',subject:'OS',topic:'Paging',box:1,lapses:1});
  expect(s.items[1].statement).toBe('Which page is evicted? [code]');
 });
 it('drops retired or quarantined questions from the queue',()=>{
  const s=reviewSummary([attempt('gone',0,false),attempt('q1',0,false)],questions,at(2));
  expect(s.scheduled).toBe(1);expect(s.dueIds).toEqual(['q1']);
 });
 it('derives the queue from saved sessions, excluding drafts and active mocks, and keeps review flags',()=>{
  const sessions=[
   {kind:'practice',answers:[{questionId:'q1',selectedKey:'A',correct:true,marked:true,timeMs:5000,submittedAt:at(0)},{questionId:'q2',selectedKey:'B'}]},
   {kind:'mock',answers:[{questionId:'q3',selectedKey:'A',correct:false,submittedAt:at(0)}]},
   {kind:'mock',submittedAt:at(0),answers:[{questionId:'q2',selectedKey:'C',correct:false,submittedAt:at(0),timeMs:900}]},
  ];
  const attempts=collectAttempts(sessions);
  expect(attempts.map(a=>[a.id,a.marked,a.timeMs])).toEqual([['q1',true,5000],['q2',false,undefined]]);
  expect(reviewSummary(attempts,questions,at(2)).dueIds.sort()).toEqual(['q1','q2']);
 });
 it('reports an empty queue for a new learner',()=>{
  expect(reviewSummary([],questions,at(0))).toMatchObject({due:0,scheduled:0,graduated:0,nextDueAt:null,upcoming:[],items:[]});
 });
});
