import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { inferTopic, inferType } from './topics.js';

export type QuestionRecord = { sourceId: string; fingerprint: string; statement: string; options: { key: string; text: string }[]; correctKey: string; explanation: string; takeaway?: string; subject: string; topic: string; subtopic: string; difficulty?: number; type: string; sourceFile: string; chapter: string; classification: 'original-practice' | 'paraphrased-pyq'; reviewReasons: string[]; sourceLine?:number; topicBasis?:string; provenance?:Record<string,unknown>; retired?:boolean };
export type ImportReportData = { generatedAt: string; filesInspected: string[]; questionsBySubject: Record<string, number>; totalUnique: number; duplicates: { sourceFile: string; sourceId: string }[]; parsingErrors: { sourceFile: string; question?: string; reason: string }[]; manualReview: { sourceFile: string; sourceId: string; reasons: string[] }[]; questions: QuestionRecord[] };

const subjects: Record<string,string> = { '02':'Data Structures & Algorithms','03':'Operating Systems','04':'DBMS','05':'Computer Networks','06':'Computer Organization','07':'Digital Logic','08':'Theory of Computation','09':'Compiler Design','10':'Discrete Mathematics','11':'C Programming','12':'C++','13':'Object-Oriented Programming','14':'Software Engineering','15':'Aptitude & Reasoning' };
const mixedLabels: Record<string,string> = { OS:'Operating Systems',DSA:'Data Structures & Algorithms',DBMS:'DBMS',CN:'Computer Networks',COA:'Computer Organization',TOC:'Theory of Computation',SE:'Software Engineering',C:'C Programming','C++':'C++',OOP:'Object-Oriented Programming','Digital Logic':'Digital Logic',Compiler:'Compiler Design','Discrete Math':'Discrete Mathematics' };
const hash = (s:string) => createHash('sha256').update(s).digest('hex');
const clean = (s:string) => s.replace(/^    /gm,'').trim();
export const canonicalText=(s:string)=>s.normalize('NFKC').replace(/\s+/g,' ').trim();
export const questionFingerprint=(statement:string,options:{text:string}[])=>hash(JSON.stringify([canonicalText(statement),options.map(o=>canonicalText(o.text)).sort()]));
const normal = (s:string) => s.toLowerCase().replace(/[`*_\s]/g,'').replace(/[^\p{L}\p{N}]/gu,'');
export function listFiles(dir:string):string[] { return readdirSync(dir).flatMap(name=>{ const p=path.join(dir,name); return statSync(p).isDirectory()?listFiles(p):[p]; }); }
function mixedSubject(file:string,n:number):string {
  const table=file.match(/## Cross-Subject Recognition Table[\s\S]*/)?.[0] ?? '';
  for(const line of table.split('\n')){
    const cells=line.split('|').map(x=>x.trim()).filter(Boolean);
    for(let i=0;i+1<cells.length;i+=2) if(Number(cells[i])===n){
      const label=cells[i+1].split(/[/(]/)[0].trim(); return mixedLabels[label] ?? label;
    }
  }
  return 'Mixed';
}
export function parseResources(root:string):ImportReportData {
  const all=listFiles(root).filter(f=>!path.basename(f).startsWith('.'));
  const report:ImportReportData={generatedAt:new Date().toISOString(),filesInspected:all.map(f=>path.relative(root,f)),questionsBySubject:{},totalUnique:0,duplicates:[],parsingErrors:[],manualReview:[],questions:[]};
  const seen=new Map<string,QuestionRecord>();
  for(const file of all){
    if(!file.endsWith('.md') || path.basename(file)==='ISRO_CSE_2026_COMPLETE_STUDY_HANDBOOK.md') continue; // chapter files are the canonical copy; handbook and PDF mirror them
    const relative=path.relative(root,file), source=readFileSync(file,'utf8'), lines=source.split(/\r?\n/);
    let topic='General',subtopic='', extended=false, chapter=lines.find(x=>x.startsWith('# '))?.replace(/^# /,'') ?? path.basename(file);
    for(let i=0;i<lines.length;i++){
      const line=lines[i];
      if(/^## /.test(line)){topic=line.replace(/^## /,'').replace(/^\d+(?:\.\d+)*\s*/,'').trim(); subtopic='';extended=/Extended Question Bank/i.test(topic);}
      if(/^### /.test(line)){subtopic=line.replace(/^### /,'').trim(); if(extended) topic=subtopic;}
      const match=line.match(/^!!! question "Q(\d+)\s*([^\"]*)"/);
      if(!match) continue;
      const n=Number(match[1]), label=match[2];
      const end=lines.findIndex((x,j)=>j>i && /^!!! (?:question|solution|revision|important|trap)\b/.test(x));
      const qEnd=end<0?lines.length:end;
      if(!/^!!! solution/.test(lines[qEnd]??'')){report.parsingErrors.push({sourceFile:relative,question:`Q${n}`,reason:'Missing adjacent solution block'});continue;}
      // Admonitions end at the next unindented nonblank line; headings/theory are not part of a solution.
      let solutionEnd=qEnd+1;
      while(solutionEnd<lines.length && (!lines[solutionEnd].trim() || /^ {4}/.test(lines[solutionEnd])))solutionEnd++;
      const solution=clean(lines.slice(qEnd+1,solutionEnd).join('\n'));
      const body=lines.slice(i+1,qEnd).map(x=>x.replace(/^    /,'')).join('\n').trim();
      let splittingFence=false;
      const bodyLines=body.split('\n').flatMap(x=>{if(/^```/.test(x.trim()))splittingFence=!splittingFence;return !splittingFence&&/^\s*(?:-\s*)?[A-D][.)]\s+/.test(x)?x.split(/\s{2,}(?=[A-D][.)]\s)/):[x]});
      const optionMatches: {key:string;text:string;index:number}[]=[];
      let inFence=false;
      bodyLines.forEach((x,index)=>{if(/^```/.test(x.trim()))inFence=!inFence; if(inFence)return; const m=x.match(/^\s*(?:-\s*)?([A-D])[.)]\s+(.+)$/); if(m)optionMatches.push({key:m[1],text:m[2].trim(),index});});
      const last=optionMatches.at(-1);
      const tailStart=last?bodyLines.findIndex((x,j)=>j>last.index&&!x.trim()):-1;
      const context=tailStart>=0?bodyLines.slice(tailStart).join('\n').trim():'';
      const options=optionMatches.map((o,idx)=>({key:o.key,text:bodyLines.slice(o.index,optionMatches[idx+1]?.index ?? (tailStart>=0?tailStart:bodyLines.length)).join('\n').replace(/^\s*(?:-\s*)?[A-D][.)]\s+/,'').trim()}));
      const originalStatement=bodyLines.slice(0,optionMatches[0]?.index ?? bodyLines.length).join('\n').trim();
      const statement=originalStatement+(context?'\n\n'+context:'');
      const answerMatches=[...solution.matchAll(/\*\*(?:Final )?Answer:\s*([A-D])(?:\s+and\s+([A-D]))?/gi)];
      const answer=answerMatches[0]?.[1]?.toUpperCase() ?? '';
      const reasons:string[]=[];
      if(!statement)reasons.push('Missing question statement');
      if(options.length!==4 || new Set(options.map(o=>o.key)).size!==options.length)reasons.push('Missing or duplicate options');
      if(!answer || !options.some(o=>o.key===answer))reasons.push('Missing or invalid answer mapping');
      if(new Set(answerMatches.map(m=>m[1])).size>1)reasons.push('Conflicting answer keys');
      if(answerMatches.some(m=>m[2]))reasons.push('Ambiguous multiple-correct answer');
      if(!solution)reasons.push('Missing explanation');
      if(new Set(options.map(o=>canonicalText(o.text))).size!==options.length)reasons.push('Duplicate option text');
      if(/intended keyed answer|rigorous key|both.*(?:valid identity|also.*true)/i.test(solution))reasons.push('Conflicting or qualified source key');
      if(/Option [A-D] shows/i.test(context))reasons.push('Source note discloses the intended option');
      if(options.some(o=>o.text.length===0))reasons.push('Empty option');
      const take=solution.match(/\*Exam takeaway:\*\s*([^\n]+)/i)?.[1];
      const fingerprint=questionFingerprint(statement,options);
      const sourceId=`${relative}#Q${n}-${hash(normal(originalStatement)).slice(0,12)}`;
      if(seen.has(fingerprint)){const previous=seen.get(fingerprint)!;if(previous.options.find(o=>o.key===previous.correctKey)?.text!==options.find(o=>o.key===answer)?.text){previous.reviewReasons.push('Duplicate has conflicting answer key');report.manualReview.push({sourceFile:previous.sourceFile,sourceId:previous.sourceId,reasons:previous.reviewReasons});}report.duplicates.push({sourceFile:relative,sourceId});continue;}
      const prefix=path.basename(file).slice(0,2);
      const subject=prefix==='90'?mixedSubject(source,n):(subjects[prefix]??'Unknown');
      const difficulty=Number(label.match(/\[L([1-5])\]/)?.[1])||undefined;
      const inferred=prefix==='90'||/Chapter Question Bank|General|Quick Revision/.test(topic);
      const resolvedTopic=inferred?inferTopic(subject,statement):topic;
      const q:QuestionRecord={sourceId,fingerprint,statement,options,correctKey:answer,explanation:solution,takeaway:take,subject,topic:resolvedTopic,topicBasis:inferred?'keyword-inferred':'source-heading',subtopic:inferred?'':subtopic,difficulty,type:inferType(statement,label),sourceLine:i+1,provenance:{origin:'supplied',sourceQuestion:n,sourceTopic:topic},sourceFile:relative,chapter,classification:/PYQ/i.test(label)?'paraphrased-pyq':'original-practice',reviewReasons:reasons};
      if(reasons.length)report.manualReview.push({sourceFile:relative,sourceId,reasons});
      seen.set(fingerprint,q);report.questions.push(q);report.questionsBySubject[subject]=(report.questionsBySubject[subject]??0)+1;
    }
  }
  report.totalUnique=report.questions.length;
  return report;
}
