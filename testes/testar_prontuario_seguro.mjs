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

// Convite inicial de uso único: o token do teste não corresponde a credencial de produção.
const inviteStore=makeStore(),invitedStores=new Map();
const invitedOwner='convite@example.org';
const invite=Buffer.from('f'.repeat(64)+'|'+invitedOwner).toString('base64url');
const inviteDigest=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(invite))).toString('hex');
const invitationEnv={...env,FORMCLIN_INVITE_HASH:inviteDigest,FORMCLIN_INVITE_EXPIRES:String(Math.floor(Date.now()/1000)+3600),
 CLINICAL_RECORDS:{getByName(name){
  if(name==='formclin-pin-auth-v1')return inviteStore;
  if(!invitedStores.has(name))invitedStores.set(name,makeStore());
  return invitedStores.get(name);
 }}};
const inviteCall=(path,method,fields,headers={})=>worker.fetch(req(path,method,fields,headers),invitationEnv,{});
let invitedSession, initialRecovery, priorSession;
await check('Convite: tela de ativação não revela segredo, APIs continuam fechadas',async()=>{
 const entry=await inviteCall('/ativar');
 assert.equal(entry.status,200);
 const html=await entry.text();
 assert.match(html,/Crie seu PIN/);
 const root=await (await inviteCall('/')).text();
 for(const name of ['Crie seu PIN','Confirmar PIN','Esqueci meu PIN'])assert.ok(root.includes(name),name);
 assert.match(await (await inviteCall('/recuperar')).text(),/Criar novo PIN/);
 assert.doesNotMatch(html,new RegExp(invite));
 assert.doesNotMatch(html,new RegExp(inviteDigest));
 const script=await (await inviteCall('/auth/invite.js')).text();
 assert.doesNotMatch(script,new RegExp(invite));
 assert.match(script,/location.hash/);
 assert.doesNotThrow(()=>new Function(script));
 assert.equal((await inviteCall('/api/clinical/state')).status,401);
});
await check('Convite: token incorreto, origem externa, PIN fraco e confirmação diferente são recusados',async()=>{
 const body={invite,pin,confirm:pin};
 assert.equal((await inviteCall('/auth/activate','POST',{...body,invite:'a'.repeat(100)})).status,403);
 assert.equal((await inviteCall('/auth/activate','POST',body,{origin:'https://externo.example'})).status,403);
 assert.equal((await inviteCall('/auth/activate','POST',{...body,pin:'000000',confirm:'000000'})).status,422);
 assert.equal((await inviteCall('/auth/activate','POST',{...body,confirm:changedPin})).status,422);
 assert.equal((await inviteStore.pinStatus()).enrolled,false);
 const expires=invitationEnv.FORMCLIN_INVITE_EXPIRES;
 invitationEnv.FORMCLIN_INVITE_EXPIRES=String(Math.floor(Date.now()/1000)-1);
 assert.equal((await inviteCall('/auth/activate','POST',body)).status,403);
 invitationEnv.FORMCLIN_INVITE_EXPIRES=expires;
});
await check('Convite: duas ativações simultâneas só criam uma sessão e a mesma identidade clínica',async()=>{
 const body={invite,pin,confirm:pin};
 const attempts=await Promise.all([inviteCall('/auth/activate','POST',body),inviteCall('/auth/activate','POST',body)]);
 const successful=attempts.filter(r=>r.headers.has('set-cookie'));
 assert.equal(successful.length,1);invitedSession=getCookie(successful[0]);
 initialRecovery=(await successful[0].text()).match(/<output[^>]*id="recovery-value"[^>]*>([a-f0-9-]+)<\/output>/)?.[1];
 assert.match(initialRecovery,/^[a-f0-9]{4}(?:-[a-f0-9]{4}){9}$/);
 const expected='professional-'+Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(invitedOwner))).toString('hex');
 const earlier=invitationEnv.CLINICAL_RECORDS.getByName(expected);
 assert.equal((await earlier.save({revision:0,state:example()})).ok,true);
 const clinical=await inviteCall('/api/clinical/state','GET',undefined,{cookie:invitedSession});
 assert.equal((await clinical.json()).state.patients[0].name,person.name);
 assert.equal(invitedStores.size,1);
});
await check('Convite: não pode ser reutilizado para alterar PIN ou criar login, mesmo após logout',async()=>{
 const replay=await inviteCall('/auth/activate','POST',{invite,pin:changedPin,confirm:changedPin});
 assert.equal(replay.status,303);assert.equal(replay.headers.has('set-cookie'),false);
 assert.equal((await inviteCall('/ativar')).status,303);
 assert.equal((await inviteCall('/auth/login','POST',{pin:changedPin})).status,401);
 const login=await inviteCall('/auth/login','POST',{pin});assert.equal(login.status,303);
 priorSession=getCookie(login);
 const logout=await inviteCall('/auth/logout','POST',undefined,{cookie:invitedSession});
 assert.equal(logout.status,204);
 assert.equal((await inviteCall('/api/clinical/state','GET',undefined,{cookie:invitedSession})).status,401);
});
await check('Recuperação: exige chave correta, confirma novo PIN, revoga sessões e preserva prontuário',async()=>{
 const fields={recovery:initialRecovery,pin:changedPin,confirm:changedPin};
 assert.equal((await inviteCall('/auth/recover','POST',{...fields,recovery:'0'.repeat(40)})).status,401);
 assert.equal((await inviteCall('/auth/recover','POST',{...fields,confirm:pin})).status,422);
 assert.equal((await inviteCall('/auth/recover','POST',fields,{origin:'https://externo.example'})).status,403);
 const responses=await Promise.all([inviteCall('/auth/recover','POST',fields),inviteCall('/auth/recover','POST',fields)]);
 const successes=responses.filter(r=>r.headers.has('set-cookie'));
 assert.equal(successes.length,1);
 const session=getCookie(successes[0]);
 const html=await successes[0].text();
 assert.match(html,/Guarde sua chave de recuperação/);
 assert.doesNotMatch(html,new RegExp(initialRecovery));
 assert.equal((await inviteCall('/api/clinical/state','GET',undefined,{cookie:priorSession})).status,401);
 assert.equal((await inviteCall('/auth/login','POST',{pin})).status,401);
 assert.equal((await inviteCall('/auth/login','POST',{pin:changedPin})).status,303);
 assert.equal((await inviteCall('/auth/recover','POST',fields)).status,401);
 assert.equal((await (await inviteCall('/api/clinical/state','GET',undefined,{cookie:session})).json()).state.patients[0].name,person.name);
 assert.equal((await inviteCall('/seguranca')).status,303);
 assert.match(await (await inviteCall('/seguranca','GET',undefined,{cookie:session})).text(),/Chave de recuperação/);
 assert.equal((await inviteCall('/auth/recovery-code','POST',{pin},{cookie:session})).status,401);
 assert.equal((await inviteCall('/auth/recovery-code','POST',{pin:changedPin},{cookie:session})).status,200);
});
console.log('Convite privado inicial: 4 verificações adicionais concluídas');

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
 assert.doesNotMatch(html,new RegExp(invite));
 assert.doesNotMatch(html,new RegExp(inviteDigest));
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
 assert.equal(manifest.start_url,'./');
 assert.equal(manifest.id,'./');
 assert.deepEqual(manifest.icons.filter(i=>i.purpose==='any').map(i=>i.sizes).sort(),['180x180','192x192','512x512']);
 assert.equal(manifest.icons.filter(i=>i.purpose==='maskable'&&i.sizes==='512x512').length,1);
 for(const icon of manifest.icons){
  assert.doesNotMatch(icon.src,/^https?:/);
  const r=await inviteCall('/'+icon.src);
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
 const direct=await inviteCall('/clinformulas-touch-180-v076.png');
 assert.equal(direct.status,200);
 assert.equal(direct.headers.get('content-type'),'image/png');
 assert.match(direct.headers.get('cache-control'),/public, max-age=31536000, immutable/);
 const bytes=Buffer.from(await direct.arrayBuffer());
 const classic=Buffer.from(await(await inviteCall('/apple-touch-icon.png')).arrayBuffer());
 assert.deepEqual(bytes,classic);
 const precomposed=Buffer.from(await(await inviteCall('/apple-touch-icon-precomposed.png')).arrayBuffer());
 assert.deepEqual(bytes,precomposed);
 assert.deepEqual(await(await inviteCall('/manifest-clinformulas-ios-v076.webmanifest')).json(),await(await inviteCall('/manifest.webmanifest')).json());
 for(const path of ['/','/index.html']){
  const html=await(await inviteCall(path)).text();
  assert.match(html,/rel="apple-touch-icon" sizes="180x180" href="\/clinformulas-touch-180-v076.png"/);
  assert.match(html,/rel="apple-touch-icon-precomposed" sizes="180x180" href="\/clinformulas-touch-180-v076.png"/);
 }
 assert.equal((await inviteCall('/api/clinical/state')).status,401);
});
