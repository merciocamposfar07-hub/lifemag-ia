// Teste de persistência clínica real (SQLite em memória, sem dados pessoais reais).
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {LifeMagClinicalRecords} from '../worker/clinical-records.js';

function makeStore(){
 const db=new DatabaseSync(':memory:');
 const sql={
  exec(query,...args){
   const stmt=String(query).trim();
   if(stmt.startsWith('CREATE TABLE')){
    db.exec(stmt);return {toArray:()=>[],one:()=>undefined};
   }
   // Cloudflare SQL recebe ArrayBuffer; Node 22 SQLite exige ArrayBufferView.
   args=args.map(value=>value instanceof ArrayBuffer?new Uint8Array(value):value);
   const p=db.prepare(stmt);
   if(stmt.startsWith('SELECT'))
    return {toArray:()=>p.all(...args),one:()=>p.get(...args)};
   p.run(...args);return {toArray:()=>[],one:()=>undefined};
  }
 };
 const storage={sql,transactionSync:fn=>{db.exec('BEGIN IMMEDIATE');
  try{const result=fn();db.exec('COMMIT');return result}
  catch(e){db.exec('ROLLBACK');throw e}}};
 return new LifeMagClinicalRecords({storage},{});
}
const person={id:'pac_teste1',name:'Paciente fictício A',phone:'81999999999',dob:'1980-01-01'};
const example=()=>({
 schema:1,patients:[person],
 visits:[{
  id:'at_teste1',patientId:person.id,date:'2026-11-05',
  ingredients:[],chat:[],revisions:[],
  assessment:{chiefComplaint:'Consulta fictícia'}
 }],
 anonymousDrafts:[],settings:{professional:'Profissional de teste'}
});
const check=async(name,fn)=>{await fn();console.log('PASSOU: '+name)};
const a=makeStore(),b=makeStore();
await check('prontuário inicia vazio',async()=>{
 const r=await a.read();
 assert.equal(r.ok,true);assert.equal(r.revision,0);assert.equal(r.state,null);
});
await check('salva atendimento e recupera registro completo',async()=>{
 const r=await a.save({revision:0,state:example()});
 assert.equal(r.ok,true);assert.equal(r.revision,1);
 const read=await a.read();
 assert.equal(read.state.visits[0].assessment.chiefComplaint,'Consulta fictícia');
 assert.equal(read.state.patients[0].name,'Paciente fictício A');
});
await check('segundo profissional não acessa dados do primeiro',async()=>{
 assert.equal((await b.read()).state,null);
});
await check('atualização concorrente perde acesso e não sobrescreve dados',async()=>{
 const st=example();st.patients[0].name='Paciente fictício B';
 const r=await a.save({revision:0,state:st});
 assert.equal(r.ok,false);assert.equal(r.status,409);
 assert.equal((await a.read()).state.patients[0].name,'Paciente fictício A');
});
await check('rejeita visita sem paciente válido',async()=>{
 const st=example();st.visits[0].patientId='pac_inexistente';
 const r=await a.save({revision:1,state:st});
 assert.equal(r.ok,false);assert.equal(r.status,422);
});
await check('exclusão em cascata salva o estado vazio com auditoria',async()=>{
 const st=example();st.patients=[];st.visits=[];
 const r=await a.save({revision:1,state:st,action:'delete'});
 assert.equal(r.ok,true);assert.equal(r.revision,2);
 assert.equal((await a.read()).state.patients.length,0);
 const audit=await a.audit();
 assert.equal(audit[0].action,'delete');assert.equal(audit[0].visit_count,0);
});
await check('histórico anônimo de conversa permanece após gravação e nova leitura',async()=>{
 const st=example();
 st.patients=[];st.visits=[];
 st.researchMessages=[
  {id:'msg_exemplo1',role:'user',text:'Caso fictício: fadiga e indisposição',sources:[],
    createdAt:'2026-11-05T18:30:00Z'},
  {id:'msg_exemplo2',role:'assistant',
    text:'Proposta magistral para revisão; confirmação profissional necessária.',
    sources:[],createdAt:'2026-11-05T18:31:00Z'}
 ];
 const result=await a.save({revision:2,state:st});
 assert.equal(result.ok,true);
 const after=await a.read();
 assert.equal(after.revision,3);
 assert.equal(after.state.researchMessages.length,2);
 assert.equal(after.state.researchMessages[0].role,'user');
 assert.match(after.state.researchMessages[1].text,/Proposta magistral/);
 assert.equal((await b.read()).state,null);
});

console.log('Prontuário clínico privado: 7 verificações em SQLite real');

