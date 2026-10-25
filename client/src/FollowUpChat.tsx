import { useEffect, useId, useRef, useState } from 'react';
import axios from 'axios';
import { MessageCircle, Send, Trash2 } from 'lucide-react';
import { StudyMarkdown } from './StudyMarkdown';

type Message={role:'user'|'assistant';content:string};
import {api as client} from './api';
function savedMessages(key:string):Message[]{
 try{const value=JSON.parse(sessionStorage.getItem(key)??'[]');return Array.isArray(value)?value.filter(m=>m&&['user','assistant'].includes(m.role)&&typeof m.content==='string'&&m.content.length<=8000).slice(-20):[];}catch{return [];}
}
export function FollowUpChat({sessionId,questionId}:{sessionId:string;questionId:string}){
 const [open,setOpen]=useState(false);
 return <section className="follow-up"><button type="button" className="button outline" aria-expanded={open} onClick={()=>setOpen(!open)}><MessageCircle size={17}/>{open?'Hide follow-up chat':'Ask a follow-up'}</button>{open&&<ChatPanel key={`${sessionId}:${questionId}`} sessionId={sessionId} questionId={questionId}/>}</section>;
}
function ChatPanel({sessionId,questionId}:{sessionId:string;questionId:string}){
 const storageKey=`isro-follow-up:${sessionId}:${questionId}`;
 const [messages,setMessages]=useState<Message[]>(()=>savedMessages(storageKey));
 const [draft,setDraft]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const [configured,setConfigured]=useState<boolean|null>(null),[statusError,setStatusError]=useState(''),[retryStatus,setRetryStatus]=useState(0);
 const [storageError,setStorageError]=useState(false),[truncated,setTruncated]=useState(false);
 const request=useRef<AbortController|null>(null),lock=useRef(false),input=useRef<HTMLTextAreaElement>(null);const inputId=useId();
 useEffect(()=>{const controller=new AbortController();setConfigured(null);setStatusError('');client.get('/ai/status',{signal:controller.signal}).then(r=>setConfigured(r.data.configured)).catch(e=>{if(!controller.signal.aborted)setStatusError('Cannot check chat availability. Please retry.');});return()=>{controller.abort();request.current?.abort();};},[retryStatus]);
 useEffect(()=>{try{if(messages.length)sessionStorage.setItem(storageKey,JSON.stringify(messages));else sessionStorage.removeItem(storageKey);setStorageError(false);}catch{setStorageError(true);}},[messages,storageKey]);
 async function send(){
  const message=draft.trim();if(!message||!configured||lock.current)return;
  lock.current=true;setBusy(true);setError('');setTruncated(false);
  const controller=new AbortController();request.current=controller;
  try{
   const r=await client.post<{reply:string;truncated:boolean}>(`/sessions/${sessionId}/questions/${questionId}/follow-up`,{message,history:messages.slice(-8)},{signal:controller.signal});
   if(controller.signal.aborted)return;
   setMessages(old=>[...old,{role:'user',content:message},{role:'assistant',content:r.data.reply}].slice(-20) as Message[]);setDraft('');setTruncated(r.data.truncated);input.current?.focus();
  }catch(e){if(!controller.signal.aborted)setError(axios.isAxiosError(e)?e.response?.data?.error??'Could not get a reply. Please try again.':'Could not get a reply. Please try again.');}
  finally{lock.current=false;if(!controller.signal.aborted)setBusy(false);}
 }
 return <div className="follow-up-panel">
  <h3>Understand this answer</h3><p className="muted">Ask for a simpler explanation, a worked example, or why another option is wrong.</p>
  <p className="follow-up-disclosure">Sending shares this question, your selected answer and recent chat with Groq. AI replies may contain mistakes; your source explanation and recorded grade stay unchanged.</p>
  {configured===null&&!statusError&&<p role="status">Checking chat availability…</p>}
  {statusError&&<div role="alert" className="alert error">{statusError} <button type="button" className="text-link" onClick={()=>setRetryStatus(n=>n+1)}>Retry connection</button></div>}
  {configured===false&&<p role="status" className="alert">Follow-up chat needs a Groq API key in the backend configuration. See the Groq setup section in the README, then restart the backend. <button type="button" className="text-link" onClick={()=>setRetryStatus(n=>n+1)}>Check again</button></p>}
  <div className="follow-up-messages" role="log" aria-label="Question follow-up conversation" aria-live="polite" aria-busy={busy}>{messages.map((m,i)=><article key={i} className={`follow-up-message ${m.role}`}><strong>{m.role==='user'?'You':'AI tutor · Groq'}</strong><StudyMarkdown text={m.content}/></article>)}</div>
  {truncated&&<p role="status" className="muted">The reply reached its length limit. Ask the tutor to continue a specific step.</p>}
  {messages.length===0&&<div className="follow-up-suggestions">{['Explain this more simply.','Walk me through the solution step by step.','Why are the other options wrong?'].map(prompt=><button type="button" disabled={busy||!configured} className="chip" key={prompt} onClick={()=>{setDraft(prompt);input.current?.focus();}}>{prompt}</button>)}</div>}
  <form onSubmit={e=>{e.preventDefault();void send();}}><label htmlFor={inputId}>Your follow-up question</label><textarea id={inputId} ref={input} rows={3} maxLength={2000} placeholder="Which step is confusing?" value={draft} disabled={busy||!configured} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();void send();}}}/><div className="follow-up-actions"><small>{draft.length}/2000 · Ctrl/Cmd + Enter to send</small><button type="submit" className="button primary" disabled={busy||!configured||!draft.trim()}><Send size={15}/>{busy?'Thinking…':'Send follow-up'}</button></div></form>
  {busy&&<p role="status">The tutor is working through your question…</p>}
  {error&&<p role="alert" className="alert error">{error} Your question is kept above so you can retry.</p>}
  {storageError&&<p role="status" className="muted">This browser cannot save chat history. It will be lost when you leave the question.</p>}
  {messages.length>0&&<button type="button" className="text-link" disabled={busy} onClick={()=>{setMessages([]);setError('');setTruncated(false);}}><Trash2 size={14}/> Clear this chat</button>}
  <p className="follow-up-disclosure">Chat history stays in this browser tab for this session (latest 10 exchanges). Only the latest four exchanges are sent as conversation context. It is not included in progress backups.</p>
 </div>;
}
