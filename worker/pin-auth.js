// ClinFormulas: autenticação própria; nenhuma credencial ou token é gravado em texto puro.
// Instância exclusiva do Durable Object existente; não modifica registros clínicos.
const enc=new TextEncoder();
export const PIN_SESSION_SECONDS=30*24*60*60;
const SESSION_MS=PIN_SESSION_SECONDS*1000;
const COOKIE='__Host-formclin_session';
const hex=bytes=>Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
const random=length=>hex(crypto.getRandomValues(new Uint8Array(length)));
const digest=async raw=>hex(await crypto.subtle.digest('SHA-256',enc.encode(raw)));
const recoveryValue=code=>typeof code==='string'?code.replace(/[\s-]/g,'').toLowerCase():'';
const recoveryValid=code=>/^[a-f0-9]{40}$/.test(code);
const recoveryDisplay=code=>code.match(/.{1,4}/g).join('-');
const isToken=token=>typeof token==='string'&&/^[a-f0-9]{64}$/.test(token);
const validEmail=email=>typeof email==='string'&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)&&email.length<=254;
export const validPin=pin=>typeof pin==='string'&&/^\d{6,12}$/.test(pin)&&!/^([0-9])\1+$/.test(pin)&&!['123456','654321','1234567','12345678','123456789','0123456789','1234567890','123456789012'].includes(pin);
async function derive(pin,salt){
 const key=await crypto.subtle.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveBits']);
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:100000},key,256));
}
function equal(a,b){
 if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;
 let diff=0;
 for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);
 return diff===0;
}
export class PinStore{
 constructor(storage){
  this.storage=storage;this.sql=storage.sql;
  this.sql.exec('CREATE TABLE IF NOT EXISTS pin_account (id INTEGER PRIMARY KEY CHECK(id=1),email TEXT NOT NULL,salt TEXT NOT NULL,pin_hash TEXT NOT NULL,fail_count INTEGER NOT NULL,lock_until INTEGER NOT NULL);');
  this.sql.exec('CREATE TABLE IF NOT EXISTS pin_sessions (token_hash TEXT PRIMARY KEY,expires INTEGER NOT NULL);');
  this.sql.exec('CREATE TABLE IF NOT EXISTS pin_recovery (id INTEGER PRIMARY KEY CHECK(id=1),code_hash TEXT NOT NULL,fail_count INTEGER NOT NULL,lock_until INTEGER NOT NULL);');
  this.sql.exec('CREATE TABLE IF NOT EXISTS pin_provision (id INTEGER PRIMARY KEY CHECK(id=1),revision INTEGER NOT NULL);');
 }
 account(){return this.sql.exec('SELECT email,salt,pin_hash,fail_count,lock_until FROM pin_account WHERE id=1').toArray()[0]||null}
 status(){return {enrolled:!!this.account()}}
 // Configuração administrativa exclusivamente pelo Secret do ambiente Worker.
 // Nunca aceita PIN/identidade/revisão de um formulário público para criar conta.
 async provision(email,pin,revision){
  if(!validEmail(email)||!validPin(pin)||!Number.isSafeInteger(revision)||revision<1)return {ok:false,status:422};
  const applied=()=>Number(this.sql.exec('SELECT revision FROM pin_provision WHERE id=1').toArray()[0]?.revision)||0;
  const current=this.account();
  if(current&&current.email!==email)return {ok:false,status:409};
  if(current&&applied()>=revision)return {ok:true,changed:false};
  const salt=random(16),pinHash=await derive(pin,salt);
  return this.storage.transactionSync(()=>{
   const last=this.account();
   if(last&&last.email!==email)return {ok:false,status:409};
   if(last&&applied()>=revision)return {ok:true,changed:false};
   this.sql.exec('INSERT INTO pin_account (id,email,salt,pin_hash,fail_count,lock_until) VALUES (1,?,?,?,0,0) ON CONFLICT(id) DO UPDATE SET salt=excluded.salt,pin_hash=excluded.pin_hash,fail_count=0,lock_until=0',email,salt,pinHash);
   this.sql.exec('INSERT INTO pin_provision (id,revision) VALUES (1,?) ON CONFLICT(id) DO UPDATE SET revision=excluded.revision',revision);
   this.sql.exec('DELETE FROM pin_sessions');
   this.sql.exec('DELETE FROM pin_recovery');
   return {ok:true,changed:true};
  });
 }
 // O Worker já verificou o convite criptográfico antes de chamar este RPC.
 // Não pode substituir conta existente, mesmo se o convite ainda estiver válido.
 async activate(email,pin){
  if(!validEmail(email)||!validPin(pin))return {ok:false,status:422};
  if(this.account())return {ok:false,status:409};
  const salt=random(16),pinHash=await derive(pin,salt),token=random(32),tokenHash=await digest(token);
  const recovery=random(20),recoveryHash=await digest(recovery);
  return this.storage.transactionSync(()=>{
   if(this.account())return {ok:false,status:409};
   this.sql.exec('INSERT INTO pin_account (id,email,salt,pin_hash,fail_count,lock_until) VALUES (1,?,?,?,0,0)',email,salt,pinHash);
   this.sql.exec('INSERT INTO pin_provision (id,revision) VALUES (1,1) ON CONFLICT(id) DO UPDATE SET revision=excluded.revision');
   this.sql.exec('INSERT INTO pin_sessions (token_hash,expires) VALUES (?,?)',tokenHash,Date.now()+SESSION_MS);
   this.sql.exec('INSERT INTO pin_recovery (id,code_hash,fail_count,lock_until) VALUES (1,?,0,0) ON CONFLICT(id) DO UPDATE SET code_hash=excluded.code_hash,fail_count=0,lock_until=0',recoveryHash);
   return {ok:true,token,recoveryCode:recoveryDisplay(recovery)};
  });
 }
 async login(pin){
  if(typeof pin!=='string'||!/^\d{6,12}$/.test(pin))return {ok:false,status:401};
  // Reserva a tentativa ANTES da operação assíncrona; concorrência não contorna limite.
  const reserved=this.storage.transactionSync(()=>{
   const a=this.account();
   if(!a)return {ok:false,status:401};
   const now=Date.now();
   if(Number(a.lock_until)>now)return {ok:false,status:429};
   const count=Number(a.fail_count)+1;
   const delay=count>=15?86400000:count>=10?3600000:count>=5?900000:0;
   this.sql.exec('UPDATE pin_account SET fail_count=?,lock_until=? WHERE id=1',count,delay?now+delay:0);
   return {ok:true,salt:a.salt,pinHash:a.pin_hash};
  });
  if(!reserved.ok)return reserved;
  if(!equal(await derive(pin,reserved.salt),reserved.pinHash))return {ok:false,status:401};
  const token=random(32),tokenHash=await digest(token);
  return this.storage.transactionSync(()=>{
   const current=this.account();
   if(!current||current.salt!==reserved.salt)return {ok:false,status:401};
   const now=Date.now();
   this.sql.exec('UPDATE pin_account SET fail_count=0,lock_until=0 WHERE id=1');
   this.sql.exec('DELETE FROM pin_sessions WHERE expires<=?',now);
   // Limita dispositivos ativos; invalida o mais antigo acima de 20 sessões.
   this.sql.exec('DELETE FROM pin_sessions WHERE token_hash IN (SELECT token_hash FROM pin_sessions ORDER BY expires DESC LIMIT -1 OFFSET 19)');
   this.sql.exec('INSERT INTO pin_sessions (token_hash,expires) VALUES (?,?)',tokenHash,now+SESSION_MS);
   return {ok:true,token};
  });
 }
 // Redefinição com chave aleatória de 160 bits; hash no banco, uso único e rotação.
 async recover(raw,pin){
  const code=recoveryValue(raw);
  if(!recoveryValid(code)||!validPin(pin))return {ok:false,status:401};
  const codeHash=await digest(code);
  const reserved=this.storage.transactionSync(()=>{
   const a=this.account(),r=this.sql.exec('SELECT code_hash,fail_count,lock_until FROM pin_recovery WHERE id=1').toArray()[0];
   if(!a||!r)return {ok:false,status:401};
   const now=Date.now();
   if(Number(r.lock_until)>now)return {ok:false,status:429};
   const count=Number(r.fail_count)+1,delay=count>=15?86400000:count>=10?3600000:count>=5?900000:0;
   this.sql.exec('UPDATE pin_recovery SET fail_count=?,lock_until=? WHERE id=1',count,delay?now+delay:0);
   if(!equal(codeHash,r.code_hash))return {ok:false,status:401};
   return {ok:true,salt:a.salt,hash:r.code_hash};
  });
  if(!reserved.ok)return reserved;
  const salt=random(16),pinHash=await derive(pin,salt),token=random(32),tokenHash=await digest(token);
  const recovery=random(20),recoveryHash=await digest(recovery);
  return this.storage.transactionSync(()=>{
   const a=this.account(),r=this.sql.exec('SELECT code_hash FROM pin_recovery WHERE id=1').toArray()[0];
   if(!a||a.salt!==reserved.salt||!r||!equal(r.code_hash,reserved.hash))return {ok:false,status:401};
   this.sql.exec('UPDATE pin_account SET salt=?,pin_hash=?,fail_count=0,lock_until=0 WHERE id=1',salt,pinHash);
   this.sql.exec('UPDATE pin_recovery SET code_hash=?,fail_count=0,lock_until=0 WHERE id=1',recoveryHash);
   this.sql.exec('DELETE FROM pin_sessions');
   this.sql.exec('INSERT INTO pin_sessions (token_hash,expires) VALUES (?,?)',tokenHash,Date.now()+SESSION_MS);
   return {ok:true,token,recoveryCode:recoveryDisplay(recovery)};
  });
 }
 // A chave só pode ser reemitida após uma nova autenticação pelo PIN.
 async replaceRecovery(token){
  if(!isToken(token))return {ok:false,status:401};
  const tokenHash=await digest(token),recovery=random(20),recoveryHash=await digest(recovery);
  return this.storage.transactionSync(()=>{
   const row=this.sql.exec('SELECT expires FROM pin_sessions WHERE token_hash=?',tokenHash).toArray()[0];
   if(!this.account()||!row||Number(row.expires)<=Date.now())return {ok:false,status:401};
   this.sql.exec('INSERT INTO pin_recovery (id,code_hash,fail_count,lock_until) VALUES (1,?,0,0) ON CONFLICT(id) DO UPDATE SET code_hash=excluded.code_hash,fail_count=0,lock_until=0',recoveryHash);
   return {ok:true,recoveryCode:recoveryDisplay(recovery)};
  });
 }
 async session(token){
  if(!isToken(token))return null;
  const tokenHash=await digest(token);
  return this.storage.transactionSync(()=>{
   const a=this.account();
   const row=this.sql.exec('SELECT expires FROM pin_sessions WHERE token_hash=?',tokenHash).toArray()[0];
   const now=Date.now();
   if(!a||!row||Number(row.expires)<=now)return null;
   const renew=Number(row.expires)<now+SESSION_MS-86400000;
   if(renew)this.sql.exec('UPDATE pin_sessions SET expires=? WHERE token_hash=?',now+SESSION_MS,tokenHash);
   return {email:a.email,renew};
  });
 }
 async logout(token){
  if(isToken(token))this.sql.exec('DELETE FROM pin_sessions WHERE token_hash=?',await digest(token));
  return {ok:true};
 }
}
function tokenFrom(request){
 const matches=(request.headers.get('cookie')||'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(COOKIE+'='));
 if(matches.length!==1)return null;
 const token=matches[0].slice(COOKIE.length+1);
 return isToken(token)?token:null;
}
function cookie(token,maxAge=PIN_SESSION_SECONDS){
 return COOKIE+'='+token+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+maxAge;
}
const headers={'cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','x-frame-options':'DENY'};
const json=(error,status)=>new Response(JSON.stringify({error}),{status,headers:{...headers,'content-type':'application/json; charset=utf-8'}});
const redirect=(extra={})=>new Response(null,{status:303,headers:{...headers,location:'/',...extra}});
const escape=s=>String(s||'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function page({mode='login',message='',status=200,recoveryCode='',extra={}}={}){
 const title=({activate:'Crie seu PIN',login:'Entrar no ClinFormulas',recover:'Criar novo PIN',ready:'Guarde sua chave de recuperação',manage:'Chave de recuperação',unavailable:'Acesso temporariamente indisponível'})[mode];
 const pinField=(label='PIN',autofill='current-password')=>'<label for="pin">'+label+'</label><input id="pin" name="pin" required type="password" inputmode="numeric" autocomplete="'+autofill+'" minlength="6" maxlength="12" pattern="[0-9]{6,12}">';
 const confirm='<label for="confirm">Confirmar PIN</label><input id="confirm" name="confirm" type="password" inputmode="numeric" autocomplete="new-password" required minlength="6" maxlength="12" pattern="[0-9]{6,12}">';
 let body='';
 if(mode==='login'){
  body='<form method="post" action="/auth/login">'+pinField()+'<button type="submit">Entrar</button></form><a class="secondary" href="/recuperar">Esqueci meu PIN</a><small>A sessão é mantida neste dispositivo. Encerre-a nas configurações ao usar um aparelho compartilhado.</small>';
 }else if(mode==='activate'){
  body='<p>Crie seu PIN pessoal de 6 a 12 dígitos. Use o convite privado de ativação uma única vez.</p><form id="activation" method="post" action="/auth/activate"><div id="invite-wrap"><label for="invite">Código privado de ativação</label><input id="invite" name="invite" type="password" required autocomplete="off" autocapitalize="none" spellcheck="false" minlength="85" maxlength="512"><small>O convite de ativação confirma que você é o proprietário.</small></div>'+pinField('Criar PIN','new-password')+confirm+'<p id="activation-message" role="status"></p><button id="activate-button" type="submit">Criar PIN e entrar</button></form><a class="secondary" href="/recuperar">Esqueci meu PIN</a>';
 }else if(mode==='recover'){
  body='<p>Use a chave de recuperação que você guardou ao criar seu PIN. Não é necessário e-mail.</p><form id="recovery" method="post" action="/auth/recover"><label for="recovery-code">Chave de recuperação</label><input id="recovery-code" name="recovery" type="password" required autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="80">'+pinField('Criar novo PIN','new-password')+confirm+'<p id="activation-message" role="status"></p><button type="submit">Criar novo PIN</button></form><a class="secondary" href="/">Voltar ao acesso</a>';
 }else if(mode==='ready'){
  body='<p>Guarde esta chave em local seguro. Ela permite criar outro PIN se você esquecê-lo, sem e-mail. A chave é exibida somente agora.</p><output id="recovery-value" class="recovery-key">'+escape(recoveryCode)+'</output><button type="button" id="copy-recovery">Copiar chave de recuperação</button><p id="copy-message" role="status"></p><form method="get" action="/"><label class="ack"><input type="checkbox" required> Guardei minha chave em local seguro.</label><button type="submit">Acessar ClinFormulas</button></form>';
 }else if(mode==='manage'){
  body='<p>Para gerar uma nova chave de recuperação, confirme o PIN atual. A chave anterior deixará de funcionar.</p><form method="post" action="/auth/recovery-code">'+pinField('PIN atual')+'<button type="submit">Gerar chave de recuperação</button></form><a class="secondary" href="/">Voltar ao aplicativo</a>';
 }else{
  body='<p>O acesso está protegido. Tente novamente em instantes.</p><a class="secondary" href="/">Tentar novamente</a>';
 }
 const html='<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#072449"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="ClinFormulas"><script src="/src/install.js" defer></script><script src="/auth/invite.js" defer></script><title>ClinFormulas</title><link rel="icon" type="image/png" sizes="180x180" href="/clinformulas-touch-180-v076.png"><link rel="apple-touch-icon" sizes="180x180" href="/clinformulas-touch-180-v076.png"><link rel="apple-touch-icon-precomposed" sizes="180x180" href="/clinformulas-touch-180-v076.png"><link rel="manifest" href="/manifest-clinformulas-ios-v076.webmanifest"><style>html{color-scheme:dark}*{box-sizing:border-box}body{margin:0;min-height:100svh;display:grid;place-items:center;background:#07182b;color:#fff;font:18px system-ui,sans-serif;padding:16px}main{width:min(100%,420px);border:1px solid #41617e;background:#0b2542;border-radius:20px;padding:24px;box-shadow:0 12px 45px #0005}img{display:block;width:76px;height:76px;margin:0 auto 16px;border-radius:17px}h1{text-align:center;font-size:28px;line-height:1.2;margin:0 0 12px}p{line-height:1.45;color:#f1f5f9;margin:12px 0}label{display:block;font-weight:700;margin:18px 0 7px}input,button{width:100%;border-radius:12px;font:inherit;min-height:54px}input{padding:12px;background:#06192d;color:#fff;border:2px solid #8ba8c6;font-size:20px}input[inputmode=numeric]{letter-spacing:.18em}button{margin-top:18px;border:0;background:#55ded4;color:#041f31;font-weight:800;cursor:pointer}a{color:#7af0e7}.secondary{display:block;text-align:center;border:1px solid #6594a8;border-radius:12px;padding:14px;margin-top:12px;text-decoration:none;font-weight:700}small{display:block;color:#d3e6f5;margin-top:10px;font-size:15px;line-height:1.4}.error{padding:12px;background:#61282c;border:1px solid #ffaca4;border-radius:10px;color:#fff}.recovery-key{display:block;padding:16px;overflow-wrap:anywhere;background:#06192d;border:1px solid #8ba8c6;border-radius:10px;font:bold 19px/1.6 monospace;user-select:all}.ack{display:flex;gap:12px;align-items:center;font-size:16px}.ack input{width:24px;min-height:24px;flex-shrink:0}input:focus-visible,button:focus-visible,a:focus-visible{outline:3px solid #ffda85;outline-offset:3px}[hidden]{display:none!important}</style></head><body><main><img src="/assets/clinformulas-install-192.png" alt="ClinFormulas"><h1>'+title+'</h1>'+(message?'<p class="error" role="alert">'+escape(message)+'</p>':'')+body+'</main></body></html>';
 return new Response(html,{status,headers:{...headers,...extra,'content-type':'text/html; charset=utf-8','content-security-policy':"default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; script-src 'self'; worker-src 'self'; manifest-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"}});
}
const originOk=(r,url)=>r.headers.get('origin')===url.origin;
async function pinForm(request){
 if(!String(request.headers.get('content-type')||'').startsWith('application/x-www-form-urlencoded'))return null;
 if(Number(request.headers.get('content-length')||0)>1024)return null;
 // Lê no máximo 1024 bytes, mesmo que Content-Length esteja ausente.
 const reader=request.body?.getReader();
 if(!reader)return null;
 let total=0;const parts=[];
 try{
  for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;
   if(total>1024){await reader.cancel();return null}parts.push(value)}
 }finally{reader.releaseLock()}
 const bytes=new Uint8Array(total);let offset=0;
 for(const part of parts){bytes.set(part,offset);offset+=part.byteLength}
 const fields=new URLSearchParams(new TextDecoder().decode(bytes));
 if(fields.getAll('pin').length!==1||fields.getAll('confirm').length>1||fields.getAll('invite').length>1||fields.getAll('recovery').length>1)return null;
 return {pin:fields.get('pin'),confirm:fields.get('confirm'),invite:fields.get('invite'),recovery:fields.get('recovery')};
}
// Somente recursos públicos de instalação. Nenhum prontuário, código clínico ou API.
// Links antigos de instalação não distribuem mais páginas nem perfis.
const OLD_INSTALL=new Set(['/instalar','/install.html','/instalar-ios','/ClinFormulas.mobileconfig']);
const PUBLIC=new Set(['/apple-touch-icon.png','/apple-touch-icon-precomposed.png','/clinformulas-touch-180-v076.png','/manifest-clinformulas-ios-v076.webmanifest','/assets/icone-oficial-escuro.png','/assets/clinformulas-install-192.png','/assets/clinformulas-install-512.png','/assets/clinformulas-maskable-512.png','/manifest.webmanifest','/src/install.js','/sw.js']);
// O Secret só é lido no servidor. Seu valor não vai a logs, respostas ou código cliente.
// O identificador interno mantém a mesma chave de prontuário que a implantação anterior.
function adminConfig(raw){
 if(typeof raw!=='string'||raw.length>1024)return null;
 try{
  const value=JSON.parse(raw);
  const owner=typeof value?.owner==='string'?value.owner.trim().toLowerCase():'';
  if(!validEmail(owner)||!validPin(value?.pin)||!Number.isSafeInteger(value?.revision)||value.revision<1)return null;
  return {owner,pin:value.pin,revision:value.revision};
 }catch(_){return null}
}
// Convite de ativação: compromisso SHA-256 de 256 bits aleatórios + identidade interna.
// O token integral só é entregue ao proprietário; nunca se grava no repositório.
function inviteEnabled(env){
 const until=Number(env.FORMCLIN_INVITE_EXPIRES)*1000;
 return isToken(env.FORMCLIN_INVITE_HASH)&&Number.isSafeInteger(until)&&until>Date.now();
}
async function inviteOwner(raw,env){
 if(!inviteEnabled(env)||typeof raw!=='string'||!/^[A-Za-z0-9_-]{85,512}$/.test(raw))return null;
 if(!equal(await digest(raw),env.FORMCLIN_INVITE_HASH))return null;
 try{
  const normalized=raw.replace(/-/g,'+').replace(/_/g,'/');
  const decoded=atob(normalized+'='.repeat((4-normalized.length%4)%4));
  const separator=decoded.indexOf('|');
  if(separator!==64||!isToken(decoded.slice(0,separator)))return null;
  const owner=decoded.slice(separator+1);
  return validEmail(owner)?owner:null;
 }catch(_){return null}
}
const activationScript=`'use strict';
const form=document.getElementById('activation');
const recovery=document.getElementById('recovery');
const msg=document.getElementById('activation-message');
if(form){
 const invite=location.hash.slice(1);
 if(/^[A-Za-z0-9_-]{85,512}$/.test(invite)){
  document.getElementById('invite').value=invite;
  document.getElementById('invite-wrap').hidden=true;
  history.replaceState(null,'',location.pathname);
 }
}
for(const target of [form,recovery]){
 if(!target)continue;
 target.addEventListener('submit',event=>{
  const first=document.getElementById('pin').value,second=document.getElementById('confirm').value;
  if(first!==second){event.preventDefault();msg.textContent='Os PINs precisam ser iguais.';}
  else if(first.split('').every(c=>c===first[0])||['123456','654321','1234567','12345678','123456789','0123456789','1234567890','123456789012'].includes(first)){event.preventDefault();msg.textContent='Escolha um PIN menos previsível.';}
 });
}
const copy=document.getElementById('copy-recovery');
if(copy)copy.addEventListener('click',async()=>{
 const val=document.getElementById('recovery-value');
 try{await navigator.clipboard.writeText(val.textContent);document.getElementById('copy-message').textContent='Chave copiada.';}
 catch(_){document.getElementById('copy-message').textContent='Selecione e copie a chave exibida.';}
});
`;
export async function authorizePinRequest(request,env,serveStatic){
 const url=new URL(request.url),path=url.pathname,method=request.method;
 if(url.protocol!=='https:'||!env.FORMCLIN_PUBLIC_HOST||url.hostname!==env.FORMCLIN_PUBLIC_HOST||url.port)
  return {response:json('Endereço do aplicativo não autorizado',404)};
 if(OLD_INSTALL.has(path))return {response:['GET','HEAD'].includes(method)?new Response(null,{status:302,headers:{...headers,location:'/'}}):json('Método não permitido',405)};
 if(PUBLIC.has(path))return {response:serveStatic(request)};
 if(path==='/auth/invite.js'&&method==='GET')return {response:new Response(activationScript,{headers:{...headers,'content-type':'application/javascript; charset=utf-8','content-security-policy':"default-src 'none'"}})};
 try{
  const store=env.CLINICAL_RECORDS?.getByName('formclin-pin-auth-v1');
  if(!store)return {response:json('Autenticação temporariamente indisponível',503)};
  // Qualquer revisão administrativa pendente é aplicada de forma atômica antes do login
  // ou de liberar sessão. Usuários públicos não podem indicar a identidade nem a revisão.
  if(env.FORMCLIN_PIN_CONFIG!==undefined){
   const config=adminConfig(env.FORMCLIN_PIN_CONFIG);
   if(!config)return {response:page({mode:'unavailable',status:503})};
   const provisioned=await store.pinProvision(config.owner,config.pin,config.revision);
   if(!provisioned?.ok)return {response:page({mode:'unavailable',status:503})};
  }
  if(path==='/ativar'&&method==='GET'){
   const state=await store.pinStatus();
   if(state.enrolled)return {response:redirect()};
   return {response:page({mode:'activate',message:inviteEnabled(env)?'':'Convite indisponível ou expirado. Solicite um novo convite privado.'})};
  }
  if(path==='/recuperar'&&method==='GET')return {response:page({mode:'recover'})};
  if(path==='/seguranca'&&method==='GET'){
   const session=await store.pinSession(tokenFrom(request));
   return {response:session?page({mode:'manage'}):redirect()};
  }
  if(path.startsWith('/auth/')){
   if(method!=='POST')return {response:json('Método não permitido',405)};
   if(!originOk(request,url))return {response:json('Origem não autorizada',403)};
   if(path==='/auth/logout'){
    await store.pinLogout(tokenFrom(request));
    return {response:new Response(null,{status:204,headers:{...headers,'set-cookie':cookie('',0)}})};
   }
   if(path==='/auth/activate'){
    const values=await pinForm(request);
    const owner=values?await inviteOwner(values.invite,env):null;
    if(!owner)return {response:page({mode:'activate',message:'Convite inválido ou expirado. Abra o link privado original.',status:403})};
    if(!validPin(values.pin)||values.pin!==values.confirm)
     return {response:page({mode:'activate',message:'PIN inválido ou confirmação diferente. Reabra o convite para tentar novamente.',status:422})};
    const result=await store.pinActivate(owner,values.pin);
    if(result.ok&&isToken(result.token)&&result.recoveryCode)return {response:page({mode:'ready',recoveryCode:result.recoveryCode,extra:{'set-cookie':cookie(result.token)}})};
    return {response:redirect()};
   }
   if(path==='/auth/recover'){
    const values=await pinForm(request);
    if(!values||!validPin(values.pin)||values.pin!==values.confirm)return {response:page({mode:'recover',message:'Informe um novo PIN válido e confirme o mesmo número.',status:422})};
    const result=await store.pinRecover(values.recovery,values.pin);
    if(result.ok&&isToken(result.token)&&result.recoveryCode)return {response:page({mode:'ready',recoveryCode:result.recoveryCode,extra:{'set-cookie':cookie(result.token)}})};
    const status=result.status===429?429:401;
    return {response:page({mode:'recover',message:status===429?'Muitas tentativas. Aguarde e tente novamente.':'Chave de recuperação inválida ou indisponível.',status})};
   }
   if(path==='/auth/recovery-code'){
    const session=await store.pinSession(tokenFrom(request));
    if(!session)return {response:redirect()};
    const values=await pinForm(request);
    const auth=values?await store.pinLogin(values.pin):null;
    if(!auth?.ok||!isToken(auth.token))return {response:page({mode:'manage',message:auth?.status===429?'Muitas tentativas. Aguarde antes de tentar novamente.':'PIN inválido.',status:auth?.status===429?429:401})};
    const result=await store.pinReplaceRecovery(auth.token);
    if(!result.ok)return {response:page({mode:'manage',message:'Não foi possível gerar a chave.',status:503})};
    return {response:page({mode:'ready',recoveryCode:result.recoveryCode,extra:{'set-cookie':cookie(auth.token)}})};
   }
   if(path!=='/auth/login')return {response:json('Rota desconhecida',404)};
   const values=await pinForm(request);
   if(!values)return {response:page({message:'Formato de PIN inválido.',status:400})};
   const result=await store.pinLogin(values.pin);
   if(result.ok&&isToken(result.token))return {response:redirect({'set-cookie':cookie(result.token)})};
   const code=result.status===429?429:401;
   return {response:page({message:code===429?'Muitas tentativas. Aguarde antes de tentar novamente.':'PIN inválido ou acesso ainda não configurado.',status:code})};
  }
  const token=tokenFrom(request);
  const session=token?await store.pinSession(token):null;
  if(!session){
   if(((path==='/'||path==='/index.html')&&['GET','HEAD'].includes(method))||(path==='/api/clinical/login'&&method==='GET')){
    const state=await store.pinStatus();
    // Página pública informativa e corretamente instalável, não uma sessão clínica.
    // Falha real de configuração ou de banco permanece 503 acima/no catch.
    const landing=state.enrolled?page():page({mode:'activate',message:inviteEnabled(env)?'':'Convite indisponível ou expirado. Solicite um novo convite privado.'});
    return {response:method==='HEAD'?new Response(null,landing):landing};
   }
   return {response:json('Sessão profissional ausente. Entre com seu PIN.',401)};
  }
  if(!validEmail(session.email))return {response:json('Identidade inválida',401)};
  if(!['GET','HEAD'].includes(method)&&!originOk(request,url))return {response:json('Origem não autorizada',403)};
  if(path==='/api/clinical/login'&&method==='GET')return {response:redirect(session.renew?{'set-cookie':cookie(token)}:{})};
  return {identity:{email:session.email,aud:'formclin-pin'},renewCookie:session.renew?cookie(token):null};
 }catch(_){return {response:json('Autenticação temporariamente indisponível',503)}}
}
