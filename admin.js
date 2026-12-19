(function(){
'use strict';
var A=Appwrite,$=function(s){return document.querySelector(s)};
var client=new A.Client().setEndpoint(CFG.endpoint).setProject(CFG.project),acc=new A.Account(client),db=new A.Databases(client),sto=new A.Storage(client);
var Q=A.Query,ADM=A.Role.label('admin'),MEDIA=[],C=CFG.col;
function say(m,bad){var s=$('#msg');s.textContent=m;s.dataset.bad=bad?'1':''}
function el(tag,txt,cls){var e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e}
function perms(pub){return[A.Permission.read(pub?A.Role.any():ADM),A.Permission.update(ADM),A.Permission.delete(ADM)]}
function fileUrl(id){return CFG.endpoint+'/storage/buckets/'+CFG.bucket+'/files/'+encodeURIComponent(id)+'/view?project='+CFG.project}
function slugify(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')}
function fail(m){return function(){say(m,1)}}
/* sessão */
function show(on){$('#login').hidden=on;$('#panel').hidden=!on;$('#out').hidden=!on;if(on)open('posts')}
function init(){acc.get().then(function(u){if((u.labels||[]).indexOf('admin')<0){acc.deleteSession('current');$('#ls').textContent='Esta conta não tem permissão de administração.';show(false);return}show(true)}).catch(function(){show(false)})}
$('#login').addEventListener('submit',function(e){e.preventDefault();
 acc.createEmailPasswordSession($('#le').value.trim(),$('#lp').value).then(function(){$('#lp').value='';$('#ls').textContent='';init()}).catch(function(){$('#ls').textContent='Não foi possível iniciar sessão. Verifica os dados.'})});
$('#out').onclick=function(){acc.deleteSession('current').then(function(){$('#views').textContent='';show(false)})};
document.querySelectorAll('.tabs button').forEach(function(b){b.onclick=function(){open(b.dataset.t)}});
function open(t,m){say(m||'');document.querySelectorAll('.tabs button').forEach(function(b){b.setAttribute('aria-current',b.dataset.t===t)});
 loadMedia().then(function(){({posts:function(){crud('posts')},projects:function(){crud('projects')},settings:settings,media:media,messages:messages})[t]()})}
function loadMedia(){return db.listDocuments(CFG.db,C.media,[Q.orderDesc('$createdAt'),Q.limit(100)]).then(function(r){MEDIA=r.documents}).catch(function(){MEDIA=[]})}
/* campos */
function field(f,val){var k=f[0],ty=f[2],o=f[3]||{},e,l=el('label');l.appendChild(el('span',f[1]));
 if(/^area/.test(ty)){e=el('textarea');e.rows=+ty.slice(4)||3}
 else if(ty==='lang'||ty==='status'||ty==='image'){e=el('select');
  (ty==='lang'?[['pt','Português'],['en','English']]:ty==='status'?[['draft','Rascunho'],['published','Publicado']]:[['','— nenhuma —']].concat(MEDIA.map(function(m){return[m.fileId,m.name]}))).forEach(function(x){var op=el('option',x[1]);op.value=x[0];e.appendChild(op)})}
 else{e=el('input');e.type=ty==='number'?'number':'text'}
 if(o.max)e.maxLength=o.max;e.name=k;if(val!=null)e.value=val;l.appendChild(e);return l}
var DEFS={
 posts:{col:C.posts,title:'Notas',cols:['title','status','lang'],fields:[['title','Título','text',{req:1,max:200}],['slug','Endereço (slug; vazio = automático)','slug',{max:200}],['summary','Resumo','area2',{max:500}],['body','Conteúdo (parágrafos separados por linha em branco)','area10',{req:1,max:100000}],['category','Categoria','text',{max:80}],['cover','Imagem de capa','image'],['lang','Idioma','lang'],['status','Estado','status']]},
 projects:{col:C.projects,title:'Projectos',cols:['title','status','lang','position'],fields:[['title','Título','text',{req:1,max:200}],['description','Descrição','area4',{req:1,max:2000}],['category','Categoria','text',{max:100}],['pstate','Estado do projecto (só se confirmado)','text',{max:60}],['url','Ligação externa (https://)','url',{max:500}],['cover','Imagem','image'],['position','Ordem','number'],['lang','Idioma','lang'],['status','Publicação','status']]}};
var SEED=[['Associação dos Estudantes do Magistério','Iniciativa ligada à comunicação, informação e actividades da comunidade estudantil.','Comunidade estudantil','https://geraldocustodio045-byte.github.io/associacao-estudantes-magisterio/'],['Geraldo Custódio Blog','Plataforma digital de conteúdos e música para Angola, África e público internacional, com modelo gratuito apoiado por publicidade. Projecto independente.','Conteúdos e música','https://geraldocustodio299-ctrl.github.io/gcb/'],['Jogo «Eu Conheço o IMNE»','Jogo educativo para estimular o conhecimento sobre a instituição e a sua comunidade.','Educação','']];
function crud(name){var d=DEFS[name],v=$('#views'),cur=null;v.textContent='';v.appendChild(el('h2',d.title));
 var tw=el('div','','tbl'),tb=el('table'),th=el('tr');d.cols.concat(['']).forEach(function(c){th.appendChild(el('th',c==='status'?'Estado':c==='lang'?'Idioma':c==='position'?'Ordem':c==='title'?'Título':''))});tb.appendChild(th);tw.appendChild(tb);v.appendChild(tw);
 var f=el('form');f.noValidate=true;d.fields.forEach(function(x){f.appendChild(field(x))});
 var sv=el('button','Guardar','b');sv.type='submit';var cl=el('button','Limpar formulário','b');cl.type='button';f.appendChild(sv);f.appendChild(cl);v.appendChild(el('h3','Editar ou criar'));v.appendChild(f);
 function clear(){cur=null;f.reset()}cl.onclick=clear;
 function list(){db.listDocuments(CFG.db,d.col,[Q.orderDesc('$createdAt'),Q.limit(100)]).then(function(r){
  while(tb.rows.length>1)tb.deleteRow(1);var olds=v.querySelector('.seed');if(olds)olds.remove();
  if(name==='projects'&&!r.documents.length){var sd=el('button','Importar os 3 projectos base (português)','b seed');sd.onclick=function(){Promise.all(SEED.map(function(s,i){return db.createDocument(CFG.db,d.col,A.ID.unique(),{title:s[0],description:s[1],category:s[2],url:s[3],position:i+1,lang:'pt',status:'published',pstate:''},perms(true))})).then(function(){say('Projectos importados.');crud('projects')}).catch(fail('Não foi possível importar.'))};v.insertBefore(sd,tw)}
  r.documents.forEach(function(x){var tr=el('tr');d.cols.forEach(function(c){tr.appendChild(el('td',c==='status'?(x[c]==='published'?'Publicado':'Rascunho'):x[c]))});
   var td=el('td'),e=el('button','Editar','b'),z=el('button','Eliminar','b d');
   e.onclick=function(){cur=x;d.fields.forEach(function(q){f.elements[q[0]].value=x[q[0]]==null?'':x[q[0]]});f.elements.title.focus()};
   z.onclick=function(){if(confirm('Eliminar definitivamente «'+x.title+'»?'))db.deleteDocument(CFG.db,d.col,x.$id).then(function(){say('Eliminado.');list()}).catch(fail('Não foi possível eliminar.'))};
   td.appendChild(e);td.appendChild(document.createTextNode(' '));td.appendChild(z);tr.appendChild(td);tb.appendChild(tr)})}).catch(fail('Não foi possível carregar a lista.'))}
 f.onsubmit=function(ev){ev.preventDefault();var data={},bad='';
  d.fields.forEach(function(x){var k=x[0],ty=x[2],o=x[3]||{},raw=f.elements[k].value.trim();
   if(ty==='slug'&&!raw)raw=slugify(f.elements.title.value);
   if(o.req&&!raw)bad=x[1]+' é obrigatório.';
   if(ty==='slug'&&!/^[a-z0-9-]+$/.test(raw))bad='Slug inválido (usa a-z, 0-9 e hífen).';
   if(ty==='url'&&raw&&!/^https:\/\/[^\s]+$/.test(raw))bad='A ligação deve começar por https://';
   data[k]=ty==='number'?(parseInt(raw,10)||0):raw});
  if(bad){say(bad,1);return}
  var chk=data.slug?db.listDocuments(CFG.db,d.col,[Q.equal('slug',[data.slug]),Q.equal('lang',[data.lang])]).then(function(r){return r.documents.some(function(x){return !cur||x.$id!==cur.$id})}):Promise.resolve(false);
  chk.then(function(dup){if(dup){say('Já existe uma publicação com este slug neste idioma.',1);return}
   if(name==='posts'&&data.status==='published')data.publishedAt=(cur&&cur.publishedAt)||new Date().toISOString();
   var p=data.status==='published';
   return (cur?db.updateDocument(CFG.db,d.col,cur.$id,data,perms(p)):db.createDocument(CFG.db,d.col,A.ID.unique(),data,perms(p))).then(function(){say('Guardado.');clear();list()})
  }).catch(fail('Não foi possível guardar. Verifica a sessão e as permissões.'))};
 list()}
/* perfil e site */
var SF=[['def','Definição curta (início)','area3',{max:500}],['bio','Biografia longa','area8',{max:5000}],['interests','Interesses (um por linha)','area5',{max:1000}],['timeline','Cronologia (uma por linha: ano|texto; só datas confirmadas)','area5',{max:5000}],['photo','Fotografia','image'],['photoAlt','Texto alternativo da fotografia','text',{max:200}],['email','E-mail público de contacto (opcional)','text',{max:150}],['social','Ligações sociais (uma por linha: nome|https://…)','area3',{max:2000}]];
function settings(){var v=$('#views');v.textContent='';v.appendChild(el('h2','Perfil e site'));
 var f=el('form');f.noValidate=true;var ll=el('label');ll.appendChild(el('span','Idioma a editar'));var ls=el('select');ls.name='lang';[['pt','Português'],['en','English']].forEach(function(x){var o=el('option',x[1]);o.value=x[0];ls.appendChild(o)});ll.appendChild(ls);f.appendChild(ll);
 SF.forEach(function(x){f.appendChild(field(x))});var sv=el('button','Guardar','b');sv.type='submit';f.appendChild(sv);v.appendChild(f);
 function fill(){db.getDocument(CFG.db,C.settings,ls.value).then(function(d){SF.forEach(function(x){f.elements[x[0]].value=d[x[0]]||''})}).catch(function(){SF.forEach(function(x){f.elements[x[0]].value=''})})}
 ls.onchange=fill;fill();
 f.onsubmit=function(e){e.preventDefault();var data={},bad='';SF.forEach(function(x){data[x[0]]=f.elements[x[0]].value.trim()});
  if(data.email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email))bad='E-mail inválido.';
  data.social.split('\n').forEach(function(l){if(l.trim()&&!/^[^|]+\|https:\/\/\S+$/.test(l.trim()))bad='Ligações sociais: usa «nome|https://…» em cada linha.'});
  if(bad){say(bad,1);return}
  var id=ls.value;db.getDocument(CFG.db,C.settings,id).then(function(){return db.updateDocument(CFG.db,C.settings,id,data,perms(true))},function(){return db.createDocument(CFG.db,C.settings,id,data,perms(true))}).then(function(){say('Guardado.')}).catch(fail('Não foi possível guardar.'))}}
/* imagens */
function magic(b){b=new Uint8Array(b);if(b[0]===0xFF&&b[1]===0xD8&&b[2]===0xFF)return'image/jpeg';if(b[0]===0x89&&b[1]===0x50&&b[2]===0x4E&&b[3]===0x47)return'image/png';if(b[0]===0x52&&b[1]===0x49&&b[8]===0x57&&b[9]===0x45)return'image/webp';return''}
function media(){var v=$('#views');v.textContent='';v.appendChild(el('h2','Imagens'));
 var f=el('form');f.noValidate=true;var fl=el('label');fl.appendChild(el('span','Ficheiro (JPEG, PNG ou WebP, até 3 MB)'));var fi=el('input');fi.type='file';fi.name='file';fi.accept='image/jpeg,image/png,image/webp';fl.appendChild(fi);f.appendChild(fl);
 f.appendChild(field(['alt','Texto alternativo (obrigatório)','text',{max:200}]));f.appendChild(field(['caption','Legenda (opcional)','text',{max:200}]));
 var sv=el('button','Carregar imagem','b');sv.type='submit';f.appendChild(sv);v.appendChild(f);
 var g=el('div','','thumbs');v.appendChild(g);
 MEDIA.forEach(function(m){var fg=el('figure'),im=el('img');im.src=fileUrl(m.fileId);im.alt=m.alt||'';im.loading='lazy';fg.appendChild(im);fg.appendChild(el('figcaption',m.name));
  var z=el('button','Eliminar','b d');z.type='button';z.onclick=function(){
   Promise.all([db.listDocuments(CFG.db,C.posts,[Q.equal('cover',[m.fileId])]),db.listDocuments(CFG.db,C.projects,[Q.equal('cover',[m.fileId])]),db.listDocuments(CFG.db,C.settings,[Q.equal('photo',[m.fileId])])]).then(function(r){
    if(r.some(function(x){return x.documents.length})){say('Esta imagem está em uso (capa ou fotografia). Remove-a primeiro desses conteúdos.',1);return}
    if(!confirm('Eliminar «'+m.name+'»?'))return;
    return sto.deleteFile(CFG.bucket,m.fileId).then(function(){return db.deleteDocument(CFG.db,C.media,m.$id)}).then(function(){open('media','Imagem eliminada.')})}).catch(fail('Não foi possível eliminar.'))};
  fg.appendChild(z);g.appendChild(fg)});
 f.onsubmit=function(e){e.preventDefault();var file=fi.files[0],alt=f.elements.alt.value.trim();
  if(!file){say('Escolhe um ficheiro.',1);return}if(!alt){say('O texto alternativo é obrigatório.',1);return}
  if(file.size>3*1024*1024){say('O ficheiro excede 3 MB.',1);return}
  file.slice(0,12).arrayBuffer().then(function(buf){var kind=magic(buf);
   if(!kind||kind!==file.type){throw new Error('tipo')}
   return createImageBitmap(file).then(function(bm){if(bm.width>6000||bm.height>6000)throw new Error('dim');
    var ext={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp'}[kind],nm=(slugify(file.name.replace(/\.[^.]+$/,''))||'imagem')+'-'+Date.now().toString(36)+ext;
    return sto.createFile(CFG.bucket,A.ID.unique(),new File([file],nm,{type:kind}),perms(true)).then(function(up){
     return db.createDocument(CFG.db,C.media,A.ID.unique(),{fileId:up.$id,name:nm,mime:kind,size:file.size,alt:alt,caption:f.elements.caption.value.trim()},perms(false))})})
  }).then(function(){open('media','Imagem carregada.')}).catch(function(err){say(err.message==='tipo'?'Ficheiro inválido: só JPEG, PNG ou WebP verdadeiros.':err.message==='dim'?'Dimensões acima de 6000 px.':'Não foi possível carregar.',1)})}}
/* mensagens */
function messages(){var v=$('#views');v.textContent='';v.appendChild(el('h2','Mensagens de contacto'));
 var box=el('div');v.appendChild(box);
 db.listDocuments(CFG.db,C.messages,[Q.orderDesc('$createdAt'),Q.limit(50)]).then(function(r){
  if(!r.documents.length){box.appendChild(el('p','Ainda não há mensagens.'));return}
  r.documents.forEach(function(m){var a=el('article','','p');a.appendChild(el('h3',m.subject));a.appendChild(el('p',m.name+', '+m.email+', '+(m.$createdAt||'').slice(0,10),'st'));a.appendChild(el('p',m.message));
   var z=el('button','Eliminar','b d');z.onclick=function(){if(confirm('Eliminar esta mensagem?'))db.deleteDocument(CFG.db,C.messages,m.$id).then(function(){messages()}).catch(fail('Não foi possível eliminar.'))};a.appendChild(z);box.appendChild(a)})
 }).catch(fail('Não foi possível carregar as mensagens.'))}
init();
})();
