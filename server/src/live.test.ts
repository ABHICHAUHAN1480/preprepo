import './env.js';
import { afterAll, beforeAll, beforeEach, describe, expect, inject, it } from 'vitest';
import request from 'supertest';
import type { Server } from 'node:http';
import { Types } from 'mongoose';
import { app } from './app.js';
import { Question, QuestionState, Session, User, AuthSession, AuthRateLimit } from './models.js';
import { snapshot } from './services/sessions.js';
import { loadBank } from './bank.js';
import { syncBank } from './import.js';
import { connectTestDatabase,seedTestDatabase,dropTestDatabase,clearTestProgress,newTestDatabase,testDatabaseUri } from './test-database.js';
const databaseUri=testDatabaseUri(inject('mongoUri'));
const live=Boolean(databaseUri);
let api:ReturnType<typeof request.agent>;let server:Server;let userId:string;let databaseConnected=false;
const create=async(kind='practice',extra:any={})=>{const r=await api.post('/api/sessions').send({kind,mode:'mixed',count:2,durationMinutes:30,...extra});expect(r.status,r.text).toBe(201);return r.body.id as string;};
const view=async(id:string)=>(await api.get(`/api/sessions/${id}`)).body;
const answer=async(id:string,qid:string,selectedKey:string|null,submit=false)=>api.patch(`/api/sessions/${id}/answers/${qid}`).send({selectedKey,submit});

