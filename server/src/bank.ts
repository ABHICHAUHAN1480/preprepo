import fs from 'node:fs';
import {resourceRoot,contentRoot} from './paths.js';
import path from 'node:path';
import { parseResources, questionFingerprint, type QuestionRecord } from './parser.js';
import { checkedAdditionAnswers } from './content-checks.js';
export function loadBank(root=resourceRoot) {
 const report=parseResources(root);
 const reviewFile=path.join(contentRoot,'reviews.json');
 const reviews=fs.existsSync(reviewFile)?JSON.parse(fs.readFileSync(reviewFile,'utf8')):[];
 for(const review of reviews){
  const q=report.questions.find(q=>q.sourceId===review.sourceId);
  if(!q)throw new Error(`Editorial review references missing source: ${review.sourceId}`);
  const original={statement:q.statement,options:q.options,correctKey:q.correctKey,explanation:q.explanation,takeaway:q.takeaway};
  if(review.action==='correct'){
   Object.assign(q,review.changes);
   q.reviewReasons=q.reviewReasons.filter(r=>r!=='Conflicting or qualified source key');
   q.fingerprint=questionFingerprint(q.statement,q.options);
  }else q.reviewReasons.push(review.reason);
  q.provenance={...q.provenance,editorial:{action:review.action,reason:review.reason,evidence:review.evidence,original}};
 }
 const additionsFile=path.join(contentRoot,'additions.json');
 const additions:QuestionRecord[]=fs.existsSync(additionsFile)?JSON.parse(fs.readFileSync(additionsFile,'utf8')):[];
 const ids=new Set(report.questions.map(q=>q.sourceId)),fingerprints=new Set(report.questions.map(q=>q.fingerprint));
 const verified=checkedAdditionAnswers();
 for(const q of additions){
  if(q.classification!=='original-practice'||q.provenance?.origin!=='audit-original')throw new Error('Addition provenance must identify original practice');
  q.fingerprint=questionFingerprint(q.statement,q.options);
  if(ids.has(q.sourceId)||fingerprints.has(q.fingerprint))throw new Error(`Duplicate addition: ${q.sourceId}`);
  if(q.options.length!==4||new Set(q.options.map(o=>o.key)).size!==4||!q.options.some(o=>o.key===q.correctKey)||!q.explanation)throw new Error(`Invalid addition: ${q.sourceId}`);
  const computed=verified[String(q.provenance?.verificationId)];
  if(!computed||q.options.find(o=>o.key===q.correctKey)?.text!==computed||q.options.filter(o=>o.text===computed).length!==1)q.reviewReasons.push('Authored answer failed executable verification');
  ids.add(q.sourceId);fingerprints.add(q.fingerprint);report.questions.push(q);
 }
 report.totalUnique=report.questions.length;
 report.questionsBySubject=report.questions.reduce((acc:Record<string,number>,q)=>(acc[q.subject]=(acc[q.subject]??0)+1,acc),{});
 report.manualReview=report.questions.filter(q=>q.reviewReasons.length).map(q=>({sourceId:q.sourceId,sourceFile:q.sourceFile,reasons:q.reviewReasons}));
 return {...report,suppliedUnique:report.questions.length-additions.length,originalAdditions:additions.length,editorialCorrections:reviews.filter((x:any)=>x.action==='correct').length};
}
