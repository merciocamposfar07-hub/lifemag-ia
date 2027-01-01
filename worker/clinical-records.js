// Persistência de atendimentos em Durable Object SQL isolado por profissional.
// O Worker resolve a identidade pela sessão PIN ou identidade validada pelo Access, nunca pelo corpo.
// Não existe endpoint público para consultar dados de pacientes.
// Campos e dados de pacientes não são transmitidos para telemetria/logs.
import {DurableObject} from 'cloudflare:workers';
import {PinStore} from './pin-auth.js';

export const MAX_CLINICAL_STATE_BYTES=2*1024*1024;
const normalizeObject=x=>x&&typeof x==='object'&&!Array.isArray(x);
const safeId=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{3,100}$/.test(v);
const validState=s=>{
 if(!normalizeObject(s)||s.schema!==1||
   !Array.isArray(s.patients)||!Array.isArray(s.visits)||
   !Array.isArray(s.anonymousDrafts)||!normalizeObject(s.settings))return false;
 if(s.patients.length>2000||s.visits.length>5000||s.anonymousDrafts.length>2000)return false;
 if(s.researchMessages!==undefined){
  if(!Array.isArray(s.researchMessages)||s.researchMessages.length>60)return false;
  for(const m of s.researchMessages){
   if(!normalizeObject(m)||!safeId(m.id)||
      !['user','assistant'].includes(m.role)||typeof m.text!=='string'||
      m.text.length>16000)return false;
  }
 }
 const ids=new Set(), visitIds=new Set();
 for(const p of s.patients){
  if(!normalizeObject(p)||!safeId(p.id)||ids.has(p.id)||
    typeof p.name!=='string'||p.name.trim().length<2||p.name.length>180||
    typeof p.phone!=='string'||p.phone.length>40||(p.archivedAt!==undefined&&(typeof p.archivedAt!=='string'||!/^\d{4}-\d{2}-\d{2}T/.test(p.archivedAt)||!Number.isFinite(Date.parse(p.archivedAt)))))return false;
  ids.add(p.id);
 }
 for(const v of s.visits){
  if(!normalizeObject(v)||!safeId(v.id)||
    (v.patientId!==null&&(!safeId(v.patientId)||!ids.has(v.patientId)))||visitIds.has(v.id)||
    !Array.isArray(v.ingredients)||v.ingredients.length>60||
    !Array.isArray(v.chat)||v.chat.length>400||
    !Array.isArray(v.revisions)||v.revisions.length>120||
    (v.assessment!==undefined&&!normalizeObject(v.assessment)))return false;
  if(v.labExamRequest?.context!==undefined){
   const q=v.labExamRequest,c=q.context;
   if(!normalizeObject(q)||!normalizeObject(c)||!Array.isArray(q.exams)||q.exams.length>100||
      q.exams.some(x=>typeof x!=='string'||x.length>180)||
      !['Não informado','Acompanhamento farmacoterapêutico','Consulta pontual'].includes(c.purpose)||
      !['Não informado','Hipertensão em acompanhamento','Diabetes tipo 2 em acompanhamento','Anemia / deficiência de ferro em avaliação','Monitoramento de função renal e eletrólitos','Tratamento de dislipidemia'].includes(c.indication)||
      !['Não informado','Não se aplica','Não gestante','Gestação — trimestre desconhecido','Gestação — 1º trimestre','Gestação — 2º trimestre','Gestação — 3º trimestre'].includes(c.gestation))return false;
  }
  visitIds.add(v.id);
 }
 if(s.monitoringCases!==undefined){
  if(!Array.isArray(s.monitoringCases)||s.monitoringCases.length>2000)return false;
  const caseIds=new Set(),recordIds=new Set();
  const num=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
  for(const c of s.monitoringCases){
   if(!normalizeObject(c)||!safeId(c.id)||caseIds.has(c.id)||!['pressure','glucose'].includes(c.type)||
      (c.patientId!==null&&(!safeId(c.patientId)||!ids.has(c.patientId)))||
      typeof c.createdAt!=='string'||!Number.isFinite(Date.parse(c.createdAt))||
      !Array.isArray(c.records)||c.records.length>2000)return false;
   caseIds.add(c.id);
   for(const r of c.records){
    if(!normalizeObject(r)||!safeId(r.id)||recordIds.has(r.id)||
       typeof r.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||
       !Number.isFinite(Date.parse(r.date))||new Date(r.date).toISOString().slice(0,10)!==r.date||
       typeof r.time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time)||
       typeof r.notes!=='string'||r.notes.length>500)return false;
    if(r.medicationUse!==undefined&&!['Não informado','Sim','Não'].includes(r.medicationUse))return false;
    if(r.medicationNames!==undefined&&(typeof r.medicationNames!=='string'||r.medicationNames.length>1000))return false;
    if(r.glucoseMedicationAdherence!==undefined&&!['Não informado','Tomou','Não tomou','Não se aplica'].includes(r.glucoseMedicationAdherence))return false;
    if(c.type==='pressure'){
      if(r.antihypertensiveAdherence!==undefined&&!['Não informado','Tomou','Não tomou','Não se aplica'].includes(r.antihypertensiveAdherence))return false;
      if(['controlledMedication','anxietyMedication','depressionMedication'].some(k=>r[k]!==undefined&&!['Não informado','Sim','Não'].includes(r[k])))return false;
      if(!num(r.systolic,1,350)||!num(r.diastolic,1,250)||r.systolic<=r.diastolic||
         (r.pulse!==null&&!num(r.pulse,1,300)))return false;
    }else if(!num(r.glucose,1,1000)||!['Não informado','Jejum','Antes de refeição','Após refeição','Casual','Ao deitar','Madrugada'].includes(r.context)||
      (r.minutesAfterMeal!==null&&(!num(r.minutesAfterMeal,1,1440)||r.context!=='Após refeição')))return false;
    recordIds.add(r.id);
   }
  }
 }
 for(const d of s.anonymousDrafts){
  if(!normalizeObject(d)||!safeId(d.id))return false;
 }
 return true;
};

