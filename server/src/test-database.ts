import mongoose from 'mongoose';
import { loadBank } from './bank.js';
import { Question, QuestionState, Session } from './models.js';
export function assertTestDatabase(name:string){if(!/^isro_cse_test_[a-z0-9_]+$/.test(name)||name.length>38)throw new Error('Refusing destructive test operation outside a valid isro_cse_test_* database');}
export function newTestDatabase(label='api'){const name=`isro_cse_test_${label.slice(0,4)}_${process.pid.toString(36)}_${Date.now().toString(36)}`;assertTestDatabase(name);return name;}
export async function connectTestDatabase(name:string){assertTestDatabase(name);if(!process.env.MONGODB_URI)throw new Error('MONGODB_URI required for isolated integration tests');await mongoose.connect(process.env.MONGODB_URI,{dbName:name,serverSelectionTimeoutMS:8000,socketTimeoutMS:20000});}
export async function seedTestDatabase(){assertTestDatabase(mongoose.connection.name!);await Promise.all([Question.init(),Session.init(),QuestionState.init()]);const qs=loadBank().questions;await Question.insertMany(qs);}
export async function clearTestProgress(){assertTestDatabase(mongoose.connection.name!);await Promise.all([Session.deleteMany({}),QuestionState.deleteMany({})]);}
export async function dropTestDatabase(){assertTestDatabase(mongoose.connection.name!);await mongoose.connection.dropDatabase();await mongoose.disconnect();}
