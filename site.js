// ... existing code ...
import {collection,query,where,getDocs,doc,getDoc,setDoc,serverTimestamp} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import {db,wa,$,esc,okUrl,store,lang,T,CATS,catName,subName,subOptions,catOptions,typeName,currencyOptions,setUserCurrency,formatPrice} from "./common.js";

document.documentElement.lang=lang; document.documentElement.dir=lang==='en'?'ltr':'rtl';
if(lang==='en'){
// ... existing code ...
}
$('lang').textContent=T('English','عربي');
$('lang').onclick=()=>{store.set('hayak_lang',lang==='en'?'ar':'en');location.reload();};
if($('curr')){
  $('curr').innerHTML=currencyOptions();
  $('curr').onchange=()=>{setUserCurrency($('curr').value);view();};
}
$('float-wa').href=wa(T('السلام عليكم، أرغب في الاستفسار عن خدمات حياك','Hello, I would like to ask about HAYAK services'));
// ... existing code ...
  $('grid').innerHTML=L.map(x=>{const im=imgsOf(x),i=items.indexOf(x);return `<article class="item" data-i="${i}">
    <div class="ph">${im[0]?`<img src="${esc(opt(im[0],600))}" alt="${esc(x.title)}" loading="lazy">`:CATS[x.cat]?.ic||'📌'}<span class="tag">${esc(x.sub?subName(x.cat,x.sub):catName(x.cat))}</span></div>
    <div class="body"><h3>${esc(x.title)}</h3>${x.price?`<div class="price">${formatPrice(x.price)}</div>`:''}<div class="mu">${x.city?'📍 '+esc(x.city):''}</div>
    ${x.ownerId?`<a class="link" href="?p=${encodeURIComponent(x.ownerId)}">${esc(x.providerName||T('صفحة الشريك','Partner page'))}</a>`:''}
    <div class="row"><button class="btn g" data-open="${i}">${T('التفاصيل','Details')}</button><button class="btn" data-req="${i}">${T('اطلب','Request')}</button></div></div></article>`;}).join('');
}
// ... existing code ...
  show(`<div class="main">${im[0]?`<img id="big" src="${esc(opt(im[0],1200))}" alt="">`:CATS[x.cat]?.ic||'📌'}</div>
    <div class="thumbs">${im.length>1?im.map(u=>`<img src="${esc(opt(u,200))}" data-full="${esc(opt(u,1200))}" alt="">`).join(''):''}</div>
    <div class="det"><span class="mu">${esc(catName(x.cat))}${x.city?' • '+esc(x.city):''}</span><h3>${esc(x.title)}</h3>${x.price?`<div class="price">${formatPrice(x.price)}</div>`:''}<div class="desc">${esc(x.desc||'')}</div>
    <button class="btn" style="width:100%" data-req="${i}">${T('إرسال طلب','Send a request')}</button></div>`);
}
// ... existing code ...
