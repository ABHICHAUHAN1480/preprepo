// These isolated route tests mock only the authenticated principal; real account
// and authorization behavior is covered by the MongoDB integration suite.
vi.mock('./access.js',async(importOriginal)=>({...await importOriginal<typeof import('./access.js')>(),requireUser:(_req:any,res:any,next:any)=>{res.locals.user={id:'000000000000000000000099'};next();}}));
import { describe,it,expect,vi } from 'vitest';
import request from 'supertest';
import { app, publicQuestion } from './app.js';

describe('API boundaries',()=>{
 it('rejects malformed filters and session settings',async()=>{const a=await request(app).get('/api/questions?difficulty=9');expect(a.status).toBe(400);const b=await request(app).post('/api/sessions').send({kind:'mock',count:0});expect(b.status).toBe(400)});
 it('caps request bodies at 256 KB everywhere except backup restore',async()=>{
  const login=await request(app).post('/api/auth/login').send({email:'a@example.com',password:'long-test-password',pad:'x'.repeat(300*1024)});
  expect(login.status).toBe(413);expect(login.body.error).toBe('Request body is too large');
  const backup=await request(app).post('/api/restore').set('Content-Type','application/json').send(JSON.stringify({pad:'x'.repeat(5*1024*1024+16)}));
  expect(backup.status).toBe(413);expect(backup.body.error).toContain('5 MB');
 });
 it('does not expose answer fields in active question payloads',()=>{const q={_id:'000000000000000000000001',statement:'Actual source stem',options:[{key:'A',text:'a'},{key:'B',text:'b'}],correctKey:'B',explanation:'private',subject:'DSA',topic:'Trees'};const body=publicQuestion(q);expect(body).not.toHaveProperty('correctKey');expect(body).not.toHaveProperty('explanation')});
});
