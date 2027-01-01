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

/* ===== نظام تعدد العملات (Multi-Currency) ===== */
export const CURRENCIES = {
  EGP: { code:'EGP', rate:1,      symAr:'ج.م', symEn:'EGP', ar:'مصر (ج.م)',   en:'Egypt (EGP)' },
  USD: { code:'USD', rate:0.020,  symAr:'$',   symEn:'$',   ar:'دولار أمريكي', en:'US Dollar (USD)' },
  EUR: { code:'EUR', rate:0.019,  symAr:'€',   symEn:'€',   ar:'يورو أوروبي',  en:'Euro (EUR)' },
  SAR: { code:'SAR', rate:0.075,  symAr:'ر.س', symEn:'SAR', ar:'ريال سعودي',   en:'Saudi Riyal (SAR)' },
  KWD: { code:'KWD', rate:0.0061, symAr:'د.ك', symEn:'KWD', ar:'دينار كويتي',  en:'Kuwaiti Dinar (KWD)' }
};

export const userCurrency = () => {
  const c = store.get('hayak_curr') || 'EGP';
  return CURRENCIES[c] ? c : 'EGP';
};
export const setUserCurrency = code => {
  if (CURRENCIES[code]) store.set('hayak_curr', code);
};

/* تحويل السعر لعرض السعر المصري + السعر بعملة العميل الأجنبي إن وجدت */
export const formatPrice = (rawPrice, targetCurr = userCurrency()) => {
  const str = String(rawPrice ?? '').trim();
  if (!str) return '';
  const num = parseFloat(str.replace(/[^\d.]/g, ''));
  if (!Number.isFinite(num) || num <= 0) return esc(str);

  const egpText = `${num.toLocaleString('en-US')} ${T('ج.م', 'EGP')}`;
  if (targetCurr === 'EGP' || !CURRENCIES[targetCurr]) return egpText;

  const cur = CURRENCIES[targetCurr];
  const converted = num * cur.rate;
  const formattedConv = converted >= 100
    ? Math.round(converted).toLocaleString('en-US')
    : converted.toFixed(1);
  const sym = T(cur.symAr, cur.symEn);

  return `${egpText} <small style="color:#10B981;font-weight:normal">(≈ ${formattedConv} ${sym})</small>`;
};
export const currencyOptions = () =>
  Object.values(CURRENCIES).map(c =>
    `<option value="${c.code}" ${userCurrency()===c.code?'selected':''}>${esc(T(c.ar,c.en))}</option>`
  ).join('');

/* الأقسام الأساسية + المجموعات المتخصصة لمنظومة HAYAK */
export const CATS = {
  cars:{ic:'🚗',ar:'السيارات',en:'Cars & Automotive',subs:[['تأجير سيارات','Car rental'],['غسيل وعناية','Wash & detailing'],['صيانة وإصلاح','Maintenance'],['مساعدة على الطريق','Roadside & towing'],['قطع غيار','Spare parts']]},
  realestate:{ic:'🏠',ar:'الشقق والعقارات',en:'Real Estate',subs:[['إيجار','For rent'],['تمليك','For sale'],['إداري وتجاري','Commercial & admin'],['أراضي','Land']]},
  construction:{ic:'🏗️',ar:'المقاولات والتشطيبات',en:'Construction & Finishing',extra:true,subs:[['تشطيب كامل','Full finishing'],['مقاولات عامة','General contracting'],['دهانات وديكور','Painting & decor'],['سباكة وكهرباء','Plumbing & electrical'],['تصميم داخلي','Interior design']]},
  legal:{ic:'⚖️',ar:'الخدمات القانونية',en:'HAYAK Legal',extra:true,subs:[['عقود عقارية','Real estate contracts'],['تأسيس شركات','Company formation'],['استشارات قانونية','Legal consultations'],['مراجعة مستندات','Document review']]},
  furniture:{ic:'🛋️',ar:'الأثاث والمفروشات',en:'HAYAK Furniture',extra:true,subs:[['أثاث جديد','New furniture'],['أثاث مستعمل','Used furniture'],['باقات تأثيث شقق','Apartment bundles'],['أجهزة كهربائية','Appliances']]},
  medical:{ic:'🩺',ar:'الخدمات الطبية',en:'Medical Services',subs:[['أطباء','Doctors'],['معامل وأشعة','Labs & imaging'],['تمريض منزلي','Home nursing']]},
  students:{ic:'🎓',ar:'خدمات الطلبة',en:'Student Services',subs:[['دروس ودورات','Courses'],['سكن طلابي','Housing'],['خدمات دراسية','Study services']]},
  home:{ic:'🧰',ar:'حياك للمنزل',en:'HAYAK Home',extra:true,subs:[['نظافة','Cleaning'],['غسيل ومفروشات','Laundry & upholstery'],['سباكة','Plumbing'],['كهرباء','Electrical'],['نجارة','Carpentry'],['تكييف وأجهزة','AC & appliances'],['مكافحة حشرات','Pest control'],['نقل وتركيب أثاث','Moving & assembly']]},
  care:{ic:'🎁',ar:'حياك كير: الهدايا',en:'HAYAK Care: Gifts',extra:true,subs:[['ورد','Flowers'],['صناديق هدايا','Gift boxes'],['شوكولاتة','Chocolates'],['طلب خاص','Custom request']]}
};
export const catName = c => CATS[c] ? T(CATS[c].ar,CATS[c].en) : '';
export const subName = (c,s) => { const x=CATS[c]?.subs.find(y=>y[0]===s); return x ? T(x[0],x[1]) : (s||''); };
export const catOptions = () => Object.keys(CATS).map(k=>`<option value="${k}">${esc(catName(k))}</option>`).join('');
export const subOptions = c => `<option value="">${T('التخصص','Specialty')}</option>`+(CATS[c]?.subs||[]).map(s=>`<option value="${esc(s[0])}">${esc(T(s[0],s[1]))}</option>`).join('');
export const TYPES = {
  provider:['مقدم خدمة','Service provider'],
  owner:['مالك','Owner'],
  broker:['سمسار / وسيط','Broker'],
  lawyer:['محامي','Lawyer'],
  law_firm:['مكتب محاماة','Law firm'],
  contractor:['مقاول','Contractor'],
  engineer:['مهندس','Engineer'],
  furniture_seller:['معرض / بائع أثاث','Furniture seller'],
  company:['شركة','Company']
};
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
