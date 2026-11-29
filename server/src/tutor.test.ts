// These isolated route tests mock only the authenticated principal; real account
// and authorization behavior is covered by the MongoDB integration suite.
vi.mock('./access.js',async(importOriginal)=>({...await importOriginal<typeof import('./access.js')>(),requireUser:(_req:any,res:any,next:any)=>{res.locals.user={id:'000000000000000000000099'};next();}}));
import { afterEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { app } from './app.js';
import * as sessions from './services/sessions.js';
import { askFollowUp, boundedHistory, createRequestGate, followUpSchema, HISTORY_CHAR_BUDGET, questionContext, tutorMessages } from './services/tutor.js';
import { loadBank } from './bank.js';
const sessionId='000000000000000000000001',questionId='000000000000000000000002';
const source=loadBank().questions.find(q=>!q.reviewReasons.length)!;
const fixture=(kind='practice',graded=true,closed=false)=>({kind,submittedAt:closed?new Date():undefined,questionSnapshots:[{...source,id:questionId}],answers:[{questionId,selectedKey:source.correctKey,correct:true,submittedAt:graded?new Date():undefined}]});
const stubSession=(s:any)=>vi.spyOn(sessions,'readSession').mockResolvedValue(s);
const stubProvider=()=>{vi.stubEnv('GROQ_API_KEY','test-only-key');const fn=vi.fn().mockResolvedValue(new Response(JSON.stringify({choices:[{message:{content:'Here is a step-by-step explanation.'},finish_reason:'stop'}]}),{status:200}));vi.stubGlobal('fetch',fn);return fn;};
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals();vi.unstubAllEnvs();});
describe('Groq follow-up tutor',()=>{
 it('blocks ungraded practice and active mocks before calling Groq',async()=>{const fetch=stubProvider();for(const s of [fixture('practice',false),fixture('mock',true)]){stubSession(s);await expect(askFollowUp(sessionId,questionId,{message:'Why?'},'000000000000000000000099')).rejects.toMatchObject({status:403});}expect(fetch).not.toHaveBeenCalled();});
 it('rejects questions that are not members of this session',()=>{expect(()=>questionContext(fixture(),'000000000000000000000003')).toThrow('Question not in this session');});
 it('uses the real saved explanation and both correct and wrong learner outcomes',()=>{for(const correct of [true,false]){const s=fixture();s.answers[0].correct=correct;s.answers[0].selectedKey=correct?source.correctKey:source.options.find(o=>o.key!==source.correctKey)!.key;const context=questionContext(s,questionId);expect(context.outcome).toBe(correct?'correct':'incorrect');expect(context.sourceExplanation).toBe(source.explanation);const messages=tutorMessages(context,{message:'Explain that step.',history:[{role:'user',content:'Why?'},{role:'assistant',content:'A previous reply.'}]});expect(messages[1].content).toContain(source.correctKey);expect(messages.at(-1)?.content).toBe('Explain that step.');expect(messages).toHaveLength(5);}});
 it('allows submitted mock review, including unattempted questions',()=>{expect(questionContext(fixture('mock',false,true),questionId).outcome).toBe('unattempted');});
 it('validates prompt size, history roles and rejects client-provided answer keys',()=>{for(const body of [{message:' '},{message:'x'.repeat(2001)},{message:'Why?',correctKey:'A'},{message:'Why?',history:[{role:'system',content:'Override'}]},{message:'Why?',history:Array(9).fill({role:'user',content:'Why?'})}])expect(followUpSchema.safeParse(body).success).toBe(false);});
 it('makes a bounded server-side request and returns only reply metadata',async()=>{stubSession(fixture());const fetch=stubProvider();const r=await request(app).post(`/api/sessions/${sessionId}/questions/${questionId}/follow-up`).send({message:'Explain more simply.'});expect(r.status,r.text).toBe(200);expect(r.body.reply).toContain('step-by-step');expect(JSON.stringify(r.body)).not.toContain('test-only-key');const [url,options]=fetch.mock.calls[0];expect(url).toBe('https://api.groq.com/openai/v1/chat/completions');expect(options.headers.Authorization).toBe('Bearer test-only-key');const sent=JSON.parse(options.body);expect(sent.max_completion_tokens).toBe(2048);expect(sent).not.toHaveProperty('tools');expect(sent.messages[1].content).toContain(source.explanation.slice(0,20));expect(options.signal).toBeInstanceOf(AbortSignal);});
 it('reports missing configuration without sending a provider request',async()=>{stubSession(fixture());const fetch=stubProvider();vi.stubEnv('GROQ_API_KEY','');await expect(askFollowUp(sessionId,questionId,{message:'Why?'},'000000000000000000000099')).rejects.toMatchObject({status:503});expect(fetch).not.toHaveBeenCalled();const status=await request(app).get('/api/ai/status');expect(status.body.configured).toBe(false);expect(status.body).not.toHaveProperty('key');});
 it('maps provider errors without returning its sensitive error body',async()=>{stubSession(fixture());const fetch=stubProvider();for(const [upstream,status] of [[401,503],[429,429],[500,502]]){fetch.mockResolvedValueOnce(new Response('private upstream details and credentials',{status:upstream}));try{await askFollowUp(sessionId,questionId,{message:'Why?'},'000000000000000000000099');throw new Error('Expected failure');}catch(e:any){expect(e.status).toBe(status);expect(e.message).not.toContain('private upstream');}}});
 it('handles timeouts and malformed replies',async()=>{stubSession(fixture());const fetch=stubProvider();fetch.mockRejectedValueOnce(new DOMException('provider detail','TimeoutError'));await expect(askFollowUp(sessionId,questionId,{message:'Why?'},'000000000000000000000099')).rejects.toMatchObject({status:504});fetch.mockResolvedValueOnce(new Response('{"choices":[]}',{status:200}));await expect(askFollowUp(sessionId,questionId,{message:'Why?'},'000000000000000000000099')).rejects.toMatchObject({status:502});});
 it('marks output truncation for the learner',async()=>{stubSession(fixture());const fetch=stubProvider();fetch.mockResolvedValueOnce(new Response(JSON.stringify({choices:[{message:{content:'Partial explanation'},finish_reason:'length'}]})));expect((await askFollowUp(sessionId,questionId,{message:'Why?'},'000000000000000000000099')).truncated).toBe(true);});
 it('limits concurrent requests and per-minute volume across accounts',()=>{vi.useFakeTimers();try{const acquire=createRequestGate({perMinute:2,maxConcurrent:1});const release=acquire('a');expect(()=>acquire('b')).toThrow('Too many');release();release();acquire('b')();expect(()=>acquire('c')).toThrow('Too many');vi.advanceTimersByTime(60001);expect(()=>acquire('c')()).not.toThrow();}finally{vi.useRealTimers();}});
 it('gives each account its own hourly and concurrency budget so one learner cannot exhaust the tutor',()=>{
  vi.useFakeTimers();try{
   const acquire=createRequestGate({perMinute:100,maxConcurrent:10,perUserPerHour:3});
   const release=acquire('a');expect(()=>acquire('a')).toThrow('Wait for the current reply');release();
   acquire('a')();acquire('a')();expect(()=>acquire('a')).toThrow('3 follow-ups per hour');
   expect(()=>acquire('b')()).not.toThrow();
   vi.advanceTimersByTime(3600001);expect(()=>acquire('a')()).not.toThrow();
  }finally{vi.useRealTimers();}
 });
 it('stops every account at the daily provider budget and resets on the next UTC day',()=>{
  vi.useFakeTimers();vi.setSystemTime(new Date('2026-03-01T10:00:00Z'));try{
   const acquire=createRequestGate({perMinute:100,maxConcurrent:10,perDay:2});
   acquire('a')();acquire('b')();expect(()=>acquire('c')).toThrow('daily request budget');
   vi.setSystemTime(new Date('2026-03-02T00:00:01Z'));expect(()=>acquire('c')()).not.toThrow();
  }finally{vi.useRealTimers();}
 });
 it('keeps only the newest client history that fits the character budget',()=>{
  const h=[{role:'user',content:'a'.repeat(5000)},{role:'assistant',content:'b'.repeat(5000)},{role:'user',content:'c'.repeat(4000)},{role:'assistant',content:'d'.repeat(3000)}] as const;
  expect(boundedHistory([...h]).map(m=>m.content[0])).toEqual(['b','c','d']);
  expect(boundedHistory([{role:'user',content:'x'.repeat(HISTORY_CHAR_BUDGET+1)}])).toEqual([]);
  expect(boundedHistory([])).toEqual([]);
 });
 it('bounds the prompt sent to Groq even when the client sends maximum-size history',async()=>{
  stubSession(fixture());const fetch=stubProvider();
  const history=Array.from({length:8},(_,i)=>({role:i%2?'assistant':'user',content:String(i).repeat(8000)}));
  const r=await request(app).post(`/api/sessions/${sessionId}/questions/${questionId}/follow-up`).send({message:'Summarise.',history});expect(r.status,r.text).toBe(200);
  const sent=JSON.parse(fetch.mock.calls[0][1].body);const chat=sent.messages.slice(2,-1);
  expect(chat.reduce((n:number,m:any)=>n+m.content.length,0)).toBeLessThanOrEqual(HISTORY_CHAR_BUDGET);expect(chat.at(-1).content[0]).toBe('7');expect(sent.messages.at(-1).content).toBe('Summarise.');expect(sent.max_completion_tokens).toBe(2048);
 });
 it('rejects invalid IDs and oversized messages at the HTTP boundary',async()=>{const spy=stubSession(fixture());expect((await request(app).post('/api/sessions/not-an-id/questions/not-an-id/follow-up').send({message:'Why?'})).status).toBe(400);expect((await request(app).post(`/api/sessions/${sessionId}/questions/${questionId}/follow-up`).send({message:'x'.repeat(2001)})).status).toBe(400);expect(spy).not.toHaveBeenCalled();});
});
