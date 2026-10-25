import './env.js';
import path from 'node:path';
import {serverRoot} from './paths.js';
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
import mongoose from 'mongoose';
import { loadBank } from './bank.js';
import { ImportReport, Question } from './models.js';
import { preserveLegacySessions } from './services/sessions.js';
export async function syncBank(report:ReturnType<typeof loadBank>){
 if(report.parsingErrors.length)throw new Error('Import refused: resolve parsing errors first. Preview report has details.');
 const preserved=await preserveLegacySessions();
 await Question.bulkWrite(report.questions.map(q=>({updateOne:{filter:{sourceId:q.sourceId},update:{$set:{...q,retired:false}},upsert:true}})),{ordered:false});
 const retired=await Question.updateMany({$or:[{sourceFile:{$regex:'^(chapters/|audit/)'}},{'provenance.origin':'audit-original'}],sourceId:{$nin:report.questions.map(q=>q.sourceId)}},{$set:{retired:true}});
 return {preservedLegacySessions:preserved,retired:retired.modifiedCount,stored:await Question.countDocuments(),eligible:await Question.countDocuments({reviewReasons:{$size:0},retired:{$ne:true}})};
}
export async function runImport(preview=false){
 const report=loadBank();const valid=report.questions.filter(q=>!q.reviewReasons.length);
 const questionsImportedBySubject=valid.reduce((counts:Record<string,number>,q)=>(counts[q.subject]=(counts[q.subject]??0)+1,counts),{});
 const {questions,...summary}=report;
 const output:any={...summary,eligibleForImport:valid.length,questionsImportedBySubject,databaseStatus:'not-attempted',totalImported:0};
 writeFileSync(path.join(serverRoot,'question-bank.json'),JSON.stringify(questions,null,2));
 writeFileSync(path.join(serverRoot,'content-import-report.json'),JSON.stringify(output,null,2));
 if(!preview){
  if(!process.env.MONGODB_URI)throw new Error('MONGODB_URI is required for database import');
  try{
   await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:8000,dbName:process.env.MONGODB_DB_NAME??'isro_cse_practice_lab'});
   const result=await syncBank(report);Object.assign(output,{databaseStatus:'connected-and-synchronized',database:mongoose.connection.name,totalImported:result.eligible,databaseResult:result});
   await ImportReport.create({...summary,totalImported:result.eligible,questionsImportedBySubject});
  }finally{await mongoose.disconnect();}
  writeFileSync(path.join(serverRoot,'content-import-report.json'),JSON.stringify(output,null,2));
 }
 console.log(JSON.stringify({sourceUnique:report.suppliedUnique,originalAdditions:report.originalAdditions,eligible:valid.length,manualReview:report.manualReview.length,parsingErrors:report.parsingErrors.length,databaseStatus:output.databaseStatus}));return output;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)await runImport(process.argv.includes('--preview'));
