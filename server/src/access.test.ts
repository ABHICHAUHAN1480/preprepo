import {afterEach,describe,expect,it,vi} from 'vitest';
import request from 'supertest';
import {app} from './app.js';
import {hashPassword,verifyPassword,validateDeploymentConfig,currentUser} from './access.js';
import {AuthSession,AuthRateLimit,User} from './models.js';
const origin='https://study.example.com';
const configure=()=>{vi.stubEnv('NODE_ENV','production');vi.stubEnv('CLIENT_ORIGIN',origin);};
afterEach(()=>{vi.unstubAllEnvs();vi.restoreAllMocks();});
describe('individual account security',()=>{
 it('requires an exact HTTPS production origin, without shared passwords',()=>{configure();expect(()=>validateDeploymentConfig()).not.toThrow();vi.stubEnv('CLIENT_ORIGIN','http://localhost:5173');expect(()=>validateDeploymentConfig()).toThrow();vi.stubEnv('CLIENT_ORIGIN','');expect(()=>validateDeploymentConfig()).toThrow();});
 it('salts and hashes passwords and rejects wrong passwords',async()=>{const password='long-test-password';const a=await hashPassword(password),b=await hashPassword(password);expect(a).not.toBe(b);expect(a).not.toContain(password);expect(await verifyPassword(password,a)).toBe(true);expect(await verifyPassword('wrong',a)).toBe(false);expect(await verifyPassword(password,'invalid')).toBe(false);});
 it('protects all study routes even in development',async()=>{for(const path of ['/api/export','/api/states','/api/sessions','/api/questions','/api/analytics','/api/references'])expect((await request(app).get(path)).status).toBe(401);expect((await request(app).get('/api/auth/session')).body).toEqual({required:true,authenticated:false,user:null});expect((await request(app).get('/api/health')).status).toBe(200);});
 it('authenticates backup uploads before parsing their large request body',async()=>{const r=await request(app).post('/api/restore').set('Content-Type','application/json').send('{"sessions":');expect(r.status).toBe(401);});
 it('does not accept old owner or malformed cookies',async()=>{for(const cookie of ['isro_owner=old-token','isro_session=forged-token'])expect((await request(app).get('/api/export').set('Cookie',cookie)).status).toBe(401);});
 it('checks token expiration in the query rather than relying on TTL cleanup',async()=>{const spy=vi.spyOn(AuthSession,'findOne').mockReturnValue({lean:async()=>null} as any);expect(await currentUser({headers:{cookie:`isro_session=${'a'.repeat(64)}`}} as any)).toBeNull();expect(spy.mock.calls[0][0]).toMatchObject({expiresAt:{$gt:expect.any(Date)},tokenHash:expect.any(String)});expect((spy.mock.calls[0][0] as any)?.tokenHash).not.toBe('a'.repeat(64));});
 it('rejects foreign and missing production origins',async()=>{configure();expect((await request(app).post('/api/auth/login').set('Origin','https://evil.example').send({})).status).toBe(403);expect((await request(app).post('/api/auth/register').send({})).status).toBe(403);const cors=await request(app).options('/api/auth/login').set('Origin',origin).set('Access-Control-Request-Method','POST');expect(cors.headers['access-control-allow-origin']).toBe(origin);expect(cors.headers['access-control-allow-credentials']).toBe('true');});
 it('rejects malformed account data before touching the database',async()=>{for(const body of [{name:'Person',email:'invalid',password:'long-test-password'},{name:'Person',email:'a@example.com',password:'short'},{name:'Person',email:'a@example.com',password:'long-test-password',userId:'forged'}])expect((await request(app).post('/api/auth/register').send(body)).status).toBe(400);expect((await request(app).post('/api/auth/login').send({password:'only-password'})).status).toBe(400);});
 it('issues Secure HTTP-only production cookies without exposing tokens in JSON',async()=>{
  configure();const passwordHash=await hashPassword('a-test-password-123');
  vi.spyOn(AuthRateLimit,'findOneAndUpdate').mockResolvedValue({count:1} as any);
  vi.spyOn(User,'findOne').mockReturnValue({select:async()=>({_id:'000000000000000000000001',name:'Learner',email:'learner@example.com',passwordHash})} as any);
  const create=vi.spyOn(AuthSession,'create').mockResolvedValue({} as any);
  const response=await request(app).post('/api/auth/login').set('Origin',origin).send({email:'learner@example.com',password:'a-test-password-123'});
  expect(response.status).toBe(200);const cookie=response.headers['set-cookie'][0];expect(cookie).toContain('Secure');expect(cookie).toContain('HttpOnly');expect(cookie).toContain('SameSite=Lax');expect(cookie).toContain('Path=/api');
  expect(response.body.user).toEqual({id:'000000000000000000000001',name:'Learner',email:'learner@example.com'});expect(response.body).not.toHaveProperty('token');expect(create.mock.calls[0][0]).toMatchObject({tokenHash:expect.any(String),expiresAt:expect.any(Date)});
 });

});