// Fluxo do PIN real (Web Crypto + SQLite), rotas do Worker e identidade anterior.
const {default:worker}=await import('../worker/index.js');
const origin='https://formclin.example.org',owner='farmaceutico@example.org';
const authStore=makeStore();
const otherStores=new Map();
const env={FORMCLIN_PIN_AUTH:'enabled',FORMCLIN_PUBLIC_HOST:'formclin.example.org',
 CLINICAL_RECORDS:{getByName(name){
  if(name==='formclin-pin-auth-v1')return authStore;
  if(!otherStores.has(name))otherStores.set(name,makeStore());
  return otherStores.get(name);
 }}};
const trusted={access:{aud:'autorizacao-de-teste',getIdentity:async()=>({email:owner})}};
const other={access:{aud:'autorizacao-de-teste',getIdentity:async()=>({email:'outra@example.org'})}};
const pin='47281639',changedPin='83920547';
let session,secondSession,newSession;
function req(path,method='GET',fields,headers={}){
 return new Request(origin+path,{method,headers:{
  ...(method==='POST'?{origin,'content-type':'application/x-www-form-urlencoded'}:{}),...headers},
  ...(fields?{body:new URLSearchParams(fields)}:{})});
}
const call=(path,method,fields,headers={},ctx={})=>worker.fetch(req(path,method,fields,headers),env,ctx);
function getCookie(response){
 const value=response.headers.get('set-cookie');
 assert.match(value,/^__Host-formclin_session=[a-f0-9]{64}; Path=\/; Secure; HttpOnly; SameSite=Lax; Max-Age=2592000$/);
 return value.split(';')[0];
}
await check('PIN: sem Secret, visitante e identidade Access não criam conta nem acessam dados',async()=>{
 assert.equal((await call('/api/clinical/state')).status,401);
 assert.equal((await call('/api/assist','POST',{pin})).status,401);
 assert.equal((await call('/','GET')).status,200);
 assert.equal((await call('/','GET',undefined,{},trusted)).status,200);
 assert.equal((await call('/auth/enroll','POST',{pin,confirm:pin},{'cf-access-authenticated-user-email':owner},trusted)).status,404);
 assert.equal((await authStore.pinStatus()).enrolled,false);
});
const config=(pin,revision=1,id=owner)=>JSON.stringify({owner:id,pin,revision});
await check('PIN: provisionamento exclusivamente pelo Secret e login com PIN; cookie seguro',async()=>{
 env.FORMCLIN_PIN_CONFIG=config('123456');
 assert.equal((await call('/')).status,503);
 assert.equal((await authStore.pinStatus()).enrolled,false);
 env.FORMCLIN_PIN_CONFIG=config(pin);
 const initial=await call('/');
 assert.equal(initial.status,200);assert.match(await initial.text(),/Entrar no ClinFormulas/);
 assert.equal((await authStore.pinStatus()).enrolled,true);
 const wrong=await call('/auth/login','POST',{pin:changedPin});assert.equal(wrong.status,401);
 const login=await call('/auth/login','POST',{pin});assert.equal(login.status,303);session=getCookie(login);
 delete env.FORMCLIN_PIN_CONFIG; // removido após configurar, sessão continua válida
});
await check('PIN: Access não libera API e cookie inválido é recusado',async()=>{
 assert.equal((await call('/api/capabilities','GET',undefined,{},trusted)).status,401);
 assert.equal((await call('/api/clinical/state','GET',undefined,{cookie:'__Host-formclin_session='+ 'a'.repeat(64)})).status,401);
 assert.match(await (await call('/')).text(),/Entrar no ClinFormulas/);
 const r=await worker.fetch(new Request('https://outro.example.org/'),env,trusted);
 assert.equal(r.status,404);
});
await check('PIN: sessão mantém acesso ao reabrir e usa a mesma identidade clínica existente',async()=>{
 const name='professional-'+Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(owner))),b=>b.toString(16).padStart(2,'0')).join('');
 const prior=env.CLINICAL_RECORDS.getByName(name);
 assert.equal((await prior.save({revision:0,state:example()})).ok,true);
 for(let count=0;count<3;count++){
  const root=await call('/','GET',undefined,{cookie:session});
  assert.equal(root.status,200);assert.match(await root.text(),/<div id="app">/);
  const clinical=await call('/api/clinical/state','GET',undefined,{cookie:session});
  assert.equal((await clinical.json()).state.patients[0].name,person.name);
 }
 assert.equal(otherStores.size,1);
 assert.equal((await call('/api/selftest','POST',undefined,{cookie:session,origin:'https://atacante.example'})).status,403);
});
await check('PIN: limite de tentativas serializado e login válido em outro dispositivo',async()=>{
 const login=await call('/auth/login','POST',{pin});assert.equal(login.status,303);secondSession=getCookie(login);
 const results=await Promise.all(Array.from({length:7},(_,i)=>call('/auth/login','POST',{pin:'9238471'+i})));
 assert.equal(results.filter(x=>x.status===401).length,5);
 assert.equal(results.filter(x=>x.status===429).length,2);
 assert.equal((await call('/auth/login','POST',{pin})).status,429);
 assert.equal((await call('/api/capabilities','GET',undefined,{cookie:secondSession})).status,200);
});
await check('PIN: sair invalida o token no servidor e não afeta outra sessão',async()=>{
 assert.equal((await call('/auth/logout','POST',undefined,{cookie:session,origin:'https://atacante.example'})).status,403);
 const logout=await call('/auth/logout','POST',undefined,{cookie:session});
 assert.equal(logout.status,204);assert.match(logout.headers.get('set-cookie'),/Max-Age=0/);
 assert.equal((await call('/api/capabilities','GET',undefined,{cookie:session})).status,401);
 assert.equal((await call('/api/capabilities','GET',undefined,{cookie:secondSession})).status,200);
});
await check('PIN: redefinição apenas por Secret com revisão maior, revoga sessões e preserva prontuário',async()=>{
 assert.equal((await call('/auth/recover','POST',{pin:changedPin,confirm:changedPin},{},trusted)).status,401);
 env.FORMCLIN_PIN_CONFIG=config(changedPin,2,'outra@example.org');
 assert.equal((await call('/')).status,503);
 env.FORMCLIN_PIN_CONFIG=config(changedPin,1);
 assert.equal((await call('/api/capabilities','GET',undefined,{cookie:secondSession})).status,200);
 env.FORMCLIN_PIN_CONFIG=config(changedPin,2);
 assert.equal((await call('/api/capabilities','GET',undefined,{cookie:secondSession})).status,401);
 const recovered=await call('/auth/login','POST',{pin:changedPin});assert.equal(recovered.status,303);newSession=getCookie(recovered);
 const clinical=await call('/api/clinical/state','GET',undefined,{cookie:newSession});
 assert.equal((await clinical.json()).state.patients[0].name,person.name);
 delete env.FORMCLIN_PIN_CONFIG;
 assert.equal((await call('/auth/login','POST',{pin})).status,401);
 assert.equal((await call('/auth/login','POST',{pin:changedPin})).status,303);
});
await check('PIN: sessão expira quando vencida e é renovada no uso normal',async()=>{
 const realNow=Date.now;const start=realNow();
 try{
  Date.now=()=>start+2*86400000;
  const refresh=await call('/api/capabilities','GET',undefined,{cookie:newSession});
  assert.equal(refresh.status,200);
  assert.equal(getCookie(refresh),newSession);
  Date.now=()=>start+31*86400000;
  assert.equal((await call('/api/capabilities','GET',undefined,{cookie:newSession})).status,200);
  Date.now=()=>start+65*86400000;
  assert.equal((await call('/api/capabilities','GET',undefined,{cookie:newSession})).status,401);
 }finally{Date.now=realNow}
});
await check('PIN: falha de banco de autenticação bloqueia acesso mesmo com Access',async()=>{
 const r=await worker.fetch(req('/api/clinical/state','GET',undefined,{cookie:newSession}),
  {...env,CLINICAL_RECORDS:{getByName(){throw Error('unavailable')}}},trusted);
 assert.equal(r.status,503);
});
console.log('PIN: 9 verificações da sessão e provisionamento administrativo com SQLite e Web Crypto reais');

