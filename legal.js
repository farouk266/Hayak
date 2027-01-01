import {collection,doc,getDoc,getDocs,query,where,writeBatch,serverTimestamp} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import {getAuth} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {app,db} from "./common.js?v=7";
import {LEGAL_SERVICES_VERSION,canSubmitLegalRequest,canReviewLegalRequest,consentDocumentPath} from "./permissions.js?v=1";
import {legalDocumentText} from "./legal-documents.js?v=1";

export const LEGAL_MODULES=Object.freeze({
  case:{collection:'legal_cases',label:'فتح ملف قانوني'},
  contract:{collection:'legal_contracts',label:'مراجعة / إعداد عقد'},
  poa:{collection:'legal_poa',label:'توكيل'},
  renewal:{collection:'legal_renewals',label:'تجديد / انتهاء مستند'},
  rental_dispute:{collection:'legal_rental_disputes',label:'نزاع إيجاري'}
});

export const LICENSED_LAWYER_DISCLAIMER=legalDocumentText('legal_services','ar').sections.join(' ');
export const LEGAL_AUDIT_COLLECTION='audit_logs';
export {canReviewLegalRequest};

export async function createLegalRequest({category,title,description,language='ar',acceptedDisclaimer=false}) {
  const user=getAuth(app).currentUser;
  const module=LEGAL_MODULES[category];
  const cleanTitle=String(title||'').trim(),cleanDescription=String(description||'').trim();
  if(!canSubmitLegalRequest(user))throw new Error('Sign in is required');
  if(!module)throw new Error('Unsupported legal module');
  if(!acceptedDisclaimer)throw new Error('Legal services disclaimer consent is required');
  if(!['ar','en'].includes(language))throw new Error('Unsupported consent language');
  if(!cleanTitle||cleanTitle.length>160)throw new Error('Title must be 1-160 characters');
  if(cleanDescription.length>4000)throw new Error('Description is too long');

  const recordRef=doc(collection(db,module.collection));
  const auditRef=doc(collection(db,LEGAL_AUDIT_COLLECTION));
  const consentPath=consentDocumentPath(user.uid,LEGAL_SERVICES_VERSION);
  const consentRef=doc(db,...consentPath);
  const consentEventRef=doc(collection(db,'consent_logs',user.uid,'entries'));
  const consentSnap=await getDoc(consentRef);
  const now=serverTimestamp();
  const batch=writeBatch(db);
  batch.set(recordRef,{ownerUid:user.uid,assignedLawyerUid:'',title:cleanTitle,
    description:cleanDescription,category,status:'open',createdAt:now,updatedAt:now,updatedBy:user.uid});
  batch.set(auditRef,{module:module.collection,recordId:recordRef.id,action:'created',
    actorUid:user.uid,createdAt:now});
  if(!consentSnap.exists())batch.set(consentRef,{ownerUid:user.uid,type:'legal_services_disclaimer',
    version:LEGAL_SERVICES_VERSION,language,accepted:true,createdAt:now});
  batch.set(consentEventRef,{ownerUid:user.uid,type:'legal_services_disclaimer',
    version:LEGAL_SERVICES_VERSION,language,accepted:true,contextId:recordRef.id,createdAt:now});
  await batch.commit();
  return recordRef.id;
}

export async function listMyLegalRequests() {
  const user=getAuth(app).currentUser;
  if(!user)throw new Error('Sign in is required');
  const entries=await Promise.all(Object.entries(LEGAL_MODULES).map(async([category,module])=>{
    const snapshot=await getDocs(query(collection(db,module.collection),where('ownerUid','==',user.uid)));
    return snapshot.docs.map(item=>({id:item.id,category,...item.data()}));
  }));
  return entries.flat().sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0));
}
