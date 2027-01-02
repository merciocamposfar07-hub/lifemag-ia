// Persistência de atendimentos em Durable Object SQL isolado por profissional.
// O Worker resolve a identidade pela sessão PIN ou identidade validada pelo Access, nunca pelo corpo.
// Não existe endpoint público para consultar dados de pacientes.
// Campos e dados de pacientes não são transmitidos para telemetria/logs.
import {DurableObject} from 'cloudflare:workers';
import {PinStore} from './pin-auth.js';

export const MAX_CLINICAL_STATE_BYTES=2*1024*1024;
export const MAX_CLINICAL_ATTACHMENT_BYTES=5*1024*1024;
const ATTACHMENT_TOTAL_LIMIT=50*1024*1024;
const ATTACHMENT_CHUNK=512*1024;
// Aceita somente formatos de exame explícitos; não executa nem interpreta os arquivos.
function examMime(bytes){
 const b=new Uint8Array(bytes),ascii=(a,z)=>String.fromCharCode(...b.slice(a,z));
 if(ascii(0,5)==='%PDF-')return 'application/pdf';
 if(b[0]===255&&b[1]===216&&b[2]===255)return 'image/jpeg';
 if([137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v))return 'image/png';
 if(ascii(4,8)==='ftyp'&&['heic','heix','hevc','hevx','mif1','msf1'].includes(ascii(8,12)))return 'image/heic';
 return null;
}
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
   if(c.closedAt!==undefined){
    const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
    if(typeof c.closedAt!=='string'||!Number.isFinite(Date.parse(c.closedAt))||
       !date(c.periodStart)||!date(c.periodEnd)||c.periodStart>c.periodEnd||
       (Date.parse(c.periodEnd)-Date.parse(c.periodStart))/86400000>=366||
       !c.records.length||c.records.some(r=>r.date<c.periodStart||r.date>c.periodEnd)||
       typeof c.conduct!=='string'||c.conduct.length>2000)return false;
   }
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
   'visit_count INTEGER NOT NULL);'+
   'CREATE TABLE IF NOT EXISTS clinical_attachments (id TEXT PRIMARY KEY,patient_id TEXT NOT NULL,name TEXT NOT NULL,mime TEXT NOT NULL,bytes INTEGER NOT NULL,created_at TEXT NOT NULL);'+
   'CREATE TABLE IF NOT EXISTS clinical_attachment_chunks (attachment_id TEXT NOT NULL,part INTEGER NOT NULL,bytes BLOB NOT NULL,PRIMARY KEY(attachment_id,part));'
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
     !validState(state)||!['update','delete','archive','reactivate','delete-visit-draft'].includes(action))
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
  for(const prior of previous.state?.monitoringCases||[]){
   if(!prior.closedAt)continue;
   const current=state.monitoringCases?.find(c=>c.id===prior.id);
   if(!current&&action==='delete'&&prior.patientId&&!state.patients.some(p=>p.id===prior.patientId))continue;
   if(JSON.stringify(prior)!==JSON.stringify(current))return {ok:false,status:422,error:'Mapa encerrado não pode ser modificado.'};
  }
  if(action==='delete-visit-draft'){
   const before=previous.state;
   const removed=before?.visits.filter(v=>!state.visits.some(x=>x.id===v.id))||[];
   if(removed.length!==1||removed[0].patientId!==null||removed[0].status!=='rascunho'||
      JSON.stringify(before.visits.filter(v=>v.id!==removed[0].id))!==JSON.stringify(state.visits)||
      JSON.stringify(before.patients)!==JSON.stringify(state.patients)||
      JSON.stringify(before.monitoringCases||[])!==JSON.stringify(state.monitoringCases||[])||
      JSON.stringify(before.anonymousDrafts)!==JSON.stringify(state.anonymousDrafts)||
      JSON.stringify(before.researchMessages||[])!==JSON.stringify(state.researchMessages||[]))
     return {ok:false,status:422,error:'Somente um rascunho sem paciente pode ser excluído por esta ação.'};
  }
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
   if(action==='delete'){
    const remaining=new Set(state.patients.map(p=>p.id));
    for(const p of previous.state?.patients||[]){
     if(remaining.has(p.id))continue;
     this.sql.exec('DELETE FROM clinical_attachment_chunks WHERE attachment_id IN (SELECT id FROM clinical_attachments WHERE patient_id=?)',p.id);
     this.sql.exec('DELETE FROM clinical_attachments WHERE patient_id=?',p.id);
    }
   }
   this.sql.exec('INSERT INTO clinical_audit (revision,action,at,patient_count,visit_count) '+
    'VALUES (?,?,?,?,?)',next,action,at,state.patients.length,state.visits.length);
  });}catch(error){
   if(error?.message==='REVISION_CONFLICT')
    return {ok:false,status:409,error:'Conflito entre sessões: atualização recusada'};
   throw error;
  }
  return {ok:true,revision:next,updatedAt:at};
 }
 attachmentPatient(id){
  if(!safeId(id))return null;
  const state=this.read();
  return state.ok?state.state?.patients.find(p=>p.id===id)||null:null;
 }
 listAttachments(patientId){
  if(!this.attachmentPatient(patientId))return {ok:false,status:404};
  return {ok:true,items:this.sql.exec('SELECT id,name,mime,bytes,created_at FROM clinical_attachments WHERE patient_id=? ORDER BY created_at DESC',patientId).toArray()};
 }
 putAttachment({patientId,name,bytes}={}){
  const p=this.attachmentPatient(patientId);
  if(!p)return {ok:false,status:404};
  if(p.archivedAt)return {ok:false,status:409,error:'Reative o paciente para anexar exames.'};
  if(!(bytes instanceof ArrayBuffer)||!bytes.byteLength||bytes.byteLength>MAX_CLINICAL_ATTACHMENT_BYTES)return {ok:false,status:413,error:'Arquivo de até 5 MB por exame.'};
  const mime=examMime(bytes);
  if(!mime)return {ok:false,status:415,error:'Formato de exame não aceito.'};
  const safeName=String(name||'Exame').replace(/[\x00-\x1f\x7f/\\]/g,'_').slice(0,120);
  const id='exam_'+crypto.randomUUID(),createdAt=new Date().toISOString();
  const total=this.sql.exec('SELECT COALESCE(SUM(bytes),0) AS total FROM clinical_attachments').toArray()[0];
  if(Number(total.total)+bytes.byteLength>ATTACHMENT_TOTAL_LIMIT)return {ok:false,status:413,error:'Limite de anexos atingido. O prontuário continua disponível.'};
  this.ctx.storage.transactionSync(()=>{
   this.sql.exec('INSERT INTO clinical_attachments(id,patient_id,name,mime,bytes,created_at) VALUES(?,?,?,?,?,?)',id,patientId,safeName,mime,bytes.byteLength,createdAt);
   for(let i=0;i<bytes.byteLength;i+=ATTACHMENT_CHUNK)
    this.sql.exec('INSERT INTO clinical_attachment_chunks(attachment_id,part,bytes) VALUES(?,?,?)',id,i/ATTACHMENT_CHUNK,bytes.slice(i,i+ATTACHMENT_CHUNK));
  });
  return {ok:true,id,name:safeName,mime,bytes:bytes.byteLength,created_at:createdAt};
 }
 getAttachment(patientId,id){
  if(!this.attachmentPatient(patientId)||!safeId(id))return {ok:false,status:404};
  const item=this.sql.exec('SELECT id,name,mime,bytes,created_at FROM clinical_attachments WHERE patient_id=? AND id=?',patientId,id).toArray()[0];
  if(!item)return {ok:false,status:404};
  const bytes=new Uint8Array(Number(item.bytes));let offset=0;
  for(const chunk of this.sql.exec('SELECT bytes FROM clinical_attachment_chunks WHERE attachment_id=? ORDER BY part',id).toArray()){
   const part=new Uint8Array(chunk.bytes);if(offset+part.length>bytes.length)return {ok:false,status:503};
   bytes.set(part,offset);offset+=part.length;
  }
  return offset===bytes.length?{ok:true,item,bytes:bytes.buffer}:{ok:false,status:503};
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
  let attachmentId=null,attachmentWritten=false,attachmentRead=false,attachmentArchived=false,attachmentReactivated=false,attachmentDeleted=false;
  // PNG de um pixel, exclusivamente sintético, sem informação de saúde.
  const fixtureBytes=Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR1sAAAAASUVORK5CYII='),c=>c.charCodeAt(0));
  const readAttachment=()=>{try{
   const result=this.getAttachment(patient.id,attachmentId);
   return result.ok&&result.item.mime==='image/png'&&new Uint8Array(result.bytes).length===fixtureBytes.length&&new Uint8Array(result.bytes).every((v,i)=>v===fixtureBytes[i]);
  }catch(_){return false;}};
  try{
   readBack=this.read();
   try {
    const a=this.putAttachment({patientId:patient.id,name:'autoteste-ficticio.png',bytes:fixtureBytes.buffer});
    if(a.ok){attachmentId=a.id;attachmentWritten=this.listAttachments(patient.id).items.some(x=>x.id===a.id);attachmentRead=readAttachment();}
   }catch(_){/* Falha de anexos não invalida o teste do cadastro. */}
   const archivedState={...fixture,patients:[{...patient,archivedAt:new Date().toISOString()}]};
   const a=this.save({revision,state:archivedState,action:'archive'});
   if(a.ok){revision=a.revision;const r=this.read();archived=r.state?.patients[0]?.archivedAt&&r.state?.visits[0]?.patientId===patient.id;
    if(attachmentId)attachmentArchived=readAttachment();
    const b=this.save({revision,state:fixture,action:'reactivate'});
    if(b.ok){revision=b.revision;const r=this.read();reactivated=!r.state?.patients[0]?.archivedAt&&r.state?.visits[0]?.patientId===patient.id;if(attachmentId)attachmentReactivated=readAttachment();}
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
  if(attachmentId&&deleted){try{
   attachmentDeleted=this.getAttachment(patient.id,attachmentId).status===404&&
    this.sql.exec('SELECT COUNT(*) AS n FROM clinical_attachments WHERE id=?',attachmentId).toArray()[0].n===0&&
    this.sql.exec('SELECT COUNT(*) AS n FROM clinical_attachment_chunks WHERE attachment_id=?',attachmentId).toArray()[0].n===0;
  }catch(_){}}
  const attachments={ok:Boolean(attachmentWritten&&attachmentRead&&attachmentArchived&&attachmentReactivated&&attachmentDeleted),written:attachmentWritten,read:attachmentRead,archived:attachmentArchived,reactivated:attachmentReactivated,deleted:attachmentDeleted};
  return {ok:Boolean(read&&deleted&&archived&&reactivated),read,written:true,archived:Boolean(archived),reactivated:Boolean(reactivated),deleted,syntheticOnly:true,attachments};
 }
 async audit(){
  return this.sql.exec('SELECT revision,action,at,patient_count,visit_count '+
    'FROM clinical_audit ORDER BY revision DESC LIMIT 50').toArray();
 }
}