describe.skipIf(!live)('isolated MongoDB regression workflows',()=>{
 beforeAll(async()=>{await connectTestDatabase(newTestDatabase(),databaseUri);databaseConnected=true;await seedTestDatabase();server=await new Promise<Server>(resolve=>{const listening=app.listen(0,'127.0.0.1',()=>resolve(listening));});await Promise.all([User.init(),AuthSession.init(),AuthRateLimit.init()]);api=request.agent(server)},30000);
 beforeEach(async()=>{await clearTestProgress();await Promise.all([User.deleteMany({}),AuthSession.deleteMany({}),AuthRateLimit.deleteMany({})]);api=request.agent(server);const r=await api.post('/api/auth/register').send({name:'Test learner',email:'learner@example.com',password:'a-test-password-123'});expect(r.status,r.text).toBe(201);userId=r.body.user.id;});
 afterAll(async()=>{if(server){server.closeAllConnections();await new Promise<void>((resolve,reject)=>server.close(e=>e?reject(e):resolve()));}if(databaseConnected)await dropTestDatabase()},30000);
 it('re-imports idempotently and updates quarantined records without deleting history',async()=>{const bank=loadBank();const n=await Question.countDocuments();const q=await Question.findOne({reviewReasons:{$size:0}});const id=q!.id;await syncBank(bank);await syncBank(bank);expect(await Question.countDocuments()).toBe(n);expect((await Question.findOne({sourceId:q!.sourceId}))!.id).toBe(id);expect(await Question.countDocuments({'reviewReasons.0':{$exists:true}})).toBe(bank.manualReview.length)},20000);
 it('grades an actual source question once even with concurrent submissions',async()=>{const id=await create();const s=await view(id),q=s.questions[0],record=await Question.findById(q.id);expect(q).not.toHaveProperty('correctKey');const responses=await Promise.all([answer(id,q.id,record!.correctKey,true),answer(id,q.id,record!.correctKey,true)]);expect(responses.map(r=>r.status).sort()).toEqual([200,409]);const restored=await view(id);expect(restored.answers[0].correct).toBe(true);expect(restored.questions[0].explanation).toBeTruthy();const stats=await api.get('/api/analytics');expect(stats.body.totalAttempts).toBe(1)});
 it('saves drafts, clears choices, marks review, and resumes the same position',async()=>{const id=await create();const s=await view(id);await answer(id,s.questions[0].id,'A');await api.patch(`/api/sessions/${id}/answers/${s.questions[0].id}`).send({marked:true});await api.patch(`/api/sessions/${id}/position`).send({index:1});let restored=await view(id);expect(restored.currentIndex).toBe(1);expect(restored.answers[0]).toMatchObject({selectedKey:'A',marked:true});await answer(id,s.questions[0].id,null);restored=await view(id);expect(restored.answers[0].selectedKey).toBeFalsy()});
 it('returns a read-only completed practice review including unanswered questions',async()=>{const id=await create();expect((await api.post(`/api/sessions/${id}/finish`)).status).toBe(200);const s=await view(id);expect(s.submittedAt).toBeTruthy();expect(s.questions[0].explanation).toBeTruthy();expect((await answer(id,s.questions[0].id,'A',true)).status).toBe(409)});
 it('keeps mock answers confidential in session, discovery, and active backup payloads',async()=>{const id=await create('mock');const s=await view(id);expect(JSON.stringify(s)).not.toContain('correctKey');await answer(id,s.questions[0].id,'B');const backup=await api.get('/api/export');expect(JSON.stringify(backup.body.sessions)).not.toContain('correctKey');expect(JSON.stringify(backup.body.sessions)).not.toContain('explanation');const discovery=await api.get('/api/questions');expect(JSON.stringify(discovery.body)).not.toContain('correctKey');expect((await answer(id,s.questions[0].id,'B',true)).status).toBe(400)});
 it('scores correct, incorrect, and unattempted questions and freezes submitted results',async()=>{const id=await create('mock',{count:3,incorrect:-1/3});const s=await view(id);const q1=await Question.findById(s.questions[0].id),q2=await Question.findById(s.questions[1].id);await answer(id,q1!.id,q1!.correctKey);await answer(id,q2!.id,q2!.correctKey==='A'?'B':'A');expect((await api.post(`/api/sessions/${id}/submit`)).status).toBe(200);const first=await api.get(`/api/results/${id}`);expect(first.body).toMatchObject({correct:1,incorrect:1,unattempted:1,maxScore:3});expect(first.body.score).toBeCloseTo(2/3);const original={correctKey:q1!.correctKey,explanation:q1!.explanation};try{await Question.updateOne({_id:q1!._id},{$set:{correctKey:original.correctKey==='A'?'B':'A',explanation:'Changed after submission'}});const second=await api.get(`/api/results/${id}`);expect(second.body).toEqual(first.body);}finally{await Question.updateOne({_id:q1!._id},{$set:original});}expect((await api.post(`/api/sessions/${id}/submit`)).status).toBe(409)});
 it('prevents stale answer writes from changing a concurrently submitted score',async()=>{const id=await create('mock');const s=await view(id);const [save,submit]=await Promise.all([answer(id,s.questions[0].id,'A'),api.post(`/api/sessions/${id}/submit`)]);expect([200,409]).toContain(save.status);expect(submit.status).toBe(200);const result=await api.get(`/api/results/${id}`);const stored=await Session.findById(id);expect(result.body.score).toBe(stored!.score);expect(result.body.questions[0].selectedKey??null).toBe(stored!.answers[0].selectedKey??null);expect((await answer(id,s.questions[0].id,'D')).status).toBe(409)});
 it('enforces expiration on a late save and caps recorded time at the deadline',async()=>{const id=await create('mock');const s=await view(id);const start=new Date(Date.now()-120000),deadline=new Date(+start+60000);await Session.updateOne({_id:id},{$set:{startedAt:start,deadline}});expect((await answer(id,s.questions[0].id,'A')).status).toBe(409);const r=await api.get(`/api/results/${id}`);expect(r.status).toBe(200);expect(r.body.timeTakenMs).toBe(60000);expect(r.body.unattempted).toBe(2);expect(new Date(r.body.submittedAt).getTime()).toBe(+deadline)});
 it('runs all discovery modes with consistent eligible counts and scope',async()=>{const q=await Question.findOne({reviewReasons:{$size:0}});for(const mode of ['subject','topic','mixed','quick','difficulty']){const id=await create('practice',{mode,subject:q!.subject,topic:q!.topic,difficulty:q!.difficulty,count:1});expect((await view(id)).questions).toHaveLength(1);}await QuestionState.create({userId,questionId:q!._id,bookmarked:true,note:'Saved note'});const bookmarked=await api.get('/api/eligible?mode=bookmarked');expect(bookmarked.body.count).toBe(1);const bid=await create('practice',{mode:'bookmarked',count:1});await answer(bid,q!.id,q!.correctKey==='A'?'B':'A',true);expect((await api.get('/api/eligible?mode=incorrect')).body.count).toBe(1);expect((await api.get('/api/eligible?mode=revision')).body.count).toBe(1);const total=(await api.get('/api/eligible')).body.count;expect((await api.get('/api/eligible?mode=unanswered')).body.count).toBe(total-1);expect((await api.get('/api/states')).body[0].note).toBe('Saved note')});
 it('requires five distinct questions for weak-topic evidence and includes unseen topic questions',async()=>{const groups=await Question.aggregate([{$match:{reviewReasons:{$size:0}}},{$group:{_id:{subject:'$subject',topic:'$topic'},ids:{$push:'$_id'},count:{$sum:1}}},{$match:{count:{$gte:6}}}]);const g=groups[0];const qs=await Question.find({_id:{$in:g.ids.slice(0,5)}}).lean();for(let i=0;i<5;i++)await Session.create({userId,kind:'practice',questionIds:[qs[0]._id],questionSnapshots:[snapshot(qs[0])],answers:[{questionId:qs[0]._id,selectedKey:'A',correct:false,submittedAt:new Date()}]});expect((await api.get('/api/eligible?mode=weak')).body.count).toBe(0);for(const q of qs.slice(1))await Session.create({userId,kind:'practice',questionIds:[q._id],questionSnapshots:[snapshot(q)],answers:[{questionId:q._id,selectedKey:'A',correct:false,submittedAt:new Date()}]});const weak=await api.get('/api/eligible?mode=weak');expect(weak.body.count).toBe(g.count);const stat=await api.get('/api/analytics');expect(stat.body.weakTopics[0].attempted).toBe(5)});
 it('limits retry-incorrect to the selected mock',async()=>{const id=await create('mock');const s=await view(id),q=await Question.findById(s.questions[0].id);await answer(id,q!.id,q!.correctKey==='A'?'B':'A');await api.post(`/api/sessions/${id}/submit`);const count=await api.get(`/api/eligible?mode=incorrect&fromSession=${id}`);expect(count.body.count).toBe(1);const retry=await create('practice',{mode:'incorrect',fromSession:id,count:1});expect((await view(retry)).questions[0].id).toBe(q!.id)});
 it('restores into an empty test progress collection and preserves shuffle, position, snapshots and bookmarks',async()=>{const id=await create('mock',{shuffle:true});const s=await view(id);await answer(id,s.questions[0].id,'A');await api.patch(`/api/sessions/${id}/position`).send({index:1});await api.put(`/api/states/${s.questions[0].id}`).send({bookmarked:true,note:'Remember the units'});const backup=(await api.get('/api/export')).body;await clearTestProgress();const restore=await api.post('/api/restore').send(backup);expect(restore.status,restore.text).toBe(200);expect(restore.body.restoredSessions).toBe(1);const restoredId=(await api.get('/api/sessions?kind=mock')).body[0].id;const restored=await view(restoredId);expect(restored.currentIndex).toBe(1);expect(restored.questions[0].options).toEqual(s.questions[0].options);expect(restored.answers[0].selectedKey).toBe('A');expect((await api.get('/api/states')).body[0].note).toBe('Remember the units');const repeat=await api.post('/api/restore').send({...backup,padding:'x'.repeat(400*1024)});expect(repeat.status,repeat.text).toBe(200);expect(repeat.body.restoredSessions).toBe(0)});
 it('rejects malformed backups before any progress is written',async()=>{const id=await create('mock');const backup=(await api.get('/api/export')).body;backup.states=[{questionId:backup.sessions[0].questionIds[0],bookmarked:true}];backup.sessions[0].answers.push(backup.sessions[0].answers[0]);expect((await api.post('/api/restore').send(backup)).status).toBe(400);expect(await QuestionState.countDocuments()).toBe(0);delete backup.sessions[0].deadline;expect((await api.post('/api/restore').send(backup)).status).toBe(400)});
 it('validates pagination, JSON, and private-app origin boundaries',async()=>{expect((await api.get('/api/questions?page=1.5')).status).toBe(400);expect((await api.post('/api/sessions').set('Content-Type','application/json').send('{')).status).toBe(400);expect((await api.get('/api/export').set('Host','evil.example')).status).toBe(403);expect((await api.post('/api/restore').set('Origin','https://evil.example').send({})).status).toBe(403)});
 it('registers separate identities, normalizes email, and stores only password hashes and hashed tokens',async()=>{
  const duplicate=await api.post('/api/auth/register').send({name:'Other',email:' LEARNER@EXAMPLE.COM ',password:'another-password-123'});expect(duplicate.status).toBe(409);
  const user=await User.findById(userId).select('+passwordHash');expect(user!.passwordHash).toMatch(/^scrypt-v1:/);expect(user!.passwordHash).not.toContain('a-test-password-123');
  const other=request.agent(server);const signup=await other.post('/api/auth/register').send({name:'Second',email:'second@example.com',password:'second-password-123'});expect(signup.status).toBe(201);expect(signup.body.user.id).not.toBe(userId);expect(signup.body).not.toHaveProperty('passwordHash');
  const cookie=signup.headers['set-cookie'][0];expect(cookie).toContain('HttpOnly');expect(cookie).toContain('SameSite=Lax');expect(cookie).toContain('Path=/api');
  const token=cookie.split(';')[0].split('=')[1];expect(await AuthSession.exists({tokenHash:token})).toBeNull();expect((await other.get('/api/auth/session')).body.user.email).toBe('second@example.com');
 });
 it('signs in, rejects bad credentials, revokes logout cookies, and enforces expiry',async()=>{
  const client=request.agent(server);expect((await client.post('/api/auth/login').send({email:'learner@example.com',password:'bad-password'})).status).toBe(401);
  expect((await client.post('/api/auth/login').send({email:'missing@example.com',password:'bad-password'})).body.error).toBe('Email or password is incorrect');
  const login=await client.post('/api/auth/login').send({email:'LEARNER@example.com',password:'a-test-password-123'});expect(login.status).toBe(200);const cookie=login.headers['set-cookie'][0].split(';')[0];
  expect((await client.get('/api/states')).status).toBe(200);expect((await client.post('/api/auth/logout')).status).toBe(200);expect((await request(server).get('/api/states').set('Cookie',cookie)).status).toBe(401);
  await AuthSession.updateMany({userId},{$set:{expiresAt:new Date(Date.now()-1000)}});expect((await api.get('/api/export')).status).toBe(401);
 });
 it('blocks another account from reading, grading, finishing, retrying or tutoring a session',async()=>{
  const id=await create();const s=await view(id),qid=s.questions[0].id;const other=request.agent(server);await other.post('/api/auth/register').send({name:'Second',email:'second@example.com',password:'second-password-123'});
  for(const path of [`/api/sessions/${id}`,`/api/results/${id}`,`/api/eligible?mode=incorrect&fromSession=${id}`])expect((await other.get(path)).status,path).toBe(404);
  expect((await other.patch(`/api/sessions/${id}/answers/${qid}`).send({selectedKey:'A',submit:true})).status).toBe(404);
  expect((await other.patch(`/api/sessions/${id}/position`).send({index:1})).status).toBe(404);
  for(const endpoint of ['finish','submit'])expect((await other.post(`/api/sessions/${id}/${endpoint}`)).status).toBe(404);
  expect((await other.post(`/api/sessions/${id}/questions/${qid}/follow-up`).send({message:'Explain'})).status).toBe(404);
  expect((await view(id)).submittedAt).toBeFalsy();expect((await other.get('/api/sessions')).body).toEqual([]);expect((await other.get('/api/export')).body.sessions).toEqual([]);
 });
 it('isolates notes, bookmarks, analytics, and history filters while sharing the bank',async()=>{
  const id=await create();const s=await view(id),q=await Question.findById(s.questions[0].id);await answer(id,q!.id,q!.correctKey==='A'?'B':'A',true);await api.put(`/api/states/${q!.id}`).send({bookmarked:true,note:'My private note'});
  const other=request.agent(server);await other.post('/api/auth/register').send({name:'Second',email:'second@example.com',password:'second-password-123'});
  expect((await other.get('/api/analytics')).body).toMatchObject({uniqueAttempted:0,totalAttempts:0,bookmarks:0});expect((await api.get('/api/analytics')).body.uniqueAttempted).toBe(1);
  for(const mode of ['bookmarked','incorrect','revision','weak'])expect((await other.get(`/api/eligible?mode=${mode}`)).body.count).toBe(0);
  expect((await other.get('/api/eligible?mode=unanswered')).body.count).toBe((await api.get('/api/eligible')).body.count);
  expect((await other.put(`/api/states/${q!.id}`).send({bookmarked:true,note:'Second private note'})).status).toBe(200);expect((await api.get('/api/states')).body[0].note).toBe('My private note');expect((await other.get('/api/states')).body[0].note).toBe('Second private note');
 });
 it('restores supplied backups only into the current account without changing the original',async()=>{
  const id=await create('mock',{shuffle:true});const s=await view(id);await api.put(`/api/states/${s.questions[0].id}`).send({note:'Original'});const backup=(await api.get('/api/export')).body;
  const other=request.agent(server);const r=await other.post('/api/auth/register').send({name:'Second',email:'second@example.com',password:'second-password-123'});const otherId=r.body.user.id;
  backup.sessions[0].userId=userId;backup.states[0].userId=userId;backup.states[0].note='Restored copy';expect((await other.post('/api/restore').send(backup)).body.restoredSessions).toBe(1);
  const copied=(await other.get('/api/sessions?kind=mock')).body[0];expect(copied.id).not.toBe(id);expect(String((await Session.findById(copied.id))!.userId)).toBe(otherId);expect((await other.get(`/api/sessions/${copied.id}`)).body.questions[0].options).toEqual(s.questions[0].options);
  expect((await api.get('/api/states')).body[0].note).toBe('Original');expect((await other.post('/api/restore').send(backup)).body.restoredSessions).toBe(0);expect((await api.get('/api/sessions?kind=mock')).body).toHaveLength(1);
 });
 it('keeps legacy progress hidden until an operator assigns it explicitly and idempotently',async()=>{
  const q=await Question.findOne({reviewReasons:{$size:0}});const legacy=await Session.collection.insertOne({kind:'practice',questionIds:[q!._id],questionSnapshots:[snapshot(q!.toObject())],answers:[{questionId:q!._id}],startedAt:new Date()});
  await QuestionState.collection.insertOne({questionId:q!._id,note:'Old personal note',bookmarked:true});
  expect((await api.get(`/api/sessions/${legacy.insertedId}`)).status).toBe(404);expect((await api.get('/api/states')).body).toEqual([]);
  const {assignLegacyProgress}=await import('./account-migration.js');expect(await assignLegacyProgress('learner@example.com')).toEqual({sessions:1,states:1});expect(await assignLegacyProgress('learner@example.com')).toEqual({sessions:0,states:0});
  expect((await api.get(`/api/sessions/${legacy.insertedId}`)).status).toBe(200);expect((await api.get('/api/states')).body[0].note).toBe('Old personal note');
 });
 it('removes the legacy global bookmark uniqueness constraint while preserving records',async()=>{
  await QuestionState.collection.createIndex({questionId:1},{unique:true});const {prepareAccountIndexes}=await import('./account-migration.js');await prepareAccountIndexes();
  const indexes=await QuestionState.collection.indexes();expect(indexes.some(x=>x.name==='questionId_1')).toBe(false);expect(indexes.some(x=>x.name==='userId_1_questionId_1'&&x.unique)).toBe(true);
 });
 it('keeps history and analytics available when one expired legacy mock cannot be finalized',async()=>{
  const missing=new Types.ObjectId(),past=(ms:number)=>new Date(Date.now()-ms);
  await Session.create({userId,kind:'mock',questionIds:[missing],answers:[{questionId:missing}],startedAt:past(120000),deadline:past(60000),settings:{correct:1,incorrect:0}});
  const healthy=await create('mock');await Session.updateOne({_id:healthy},{$set:{startedAt:past(120000),deadline:past(60000)}});
  expect((await api.get('/api/analytics')).status).toBe(200);
  expect((await api.get('/api/sessions?kind=mock')).status).toBe(200);
  expect((await Session.findById(healthy))!.submittedAt).toBeTruthy();
 });
 it('schedules missed questions for spaced review, serves them when due and promotes recalled answers',async()=>{
  const id=await create();const s=await view(id);const q=await Question.findById(s.questions[0].id);
  await answer(id,q!.id,q!.correctKey==='A'?'B':'A',true);
  let queue=(await api.get('/api/review')).body;
  expect(queue).toMatchObject({due:0,scheduled:1,graduated:0});expect(queue).not.toHaveProperty('dueIds');
  expect(new Date(queue.nextDueAt).getTime()).toBeGreaterThan(Date.now()+23*3600000);
  expect((await api.get('/api/eligible?mode=review')).body.count).toBe(0);
  expect((await api.post('/api/sessions').send({kind:'practice',mode:'review',count:1})).status).toBe(409);
  await Session.updateOne({_id:id},{$set:{'answers.0.submittedAt':new Date(Date.now()-2*86400000)}});
  queue=(await api.get('/api/review')).body;
  expect(queue).toMatchObject({due:1,scheduled:1});expect(queue.items[0]).toMatchObject({id:q!.id,box:1,lapses:1,subject:q!.subject});
  expect((await api.get('/api/eligible?mode=review')).body.count).toBe(1);
  const other=request.agent(server);await other.post('/api/auth/register').send({name:'Second',email:'second@example.com',password:'second-password-123'});
  expect((await other.get('/api/review')).body).toMatchObject({due:0,scheduled:0});expect((await other.get('/api/eligible?mode=review')).body.count).toBe(0);
  const review=await create('practice',{mode:'review',count:1});const r=await view(review);
  expect(r.mode).toBe('review');expect(r.questions.map((x:any)=>x.id)).toEqual([q!.id]);
  expect((await answer(review,q!.id,q!.correctKey,true)).status).toBe(200);
  queue=(await api.get('/api/review')).body;expect(queue).toMatchObject({due:0,scheduled:1});expect(queue.boxes[1]).toMatchObject({box:2,count:1});
  expect((await api.get('/api/analytics')).body.review).toMatchObject({due:0,scheduled:1,graduated:0});
  expect((await api.post('/api/sessions').send({kind:'mock',mode:'review',count:1})).status).toBe(400);
 });
 it('reports topic accuracy and practice time for the signed-in learner only',async()=>{
  const id=await create();const s=await view(id);const [q1,q2]=await Promise.all(s.questions.map((x:any)=>Question.findById(x.id)));
  await api.patch(`/api/sessions/${id}/answers/${q1!.id}`).send({selectedKey:q1!.correctKey,submit:true,timeMs:12000});
  await api.patch(`/api/sessions/${id}/answers/${q2!.id}`).send({selectedKey:q2!.correctKey==='A'?'B':'A',submit:true,timeMs:30000});
  const r=(await api.get('/api/analytics/topics')).body;
  expect(r.topics.reduce((n:number,t:any)=>n+t.attempts,0)).toBe(2);expect(r.weeks).toHaveLength(12);
  expect(r.overall.at(-1)).toMatchObject({attempts:2,accuracy:50,avgTimeMs:21000});
  const row=r.topics.find((t:any)=>t.subject===q1!.subject&&t.topic===q1!.topic);expect(row.bankSize).toBeGreaterThanOrEqual(row.unique);
  const other=request.agent(server);await other.post('/api/auth/register').send({name:'Second',email:'second@example.com',password:'second-password-123'});
  expect((await other.get('/api/analytics/topics')).body.topics).toEqual([]);
 });
 it('rate-limits account attempts with a database-backed window',async()=>{
  const row=await AuthRateLimit.findOne();await AuthRateLimit.updateOne({_id:row!._id},{$set:{count:30}});
  const limited=await request(server).post('/api/auth/login').send({email:'learner@example.com',password:'a-test-password-123'});expect(limited.status).toBe(429);expect(Number(limited.headers['retry-after'])).toBeGreaterThan(0);
 });

});
