(function(){
'use strict';
var T={
pt:{nBio:'Biografia',nGal:'Galeria',partilhar:'Partilhar',copiado:'Ligação copiada',todos:'Todos',galV:'Fotografias e vídeos ainda não publicados.',nProj:'Projectos',nNotas:'Notas',nCont:'Contacto',noLink:'Ligação ainda não fornecida.',load:'A carregar…',fNome:'Nome',fMail:'E-mail',fAss:'Assunto',fMsg:'Mensagem',fEnv:'Enviar mensagem',fechar:'Fechar',
 priv:'Os dados enviados servem apenas para responder à tua mensagem.',vazio:'Ainda não há notas publicadas.',erroN:'Não foi possível carregar as notas. Tenta mais tarde.',soPT:'Disponível apenas em português.',ok:'Mensagem enviada.',erro:'Não foi possível enviar. Verifica os campos e tenta de novo.',inval:'Preenche todos os campos com um e-mail válido.',foot:'Todos os direitos reservados.'},
en:{nBio:'Biography',nGal:'Gallery',partilhar:'Share',copiado:'Link copied',todos:'All',galV:'Photos and videos not published yet.',nProj:'Projects',nNotas:'Notes',nCont:'Contact',noLink:'Link not provided yet.',load:'Loading…',fNome:'Name',fMail:'Email',fAss:'Subject',fMsg:'Message',fEnv:'Send message',fechar:'Close',
 def:'Young Angolan, born in 2007, from Ndalatando, Cuanza Norte. This is where he documents his path and the projects he takes part in.',
 bio:'Geraldo Abril Xavier Custódio is a young Angolan born in 2007, associated with the city of Ndalatando in Cuanza Norte province. He is in 12th grade at Magistério Nº 1028 Comandante Benedito. His interests include technology, entrepreneurship, communication, project development, web design and linguistics. This space documents his path and presents initiatives he develops or takes part in.',
 iTit:'Interests',i1:'Technology',i2:'Entrepreneurship',i3:'Communication',i4:'Project development',i5:'Web design',i6:'Linguistics',fNom:'Full name',fNasc:'Born',fNac:'Nationality',vNac:'Angolan',fOrig:'Origin',fForm:'Education',vForm:'12th grade, Magistério Nº 1028 Comandante Benedito',priv2:'Privacy',c1:'Student community',c2:'Content and music',c3:'Education',todoBio:'Timeline and photo: not provided yet. The owner completes them in the admin panel.',
 p1t:'Students’ Association of the Magistério',p1:'An initiative about communication, information and activities of the student community.',
 p2t:'Geraldo Custódio Blog',p2:'A digital platform for content and music for Angola, Africa and an international audience, free and ad-supported. An independent project.',
 p3t:'Game “Eu Conheço o IMNE”',p3:'An educational game that encourages knowledge of the institution and its community.',
 priv:'The data you send is used only to reply to your message.',vazio:'No published notes yet.',erroN:'Notes could not be loaded. Try again later.',soPT:'Available in Portuguese only.',ok:'Message sent.',erro:'Could not send. Check the fields and try again.',inval:'Fill in every field with a valid email.',foot:'All rights reserved.'}};
var lang=(function(){try{return localStorage.getItem('lang')||'pt'}catch(e){return 'pt'}})();
var $=function(s){return document.querySelector(s)};
var ready=!!(window.Appwrite&&window.CFG),client,db,Q;
if(ready){client=new Appwrite.Client().setEndpoint(CFG.endpoint).setProject(CFG.project);db=new Appwrite.Databases(client);Q=Appwrite.Query}
function t(k){return (lang==='en'&&T.en[k])||T.pt[k]||''}
function trEl(e){var k=e.dataset.i;if(e.dataset.pt==null)e.dataset.pt=e.textContent;e.textContent=(lang==='en'&&T.en[k])||T.pt[k]||e.dataset.pt}
function tr(root){if(root.dataset&&root.dataset.i)trEl(root);root.querySelectorAll('[data-i]').forEach(trEl)}
var saved={};['#ints','#plist','#gal'].forEach(function(s){saved[s]=$(s).innerHTML});
function back(s){var e=$(s);e.innerHTML=saved[s];tr(e)}
function el(tag,txt,cls){var e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e}
function fileUrl(id,b){return CFG.endpoint+'/storage/buckets/'+(b||CFG.bucket)+'/files/'+encodeURIComponent(id)+'/view?project='+CFG.project}
function safe(u){return /^https?:\/\//i.test(u||'')}
function apply(){
 document.documentElement.lang=lang==='pt'?'pt-PT':'en';tr(document);
 document.querySelectorAll('.lang button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.l===lang)});
 loadPosts();loadSettings();loadProjects();loadGallery();
}
document.querySelectorAll('.lang button').forEach(function(b){b.onclick=function(){lang=b.dataset.l;try{localStorage.setItem('lang',lang)}catch(e){}apply()}});
function loadPosts(){
 var box=$('#posts');box.textContent=t('load');
 if(!ready){box.textContent=t('erroN');return}
 db.listDocuments(CFG.db,CFG.col.posts,[Q.equal('status',['published']),Q.equal('lang',[lang]),Q.orderDesc('publishedAt'),Q.limit(20)])
 .then(function(r){box.textContent='';
  if(!r.documents.length){box.appendChild(el('p',t('vazio')));return}
  r.documents.forEach(function(d){var a=el('article','','p');
   if(d.cover){var im=el('img');im.src=fileUrl(d.cover);im.alt='';im.loading='lazy';im.className='cover';a.appendChild(im)}
   var h=el('h3'),b=el('a',d.title);b.href='#nota-'+d.slug;b.onclick=function(e){e.preventDefault();openPost(d)};h.appendChild(b);a.appendChild(h);
   a.appendChild(el('p',(d.publishedAt||'').slice(0,10)+(d.category?', '+d.category:''),'st'));a.appendChild(el('p',d.summary||''));box.appendChild(a)})})
 .catch(function(){box.textContent=t('erroN')});
}
function openPost(d){if($('#dlg').open)return;try{history.replaceState(null,'','#nota-'+d.slug)}catch(e){}$('#dt').textContent=d.title;$('#sh').textContent=t('partilhar');var b=$('#db');b.textContent='';String(d.body||'').split(/\n{2,}/).forEach(function(p){b.appendChild(el('p',p))});$('#dlg').showModal()}
$('#dc').onclick=function(){$('#dlg').close()};
$('#dlg').addEventListener('close',function(){if(/^#nota-/.test(location.hash)){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}});
$('#sh').onclick=function(){var u=location.href,ti=$('#dt').textContent;if(navigator.share){navigator.share({title:ti,url:u}).catch(function(){})}else if(navigator.clipboard){navigator.clipboard.writeText(u).then(function(){$('#sh').textContent=t('copiado')}).catch(function(){})}};
function fromHash(){var m=/^#nota-([a-z0-9-]+)$/.exec(location.hash);if(!m||!ready||$('#dlg').open)return;
 db.listDocuments(CFG.db,CFG.col.posts,[Q.equal('slug',[m[1]]),Q.equal('status',['published']),Q.limit(1)]).then(function(r){if(r.documents[0])openPost(r.documents[0])}).catch(function(){})}
window.addEventListener('hashchange',fromHash);
function loadSettings(){
 var def=$('.def'),bio=$('p[data-i=bio]'),fig=$('#photo'),tl=$('#tl'),ci=$('#cinfo'),todo=$('.todo');
 function reset(){back('#ints');trEl(def);trEl(bio);fig.hidden=true;tl.hidden=true;tl.textContent='';ci.textContent='';todo.hidden=false}
 if(!ready)return;
 db.getDocument(CFG.db,CFG.col.settings,lang).then(function(d){
  reset();
  if(d.def)def.textContent=d.def;
  if(d.bio)bio.textContent=d.bio;
  var its=(d.interests||'').split('\n').map(function(x){return x.trim()}).filter(Boolean);
  if(its.length){var u=$('#ints');u.textContent='';its.forEach(function(x){u.appendChild(el('li',x))})}
  var rows=(d.timeline||'').split('\n').map(function(x){return x.split('|')}).filter(function(x){return x.length>1&&x[0].trim()});
  rows.forEach(function(x){var r=el('div');r.appendChild(el('dt',x[0].trim()));r.appendChild(el('dd',x.slice(1).join('|').trim()));tl.appendChild(r)});
  tl.hidden=!rows.length;
  if(d.photo){var im=fig.querySelector('img');im.src=fileUrl(d.photo);im.alt=d.photoAlt||'';fig.hidden=false}
  todo.hidden=!!(d.photo&&rows.length);
  if(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email||'')){var m=el('a',d.email);m.href='mailto:'+d.email;ci.appendChild(m)}
  (d.social||'').split('\n').forEach(function(x){var p=x.split('|');if(p.length>1&&safe(p[1].trim())){var a=el('a',p[0].trim());a.href=p[1].trim();a.target='_blank';a.rel='noopener noreferrer';if(ci.childNodes.length)ci.appendChild(document.createTextNode(' '));ci.appendChild(a)}});
 }).catch(reset);
}
function loadProjects(){
 var box=$('#plist');if(!ready)return;
 db.listDocuments(CFG.db,CFG.col.projects,[Q.equal('status',['published']),Q.equal('lang',[lang]),Q.orderAsc('position'),Q.limit(50)]).then(function(r){
  if(!r.documents.length){back('#plist');return}
  box.textContent='';
  r.documents.forEach(function(d){var a=el('div','','p');
   if(d.cover){var im=el('img');im.src=fileUrl(d.cover);im.alt='';im.loading='lazy';im.className='cover';a.appendChild(im)}
   var h=el('h3');if(safe(d.url)){var l=el('a',d.title);l.href=d.url;l.target='_blank';l.rel='noopener noreferrer';h.appendChild(l)}else h.textContent=d.title;
   a.appendChild(h);var meta=[d.category,d.pstate].filter(Boolean).join(', ');if(meta)a.appendChild(el('p',meta,'pos'));
   a.appendChild(el('p',d.description));box.appendChild(a)});
 }).catch(function(){back('#plist')});
}
function ytId(u){var m=/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#\s]*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})(?:[?&#\/]|$)/.exec(u||'');return m?m[1]:''}
function loadGallery(){
 var box=$('#gal'),msg=$('#galmsg'),al=$('#albums');if(!ready)return;
 function none(){al.textContent='';back('#gal');msg.hidden=false}
 function show(docs,album){box.textContent='';
  docs.filter(function(d){return !album||d.album===album}).forEach(function(d){var b=el('button','','tile');b.type='button';
   if(d.kind==='image'&&d.file){var im=el('img');im.src=fileUrl(d.file);im.alt=d.alt||d.caption||'';im.loading='lazy';b.appendChild(im)}
   else{b.appendChild(el('span','▶','play'));b.setAttribute('aria-label','Vídeo'+(d.caption?': '+d.caption:''))}
   if(d.caption)b.appendChild(el('span',d.caption,'cap'));
   b.onclick=function(){lightbox(d)};box.appendChild(b)})}
 db.listDocuments(CFG.db,CFG.col.gallery,[Q.equal('status',['published']),Q.orderAsc('position'),Q.limit(60)]).then(function(r){
  if(!r.documents.length){none();return}
  msg.hidden=true;al.textContent='';
  var names=[];r.documents.forEach(function(d){if(d.album&&names.indexOf(d.album)<0)names.push(d.album)});
  if(names.length>=2){[''].concat(names).forEach(function(n){var b=el('button',n||t('todos'));b.type='button';b.setAttribute('aria-pressed',n===''?'true':'false');
   b.onclick=function(){al.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed','false')});b.setAttribute('aria-pressed','true');show(r.documents,n)};al.appendChild(b)})}
  show(r.documents,'');
 }).catch(none);
}
function lightbox(d){var c=$('#lbc');c.textContent='';var id=ytId(d.url);
 if(d.kind==='image'&&d.file){var im=el('img');im.src=fileUrl(d.file);im.alt=d.alt||d.caption||'';c.appendChild(im)}
 else if(id){var f=el('iframe');f.src='https://www.youtube-nocookie.com/embed/'+id;f.title=d.caption||'Vídeo';f.allow='fullscreen; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';c.appendChild(f)}
 else if(d.vfile){var v=el('video');v.controls=true;v.preload='metadata';v.src=fileUrl(d.vfile,CFG.videos);c.appendChild(v)}
 else if(safe(d.url)){var l=el('a','Abrir vídeo');l.href=d.url;l.target='_blank';l.rel='noopener noreferrer';c.appendChild(l)}
 $('#lbcap').textContent=d.caption||'';$('#lb').showModal()}
$('#lbx').onclick=function(){$('#lb').close()};
$('#lb').addEventListener('close',function(){$('#lbc').textContent=''});
$('#cf').addEventListener('submit',function(e){e.preventDefault();var f=e.target,s=$('#cs'),v=function(n){return f.elements[n].value.trim()};
 if(f.elements.website.value)return;
 if(!v('name')||!v('subject')||!v('message')||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email'))){s.textContent=t('inval');return}
 if(!ready){s.textContent=t('erro');return}
 db.createDocument(CFG.db,CFG.col.messages,Appwrite.ID.unique(),{name:v('name'),email:v('email'),subject:v('subject'),message:v('message')})
 .then(function(){s.textContent=t('ok');f.reset()}).catch(function(){s.textContent=t('erro')});});
apply();fromHash();
})();
