import mongoose from 'mongoose';
import { loadBank } from './bank.js';
import { Question, QuestionState, Session } from './models.js';
export function assertTestDatabase(name:string){if(!/^isro_cse_test_[a-z0-9_]+$/.test(name)||name.length>38)throw new Error('Refusing destructive test operation outside a valid isro_cse_test_* database');}
export function newTestDatabase(label='api'){const name=`isro_cse_test_${label.slice(0,4)}_${process.pid.toString(36)}_${Date.now().toString(36)}`;assertTestDatabase(name);return name;}
export async function connectTestDatabase(name:string,uri=process.env.MONGODB_URI){assertTestDatabase(name);if(!uri)throw new Error('MONGODB_URI required for isolated integration tests');await mongoose.connect(uri,{dbName:name,serverSelectionTimeoutMS:8000,socketTimeoutMS:20000});}
// In-memory replica set from the Vitest global setup, or the opt-in LIVE_MONGO_TEST database.
export function testDatabaseUri(memoryUri:string){return memoryUri||(process.env.LIVE_MONGO_TEST==='1'?process.env.MONGODB_URI:undefined);}
export async function seedTestDatabase(){assertTestDatabase(mongoose.connection.name!);await Promise.all([Question.init(),Session.init(),QuestionState.init()]);const qs=loadBank().questions;await Question.insertMany(qs);}
export async function clearTestProgress(){assertTestDatabase(mongoose.connection.name!);await Promise.all([Session.deleteMany({}),QuestionState.deleteMany({})]);}
export async function dropTestDatabase(){assertTestDatabase(mongoose.connection.name!);await mongoose.connection.dropDatabase();await mongoose.disconnect();}
