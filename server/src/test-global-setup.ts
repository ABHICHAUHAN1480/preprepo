import type {TestProject} from 'vitest/node';
import {MongoMemoryReplSet} from 'mongodb-memory-server';

declare module 'vitest'{export interface ProvidedContext{mongoUri:string}}

// Integration suites run against a throwaway single-node replica set (transactions
// included), never the study database. LIVE_MONGO_TEST=1 opts into the developer's
// own MONGODB_URI instead, guarded by the isro_cse_test_* database-name check.
export default async function setup(project:TestProject){
 if(process.env.LIVE_MONGO_TEST==='1'){project.provide('mongoUri','');return;}
 let replSet:MongoMemoryReplSet|undefined;
 try{replSet=await MongoMemoryReplSet.create({replSet:{count:1,storageEngine:'wiredTiger'}});}
 catch(error){
  if(process.env.CI)throw error;
  console.warn('In-memory MongoDB could not start; database integration tests will be skipped.',error instanceof Error?error.message:error);
  project.provide('mongoUri','');return;
 }
 project.provide('mongoUri',replSet.getUri());
 return async()=>{await replSet?.stop();};
}