// Criação de PIN pública é isolada por perfil: nunca reivindica o prontuário legado.
const inviteStore=makeStore(),invitedStores=new Map();
const invitationEnv={...env,CLINICAL_RECORDS:{getByName(name){
 if(name==='formclin-pin-auth-v1')return inviteStore;
 if(!invitedStores.has(name))invitedStores.set(name,makeStore());
 return invitedStores.get(name);
}}};
const inviteCall=(path,method,fields,headers={})=>worker.fetch(req(path,method,fields,headers),invitationEnv,{});
const fields={pin,confirm:pin};
const keys=r=>r.headers.getSetCookie().map(v=>v.split(';')[0]).filter(v=>v.startsWith('__Host-'));
const jar=r=>keys(r).join('; ');
const recoveryFrom=async r=>(await r.text()).match(/<output[^>]*id="recovery-value"[^>]*>(CF-[a-f0-9-]+)<\/output>/)?.[1];
let profileA,profileB,recoveryA,profileCookieA;
await check('Cadastro: primeira tela só pede criar e confirmar PIN; não pede convite ou e-mail',async()=>{
 const r=await inviteCall('/'); assert.equal(r.status,200);
 assert.equal(r.headers.get('referrer-policy'),'same-origin');
 const html=await r.text();
 for(const name of ['Crie seu PIN','Confirmar PIN','Esqueci meu PIN'])assert.ok(html.includes(name),name);
 assert.doesNotMatch(html,/Código privado|convite|ativação|name="invite"|name="email"/i);
 const js=await(await inviteCall('/auth/pin.js')).text();assert.doesNotThrow(()=>new Function(js));
 assert.equal((await inviteCall('/api/clinical/state')).status,401);
 assert.equal((await inviteCall('/auth/activate','POST',fields)).status,404);
 assert.equal((await inviteCall('/auth/register','POST',{...fields,confirm:changedPin})).status,422);
 assert.equal((await inviteCall('/auth/register','POST',fields,{origin:'https://atacante.example'})).status,403);
 assert.equal((await inviteCall('/auth/register','POST',fields,{origin:'null'})).status,403);
 assert.equal((await inviteCall('/auth/register','POST',fields,{origin:'null','sec-fetch-site':'cross-site',referer:origin+'/'})).status,403);
 assert.equal((await inviteCall('/auth/register','POST',fields,{origin:'null',referer:'https://atacante.example/'})).status,403);
 assert.equal((await inviteCall('/auth/register','POST',fields,{origin:'https://atacante.example','sec-fetch-site':'same-origin'})).status,403);
 assert.equal((await inviteCall('/auth/register','POST',{pin:'000000',confirm:'000000'})).status,422);
});
await check('Cadastro: PINs iguais em dois aparelhos criam perfis isolados e preservam dados anteriores',async()=>{
 const response=await inviteCall('/auth/register','POST',fields,{origin:'null','sec-fetch-site':'same-origin'});
 assert.equal(response.status,200);
 profileA=jar(response);profileCookieA=keys(response).find(k=>k.startsWith('__Host-clinformulas_profile='));
 recoveryA=await recoveryFrom(response);
 assert.match(recoveryA,/^CF-(?:[a-f0-9]{4}-){17}[a-f0-9]{4}$/);
 assert.match(profileA,/__Host-formclin_session=[a-f0-9]{64}/);
 assert.match(profileA,/__Host-clinformulas_profile=[a-f0-9]{32}/);
 const a=await inviteCall('/api/clinical/state','GET',undefined,{cookie:profileA});
 assert.equal(a.status,200);assert.equal((await a.json()).state,null);
 assert.equal((await inviteCall('/api/science/import-reviewed','POST',undefined,{cookie:profileA})).status,403);
 assert.equal((await inviteCall('/api/science/sync-anvisa','POST',undefined,{cookie:profileA})).status,403);
 const saved=await invitationEnv.CLINICAL_RECORDS.getByName([...invitedStores.keys()].find(x=>x.startsWith('professional-'))).save({revision:0,state:example()});
 assert.equal(saved.ok,true);
 const b=await inviteCall('/auth/register','POST',fields,{origin:'null',referer:origin+'/'});
 assert.equal(b.status,200);profileB=jar(b);assert.notEqual(profileB,profileA);
 assert.equal((await (await inviteCall('/api/clinical/state','GET',undefined,{cookie:profileB})).json()).state,null);
 assert.equal((await (await inviteCall('/api/clinical/state','GET',undefined,{cookie:profileA})).json()).state.patients[0].name,person.name);
 assert.equal((await inviteStore.pinStatus()).enrolled,false);
 assert.equal((await inviteCall('/auth/register','POST',fields,{cookie:profileA})).status,303);
 assert.equal((await inviteCall('/api/clinical/state','GET',undefined,{cookie:profileCookieA})).status,401);
});
await check('API de anexos exige sessão, origem e paciente correto; descarga sem cache',async()=>{
 const path='/api/clinical/attachments?patient='+person.id;
 const file=new TextEncoder().encode('%PDF-1.7\nEXAME FICTICIO');
 assert.equal((await inviteCall(path)).status,401);
 const upload=(cookie,src=origin)=>worker.fetch(new Request(origin+path,{method:'POST',headers:{cookie,origin:src,'content-type':'application/octet-stream','x-exam-name':'exame-ficticio.pdf'},body:file}),invitationEnv,{});
 assert.equal((await upload(profileA,'https://atacante.example')).status,403);
 assert.equal((await upload(profileB)).status,404);
 const result=await upload(profileA);assert.equal(result.status,201);
 const entry=await result.json();assert.equal(entry.ok,true);
 const list=await inviteCall(path,'GET',undefined,{cookie:profileA});
 assert.equal((await list.json()).items.length,1);
 const download=await inviteCall(path+'&id='+entry.id,'GET',undefined,{cookie:profileA});
 assert.equal(download.status,200);assert.equal(download.headers.get('cache-control'),'no-store');
 assert.equal(download.headers.get('content-type'),'application/octet-stream');
 assert.deepEqual(new Uint8Array(await download.arrayBuffer()),file);
 assert.equal((await inviteCall(path+'&id='+entry.id,'GET',undefined,{cookie:profileB})).status,404);
});
await check('PIN e sessão: reabrir sem pedir PIN, sair mantém perfil e permite login apenas nesse perfil',async()=>{
 for(let i=0;i<3;i++){const app=await inviteCall('/','GET',undefined,{cookie:profileA});assert.equal(app.headers.get('referrer-policy'),'same-origin');assert.match(await app.text(),/<div id="app">/);}
 assert.equal((await inviteCall('/auth/logout','POST',undefined,{cookie:profileA,origin:'null','sec-fetch-site':'same-origin'})).status,204);
 assert.equal((await inviteCall('/api/clinical/state','GET',undefined,{cookie:profileA})).status,401);
 assert.match(await(await inviteCall('/','GET',undefined,{cookie:profileCookieA})).text(),/Entrar no ClinFormulas/);
 assert.equal((await inviteCall('/','GET',undefined,{cookie:profileCookieA})).headers.get('referrer-policy'),'same-origin');
 let login=await inviteCall('/auth/login','POST',{pin},{cookie:profileCookieA,origin:'null','sec-fetch-site':'same-origin'});
 assert.equal(login.status,303);profileA=jar(login);
});
await check('Recuperação sem e-mail: novo PIN, chave rotacionada, sessão anterior revogada e outro perfil preservado',async()=>{
 const form={recovery:recoveryA,pin:changedPin,confirm:changedPin};
 assert.equal((await inviteCall('/auth/recover','POST',{...form,recovery:'0'.repeat(40)})).status,401);
 assert.equal((await inviteCall('/auth/recover','POST',{...form,confirm:pin})).status,422);
 const safari={origin:'null','sec-fetch-site':'same-origin'};
 const results=await Promise.all([inviteCall('/auth/recover','POST',form,safari),inviteCall('/auth/recover','POST',form,safari)]);
 const success=results.filter(r=>r.status===200);
 assert.equal(success.length,1);const newJar=jar(success[0]);assert.notEqual(await recoveryFrom(success[0]),recoveryA);
 assert.equal((await inviteCall('/api/clinical/state','GET',undefined,{cookie:profileA})).status,401);
 assert.equal((await inviteCall('/auth/login','POST',{pin},{cookie:profileCookieA})).status,401);
 assert.equal((await inviteCall('/auth/recover','POST',form)).status,401);
 assert.equal((await(await inviteCall('/api/clinical/state','GET',undefined,{cookie:newJar})).json()).state.patients[0].name,person.name);
 assert.equal((await inviteCall('/api/clinical/state','GET',undefined,{cookie:profileB})).status,200);
 assert.equal((await inviteCall('/auth/recovery-code','POST',{pin:changedPin},{cookie:newJar})).status,200);
});
await check('Limite de cadastro: evita consumo indiscriminado de recursos',async()=>{
 for(let i=0;i<2;i++)assert.equal((await inviteCall('/auth/register','POST',fields)).status,200);
 assert.equal((await inviteCall('/auth/register','POST',fields)).status,429);
});
// Instalação nativa: links antigos redirecionam à página do próprio aplicativo.
await check('Instalação nativa: entrada única, página pública sem dados e sem perfil',async()=>{
 for(const path of ['/instalar','/install.html','/instalar-ios','/ClinFormulas.mobileconfig']){
  const r=await inviteCall(path);
  assert.equal(r.status,302);
  assert.equal(r.headers.get('location'),'/');
  assert.equal(r.headers.get('content-disposition'),null);
  assert.equal(r.headers.get('set-cookie'),null);
  assert.equal(await r.text(),'');
  assert.equal((await inviteCall(path,'POST')).status,405);
 }
 const entry=await inviteCall('/');
 assert.equal(entry.status,200);
 assert.equal(entry.headers.get('set-cookie'),null);
 assert.match(entry.headers.get('cache-control'),/no-store/);
 const html=await entry.text();
 assert.match(html,/<title>ClinFormulas<\/title>/);
 assert.doesNotMatch(html,/Instalar no iPhone|Instalar no Android|mobileconfig|href="\/instalar"/);
 assert.equal((await inviteCall('/api/clinical/state')).status,401);
 assert.equal((await inviteCall('/src/app.js')).status,401);
 const head=await inviteCall('/','HEAD');
 assert.equal(head.status,200);
 assert.equal(await head.text(),'');
 const denied=await worker.fetch(new Request('https://outro.example/instalar'),invitationEnv,{});
 assert.equal(denied.status,404);
});
await check('Instalador: manifesto e ícones oficiais 180/192/512 são acessíveis e têm dimensões corretas',async()=>{
 const manifest=await (await inviteCall('/manifest.webmanifest')).json();
 assert.equal(manifest.name,'ClinFormulas');
 assert.equal(manifest.display,'standalone');
 assert.equal(manifest.start_url,'/');
 assert.equal(manifest.id,'/');
 assert.deepEqual(manifest.icons.filter(i=>i.purpose==='any').map(i=>i.sizes).sort(),['180x180','192x192','512x512']);
 assert.equal(manifest.icons.filter(i=>i.purpose==='maskable'&&i.sizes==='512x512').length,1);
 for(const icon of manifest.icons){
  assert.doesNotMatch(icon.src,/^https?:/);
  const r=await inviteCall(icon.src);
  assert.equal(r.status,200);
  assert.equal(r.headers.get('content-type'),'image/png');
  const b=Buffer.from(await r.arrayBuffer());
  assert.equal(b.subarray(1,4).toString(),'PNG');
  assert.equal(b.readUInt32BE(16),Number(icon.sizes.split('x')[0]));
  assert.equal(b.readUInt32BE(20),Number(icon.sizes.split('x')[1]));
 }
});
await check('Instalador: service worker não utiliza armazenamento de cache e o Android tem alternativa pelo menu',async()=>{
 const sw=await inviteCall('/sw.js');
 assert.equal(sw.status,200);
 assert.equal(sw.headers.get('service-worker-allowed'),'/');
 const script=await sw.text();
 assert.doesNotMatch(script,/caches\.|localStorage|indexedDB/);
 assert.doesNotThrow(()=>new Function(script));
 const js=await(await inviteCall('/src/install.js')).text();
 assert.doesNotMatch(js,/beforeinstallprompt|\.prompt\(|preventDefault/);
 assert.match(js,/serviceWorker\.register/);
 assert.doesNotThrow(()=>new Function(js));
});
await check('Instalador: versão nova do ícone do Safari é pública, idêntica ao ícone oficial e usa cache independente',async()=>{
 const direct=await inviteCall('/clinformulas-touch-180-v079.png');
 assert.equal(direct.status,200);
 assert.equal(direct.headers.get('content-type'),'image/png');
 assert.match(direct.headers.get('cache-control'),/public, max-age=31536000, immutable/);
 const bytes=Buffer.from(await direct.arrayBuffer());
 for(const path of ['/apple-touch-icon.png','/apple-touch-icon-precomposed.png','/apple-touch-icon-180x180.png','/apple-touch-icon-180x180-precomposed.png','/apple-touch-icon-152x152.png','/apple-touch-icon-120x120.png','/favicon.ico']){
  const head=await inviteCall(path,'HEAD');assert.equal(head.status,200);
  assert.match(head.headers.get('content-type'),/^image\//);assert.match(head.headers.get('cache-control'),/^public/);
 }
 const classic=Buffer.from(await(await inviteCall('/apple-touch-icon.png')).arrayBuffer());
 assert.deepEqual(bytes,classic);
 const precomposed=Buffer.from(await(await inviteCall('/apple-touch-icon-precomposed.png')).arrayBuffer());
 assert.deepEqual(bytes,precomposed);
 assert.deepEqual(await(await inviteCall('/manifest-clinformulas-ios-v079.webmanifest')).json(),await(await inviteCall('/manifest.webmanifest')).json());
 for(const path of ['/','/index.html']){
  const html=await(await inviteCall(path)).text();
  assert.match(html,/rel="apple-touch-icon" sizes="180x180" href="\/apple-touch-icon.png"/);
  assert.match(html,/rel="apple-touch-icon-precomposed" sizes="180x180" href="\/apple-touch-icon-precomposed.png"/);
 }
 assert.equal((await inviteCall('/api/clinical/state')).status,401);
});

await check('prontuário aceita rascunho sem paciente sem permitir vínculo inexistente',async()=>{
 const db=makeStore(),st=example();st.visits[0].patientId=null;
 assert.equal((await db.save({revision:0,state:st})).ok,true);
 assert.equal((await db.read()).state.visits[0].patientId,null);
 st.visits[0].patientId='pac_ausente';
 assert.equal((await db.save({revision:1,state:st})).status,422);
});
await check('mapas coexistem com prontuário legado, validam unidade/contexto e isolamento',async()=>{
 const db=makeStore(),st=example();
 st.monitoringCases=[{id:'map_pressao',type:'pressure',patientId:person.id,createdAt:'2026-11-01T12:00:00Z',records:[{id:'med_pressao',date:'2026-11-01',time:'09:00',systolic:128,diastolic:78,pulse:72,notes:''}]},{id:'map_glicose',type:'glucose',patientId:null,createdAt:'2026-11-01T12:00:00Z',records:[{id:'med_glicose',date:'2026-11-01',time:'09:00',glucose:103,context:'Jejum',minutesAfterMeal:null,notes:''}]}];
 assert.equal((await db.save({revision:0,state:st})).ok,true);
 const result=await db.read();assert.equal(result.state.monitoringCases.length,2);
 assert.equal(result.state.monitoringCases[1].records[0].glucose,103);
 st.monitoringCases[0].records[0].systolic=50;
 assert.equal((await db.save({revision:1,state:st})).status,422);
 st.monitoringCases[0].records[0].systolic=128;st.monitoringCases[1].patientId='pac_ausente';
 assert.equal((await db.save({revision:1,state:st})).status,422);
 assert.equal((await makeStore().read()).state,null);
});

await check('adesão e uso de medicamentos são opcionais e persistem com validação',async()=>{
 const db=makeStore(),st=example();
 const r={id:'med_adesao',date:'2026-11-01',time:'09:00',systolic:128,diastolic:78,pulse:72,notes:'',antihypertensiveAdherence:'Tomou',controlledMedication:'Sim',anxietyMedication:'Não',depressionMedication:'Não informado',medicationUse:'Sim',medicationNames:'Medicamento de teste 50 mg'};
 st.monitoringCases=[{id:'map_adesao',type:'pressure',patientId:null,createdAt:'2026-11-01T12:00:00Z',records:[r]}];
 assert.equal((await db.save({revision:0,state:st})).ok,true);
 assert.deepEqual((await db.read()).state.monitoringCases[0].records[0],r);
 r.antihypertensiveAdherence='inválido';assert.equal((await db.save({revision:1,state:st})).status,422);
 r.antihypertensiveAdherence='Tomou';r.anxietyMedication='inválido';assert.equal((await db.save({revision:1,state:st})).status,422);
 r.anxietyMedication='Não';r.medicationNames='x'.repeat(1001);assert.equal((await db.save({revision:1,state:st})).status,422);
 r.medicationNames='Teste';r.medicationUse='inválido';assert.equal((await db.save({revision:1,state:st})).status,422);
});
await check('seleção de exames opcional persiste e rejeita contexto inválido',async()=>{
 const db=makeStore(),st=example();
 st.visits[0].labExamRequest={exams:['Creatinina'],context:{purpose:'Acompanhamento farmacoterapêutico',indication:'Hipertensão em acompanhamento',gestation:'Não informado'}};
 assert.equal((await db.save({revision:0,state:st})).ok,true);
 assert.deepEqual((await db.read()).state.visits[0].labExamRequest,st.visits[0].labExamRequest);
 st.visits[0].labExamRequest.context.indication='inválida';
 assert.equal((await db.save({revision:1,state:st})).status,422);
});

await check('arquivo persiste, impede remoção acidental e restaura o cadastro sem perder história',async()=>{
 const db=makeStore(),st=example();
 assert.equal((await db.save({revision:0,state:st})).ok,true);
 const archived=structuredClone(st);archived.patients[0].archivedAt='2026-12-31T12:00:00Z';
 const bad=structuredClone(archived);bad.visits=[];
 assert.equal((await db.save({revision:1,state:bad,action:'archive'})).status,422);
 assert.equal((await db.save({revision:1,state:archived,action:'archive'})).ok,true);
 let r=db.read();assert.equal(r.state.patients[0].archivedAt,'2026-12-31T12:00:00Z');
 assert.deepEqual(r.state.visits,st.visits);
 assert.equal((await db.save({revision:2,state:{...st,patients:[],visits:[]}})).status,422);
 assert.equal((await db.save({revision:2,state:st,action:'reactivate'})).ok,true);
 assert.deepEqual(db.read().state,st);assert.equal((await db.audit())[0].action,'reactivate');
 const synthetic=makeStore(),probe=synthetic.verifySyntheticLifecycle();
 assert.equal(probe.ok,true);assert.equal(probe.archived,true);assert.equal(probe.reactivated,true);assert.equal(probe.deleted,true);
 assert.equal(synthetic.read().state.patients.length,0);
 assert.deepEqual(probe.attachments,{ok:true,written:true,read:true,archived:true,reactivated:true,deleted:true});
});

const attachmentA=makeStore(),attachmentB=makeStore();
await check('anexos privados com recuperação byte a byte e isolamento por paciente/profissional',async()=>{
 const st=example();st.patients.push({...person,id:'pac_other',name:'Paciente fictício B'});
 assert.equal(attachmentA.save({revision:0,state:st}).ok,true);
 const bytes=new Uint8Array(600000);bytes.set(new TextEncoder().encode('%PDF-1.7\n'));
 bytes[599999]=21;
 const r=attachmentA.putAttachment({patientId:person.id,name:'exame-teste.pdf',bytes:bytes.buffer});
 assert.equal(r.ok,true);assert.equal(attachmentA.listAttachments(person.id).items.length,1);
 assert.equal(attachmentB.getAttachment(person.id,r.id).status,404);
 assert.equal(attachmentA.getAttachment('pac_other',r.id).status,404);
 assert.deepEqual(new Uint8Array(attachmentA.getAttachment(person.id,r.id).bytes),bytes);
 assert.equal(attachmentA.putAttachment({patientId:person.id,name:'arquivo.html',bytes:new TextEncoder().encode('<html>').buffer}).status,415);
 const archived=structuredClone(st);archived.patients[0].archivedAt='2027-01-01T10:00:00Z';
 assert.equal(attachmentA.save({revision:1,state:archived,action:'archive'}).ok,true);
 assert.equal(attachmentA.listAttachments(person.id).items.length,1);
 assert.equal(attachmentA.putAttachment({patientId:person.id,name:'exame.pdf',bytes:bytes.buffer}).status,409);
 assert.equal(attachmentA.save({revision:2,state:st,action:'reactivate'}).ok,true);
 const empty={...st,patients:[st.patients[1]],visits:[]};
 assert.equal(attachmentA.save({revision:3,state:empty,action:'delete'}).ok,true);
 assert.equal(attachmentA.getAttachment(person.id,r.id).status,404);
 assert.equal(attachmentA.sql.exec('SELECT COUNT(*) AS n FROM clinical_attachment_chunks').toArray()[0].n,0);
});
await check('mapa encerrado não pode receber alteração posterior',()=>{
 const st=example(),s=makeStore();
 const map={id:'map_closed',patientId:person.id,type:'glucose',createdAt:'2026-12-25T12:00:00Z',closedAt:'2026-12-31T12:00:00Z',periodStart:'2026-12-25',periodEnd:'2026-12-31',conduct:'Teste',records:[{id:'record_01',date:'2026-12-25',time:'07:00',glucose:115,context:'Jejum',minutesAfterMeal:null,notes:''}]};
 st.monitoringCases=[map];assert.equal(s.save({revision:0,state:st}).ok,true);
 const changed=structuredClone(st);changed.monitoringCases[0].records[0].glucose=150;
 assert.equal(s.save({revision:1,state:changed}).status,422);
 assert.equal(s.read().state.monitoringCases[0].records[0].glucose,115);
});

await check('exclusão individual de rascunho sem paciente preserva prontuários, mapas e outros rascunhos',async()=>{
 const db=makeStore(),st=example();
 const draft={id:'at_draft',patientId:null,status:'rascunho',ingredients:[],chat:[],revisions:[]};
 st.visits.push(draft,{...draft,id:'at_other'});
 st.monitoringCases=[];st.researchMessages=[];
 assert.equal(db.save({revision:0,state:st}).ok,true);
 const bad=structuredClone(st);bad.visits.shift();
 assert.equal(db.save({revision:1,state:bad,action:'delete-visit-draft'}).status,422);
 const multi=structuredClone(st);multi.visits=multi.visits.slice(0,1);
 assert.equal(db.save({revision:1,state:multi,action:'delete-visit-draft'}).status,422);
 const altered=structuredClone(st);altered.visits.splice(1,1);altered.patients[0].name='Alteração indevida';
 assert.equal(db.save({revision:1,state:altered,action:'delete-visit-draft'}).status,422);
 const next=structuredClone(st);next.visits.splice(1,1);
 assert.equal(db.save({revision:1,state:next,action:'delete-visit-draft'}).ok,true);
 assert.deepEqual(db.read().state,next);
 assert.equal((await db.audit())[0].action,'delete-visit-draft');
});
