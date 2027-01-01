import {collection,query,where,getDocs,doc,getDoc,setDoc,serverTimestamp} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import {db,wa,$,esc,okUrl,store,lang,T,CATS,catName,subName,subOptions,catOptions,typeName,currencyOptions,setUserCurrency,formatPrice,normalizeDigits} from "./common.js?v=3";

document.documentElement.lang=lang; document.documentElement.dir=lang==='en'?'ltr':'rtl';
if(lang==='en'){
  document.title='HAYAK | Services in Egypt';
  document.querySelectorAll('[data-en]').forEach(e=>e.textContent=e.dataset.en);
  document.querySelectorAll('[data-ph]').forEach(e=>e.placeholder=e.dataset.ph);
  const b=document.querySelector('.brand'); if(b) b.lastChild.textContent=' HAYAK';
}
$('lang').textContent=T('English','عربي');
$('lang').onclick=()=>{store.set('hayak_lang',lang==='en'?'ar':'en');location.reload();};
if($('curr')){
  $('curr').innerHTML=currencyOptions();
  $('curr').onchange=()=>{setUserCurrency($('curr').value);view();};
}
$('float-wa').href=wa(T('السلام عليكم، أرغب في الاستفسار عن خدمات حياك','Hello, I would like to ask about HAYAK services'));

const opt=(u,w)=>/res\.cloudinary\.com\/.+\/image\/upload\//.test(u)?u.replace('/upload/',`/upload/f_auto,q_auto,w_${w}/`):u;
const imgsOf=x=>(Array.isArray(x.imgs)&&x.imgs.length?x.imgs:(x.img?[x.img]:[])).filter(okUrl);
const digits=s=>normalizeDigits(s);
const num=p=>{const d=digits(p).replace(/[^\d.]/g,'');return d?parseFloat(d):NaN;};
const pid=new URLSearchParams(location.search).get('p');
let items=[],cur='all',sub='';

