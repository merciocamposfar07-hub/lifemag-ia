// ClinFormulas: autenticação própria; nenhuma credencial ou token é gravado em texto puro.
// Instância exclusiva do Durable Object existente; não modifica registros clínicos.
const enc=new TextEncoder();
export const PIN_SESSION_SECONDS=30*24*60*60;
const SESSION_MS=PIN_SESSION_SECONDS*1000;
const COOKIE='__Host-formclin_session';
const hex=bytes=>Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
const random=length=>hex(crypto.getRandomValues(new Uint8Array(length)));
const digest=async raw=>hex(await crypto.subtle.digest('SHA-256',enc.encode(raw)));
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
   return {ok:true,changed:true};
  });
 }
 // O Worker já verificou o convite criptográfico antes de chamar este RPC.
 // Não pode substituir conta existente, mesmo se o convite ainda estiver válido.
 async activate(email,pin){
  if(!validEmail(email)||!validPin(pin))return {ok:false,status:422};
  if(this.account())return {ok:false,status:409};
  const salt=random(16),pinHash=await derive(pin,salt),token=random(32),tokenHash=await digest(token);
  return this.storage.transactionSync(()=>{
   if(this.account())return {ok:false,status:409};
   this.sql.exec('INSERT INTO pin_account (id,email,salt,pin_hash,fail_count,lock_until) VALUES (1,?,?,?,0,0)',email,salt,pinHash);
   this.sql.exec('INSERT INTO pin_provision (id,revision) VALUES (1,1) ON CONFLICT(id) DO UPDATE SET revision=excluded.revision');
   this.sql.exec('INSERT INTO pin_sessions (token_hash,expires) VALUES (?,?)',tokenHash,Date.now()+SESSION_MS);
   return {ok:true,token};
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
function page({mode='login',message='',status=200}={}){
 const form=mode==='login',activate=mode==='activate';
 const title=activate?'Crie seu PIN':form?'Acesse o ClinFormulas':'Acesso ainda não configurado';
 const text=activate?'Defina seu PIN pessoal. Você não precisará usar e-mail para acessar o ClinFormulas.':form?'Informe seu PIN. O acesso será mantido neste dispositivo.':'O PIN inicial ainda não foi definido. Os dados continuam bloqueados.';
 const html='<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#072449"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="ClinFormulas"><script src="/src/install.js" defer></script><title>ClinFormulas</title><link rel="icon" type="image/png" sizes="180x180" href="/clinformulas-touch-180-v076.png"><link rel="apple-touch-icon" sizes="180x180" href="/clinformulas-touch-180-v076.png"><link rel="apple-touch-icon-precomposed" sizes="180x180" href="/clinformulas-touch-180-v076.png"><link rel="manifest" href="/manifest-clinformulas-ios-v076.webmanifest"><style>html{color-scheme:dark}*{box-sizing:border-box}body{margin:0;min-height:100svh;display:grid;place-items:center;background:#07182b;color:#fff;font:18px system-ui,sans-serif;padding:24px}main{width:min(100%,420px);border:1px solid #41617e;background:#0b2542;border-radius:20px;padding:28px;box-shadow:0 12px 45px #0005}img{display:block;width:84px;height:84px;margin:0 auto 16px;border-radius:19px}h1{text-align:center;font-size:30px;margin:0 0 12px}p{line-height:1.5;color:#f1f5f9}label{display:block;font-weight:700;margin:20px 0 8px}input,button{width:100%;border-radius:12px;font:inherit;min-height:58px}input{padding:12px;background:#06192d;color:#fff;border:2px solid #8ba8c6;font-size:24px;letter-spacing:.18em}button{margin-top:22px;border:0;background:#55ded4;color:#041f31;font-weight:800;cursor:pointer}a{color:#7af0e7}small{display:block;color:#d3e6f5;margin-top:16px;font-size:15px}.error{padding:12px;background:#61282c;border:1px solid #ffaca4;border-radius:10px;color:#fff}input:focus-visible,button:focus-visible,a:focus-visible{outline:3px solid #ffda85;outline-offset:3px}</style></head><body><main><img src="/assets/clinformulas-install-192.png" alt="ClinFormulas"><h1>'+title+'</h1><p>'+text+'</p>'+(message?'<p class="error" role="alert">'+escape(message)+'</p>':'')+(form?'<form method="post" action="/auth/login"><label for="pin">PIN</label><input id="pin" name="pin" required type="password" inputmode="numeric" autocomplete="current-password" minlength="6" maxlength="12" pattern="[0-9]{6,12}"><button type="submit">Entrar</button></form><small>Use apenas em dispositivo pessoal protegido. Para sair, encerre a sessão nas configurações.</small>':'')+(activate?'<form id="activation" method="post" action="/auth/activate"><input id="invite" name="invite" type="hidden"><label for="pin">Novo PIN</label><input id="pin" name="pin" type="password" inputmode="numeric" autocomplete="new-password" required minlength="6" maxlength="12" pattern="[0-9]{6,12}"><label for="confirm">Confirme o PIN</label><input id="confirm" name="confirm" type="password" inputmode="numeric" autocomplete="new-password" required minlength="6" maxlength="12" pattern="[0-9]{6,12}"><p id="activation-message" aria-live="polite"></p><button id="activate-button" type="submit" disabled>Criar PIN e entrar</button></form><small>Escolha de preferência 8 ou mais dígitos, sem sequências óbvias. Não compartilhe seu convite ou PIN.</small><script src="/auth/invite.js" defer></script>':'')+'</main></body></html>';
 return new Response(html,{status,headers:{...headers,'content-type':'text/html; charset=utf-8','content-security-policy':"default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; script-src 'self'; worker-src 'self'; manifest-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"}});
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
 if(fields.getAll('pin').length!==1||fields.getAll('confirm').length>1||fields.getAll('invite').length>1)return null;
 return {pin:fields.get('pin'),confirm:fields.get('confirm'),invite:fields.get('invite')};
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
const msg=document.getElementById('activation-message');
const invite=location.hash.slice(1);
if(/^[A-Za-z0-9_-]{85,512}$/.test(invite)){
 document.getElementById('invite').value=invite;
 history.replaceState(null,'',location.pathname);
 document.getElementById('activate-button').disabled=false;
}else{msg.textContent='Abra o convite privado recebido para definir seu PIN.';}
form.addEventListener('submit',event=>{
 const first=document.getElementById('pin').value,second=document.getElementById('confirm').value;
 if(first!==second){event.preventDefault();msg.textContent='Os PINs precisam ser iguais.';return}
 if(!/^[0-9]{6,12}$/.test(first)||/^([0-9])\\1+$/.test(first)||['123456','654321','1234567','12345678','123456789','0123456789','1234567890','123456789012'].includes(first)){
  event.preventDefault();msg.textContent='Escolha de 6 a 12 dígitos que não sejam óbvios.';
 }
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
   return {response:inviteEnabled(env)?page({mode:'activate'}):page({mode:'unavailable',message:'Convite indisponível ou expirado.',status:403})};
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
    if(!owner)return {response:page({mode:'unavailable',message:'Convite inválido ou expirado. Abra o link privado original.',status:403})};
    if(!validPin(values.pin)||values.pin!==values.confirm)
     return {response:page({mode:'unavailable',message:'PIN inválido ou confirmação diferente. Reabra o convite para tentar novamente.',status:422})};
    const result=await store.pinActivate(owner,values.pin);
    if(result.ok&&isToken(result.token))return {response:redirect({'set-cookie':cookie(result.token)})};
    return {response:redirect()};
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
    const landing=state.enrolled?page():page({mode:'unavailable'});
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
