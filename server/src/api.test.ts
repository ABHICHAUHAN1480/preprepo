import { describe,it,expect } from 'vitest';
import request from 'supertest';
import { app, publicQuestion } from './app.js';

describe('API boundaries',()=>{
 it('rejects malformed filters and session settings',async()=>{const a=await request(app).get('/api/questions?difficulty=9');expect(a.status).toBe(400);const b=await request(app).post('/api/sessions').send({kind:'mock',count:0});expect(b.status).toBe(400)});
 it('does not expose answer fields in active question payloads',()=>{const q={_id:'000000000000000000000001',statement:'Actual source stem',options:[{key:'A',text:'a'},{key:'B',text:'b'}],correctKey:'B',explanation:'private',subject:'DSA',topic:'Trees'};const body=publicQuestion(q);expect(body).not.toHaveProperty('correctKey');expect(body).not.toHaveProperty('explanation')});
});
