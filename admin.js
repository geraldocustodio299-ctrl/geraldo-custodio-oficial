(function(){
'use strict';
var A=Appwrite,$=function(s){return document.querySelector(s)};
var client=new A.Client().setEndpoint(CFG.endpoint).setProject(CFG.project),acc=new A.Account(client),db=new A.Databases(client),sto=new A.Storage(client);
var Q=A.Query,ADM=A.Role.label('admin'),MEDIA=[],C=CFG.col;
function say(m,bad){var s=$('#msg');s.textContent=m;s.dataset.bad=bad?'1':''}
function el(tag,txt,cls){var e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e}
function perms(pub){return[A.Permission.read(pub?A.Role.any():ADM),A.Permission.update(ADM),A.Permission.delete(ADM)]}
function fileUrl(id,b){return CFG.endpoint+'/storage/buckets/'+(b||CFG.bucket)+'/files/'+encodeURIComponent(id)+'/view?project='+CFG.project}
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
 loadMedia().then(function(){({posts:function(){crud('posts')},projects:function(){crud('projects')},settings:settings,media:media,messages:messages,gallery:function(){crud('gallery')}})[t]()})}
function loadMedia(){return db.listDocuments(CFG.db,C.media,[Q.orderDesc('$createdAt'),Q.limit(100)]).then(function(r){MEDIA=r.documents}).catch(function(){MEDIA=[]})}
/* campos */
function field(f,val){var k=f[0],ty=f[2],o=f[3]||{},e,l=el('label');l.appendChild(el('span',f[1]));
 if(/^area/.test(ty)){e=el('textarea');e.rows=+ty.slice(4)||3}
 else if(ty==='lang'||ty==='status'||ty==='image'||ty==='video'||ty==='kind'){e=el('select');
  var pick=function(p){return[['','— nenhum —']].concat(MEDIA.filter(function(m){return(m.mime||'').indexOf(p)===0}).map(function(m){return[m.fileId,m.name]}))};
  (ty==='lang'?[['pt','Português'],['en','English']]:ty==='status'?[['draft','Rascunho'],['published','Publicado']]:ty==='kind'?[['image','Fotografia'],['video','Vídeo']]:ty==='video'?pick('video/'):pick('image/')).forEach(function(x){var op=el('option',x[1]);op.value=x[0];e.appendChild(op)})}
 else{e=el('input');e.type=ty==='number'?'number':'text'}
 if(o.max)e.maxLength=o.max;e.name=k;if(val!=null)e.value=val;l.appendChild(e);return l}
var DEFS={
 posts:{col:C.posts,title:'Notas',cols:['title','status','lang'],fields:[['title','Título','text',{req:1,max:200}],['slug','Endereço (slug; vazio = automático)','slug',{max:200}],['summary','Resumo','area2',{max:500}],['body','Conteúdo (parágrafos separados por linha em branco)','area10',{req:1,max:100000}],['category','Categoria','text',{max:80}],['cover','Imagem de capa','image'],['lang','Idioma','lang'],['status','Estado','status']]},
 projects:{col:C.projects,title:'Projectos',cols:['title','status','lang','position'],fields:[['title','Título','text',{req:1,max:200}],['description','Descrição','area4',{req:1,max:2000}],['category','Categoria','text',{max:100}],['pstate','Estado do projecto (só se confirmado)','text',{max:60}],['url','Ligação externa (https://)','url',{max:500}],['cover','Imagem','image'],['position','Ordem','number'],['lang','Idioma','lang'],['status','Publicação','status']]},
 gallery:{col:C.gallery,title:'Galeria',cols:['caption','kind','status','position'],fields:[['kind','Tipo','kind'],['caption','Legenda','text',{max:200}],['album','Álbum (opcional)','text',{max:80}],['file','Fotografia (carregada em «Imagens»)','image'],['alt','Texto alternativo da fotografia','text',{max:200}],['url','Vídeo: ligação https (YouTube)','url',{max:500}],['vfile','Ou ficheiro de vídeo (carregado em «Imagens»)','video'],['position','Ordem','number'],['status','Publicação','status']],check:function(d){if(d.kind==='image'&&!d.file)return'Escolhe a fotografia.';if(d.kind==='image'&&!d.alt)return'O texto alternativo é obrigatório nas fotografias.';if(d.kind==='video'&&!d.url&&!d.vfile)return'Indica uma ligação https ou um ficheiro de vídeo.';return''}}};
var SEED=[['Associação dos Estudantes do Magistério','Iniciativa ligada à comunicação, informação e actividades da comunidade estudantil.','Comunidade estudantil','https://geraldocustodio045-byte.github.io/associacao-estudantes-magisterio/'],['Geraldo Custódio Blog','Plataforma digital de conteúdos e música para Angola, África e público internacional, com modelo gratuito apoiado por publicidade. Projecto independente.','Conteúdos e música','https://geraldocustodio299-ctrl.github.io/gcb/'],['Jogo «Eu Conheço o IMNE»','Jogo educativo para estimular o conhecimento sobre a instituição e a sua comunidade.','Educação','']];
function crud(name){var d=DEFS[name],v=$('#views'),cur=null;v.textContent='';v.appendChild(el('h2',d.title));
 var tw=el('div','','tbl'),tb=el('table'),th=el('tr');d.cols.concat(['']).forEach(function(c){th.appendChild(el('th',{status:'Estado',lang:'Idioma',position:'Ordem',title:'Título',caption:'Legenda',kind:'Tipo'}[c]||''))});tb.appendChild(th);tw.appendChild(tb);v.appendChild(tw);
 var f=el('form');f.noValidate=true;d.fields.forEach(function(x){f.appendChild(field(x))});
 var sv=el('button','Guardar','b');sv.type='submit';var cl=el('button','Limpar formulário','b');cl.type='button';f.appendChild(sv);f.appendChild(cl);v.appendChild(el('h3','Editar ou criar'));v.appendChild(f);
 function clear(){cur=null;f.reset()}cl.onclick=clear;
 function list(){db.listDocuments(CFG.db,d.col,[Q.orderDesc('$createdAt'),Q.limit(100)]).then(function(r){
  while(tb.rows.length>1)tb.deleteRow(1);var olds=v.querySelector('.seed');if(olds)olds.remove();
  if(name==='projects'&&!r.documents.length){var sd=el('button','Importar os 3 projectos base (português)','b seed');sd.onclick=function(){Promise.all(SEED.map(function(s,i){return db.createDocument(CFG.db,d.col,A.ID.unique(),{title:s[0],description:s[1],category:s[2],url:s[3],position:i+1,lang:'pt',status:'published',pstate:''},perms(true))})).then(function(){say('Projectos importados.');crud('projects')}).catch(fail('Não foi possível importar.'))};v.insertBefore(sd,tw)}
  r.documents.forEach(function(x){var tr=el('tr');d.cols.forEach(function(c){tr.appendChild(el('td',c==='status'?(x[c]==='published'?'Publicado':'Rascunho'):c==='kind'?(x[c]==='video'?'Vídeo':'Fotografia'):x[c]))});
   var td=el('td'),e=el('button','Editar','b'),z=el('button','Eliminar','b d');
   e.onclick=function(){cur=x;d.fields.forEach(function(q){f.elements[q[0]].value=x[q[0]]==null?'':x[q[0]]});f.elements[d.fields[0][0]].focus()};
   z.onclick=function(){if(confirm('Eliminar definitivamente «'+(x.title||x.caption||'este item')+'»?'))db.deleteDocument(CFG.db,d.col,x.$id).then(function(){say('Eliminado.');list()}).catch(fail('Não foi possível eliminar.'))};
   td.appendChild(e);td.appendChild(document.createTextNode(' '));td.appendChild(z);tr.appendChild(td);tb.appendChild(tr)})}).catch(fail('Não foi possível carregar a lista.'))}
 f.onsubmit=function(ev){ev.preventDefault();var data={},bad='';
  d.fields.forEach(function(x){var k=x[0],ty=x[2],o=x[3]||{},raw=f.elements[k].value.trim();
   if(ty==='slug'&&!raw)raw=slugify(f.elements.title.value);
   if(o.req&&!raw)bad=x[1]+' é obrigatório.';
   if(ty==='slug'&&!/^[a-z0-9-]+$/.test(raw))bad='Slug inválido (usa a-z, 0-9 e hífen).';
   if(ty==='url'&&raw&&!/^https:\/\/[^\s]+$/.test(raw))bad='A ligação deve começar por https://';
   data[k]=ty==='number'?(parseInt(raw,10)||0):raw});
  if(!bad&&d.check)bad=d.check(data);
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
function kindOf(b){b=new Uint8Array(b);
 if(b[0]===0xFF&&b[1]===0xD8&&b[2]===0xFF)return'image/jpeg';if(b[0]===0x89&&b[1]===0x50&&b[2]===0x4E&&b[3]===0x47)return'image/png';if(b[0]===0x52&&b[1]===0x49&&b[8]===0x57&&b[9]===0x45)return'image/webp';
 if(b[4]===0x66&&b[5]===0x74&&b[6]===0x79&&b[7]===0x70)return'video/mp4';if(b[0]===0x1A&&b[1]===0x45&&b[2]===0xDF&&b[3]===0xA3)return'video/webm';return''}
function media(){var v=$('#views');v.textContent='';v.appendChild(el('h2','Imagens e vídeos'));
 var f=el('form');f.noValidate=true;var fl=el('label');fl.appendChild(el('span','Ficheiro (imagens JPEG, PNG ou WebP até 3 MB; vídeos MP4 ou WebM até 40 MB)'));var fi=el('input');fi.type='file';fi.name='file';fi.accept='image/jpeg,image/png,image/webp,video/mp4,video/webm';fl.appendChild(fi);f.appendChild(fl);
 f.appendChild(field(['alt','Texto alternativo ou descrição (obrigatório)','text',{max:200}]));f.appendChild(field(['caption','Legenda (opcional)','text',{max:200}]));
 var sv=el('button','Carregar','b');sv.type='submit';f.appendChild(sv);v.appendChild(f);
 var g=el('div','','thumbs');v.appendChild(g);
 MEDIA.forEach(function(m){var vid=(m.mime||'').indexOf('video/')===0,fg=el('figure');
  if(vid){fg.appendChild(el('div','Vídeo','todo'))}else{var im=el('img');im.src=fileUrl(m.fileId);im.alt=m.alt||'';im.loading='lazy';fg.appendChild(im)}
  fg.appendChild(el('figcaption',m.name));
  var z=el('button','Eliminar','b d');z.type='button';z.onclick=function(){
   Promise.all([[C.posts,'cover'],[C.projects,'cover'],[C.settings,'photo'],[C.gallery,'file'],[C.gallery,'vfile']].map(function(x){return db.listDocuments(CFG.db,x[0],[Q.equal(x[1],[m.fileId])])})).then(function(r){
    if(r.some(function(x){return x.documents.length})){say('Este ficheiro está em uso (capa, fotografia ou galeria). Remove-o primeiro desses conteúdos.',1);return}
    if(!confirm('Eliminar «'+m.name+'»?'))return;
    return sto.deleteFile(vid?CFG.videos:CFG.bucket,m.fileId).then(function(){return db.deleteDocument(CFG.db,C.media,m.$id)}).then(function(){open('media','Ficheiro eliminado.')})}).catch(fail('Não foi possível eliminar.'))};
  fg.appendChild(z);g.appendChild(fg)});
 f.onsubmit=function(e){e.preventDefault();var file=fi.files[0],alt=f.elements.alt.value.trim();
  if(!file){say('Escolhe um ficheiro.',1);return}if(!alt){say('O texto alternativo é obrigatório.',1);return}
  file.slice(0,12).arrayBuffer().then(function(buf){var kind=kindOf(buf),vid=kind.indexOf('video/')===0;
   if(!kind||kind!==file.type)throw new Error('tipo');
   if(file.size>(vid?40:3)*1024*1024)throw new Error('size');
   var go=function(){var ext={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp','video/mp4':'.mp4','video/webm':'.webm'}[kind],nm=(slugify(file.name.replace(/\.[^.]+$/,''))||'ficheiro')+'-'+Date.now().toString(36)+ext;
    return sto.createFile(vid?CFG.videos:CFG.bucket,A.ID.unique(),new File([file],nm,{type:kind}),perms(true)).then(function(up){
     return db.createDocument(CFG.db,C.media,A.ID.unique(),{fileId:up.$id,name:nm,mime:kind,size:file.size,alt:alt,caption:f.elements.caption.value.trim()},perms(false))})};
   return vid?go():createImageBitmap(file).then(function(bm){if(bm.width>6000||bm.height>6000)throw new Error('dim');return go()});
  }).then(function(){open('media','Ficheiro carregado.')}).catch(function(err){say(err.message==='tipo'?'Ficheiro inválido: só JPEG, PNG, WebP, MP4 ou WebM verdadeiros.':err.message==='size'?'Ficheiro demasiado grande (imagens 3 MB, vídeos 40 MB).':err.message==='dim'?'Dimensões acima de 6000 px.':'Não foi possível carregar.',1)})}}
/* mensagens */
function messages(){var v=$('#views');v.textContent='';v.appendChild(el('h2','Mensagens de contacto'));
 var box=el('div');v.appendChild(box);
 db.listDocuments(CFG.db,C.messages,[Q.orderDesc('$createdAt'),Q.limit(50)]).then(function(r){
  if(!r.documents.length){box.appendChild(el('p','Ainda não há mensagens.'));return}
  r.documents.forEach(function(m){var a=el('article','','p');a.appendChild(el('h3',m.subject));a.appendChild(el('p',m.name+', '+m.email+', '+(m.$createdAt||'').slice(0,10),'st'));a.appendChild(el('p',m.message));
   var z=el('button','Eliminar','b d');z.onclick=function(){if(confirm('Eliminar esta mensagem?'))db.deleteDocument(CFG.db,C.messages,m.$id).then(function(){messages()}).catch(fail('Não foi possível eliminar.'))};a.appendChild(z);box.appendChild(a)})
 }).catch(fail('Não foi possível carregar as mensagens.'))}
var qs=new URLSearchParams(location.search),inReset=!!(qs.get('userId')&&qs.get('secret'));
$('#forgot').onclick=function(){var e=$('#le').value.trim(),done=function(){$('#ls').textContent='Se a conta existir, enviámos um e-mail com a ligação para criar uma nova palavra-passe.'};
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)){$('#ls').textContent='Escreve primeiro o teu e-mail no campo acima.';return}
 acc.createRecovery(e,location.origin+location.pathname).then(done,done)};
if(inReset){$('#login').hidden=true;$('#reset').hidden=false}
$('#reset').addEventListener('submit',function(e){e.preventDefault();var pw=$('#np').value;if(pw.length<8){$('#rs').textContent='Mínimo de 8 caracteres.';return}
 acc.updateRecovery(qs.get('userId'),qs.get('secret'),pw).then(function(){try{history.replaceState(null,'',location.pathname)}catch(x){}$('#reset').hidden=true;$('#login').hidden=false;$('#np').value='';$('#ls').textContent='Palavra-passe alterada. Já podes entrar.'}).catch(function(){$('#rs').textContent='A ligação expirou ou é inválida. Pede uma nova.'})});
if(!inReset)init();
})();

