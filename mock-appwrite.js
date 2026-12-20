/* Appwrite SIMULADO para testar a lógica do site e do painel sem rede. Não substitui testes no Appwrite real. */
(function(){
var K='mockdb',N=0;
function load(){try{return JSON.parse(localStorage.getItem(K))||{docs:{},files:{},session:null}}catch(e){return{docs:{},files:{},session:null}}}
function save(s){localStorage.setItem(K,JSON.stringify(s))}
var USERS={'admin@t.pt':{pass:'Ok-pass-1',labels:['admin'],id:'u1'},'user@t.pt':{pass:'Ok-pass-2',labels:[],id:'u2'}};
var ID={unique:function(){return 'id'+Math.random().toString(36).slice(2,10)+(++N)}};
var Role={any:function(){return'any'},label:function(l){return'label:'+l},user:function(i){return'user:'+i}};
var Permission={};['read','update','delete','create'].forEach(function(a){Permission[a]=function(r){return a+'("'+r+'")'}});
var Query={equal:function(a,v){return{t:'eq',a:a,v:v}},orderDesc:function(a){return{t:'od',a:a}},orderAsc:function(a){return{t:'oa',a:a}},limit:function(n){return{t:'lim',n:n}}};
function roles(){var s=load(),r=['any'];if(s.session){var u=USERS[s.session];r.push('user:'+u.id);u.labels.forEach(function(l){r.push('label:'+l)})}return r}
function can(perms,act){var rs=roles();return(perms||[]).some(function(p){return p.indexOf(act+'("')===0&&rs.indexOf(p.slice(act.length+2,-2))>=0})}
function err(c,m){var e=new Error(m);e.code=c;return e}
function Client(){}Client.prototype.setEndpoint=function(){return this};Client.prototype.setProject=function(){return this};
function Account(){}
Account.prototype.get=function(){var s=load();if(!s.session)return Promise.reject(err(401,'no session'));var u=USERS[s.session];return Promise.resolve({$id:u.id,email:s.session,labels:u.labels})};
Account.prototype.createEmailPasswordSession=function(e,p){var s0=load(),u=USERS[e];if(!u||((s0.pw&&s0.pw[e])||u.pass)!==p)return Promise.reject(err(401,'bad'));var s=load();s.session=e;save(s);return Promise.resolve({})};
Account.prototype.createRecovery=function(e,url){var s=load();if(USERS[e]){s.rec={userId:USERS[e].id,secret:'tok'+(++N),email:e};save(s)}return Promise.resolve({})};
Account.prototype.updateRecovery=function(uid,sec,pw){var s=load();if(!s.rec||s.rec.userId!==uid||s.rec.secret!==sec)return Promise.reject(err(401,'bad'));s.pw=s.pw||{};s.pw[s.rec.email]=pw;s.rec=null;save(s);return Promise.resolve({})};
Account.prototype.deleteSession=function(){var s=load();s.session=null;save(s);return Promise.resolve({})};
var COLPERM={messages:['read("label:admin")','delete("label:admin")']};
function Databases(){}
Databases.prototype.listDocuments=function(d,c,qs){var s=load(),x=(s.docs[c]||[]).filter(function(o){return can(o.$permissions.concat(COLPERM[c]||[]),'read')});
 (qs||[]).forEach(function(q){if(q.t==='eq')x=x.filter(function(o){return q.v.indexOf(o[q.a])>=0})});
 (qs||[]).forEach(function(q){if(q.t==='od'||q.t==='oa'){var m=q.t==='od'?-1:1;x=x.slice().sort(function(a,b){return(a[q.a]>b[q.a]?1:a[q.a]<b[q.a]?-1:0)*m})}});
 (qs||[]).forEach(function(q){if(q.t==='lim')x=x.slice(0,q.n)});return Promise.resolve({total:x.length,documents:x})};
Databases.prototype.getDocument=function(d,c,id){var s=load(),o=(s.docs[c]||[]).filter(function(x){return x.$id===id})[0];if(!o||!can(o.$permissions.concat(COLPERM[c]||[]),'read'))return Promise.reject(err(404,'not found'));return Promise.resolve(o)};
Databases.prototype.createDocument=function(d,c,id,data,perms){var s=load();
 if(!(c==='messages'||can(['create("label:admin")'],'create')))return Promise.reject(err(401,'unauthorized'));
 s.docs[c]=s.docs[c]||[];if(s.docs[c].some(function(x){return x.$id===id}))return Promise.reject(err(409,'exists'));
 var o=Object.assign({},data,{$id:id,$createdAt:new Date(Date.now()+(++N)).toISOString(),$permissions:perms||[]});s.docs[c].push(o);save(s);return Promise.resolve(o)};
Databases.prototype.updateDocument=function(d,c,id,data,perms){var s=load(),o=(s.docs[c]||[]).filter(function(x){return x.$id===id})[0];if(!o||!can(o.$permissions,'update'))return Promise.reject(err(401,'unauthorized'));Object.assign(o,data);if(perms)o.$permissions=perms;save(s);return Promise.resolve(o)};
Databases.prototype.deleteDocument=function(d,c,id){var s=load(),o=(s.docs[c]||[]).filter(function(x){return x.$id===id})[0];if(!o||!can(o.$permissions.concat(COLPERM[c]||[]),'delete'))return Promise.reject(err(401,'unauthorized'));s.docs[c]=s.docs[c].filter(function(x){return x!==o});save(s);return Promise.resolve({})};
function Storage(){}
Storage.prototype.createFile=function(b,id,f,perms){if(!can(['create("label:admin")'],'create'))return Promise.reject(err(401,'unauthorized'));var s=load();s.files[id]={name:f.name,size:f.size,type:f.type,perms:perms};save(s);return Promise.resolve({$id:id,name:f.name})};
Storage.prototype.deleteFile=function(b,id){if(!can(['delete("label:admin")'],'delete'))return Promise.reject(err(401,'unauthorized'));var s=load();delete s.files[id];save(s);return Promise.resolve({})};
window.Appwrite={Client:Client,Account:Account,Databases:Databases,Storage:Storage,Query:Query,ID:ID,Permission:Permission,Role:Role};
})();
