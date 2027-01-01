import {doc,serverTimestamp,getDoc,writeBatch} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import {db} from "./common.js?v=7";

export const CONTEXT_KINDS=Object.freeze(['rent_due','bill_due','exam','maintenance']);

const dateValue=value=>{
  if(value instanceof Date)return value;
  if(typeof value==='string'&&value)return new Date(`${value}T12:00:00`);
  return null;
};

const validId=value=>String(value||'').replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,120);

export async function syncContextReminder({ownerUid,kind,source,resourceId,dueAt,summary,active=true}) {
  if(!ownerUid)throw new Error('ownerUid is required');
  if(!CONTEXT_KINDS.includes(kind))throw new Error('Unsupported reminder kind');
  if(!resourceId)throw new Error('resourceId is required');

  const id=`${validId(source)}_${validId(resourceId)}_${kind}`;
  const reminderRef=doc(db,'reminders',`${ownerUid}_${id}`);
  const contextRef=doc(db,'context_graph',`${ownerUid}_${id}`);
  const date=dateValue(dueAt);
  if(!active||!date||!Number.isFinite(date.getTime())){
    const [reminder,context]=await Promise.all([getDoc(reminderRef),getDoc(contextRef)]);
    const batch=writeBatch(db);
    if(reminder.exists())batch.delete(reminderRef);
    if(context.exists())batch.delete(contextRef);
    await batch.commit();
    return;
  }

  const common={ownerUid,kind,source:String(source),resourceId:String(resourceId),
    dueAt:date,summary:String(summary||'').slice(0,240),updatedAt:serverTimestamp()};
  const batch=writeBatch(db);
  batch.set(reminderRef,{...common,status:'scheduled',createdAt:serverTimestamp()},{merge:true});
  batch.set(contextRef,{...common,occurredAt:serverTimestamp()},{merge:true});
  await batch.commit();
}
