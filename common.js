/* حياك: الإعدادات والدوال المشتركة */
import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {getFirestore} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

export const app = initializeApp({apiKey:"AIzaSyDehlb9HCx2yKmLBRTUfBm24EDU3zwU5a4",authDomain:"hayak-167c6.firebaseapp.com",projectId:"hayak-167c6",storageBucket:"hayak-167c6.firebasestorage.app",messagingSenderId:"692740438651",appId:"1:692740438651:web:001465d4751e040147c0de"});
export const db = getFirestore(app);
export const WA = "201553887188";
export const wa = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
export const $ = id => document.getElementById(id);
export const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const okUrl = u => /^https?:\/\//i.test(u||'');

export const store = {
  get(k){try{return localStorage.getItem(k)}catch(e){return null}},
  set(k,v){try{localStorage.setItem(k,v)}catch(e){}}
};
export const lang = store.get('hayak_lang')==='en' ? 'en' : 'ar';
export const T = (ar,en) => lang==='en' ? en : ar;

/* الأقسام الأساسية + المجموعات المتخصصة */
export const CATS = {
  cars:{ic:'🚗',ar:'السيارات',en:'Cars & Automotive',subs:[['تأجير سيارات','Car rental'],['غسيل وعناية','Wash & detailing'],['صيانة وإصلاح','Maintenance'],['مساعدة على الطريق','Roadside & towing'],['قطع غيار','Spare parts']]},
  realestate:{ic:'🏠',ar:'الشقق والعقارات',en:'Real Estate',subs:[['إيجار','For rent'],['تمليك','For sale']]},
  medical:{ic:'🩺',ar:'الخدمات الطبية',en:'Medical Services',subs:[['أطباء','Doctors'],['معامل وأشعة','Labs & imaging'],['تمريض منزلي','Home nursing']]},
  students:{ic:'🎓',ar:'خدمات الطلبة',en:'Student Services',subs:[['دروس ودورات','Courses'],['سكن طلابي','Housing'],['خدمات دراسية','Study services']]},
  home:{ic:'🧰',ar:'حياك للمنزل',en:'HAYAK Home',extra:true,subs:[['نظافة','Cleaning'],['غسيل ومفروشات','Laundry & upholstery'],['سباكة','Plumbing'],['كهرباء','Electrical'],['نجارة','Carpentry'],['تكييف وأجهزة','AC & appliances'],['مكافحة حشرات','Pest control'],['نقل وتركيب أثاث','Moving & assembly']]},
  care:{ic:'🎁',ar:'حياك كير: الهدايا',en:'HAYAK Care: Gifts',extra:true,subs:[['ورد','Flowers'],['صناديق هدايا','Gift boxes'],['شوكولاتة','Chocolates'],['طلب خاص','Custom request']]}
};
export const catName = c => CATS[c] ? T(CATS[c].ar,CATS[c].en) : '';
export const subName = (c,s) => { const x=CATS[c]?.subs.find(y=>y[0]===s); return x ? T(x[0],x[1]) : (s||''); };
export const catOptions = () => Object.keys(CATS).map(k=>`<option value="${k}">${esc(catName(k))}</option>`).join('');
export const subOptions = c => `<option value="">${T('التخصص','Specialty')}</option>`+(CATS[c]?.subs||[]).map(s=>`<option value="${esc(s[0])}">${esc(T(s[0],s[1]))}</option>`).join('');
export const TYPES = {provider:['مقدم خدمة','Service provider'],owner:['مالك','Owner'],broker:['سمسار','Broker'],company:['شركة','Company']};
export const typeName = t => TYPES[t] ? T(...TYPES[t]) : '';

/* رفع الصور على Cloudinary بعد تصغيرها */
export async function upload(file){
  const bmp = await createImageBitmap(file), k = Math.min(1,1600/Math.max(bmp.width,bmp.height));
  const c = document.createElement('canvas'); c.width=Math.round(bmp.width*k); c.height=Math.round(bmp.height*k);
  c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
  const blob = await new Promise(r=>c.toBlob(r,'image/jpeg',.85));
  const fd = new FormData(); fd.append('file',blob,'photo.jpg'); fd.append('upload_preset','hayak_unsigned');
  const res = await fetch('https://api.cloudinary.com/v1_1/sagjtyyc/image/upload',{method:'POST',body:fd});
  const j = await res.json(); if(!res.ok||!j.secure_url) throw new Error('upload');
  return j.secure_url;
}