const catBtn=(k,ic,name)=>`<button class="cat ${cur===k?'on':''}" data-c="${k}"><div class="ic">${ic}</div><b>${esc(name)}</b></button>`;
function nav(){
  $('cats').innerHTML=catBtn('all','✨',T('كل الخدمات','All Services'))+Object.keys(CATS).filter(k=>!CATS[k].extra).map(k=>catBtn(k,CATS[k].ic,catName(k))).join('');
  $('colls').innerHTML=Object.keys(CATS).filter(k=>CATS[k].extra).map(k=>`<button class="chip ${cur===k?'on':''}" data-c="${k}">${CATS[k].ic} ${esc(catName(k))}</button>`).join('');
  $('subs').innerHTML=(CATS[cur]?.subs||[]).map(s=>`<button class="chip ${sub===s[0]?'on':''}" data-s="${esc(s[0])}">${esc(T(s[0],s[1]))}</button>`).join('');
}
function view(){
  const q=$('q').value.trim().toLowerCase(),city=$('city').value,sort=$('sort').value;
  let L=items.filter(x=>(!pid||x.ownerId===pid)&&(cur==='all'||x.cat===cur)&&(!sub||x.sub===sub)&&(!city||x.city===city)&&(!q||[x.title,x.desc,x.city,x.sub,x.providerName].join(' ').toLowerCase().includes(q)));
  if(sort!=='new') L=[...L].sort((a,b)=>{const A=num(a.price),B=num(b.price);if(isNaN(A))return 1;if(isNaN(B))return -1;return sort==='lo'?A-B:B-A;});
  $('count').textContent=L.length?T(`${L.length} إعلان`,`${L.length} listings`):'';
  if(!L.length){$('grid').innerHTML=`<div class="empty">${T('لا توجد إعلانات مطابقة حالياً. يمكنك إرسال طلبك وسيبحث فريقنا عن المناسب لك.','No matching listings yet. Send a request and our team will look for you.')}<br><br><button class="btn g" data-req="">${T('أرسل طلبك','Send a request')}</button></div>`;return;}
  $('grid').innerHTML=L.map(x=>{const im=imgsOf(x),i=items.indexOf(x);return `<article class="item" data-i="${i}">
    <div class="ph">${im[0]?`<img src="${esc(opt(im[0],600))}" alt="${esc(x.title)}" loading="lazy">`:CATS[x.cat]?.ic||'📌'}<span class="tag">${esc(x.sub?subName(x.cat,x.sub):catName(x.cat))}</span></div>
    <div class="body"><h3>${esc(x.title)}</h3>${x.price?`<div class="price">${formatPrice(x.price)}</div>`:''}<div class="mu">${x.city?'📍 '+esc(x.city):''}</div>
    ${x.ownerId?`<a class="link" href="?p=${encodeURIComponent(x.ownerId)}">${esc(x.providerName||T('صفحة الشريك','Partner page'))}</a>`:''}
    <div class="row"><button class="btn g" data-open="${i}">${T('التفاصيل','Details')}</button><button class="btn" data-req="${i}">${T('اطلب','Request')}</button></div></div></article>`;}).join('');
}
function show(html){$('mbox').innerHTML=`<button class="x" id="mx" aria-label="close">✕</button>`+html;$('modal').classList.add('on');document.body.style.overflow='hidden';$('mx').onclick=close;}
function close(){$('modal').classList.remove('on');document.body.style.overflow='';}
function details(i){
  const x=items[i],im=imgsOf(x);
  show(`<div class="main">${im[0]?`<img id="big" src="${esc(opt(im[0],1200))}" alt="">`:CATS[x.cat]?.ic||'📌'}</div>
    <div class="thumbs">${im.length>1?im.map(u=>`<img src="${esc(opt(u,200))}" data-full="${esc(opt(u,1200))}" alt="">`).join(''):''}</div>
    <div class="det"><span class="mu">${esc(catName(x.cat))}${x.city?' • '+esc(x.city):''}</span><h3>${esc(x.title)}</h3>${x.price?`<div class="price">${formatPrice(x.price)}</div>`:''}<div class="desc">${esc(x.desc||'')}</div>
    <button class="btn" style="width:100%" data-req="${i}">${T('إرسال طلب','Send a request')}</button></div>`);
}
function requestForm(i){
  const x=i===''||i==null?null:items[+i];
  show(`<form class="form" id="rf"><h3>${T('إرسال طلب','Send a request')}</h3>${x?`<div class="mu">${esc(x.title)}</div>`:`<select id="rc">${catOptions()}</select><select id="rs"></select>`}
    <input id="rn" required maxlength="80" placeholder="${T('الاسم','Name')}">
    <input id="rp" required type="tel" maxlength="20" placeholder="${T('رقم الموبايل (بكود الدولة إن كنت خارج مصر)','Mobile number with country code')}">
    <input id="rl" maxlength="200" placeholder="${T('عنوان تنفيذ الخدمة أو التوصيل في مصر','Service or delivery address in Egypt')}">
    <label>${T('التاريخ المطلوب','Preferred date')}<input id="rd" type="date"></label>
    <textarea id="rt" rows="4" maxlength="1000" placeholder="${T('تفاصيل الطلب (المقاسات، الميزانية، رسالة الإهداء...)','Details (dimensions, budget, gift message...)')}"></textarea>
    <button class="btn g" id="rb">${T('إرسال','Send')}</button><div id="rm"></div></form>`);
  if(!x){const c=$('rc');if(cur!=='all')c.value=cur;const f=()=>$('rs').innerHTML=subOptions(c.value);c.onchange=f;f();}
  $('rf').onsubmit=async e=>{
    e.preventDefault(); const phone=digits($('rp').value).replace(/[^\d+]/g,'');
    if(phone.length<8){$('rm').textContent=T('رقم الموبايل غير صحيح','Invalid mobile number');return;}
    $('rb').disabled=true;
    const ref='HY-'+Date.now().toString(36).slice(-4).toUpperCase()+Math.random().toString(36).slice(2,5).toUpperCase();
    const o={ref,status:'new',name:$('rn').value.trim(),phone,address:$('rl').value.trim(),date:$('rd').value,details:$('rt').value.trim(),
      cat:x?x.cat:$('rc').value,sub:x?(x.sub||''):$('rs').value,listingId:x?x.id:'',listingTitle:x?x.title:'',providerId:x?(x.ownerId||''):'',createdAt:serverTimestamp()};
    try{await setDoc(doc(db,'requests',ref),o);}
    catch(err){$('rb').disabled=false;$('rm').textContent=T('تعذر إرسال الطلب، حاول مرة أخرى.','Could not send. Please try again.');return;}
    show(`<div class="form"><h3>${T('تم استلام طلبك','Request received')}</h3><div>${T('رقم الطلب','Reference')}: <b>${ref}</b></div><div class="mu">${T('الطلب لا يعد مؤكداً حتى يتواصل معك فريقنا بالسعر والموعد.','Not confirmed until our team confirms price and time.')}</div><a class="btn" target="_blank" rel="noopener" href="${wa(T('السلام عليكم، طلبي رقم ','Hello, my request number is ')+ref)}">${T('متابعة على واتساب','Follow up on WhatsApp')}</a></div>`);
  };
}
document.addEventListener('click',e=>{
  const r=e.target.closest('[data-req]'); if(r) return requestForm(r.dataset.req);
  if(e.target.id==='hero-req') return requestForm('');
  const open=e.target.closest('[data-open]'); if(open) return details(+open.dataset.open);
  if(e.target.dataset.full&&$('big')) return void($('big').src=e.target.dataset.full);
  if(e.target.closest('a')) return;
  const c=e.target.closest('[data-c]'); if(c){cur=c.dataset.c;sub='';nav();view();return;}
  const s=e.target.closest('[data-s]'); if(s){sub=sub===s.dataset.s?'':s.dataset.s;nav();view();return;}
  const it=e.target.closest('.item'); if(it) return details(+it.dataset.i);
  if(e.target===$('modal')) close();
});
addEventListener('keydown',e=>{if(e.key==='Escape')close();});
['q','city','sort'].forEach(i=>{
  $(i).addEventListener('input',view);
  $(i).addEventListener('change',view);
});
nav();

