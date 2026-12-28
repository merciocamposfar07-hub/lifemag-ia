// FormClin: autenticação própria; nenhuma credencial ou token é gravado em texto puro.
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
 }
 account(){return this.sql.exec('SELECT email,salt,pin_hash,fail_count,lock_until FROM pin_account WHERE id=1').toArray()[0]||null}
 status(){return {enrolled:!!this.account()}}
 async enroll(email,pin,reset=false){
  // O Worker só invoca após identidade Access validada pelo runtime.
  if(!validEmail(email)||!validPin(pin))return {ok:false,status:422};
  const current=this.account();
  if(current&&(!reset||email!==current.email))return {ok:false,status:403};
  if(reset&&!current)return {ok:false,status:403};
  const salt=random(16),pinHash=await derive(pin,salt),token=random(32),tokenHash=await digest(token);
  return this.storage.transactionSync(()=>{
   const last=this.account();
   if(reset ? (!last||last.email!==email||last.salt!==current.salt) : !!last)return {ok:false,status:409};
   this.sql.exec('INSERT INTO pin_account (id,email,salt,pin_hash,fail_count,lock_until) VALUES (1,?,?,?,0,0) ON CONFLICT(id) DO UPDATE SET salt=excluded.salt,pin_hash=excluded.pin_hash,fail_count=0,lock_until=0',email,salt,pinHash);
   this.sql.exec('DELETE FROM pin_sessions');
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
 const setup=mode==='enroll',recover=mode==='recover',form=setup||recover||mode==='login';
 const title=setup?'Criar PIN de acesso':recover?'Redefinir PIN':mode==='unavailable'?'Acesso ainda não configurado':'Acesse o FormClin';
 const action=setup?'/auth/enroll':recover?'/auth/recover':'/auth/login';
 const text=setup?'Defina seu PIN pessoal de 6 a 12 dígitos. Este é o último passo de configuração do acesso.':recover?'Crie um novo PIN. As sessões anteriores serão encerradas, sem apagar prontuários.':mode==='unavailable'?'A configuração inicial requer a identidade profissional validada. Os dados continuam bloqueados.':'Informe seu PIN. O acesso será mantido neste dispositivo.';
 const html='<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#072449"><title>FormClin — '+title+'</title><link rel="icon" href="/assets/icone-oficial-escuro.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest"><style>html{color-scheme:dark}*{box-sizing:border-box}body{margin:0;min-height:100svh;display:grid;place-items:center;background:#07182b;color:#fff;font:18px system-ui,sans-serif;padding:24px}main{width:min(100%,420px);border:1px solid #41617e;background:#0b2542;border-radius:20px;padding:28px;box-shadow:0 12px 45px #0005}img{display:block;width:84px;height:84px;margin:0 auto 16px;border-radius:19px}h1{text-align:center;font-size:30px;margin:0 0 12px}p{line-height:1.5;color:#f1f5f9}label{display:block;font-weight:700;margin:20px 0 8px}input,button{width:100%;border-radius:12px;font:inherit;min-height:58px}input{padding:12px;background:#06192d;color:#fff;border:2px solid #8ba8c6;font-size:24px;letter-spacing:.18em}button{margin-top:22px;border:0;background:#55ded4;color:#041f31;font-weight:800;cursor:pointer}a{color:#7af0e7}small{display:block;color:#d3e6f5;margin-top:16px;font-size:15px}.error{padding:12px;background:#61282c;border:1px solid #ffaca4;border-radius:10px;color:#fff}input:focus-visible,button:focus-visible,a:focus-visible{outline:3px solid #ffda85;outline-offset:3px}</style></head><body><main><img src="/assets/icone-oficial-escuro.png" alt="FormClin"><h1>'+title+'</h1><p>'+text+'</p>'+(message?'<p class="error" role="alert">'+escape(message)+'</p>':'')+(form?'<form method="post" action="'+action+'"><label for="pin">PIN</label><input id="pin" name="pin" required type="password" inputmode="numeric" autocomplete="'+(setup||recover?'new-password':'current-password')+'" minlength="6" maxlength="12" pattern="[0-9]{6,12}">'+(setup||recover?'<label for="confirm">Confirme o PIN</label><input id="confirm" name="confirm" required type="password" inputmode="numeric" autocomplete="new-password" minlength="6" maxlength="12" pattern="[0-9]{6,12}">':'')+'<button type="submit">'+(setup?'Criar PIN e entrar':recover?'Salvar novo PIN':'Entrar')+'</button></form><small>'+(setup||recover?'Não use sequências óbvias nem compartilhe seu PIN.':'Use apenas em dispositivo pessoal protegido. Para sair, encerre a sessão nas configurações.')+'</small>':'')+(recover?'<p><a href="/">Voltar</a></p>':'')+'</main></body></html>';
 return new Response(html,{status,headers:{...headers,'content-type':'text/html; charset=utf-8','content-security-policy':"default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; manifest-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"}});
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
 if(fields.getAll('pin').length!==1||fields.getAll('confirm').length>1)return null;
 return {pin:fields.get('pin'),confirm:fields.get('confirm')};
}
const PUBLIC=new Set(['/apple-touch-icon.png','/assets/icone-oficial-escuro.png','/manifest.webmanifest']);
export async function authorizePinRequest(request,env,verifyAccess,serveStatic){
 const url=new URL(request.url),path=url.pathname,method=request.method;
 if(url.protocol!=='https:'||!env.FORMCLIN_PUBLIC_HOST||url.hostname!==env.FORMCLIN_PUBLIC_HOST||url.port)
  return {response:json('Endereço do aplicativo não autorizado',404)};
 if(PUBLIC.has(path)&&['GET','HEAD'].includes(method))return {response:serveStatic(request)};
 try{
  const store=env.CLINICAL_RECORDS?.getByName('formclin-pin-auth-v1');
  if(!store)return {response:json('Autenticação temporariamente indisponível',503)};
  if(path.startsWith('/auth/')){
   if(path==='/auth/recover'&&method==='GET'){
    const trusted=await verifyAccess();
    if(!trusted)return {response:json('Recuperação requer autorização profissional',403)};
    return {response:page({mode:'recover'})};
   }
   if(method!=='POST')return {response:json('Método não permitido',405)};
   if(!originOk(request,url))return {response:json('Origem não autorizada',403)};
   if(path==='/auth/logout'){
    await store.pinLogout(tokenFrom(request));
    return {response:new Response(null,{status:204,headers:{...headers,'set-cookie':cookie('',0)}})};
   }
   if(!['/auth/enroll','/auth/login','/auth/recover'].includes(path))return {response:json('Rota desconhecida',404)};
   const mode=path==='/auth/enroll'?'enroll':path==='/auth/recover'?'recover':'login';
   const trusted=mode==='login'?null:await verifyAccess();
   if(mode!=='login'&&!trusted)return {response:json('Autorização profissional exigida',403)};
   const values=await pinForm(request);
   if(!values)return {response:page({mode,message:'Formato de PIN inválido.',status:400})};
   if(mode!=='login'&&(!validPin(values.pin)||values.pin!==values.confirm))
    return {response:page({mode,message:'Escolha de 6 a 12 dígitos não óbvios e confirme o mesmo PIN.',status:422})};
   const result=mode==='login'?await store.pinLogin(values.pin):
    await store.pinEnroll(trusted.email,values.pin,mode==='recover');
   if(result.ok&&isToken(result.token))return {response:redirect({'set-cookie':cookie(result.token)})};
   const code=result.status===429?429:result.status===409?409:result.status===403?403:401;
   const message=code===429?'Muitas tentativas. Aguarde antes de tentar novamente.':code===409?'A configuração já foi realizada. Volte à tela inicial.':mode==='login'?'PIN inválido ou acesso ainda não configurado.':'Não foi possível configurar este PIN.';
   return {response:page({mode,message,status:code})};
  }
  const token=tokenFrom(request);
  const session=token?await store.pinSession(token):null;
  if(!session){
   if((path==='/'||path==='/index.html'||path==='/api/clinical/login')&&method==='GET'){
    const state=await store.pinStatus();
    if(!state.enrolled){
     const trusted=await verifyAccess();
     return {response:page({mode:trusted?'enroll':'unavailable',status:trusted?200:403})};
    }
    return {response:page()};
   }
   return {response:json('Sessão profissional ausente. Entre com seu PIN.',401)};
  }
  if(!validEmail(session.email))return {response:json('Identidade inválida',401)};
  if(!['GET','HEAD'].includes(method)&&!originOk(request,url))return {response:json('Origem não autorizada',403)};
  if(path==='/api/clinical/login'&&method==='GET')return {response:redirect(session.renew?{'set-cookie':cookie(token)}:{})};
  // A identidade persistente corresponde ao e-mail original do Access, não ao corpo da requisição.
  return {identity:{email:session.email,aud:'formclin-pin'},renewCookie:session.renew?cookie(token):null};
 }catch(_){return {response:json('Autenticação temporariamente indisponível',503)}}
}
