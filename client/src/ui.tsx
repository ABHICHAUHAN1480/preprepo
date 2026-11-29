import React, { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { BookOpen } from 'lucide-react';
import { api } from './api';

export function useData<T>(url:string,initial:T){
 const [data,setData]=useState<T>(initial),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const request=useRef(0);
 const reload=useCallback(async()=>{const seq=++request.current;try{const r=await api.get<T>(url);if(seq===request.current){setData(r.data);setError('');}return r.data;}catch(e){if(seq===request.current)setError(message(e));throw e;}finally{if(seq===request.current)setLoading(false);}},[url]);
 useEffect(()=>{setLoading(true);setError('');void reload().catch(()=>{});return()=>{request.current++}},[reload]);
 return {data,loading,error,reload};
}
export const message=(e:unknown)=>axios.isAxiosError(e)?(e.response?.data?.error??e.message):String(e);
export const fmtDate=(s:string)=>new Date(s).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
export function Loading(){return <div className="loading"><span className="spinner"/> Loading study data…</div>}
export function ErrorBox({error}:{error:string}){return <div role="alert" className="alert error">{error}</div>}
export function Empty({title,body}:{title:string;body:string}){return <div className="empty"><BookOpen size={30}/><h3>{title}</h3><p>{body}</p></div>}
export function PageHeader({eyebrow,title,body,action}:{eyebrow:string;title:string;body?:string;action?:React.ReactNode}){return <div className="page-header"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{body&&<p>{body}</p>}</div>{action}</div>}
export function Stat({label,value,foot}:{label:string;value:string|number;foot?:string}){return <div className="stat"><span>{label}</span><strong>{value}</strong>{foot&&<small>{foot}</small>}</div>}