export class LifeMagClinicalRecords extends DurableObject{
 constructor(ctx,env){
  super(ctx,env);
  this.sql=ctx.storage.sql;
  this.sql.exec(
   'CREATE TABLE IF NOT EXISTS clinical_state ('+
   'id INTEGER PRIMARY KEY CHECK(id=1),revision INTEGER NOT NULL,'+
   'payload TEXT NOT NULL,updated_at TEXT NOT NULL);'+
   'CREATE TABLE IF NOT EXISTS clinical_audit ('+
   'revision INTEGER PRIMARY KEY,action TEXT NOT NULL,'+
   'at TEXT NOT NULL,patient_count INTEGER NOT NULL,'+
   'visit_count INTEGER NOT NULL);'
  );
 }
 // Métodos RPC usados APENAS pela instância de autenticação reservada.
 authStore(){return this._pinStore??=new PinStore(this.ctx.storage)}
 pinRegisterProfile(client){return this.authStore().registerProfile(client)}
 pinHasProfile(id){return this.authStore().hasProfile(id)}
 pinStatus(){return this.authStore().status()}
 pinActivate(email,pin){return this.authStore().activate(email,pin)}
 pinProvision(email,pin,revision){return this.authStore().provision(email,pin,revision)}
 pinLogin(pin){return this.authStore().login(pin)}
 pinRecover(code,pin){return this.authStore().recover(code,pin)}
 pinReplaceRecovery(token){return this.authStore().replaceRecovery(token)}
 pinSession(token){return this.authStore().session(token)}
 pinLogout(token){return this.authStore().logout(token)}
 read(){
  const row=this.sql.exec('SELECT revision,payload,updated_at FROM clinical_state WHERE id=1').toArray()[0];
  if(!row)return {ok:true,revision:0,state:null,updatedAt:null};
  try{
   const state=JSON.parse(row.payload);
   if(!validState(state))return {ok:false,error:'Estrutura clínica armazenada inválida'};
   return {ok:true,revision:Number(row.revision),state,updatedAt:row.updated_at};
  }catch(_){return {ok:false,error:'Registro clínico ilegível'};}
 }
 save({revision,state,action='update'}={}){
  if(!Number.isSafeInteger(revision)||revision<0||
     !validState(state)||!['update','delete','archive','reactivate'].includes(action))
   return {ok:false,status:422,error:'Estrutura clínica inválida'};
  const json=JSON.stringify(state);
  if(new TextEncoder().encode(json).byteLength>MAX_CLINICAL_STATE_BYTES)
   return {ok:false,status:413,error:'Limite de armazenamento por arquivo clínico excedido'};
  const row=this.sql.exec('SELECT revision FROM clinical_state WHERE id=1').toArray()[0];
  const existing=Number(row?.revision)||0;
  if(existing!==revision)
   return {ok:false,status:409,error:'Dados alterados em outra sessão. Atualize antes de salvar.',revision:existing};
  const previous=this.read();
  if(!previous.ok)return {ok:false,status:503,error:'Não foi possível conferir o estado anterior'};
  if(action!=='delete'&&previous.state?.patients.some(p=>!state.patients.some(x=>x.id===p.id)))
   return {ok:false,status:422,error:'Remoção de paciente só é permitida por exclusão explícita'};
  if(['archive','reactivate'].includes(action)){
   const before=previous.state;
   if(!before||JSON.stringify(before.visits)!==JSON.stringify(state.visits)||
     JSON.stringify(before.monitoringCases||[])!==JSON.stringify(state.monitoringCases||[])||
     JSON.stringify(before.anonymousDrafts)!==JSON.stringify(state.anonymousDrafts))
    return {ok:false,status:422,error:'Arquivamento não pode alterar atendimentos, mapas ou rascunhos'};
   const changes=before.patients.filter(p=>Boolean(p.archivedAt)!==Boolean(state.patients.find(x=>x.id===p.id)?.archivedAt));
   if(changes.length!==1||before.patients.length!==state.patients.length||
     Boolean(state.patients.find(x=>x.id===changes[0].id)?.archivedAt)!==(action==='archive'))
    return {ok:false,status:422,error:'Transição de arquivamento inválida'};
   const clean=p=>{const {archivedAt,...rest}=p;return rest;};
   if(JSON.stringify(before.patients.map(clean))!==JSON.stringify(state.patients.map(clean)))
    return {ok:false,status:422,error:'Arquivamento não pode alterar cadastro'};
  }
  const next=existing+1;
  const at=new Date().toISOString();
  // Durable Object serializa os pedidos de atualização deste profissional.
  try{this.ctx.storage.transactionSync(()=>{
   const current=this.sql.exec('SELECT revision FROM clinical_state WHERE id=1').toArray()[0];
   if((Number(current?.revision)||0)!==revision)throw Error('REVISION_CONFLICT');
   this.sql.exec('INSERT INTO clinical_state (id,revision,payload,updated_at) VALUES (1,?,?,?) '+
    'ON CONFLICT(id) DO UPDATE SET revision=excluded.revision,'+
    'payload=excluded.payload,updated_at=excluded.updated_at',next,json,at);
   this.sql.exec('INSERT INTO clinical_audit (revision,action,at,patient_count,visit_count) '+
    'VALUES (?,?,?,?,?)',next,action,at,state.patients.length,state.visits.length);
  });}catch(error){
   if(error?.message==='REVISION_CONFLICT')
    return {ok:false,status:409,error:'Conflito entre sessões: atualização recusada'};
   throw error;
  }
  return {ok:true,revision:next,updatedAt:at};
 }
 verifySyntheticLifecycle(){
  const before=this.read();
  if(!before.ok)return {ok:false,stage:'initial_read'};
  const empty={schema:1,patients:[],visits:[],anonymousDrafts:[],settings:{}};
  const patient={id:'probe_patient',name:'Paciente fictício do autoteste',phone:''};
  const visit={id:'probe_visit',patientId:patient.id,ingredients:[],chat:[],revisions:[]};
  const fixture={...empty,patients:[patient],visits:[visit]};
  const saved=this.save({revision:before.revision,state:fixture});
  if(!saved.ok)return {ok:false,stage:'write'};
  let readBack, removed,archived,reactivated,revision=saved.revision;
  try{
   readBack=this.read();
   const archivedState={...fixture,patients:[{...patient,archivedAt:new Date().toISOString()}]};
   const a=this.save({revision,state:archivedState,action:'archive'});
   if(a.ok){revision=a.revision;const r=this.read();archived=r.state?.patients[0]?.archivedAt&&r.state?.visits[0]?.patientId===patient.id;
    const b=this.save({revision,state:fixture,action:'reactivate'});
    if(b.ok){revision=b.revision;const r=this.read();reactivated=!r.state?.patients[0]?.archivedAt&&r.state?.visits[0]?.patientId===patient.id;}
   }
  }finally{
   removed=this.save({revision,state:empty,action:'delete'});
  }
  const after=this.read();
  const read=readBack?.ok&&readBack.revision===saved.revision&&
   readBack.state?.patients[0]?.name===patient.name&&
   readBack.state?.visits[0]?.patientId===patient.id;
  const deleted=removed.ok&&after.ok&&after.revision===removed.revision&&
   after.state?.patients.length===0&&after.state?.visits.length===0;
  return {ok:Boolean(read&&deleted&&archived&&reactivated),read,written:true,archived:Boolean(archived),reactivated:Boolean(reactivated),deleted,syntheticOnly:true};
 }
 async audit(){
  return this.sql.exec('SELECT revision,action,at,patient_count,visit_count '+
    'FROM clinical_audit ORDER BY revision DESC LIMIT 50').toArray();
 }
}
