import { loadBank } from './bank.js';
import type { QuestionRecord } from './parser.js';
const count=(questions:QuestionRecord[],field:keyof QuestionRecord)=>questions.reduce((r:Record<string,number>,q)=>{const key=String(q[field]??'Unknown');r[key]=(r[key]??0)+1;return r;},{});
const gaps:[string,string,RegExp,number,string,string[]][]=[
 ['Data Structures & Algorithms','KMP prefix tables',/\bKMP\b|\bLPS\b/,2,'Need worked failure-function and overlapping-match traces.',['gap-kmp']],
 ['Data Structures & Algorithms','Tries',/\btrie\b/i,2,'Need concrete prefix sharing and deletion traces.',['gap-trie']],
 ['Operating Systems','Clock replacement',/\bclock\b.*(?:page|replacement)|second.chance/i,2,'Need victim selection and hand/reference-bit traces.',['gap-clock']],
 ['Operating Systems','MLFQ timelines',/MLFQ|multilevel feedback/i,2,'Existing recognition question is not a worked scheduling trace.',['gap-mlfq']],
 ['Computer Organization','Booth multiplication',/Booth/i,2,'Need signed register traces and sign-extension traps.',['gap-booth']],
 ['Computer Organization','Restoring division',/restoring|non.restoring/i,2,'Need quotient/remainder register traces.',['gap-division']],
 ['DBMS','Extendible hashing',/extendible|extensible|directory doubling/i,2,'Need local/global depth and shared-bucket split problems.',['gap-hashing']],
 ['Discrete Mathematics','Chinese remainder theorem',/Chinese remainder|congruences|mod 3.*mod 5/i,2,'Need coprime systems with explicit residue checks.',['gap-crt']],
 ['Discrete Mathematics','Modular inverse',/multiplicative inverse|modular inverse/i,2,'Need Euclidean back-substitution and nonexistence cases.',['gap-inverse']],
 ['Compiler Design','Expression DAG construction',/\bDAG\b/,2,'Recognition coverage needs actual shared-expression construction.',['gap-dag']],
 ['Digital Logic','Static hazards',/hazard|consensus/i,2,'Need transition assumptions and redundant-term reasoning.',['gap-hazard']],
 ['Aptitude & Reasoning','Table-based data interpretation',/\|.*\|/,3,'Need tables with weighting and denominator traps; arithmetic alone is insufficient.',['gap-data']],
];
export function coverageReport(bank=loadBank()){
 const available=bank.questions.filter(q=>!q.reviewReasons.length&&!q.retired),supplied=bank.questions.filter(q=>q.provenance?.origin==='supplied');
 const subjects=Object.keys(count(bank.questions,'subject')).sort().map(subject=>{const all=bank.questions.filter(q=>q.subject===subject),active=available.filter(q=>q.subject===subject);return {subject,total:all.length,eligible:active.length,held:all.length-active.length,supplied:all.filter(q=>q.provenance?.origin==='supplied').length,added:all.filter(q=>q.provenance?.origin==='audit-original').length,difficulty:count(active,'difficulty'),types:count(active,'type'),topics:Object.keys(count(all,'topic')).sort().map(topic=>{const rows=all.filter(q=>q.topic===topic),ready=rows.filter(q=>!q.reviewReasons.length);return {topic,total:rows.length,eligible:ready.length,difficulty:count(ready,'difficulty'),types:count(ready,'type'),topicBasis:count(rows,'topicBasis')};})};});
 const tokenSets=supplied.map(q=>new Set(q.statement.toLowerCase().match(/[a-z0-9]+/g)??[]));
 const similar=[];
 for(let i=0;i<supplied.length;i++)for(let j=i+1;j<supplied.length;j++){if(supplied[i].subject!==supplied[j].subject||tokenSets[i].size<12||tokenSets[j].size<12)continue;const common=[...tokenSets[i]].filter(w=>tokenSets[j].has(w)).length;const score=common/(tokenSets[i].size+tokenSets[j].size-common);if(score>=0.8)similar.push({first:supplied[i].sourceId,second:supplied[j].sourceId,stemTokenJaccard:Math.round(score*100)/100});}
 const recommendations=gaps.map(([subject,topic,re,target,reason,ids])=>{const matches=supplied.filter(q=>q.subject===subject&&re.test(q.statement));const additions=bank.questions.filter(q=>ids.includes(String(q.provenance?.verificationId))&&!q.reviewReasons.length);return {priority:'High',subject,topic,existingStemMatches:matches.length,existingSources:matches.map(q=>q.sourceId),reason,recommendedNewTotal:target,implemented:additions.length,remaining:target-additions.length};});
 const missingExplanation=bank.questions.filter(q=>!q.explanation.trim()).map(q=>q.sourceId);
 const shortExplanation=bank.questions.filter(q=>q.explanation.replace(/\*\*Answer:.*?\*\*/g,'').trim().length<80).map(q=>q.sourceId);
 const needsWorkedReview=available.filter(q=>['numerical','code/trace'].includes(q.type)&&!/(?:\n.*\n|=|→|⇒|step|first|then|after|because)/i.test(q.explanation)).map(q=>q.sourceId);
 return {generatedAt:new Date().toISOString(),totalUnique:bank.totalUnique,suppliedUnique:bank.suppliedUnique,eligible:available.length,originalAdditions:bank.originalAdditions,held:bank.manualReview,editorialCorrections:bank.editorialCorrections,exactDuplicates:bank.duplicates,parsingErrors:bank.parsingErrors,missingExplanation,shortExplanation,needsWorkedReview,nearDuplicateCandidates:similar,metadataBasis:count(bank.questions,'topicBasis'),difficulty:count(available,'difficulty'),types:count(available,'type'),subjects,recommendations,limitations:['Topic and type inference is provisional; counts do not prove syllabus coverage or technical correctness.','Near-duplicate candidates use stem-token similarity; they are not automatically removed. Different values and options can test distinct skills.','Worked-solution detection is a screening heuristic, not verification of every derivation.','Supplied PYQ-inspired questions remain paraphrases. No item is asserted to be an authenticated official PYQ.']};
}
