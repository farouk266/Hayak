const milliseconds=value=>{
  if(typeof value?.toMillis==='function')return value.toMillis();
  const parsed=value instanceof Date?value:new Date(value);
  return parsed.getTime();
};

export async function processDueReminderJobs({loadPending,getReminder,deliver,mark}) {
  for(const dependency of [loadPending,getReminder,deliver,mark]){
    if(typeof dependency!=='function')throw new Error('All scheduler adapters must be provided');
  }
  const jobs=await loadPending();
  if(!Array.isArray(jobs))throw new Error('loadPending must return an array');
  for(const job of jobs){
    const reminder=await getReminder(job.reminderId);
    if(!reminder||reminder.ownerUid!==job.ownerUid||reminder.status!=='scheduled'
      ||milliseconds(reminder.dueAt)!==milliseconds(job.dueAt)){
      await mark(job,'superseded');
      continue;
    }
    await deliver(job,{idempotencyKey:job.deliveryKey});
    await mark(job,'delivered');
  }
}
