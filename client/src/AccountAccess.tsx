import {useEffect,useRef,useState,type ReactNode} from 'react';
import axios from 'axios';
import {api} from './api';
type Account={id:string;name:string;email:string};
type Status={authenticated:boolean;user?:Account|null};
const signalKey='isro-account-change';
function clearPrivateCache(){try{window.sessionStorage.clear();}catch{/* Storage may be disabled. */}}
function notifyTabs(){try{window.localStorage.setItem(signalKey,`${Date.now()}-${Math.random()}`);}catch{/* Focus revalidation remains available. */}}
export function AccountAccess({children}:{children:ReactNode}){
 const [status,setStatus]=useState<Status|null>(null),[creating,setCreating]=useState(false);
 const [name,setName]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState('');
 const requestVersion=useRef(0),[checking,setChecking]=useState(false);
 const [error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function check(){const version=++requestVersion.current;setError('');setChecking(true);try{
  const data=(await api.get('/auth/session')).data;
  if(version!==requestVersion.current)return;
  setStatus(previous=>{if(previous?.user?.id!==data.user?.id)clearPrivateCache();return data;});
 }catch{if(version===requestVersion.current){setStatus(null);setError('Cannot reach your study server. Retry after it wakes up.');}}finally{if(version===requestVersion.current)setChecking(false);}}
 useEffect(()=>{
  void check();
  const expired=()=>{requestVersion.current++;setChecking(false);clearPrivateCache();setStatus({authenticated:false});};
  const sync=(event:StorageEvent)=>{if(event.key===signalKey){expired();void check();}};
  // Cookies are shared across tabs. Revalidate when returning to a tab as well.
  const focus=()=>{void check();};
  window.addEventListener('isro:sign-in',expired);window.addEventListener('storage',sync);window.addEventListener('focus',focus);
  return()=>{window.removeEventListener('isro:sign-in',expired);window.removeEventListener('storage',sync);window.removeEventListener('focus',focus);};
 },[]);
 if(status?.authenticated&&status.user)return <><div role="status" hidden={!checking}>Checking your account…</div><div key={status.user.id} hidden={checking}>
  <div className="account-bar"><span title={status.user.email}>{status.user.name}</span><button className="button outline" disabled={busy} onClick={async()=>{setBusy(true);requestVersion.current++;try{await api.post('/auth/logout');clearPrivateCache();setStatus({authenticated:false});notifyTabs();}catch{setError('Sign-out failed. Please retry.');}finally{setBusy(false);}}}>Sign out</button></div>
  {error&&<p role="alert">{error}</p>}{children}
 </div></>;
 return <main className="account-access"><section className="card">
  <div className="eyebrow">ISRO CSE PRACTICE LAB</div><h1>{creating?'Your preparation starts here.':'Welcome back.'}</h1>
  <p>Your sessions, bookmarks and progress belong to your account.</p>
  {status?<form onSubmit={async e=>{
   e.preventDefault();requestVersion.current++;setBusy(true);setError('');
   try{const response=await api.post(creating?'/auth/register':'/auth/login',creating?{name,email,password}:{email,password});clearPrivateCache();setPassword('');setStatus(response.data);notifyTabs();}
   catch(e){setError(axios.isAxiosError(e)?e.response?.data?.error??'Unable to sign in. Please retry.':'Unable to sign in. Please retry.');}
   finally{setBusy(false);}
  }}>
   {creating&&<><label htmlFor="account-name">Name</label><input id="account-name" autoComplete="name" maxLength={80} value={name} onChange={e=>setName(e.target.value)} required disabled={busy}/></>}
   <label htmlFor="account-email">Email</label><input id="account-email" type="email" autoComplete="username" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} required disabled={busy}/>
   <label htmlFor="account-password">Password</label><input id="account-password" type="password" autoComplete={creating?'new-password':'current-password'} minLength={creating?12:1} maxLength={128} value={password} onChange={e=>setPassword(e.target.value)} required disabled={busy} aria-describedby={creating?'password-help':undefined}/>
   {creating&&<small id="password-help">Use at least 12 characters. Keep it in a password manager; email recovery is not available yet.</small>}
   <button className="button primary" disabled={busy}>{busy?'Please wait…':creating?'Create account':'Sign in'}</button>
   <button type="button" className="button outline" disabled={busy} onClick={()=>{setCreating(!creating);setPassword('');setError('');}}>{creating?'Already registered? Sign in':'New here? Create an account'}</button>
  </form>:<p role="status">Connecting to your study server…</p>}
  {error&&<div role="alert" className="alert error">{error} {!status&&<button className="text-link" onClick={check}>Retry connection</button>}</div>}
 </section></main>;
}
