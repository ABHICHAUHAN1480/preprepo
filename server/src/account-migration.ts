import {QuestionState,Session,User,AuthSession,AuthRateLimit} from './models.js';

export async function prepareAccountIndexes(){
 await Promise.all([User.init(),AuthSession.init(),AuthRateLimit.init(),Session.init(),QuestionState.init()]);
 // Old single-owner versions made questionId globally unique. The compound index
 // is created first so removing that constraint never leaves writes unprotected.
 const indexes=await QuestionState.collection.indexes();
 for(const index of indexes){if(index.unique&&Object.keys(index.key).length===1&&index.key.questionId===1&&index.name)await QuestionState.collection.dropIndex(index.name);}
}
export async function assignLegacyProgress(email:string){
 const user=await User.findOne({email:email.trim().toLowerCase()});if(!user)throw new Error('Register this account before assigning legacy progress.');
 // Only an operator with database access can assign records without an owner.
 // A transaction prevents partial assignment if a bookmark already exists.
 const transaction=await Session.startSession();
 let sessions=0,states=0;
 try{await transaction.withTransaction(async()=>{
  sessions=(await Session.updateMany({userId:null},{$set:{userId:user._id}},{session:transaction})).modifiedCount;
  const legacy=await QuestionState.find({userId:null}).session(transaction).lean();states=0;
  for(const state of legacy){
   if(await QuestionState.exists({userId:user._id,questionId:state.questionId}).session(transaction))continue;
   states+=(await QuestionState.updateOne({_id:state._id,userId:null},{$set:{userId:user._id}},{session:transaction})).modifiedCount;
  }
 });}finally{await transaction.endSession();}
 return {sessions,states};
}
