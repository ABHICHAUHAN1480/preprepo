import './env.js';
import mongoose from 'mongoose';
import {assignLegacyProgress,prepareAccountIndexes} from './account-migration.js';
const email=process.argv[2];
if(!email||!process.env.MONGODB_URI)throw new Error('Usage: npm run accounts:assign-legacy -- your@email.com (requires server MONGODB_URI)');
try{
 await mongoose.connect(process.env.MONGODB_URI,{dbName:process.env.MONGODB_DB_NAME??'isro_cse_practice_lab',serverSelectionTimeoutMS:8000});
 await prepareAccountIndexes();console.log(await assignLegacyProgress(email));
}finally{await mongoose.disconnect();}