async function provider(){
  if(!pid) return;
  const s=await getDoc(doc(db,'providers',pid)); if(!s.exists()) return;
  const p=s.data();
  $('top').style.display='none';
  $('cats').style.marginTop='16px';
  $('prov').innerHTML=`<div class="prov"><div class="cover" ${okUrl(p.cover)?`style="background-image:url('${esc(encodeURI(p.cover))}')"`:''}></div><div class="info">${okUrl(p.photo)?`<img class="av" src="${esc(opt(p.photo,200))}" alt="">`:'<div class="av"></div>'}
    <h2 style="margin:6px 0 0">${esc(p.name)}</h2><div class="mu">${esc(typeName(p.type))}${p.city?' • '+esc(p.city):''}</div><p style="white-space:pre-wrap">${esc(p.bio)}</p></div></div>`;
}
try{
  const s=await getDocs(query(collection(db,'listings'),where('active','==',true)));
  items=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0));
  [...new Set(items.map(x=>x.city).filter(Boolean))].sort().forEach(c=>$('city').add(new Option(c,c)));
  view();
}catch(e){$('grid').innerHTML=`<div class="empty">${T('تعذر تحميل الإعلانات، حاول لاحقاً.','Could not load listings.')}</div>`;}
provider().catch(()=>{});

const norm=p=>{let d=digits(p).replace(/\D/g,'');if(d.startsWith('0020'))d=d.slice(4);else if(d.startsWith('20')&&d.length===12)d=d.slice(2);if(d.length===10&&d.startsWith('1'))d='0'+d;return d;};
$('lbtn').onclick=async()=>{
  const p=norm($('lphone').value),r=$('lresult'),m=$('lmsg');
  if(p.length!==11){r.textContent='';m.textContent=T('رقم الموبايل غير صحيح','Invalid mobile number');return;}
  try{const s=await getDoc(doc(db,'loyalty',p+'_'+$('lcat').value)),st=s.exists()?s.data().stars||0:0;
    r.textContent='★'.repeat(st)+'☆'.repeat(5-st);
    m.textContent=st>=5?T('معاملتك القادمة مجانية','Your next transaction is free'):T(`المتبقي ${5-st} معاملات للمعاملة المجانية`,`${5-st} more to a free transaction`);
  }catch(e){m.textContent=T('حدث خطأ، حاول مرة أخرى','Something went wrong');}
};
