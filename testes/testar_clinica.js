'use strict';
// Testes do fluxo clínico demonstrativo. NÃO atestam prontuário protegido nem segurança terapêutica.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const store=fs.readFileSync(path.join(root,'src/store.js'),'utf8');
const app=fs.readFileSync(path.join(root,'src/app.js'),'utf8');
const disk=new Map();
const events={};
const shell={innerHTML:''};
const fakeDocument={
  getElementById:id=>id==='app'?shell:{innerHTML:''},
  querySelector:()=>null,
  createElement:()=>({textContent:'',className:'',remove(){}}),
  body:{appendChild(){}},
  addEventListener:(name,fn)=>events[name]=fn,
};
class FakeFormData{
  constructor(form){this.values=form.values||{}}
  *entries(){yield* Object.entries(this.values)}
}
const ctx={
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,String(v)),removeItem:k=>disk.delete(k)},
  crypto:{randomUUID:()=>String(Math.random()).slice(2)},
  document:fakeDocument,
  window:{addEventListener:(name,fn)=>events[name]=fn},
  history:{pushState(){}},
  location:{hash:''},
  scrollTo(){},
  setTimeout(){return 1},
  clearTimeout(){},
  FormData:FakeFormData,
  console,
  confirm:()=>false,
};
const api=vm.runInNewContext(store+'\n'+app+'\n;({ data,ui,initialState,emptyClinicalAssessment,normalizeClinicalAssessment,findPotentialDuplicatePatient,startVisit,handleSubmit,handleClick,patients,conversation,editor,orientation,monitoringPage,normalizeMeasurement,measurementAlert,renderPaper,readStore,linkMonitoringPatient,previewMonitoring,activeMap,pressurePeriod,examPatientProfile,examSuggestions,examSelection,patientDocumentPanel,saveExamSelection,medicationDetailsVisible,filteredPatientRegistry,archivedPatientHistory,activeVisits,mapCases,changePatientArchive,obviousPersonalIdentifier });',ctx);
const cases=[];
function test(name,fn){cases.push([name,fn])}
function formSubmit(id,values){api.handleSubmit({target:{id,values,matches:()=>true},preventDefault(){}})}
test('cadastro inicial não contém pacientes pré-carregados',()=>{
  assert.equal(api.data.patients.length,0);
  assert.equal(api.data.visits.length,0);
});
test('cadastro manual cria paciente fictício',()=>{
  formSubmit('patient-form',{name:'Paciente Fictício',phone:'81999990000',dob:'1991-05-10',address:'Local fictício'});
  assert.equal(api.data.patients.length,1);
  assert.equal(api.data.patients[0].name,'Paciente Fictício');
  assert.ok(api.ui.patientId);
});
test('cadastro não cria atendimento automaticamente',()=>assert.equal(api.data.visits.length,0));
test('nome equivalente detecta provável duplicata sem misturar pessoas por telefone',()=>{
  const found=api.findPotentialDuplicatePatient(api.data.patients,{name:'Paciente Ficticio',phone:'(81) 99999-0000',dob:'1991-05-10'});
  assert.ok(found);
  const distinct=api.findPotentialDuplicatePatient(api.data.patients,{name:'Outra Pessoa',phone:'81999990000',dob:'1991-05-10'});
  assert.equal(distinct,null);
});
test('cadastro repetido não duplica o mesmo paciente',()=>{
  api.ui.patientId=null;
  formSubmit('patient-form',{name:'Paciente Ficticio',phone:'81999990000',dob:'1991-05-10'});
  assert.equal(api.data.patients.length,1);
});
test('avaliação pertence ao atendimento e começa vazia',()=>{
  api.startVisit(api.data.patients[0].id);
  assert.equal(api.data.visits.length,1);
  assert.equal(api.data.visits[0].patientId,api.data.patients[0].id);
  assert.equal(api.data.visits[0].assessment.chiefComplaint,'');
});
test('salvar avaliação preserva objetivo, fármacos, alergias e riscos',()=>{
  formSubmit('assessment-form',{chiefComplaint:'Objetivo fictício',medications:'Medicamento fictício',allergies:'Não relatado no teste',riskFactors:'Restrição fictícia'});
  const a=api.data.visits[0].assessment;
  assert.equal(a.chiefComplaint,'Objetivo fictício');
  assert.equal(a.medications,'Medicamento fictício');
  assert.equal(a.allergies,'Não relatado no teste');
  assert.equal(a.riskFactors,'Restrição fictícia');
  assert.ok(api.data.visits[0].assessmentUpdatedAt);
});
test('o histórico preserva avaliação entre atendimentos distintos',()=>{
  api.startVisit(api.data.patients[0].id);
  assert.equal(api.data.visits.length,2);
  assert.equal(api.data.visits[1].assessment.chiefComplaint,'');
  assert.equal(api.data.visits[0].assessment.chiefComplaint,'Objetivo fictício');
});
test('reabrir atendimento escolhe avaliação original',()=>{
  const old=api.data.visits[0];
  api.handleClick({target:{closest:()=>({dataset:{reviewVisit:old.id}})}});
  assert.equal(api.ui.visitId,old.id);
  assert.equal(api.ui.page,'conversation');
});
test('editor mostra contexto e dados não informados sem inferi-los',()=>{
  const html=api.editor();
  assert.ok(html.includes('Objetivo fictício'));
  assert.ok(html.includes('Restrição fictícia'));
  assert.ok(!html.includes('Sem alergias'));
});
test('ficha clínica demonstrativa inclui avaliação do atendimento',()=>{
  const html=api.renderPaper('clinical',api.data.visits[0],api.data.patients[0]);
  assert.ok(html.includes('Motivo da consulta e objetivo clínico'));
  assert.ok(html.includes('Objetivo fictício'));
  assert.ok(html.includes('Medicamento fictício'));
  assert.ok(html.includes('RASCUNHO DE TESTE'));
});
test('armazenamento permanece local e não vinculado ao Portal CSC',()=>{
  assert.equal(api.readStore().patients.length,1);
  assert.equal(api.readStore().visits.length,2);
  assert.ok(!store.includes('portalTacs'));
});
test('Nova formulação abre editor direto e salva sem paciente',()=>{
 api.handleClick({target:{closest:()=>({dataset:{action:'new-formula'}})}});
 assert.equal(api.ui.page,'editor');
 assert.equal(api.data.visits.at(-1).patientId,null);
 assert.match(api.editor(),/Composição magistral/);
 formSubmit('formula-form',{formulaName:'Fórmula fictícia sem cadastro',duration:'10'});
 assert.equal(api.readStore().visits.at(-1).formulaName,'Fórmula fictícia sem cadastro');
});
test('avaliação sem vínculo e cadastro com telefone opcional',()=>{
 api.startVisit(null);
 assert.equal(api.ui.page,'conversation');
 formSubmit('assessment-form',{symptoms:'Sintoma fictício'});
 assert.equal(api.data.visits.at(-1).assessment.symptoms,'Sintoma fictício');
 api.ui.patientId=null;
 formSubmit('patient-form',{name:'Paciente sem telefone'});
 assert.equal(api.data.patients.at(-1).phone,'');
});
test('orientação avulsa salva sem modificar a formulação anterior',()=>{
 api.handleClick({target:{closest:()=>({dataset:{page:'orientation'}})}});
 assert.equal(api.ui.page,'orientation');
 assert.match(api.orientation(),/Medicamento \/ princípio ativo/);
 formSubmit('orientation-form',{treatmentName:'Orientação de teste',posology:'Texto fictício'});
 assert.equal(api.data.visits.at(-1).kind,'industrial');
 assert.equal(api.data.visits.at(-1).treatmentName,'Orientação de teste');
 assert.equal(api.data.visits.at(-1).patientId,null);
 assert.equal(api.data.visits.find(x=>x.formulaName==='Fórmula fictícia sem cadastro').kind,'magistral');
});
test('mapa hipertensivo registra medidas, identifica alerta e mantém unidades',()=>{
 api.handleClick({target:{closest:()=>({dataset:{page:'pressure'}})}});
 assert.equal(api.ui.page,'pressure');
 formSubmit('monitoring-form',{date:'2026-11-01',time:'09:10',systolic:'185',diastolic:'121',pulse:'82',antihypertensiveAdherence:'Não tomou',controlledMedication:'Sim',anxietyMedication:'Não',depressionMedication:'Sim',medicationUse:'Sim',medicationNames:'Medicamento teste 50 mg',notes:'Teste'});
 const m=api.activeMap('pressure');
 assert.ok(m);assert.equal(m.patientId,null);assert.equal(m.records.length,1);
 assert.match(api.measurementAlert('pressure',m.records[0]),/PA muito elevada/);
 assert.match(api.monitoringPage('pressure'),/185/);
 const r=m.records[0];assert.equal(r.antihypertensiveAdherence,'Não tomou');assert.equal(r.controlledMedication,'Sim');assert.equal(r.anxietyMedication,'Não');assert.equal(r.depressionMedication,'Sim');assert.equal(r.medicationNames,'Medicamento teste 50 mg');assert.match(api.renderPaper('pressure',{date:'2026-11-01'},{},m),/Medicamento teste 50 mg/);assert.equal(api.medicationDetailsVisible({controlledMedication:'Sim'}),true);assert.equal(api.medicationDetailsVisible({antihypertensiveAdherence:'Não tomou'}),true);assert.equal(api.medicationDetailsVisible({medicationUse:'Não'}),false);
 const chart=html=>decodeURIComponent(html.match(/src="data:image\/svg\+xml,([^"]+)"/)[1]);
 const svg=chart(api.monitoringPage('pressure'));assert.match(svg,/#1559a7/);assert.match(svg,/#b45309/);assert.match(svg,/#b91c1c/);assert.match(svg,/Não tomou/);assert.match(svg,/PAS — sistólica/);
 assert.match(chart(api.renderPaper('pressure',{date:'2026-11-01'},{},m)),/#195ca3/);
 const legacy=api.normalizeMeasurement('pressure',{date:'2026-11-01',time:'09:10',systolic:'120',diastolic:'80'});
 assert.equal(legacy.antihypertensiveAdherence,'Não informado');assert.equal(legacy.controlledMedication,'Não informado');
 assert.match(api.monitoringPage('pressure'),/Encerrar mapa/);assert.doesNotMatch(api.monitoringPage('pressure'),/Emitir mapa final em PDF/);
 assert.equal(api.normalizeMeasurement('pressure',{date:'2026-02-31',time:'09:10',systolic:'120',diastolic:'80'}),null);
 assert.equal(api.normalizeMeasurement('pressure',{date:'2026-11-01',time:'09:10',systolic:'80',diastolic:'120'}),null);
});
test('mapa glicêmico é independente e contextualmente registra valores',()=>{
 api.handleClick({target:{closest:()=>({dataset:{page:'glucose'}})}});
 formSubmit('monitoring-form',{date:'2026-11-01',time:'11:00',glucose:'65',context:'Jejum',medicationUse:'Sim',glucoseMedicationAdherence:'Tomou',medicationNames:'Medicamento teste 500 mg'});
 const m=api.activeMap('glucose');assert.equal(m.records.length,1);
 assert.equal(m.records[0].context,'Jejum');assert.equal(m.records[0].medicationNames,'Medicamento teste 500 mg');assert.equal(m.records[0].glucoseMedicationAdherence,'Tomou');assert.match(api.renderPaper('glucose',{date:'2026-11-01'},{},m),/Medicamento teste 500 mg/);
 assert.match(api.measurementAlert('glucose',m.records[0]),/Glicemia baixa/);
 assert.equal(api.data.monitoringCases.length,2);
 assert.equal(api.readStore().monitoringCases.length,2);
 assert.match(api.monitoringPage('glucose'),/mg\/dL/);
 const chart=html=>decodeURIComponent(html.match(/src="data:image\/svg\+xml,([^"]+)"/)[1]);
 const svg=chart(api.monitoringPage('glucose'));assert.match(svg,/Jejum/);assert.match(svg,/#1559a7/);assert.match(svg,/Pontos: condição/);
 assert.match(chart(api.renderPaper('glucose',{date:'2026-11-01'},{},m)),/#1559a7/);assert.match(api.renderPaper('glucose',{date:'2026-11-01'},{},m),/65 mg\/dL/);
 assert.equal(api.normalizeMeasurement('glucose',{date:'2026-11-01',time:'11:00',glucose:'abc'}),null);
});
test('seletor de perfil preserva endereço da farmácia e imprime o autônomo',()=>{
 api.data.settings.professionalAddress='Endereço autônomo de teste';
 api.ui.printProfile='autonomo';
 const person=api.data.patients[0],m=api.activeMap('glucose');
 const pdf=api.renderPaper('glucose',{date:'2026-11-01'},person,m);
 assert.match(pdf,/Endereço autônomo de teste/);assert.match(pdf,/MAPA DE GLICEMIA CAPILAR/);
 assert.match(pdf,/65/);
 assert.doesNotMatch(pdf,/Farmácia Barata do Trabalhador/);
 api.ui.printProfile='farmacia';
 const blank=api.renderPaper('pressure',{date:'2026-11-01'},{},null);
 assert.match(blank,/Farmácia Barata do Trabalhador/);
 assert.match(blank,/MAPA HIPERTENSIVO/);
 assert.match(blank,/Manhã/);assert.match(blank,/Tarde/);assert.match(blank,/Noite/);assert.match(blank,/Assinatura do farmacêutico/);
});
test('três períodos de pressão, inclusive madrugada, sem limitar aferições',()=>{
 assert.equal(api.pressurePeriod('06:00'),'Manhã');assert.equal(api.pressurePeriod('12:00'),'Tarde');assert.equal(api.pressurePeriod('23:00'),'Noite / madrugada');assert.equal(api.pressurePeriod('03:00'),'Noite / madrugada');
});
test('PDF fechado contém três períodos por dia, unidade em cada leitura e lacunas sem inventar dados',()=>{
 const m={id:'map_demo',closedAt:'2026-12-31T18:30:00Z',periodStart:'2026-12-25',periodEnd:'2026-12-31',conduct:'Conduta fictícia',records:[
  {id:'r01',date:'2026-12-25',time:'07:30',glucose:110,context:'Jejum'},
  {id:'r02',date:'2026-12-31',time:'19:30',glucose:132,context:'Após refeição'}
 ]};
 const pdf=api.renderPaper('glucose',{date:'2026-12-31'},{name:'Paciente fictício'},m);
 assert.match(pdf,/110 mg\/dL/);assert.match(pdf,/132 mg\/dL/);
 assert.match(pdf,/2 de 21 períodos com registro/);assert.match(pdf,/19 sem registro/);
 assert.equal((pdf.match(/class="map-missing"/g)||[]).length,19);
 assert.match(pdf,/Conduta fictícia/);assert.match(pdf,/Assinatura do farmacêutico/);
 assert.match(pdf,/31\/12\/2026/);
});
test('perfil etário pelo nascimento e gestação explícita; não há painel por idade',()=>{
 const date='2026-12-30';
 for(const [dob,life] of [['2026-12-20','Recém-nascido'],['2026-05-01','Bebê / lactente'],['2020-01-01','Criança'],['2011-01-01','Adolescente'],['1985-01-01','Adulto'],['1950-01-01','Idoso']]) assert.equal(api.examPatientProfile({dob},date).life,life);
 const v={date,assessment:{symptoms:'Sem diabetes'},labExamRequest:{context:{purpose:'Consulta pontual'}}};
 const newborn=api.examSuggestions(v,{dob:'2026-12-20'});assert.equal(newborn.eligible,false);assert.equal(newborn.priority.length,0);
 const adult=api.examSuggestions(v,{dob:'1985-01-01',sex:'Feminino'});assert.equal(adult.priority.length,0);
 v.labExamRequest.context={purpose:'Acompanhamento farmacoterapêutico',indication:'Diabetes tipo 2 em acompanhamento',gestation:'Não gestante'};
 const d=api.examSuggestions(v,{dob:'1985-01-01',sex:'Feminino'});assert.ok(d.priority.includes('Hemoglobina glicada (HbA1c)'));assert.equal(d.eligible,true);
 v.labExamRequest.context.gestation='Gestação — 2º trimestre';const g=api.examSuggestions(v,{dob:'1985-01-01',sex:'Feminino'});assert.equal(g.eligible,false);assert.ok(g.priority.includes('Teste oral de tolerância à glicose (75 g)'));
});
test('seleção manual permite desmarcar todos e não bloqueia avaliação',()=>{
 const v={date:'2026-12-30',patientId:null,assessment:{}};
 const values={examPanel:'1',examPurpose:'Consulta pontual',examIndication:'Não informado',examGestation:'Não informado',exam:'Ferritina'};
 assert.equal(api.saveExamSelection(v,{values},'save-exams'),true);assert.equal(v.labExamRequest.exams[0],'Ferritina');
 delete values.exam;api.saveExamSelection(v,{values},'save-exams');assert.equal(v.labExamRequest.exams.length,0);
});
test('documentos por paciente nunca incluem visita de outro cadastro e mantêm assinatura',()=>{
 const p=api.data.patients[0];assert.ok(p);const panel=api.patientDocumentPanel(p);
 assert.match(panel,/Ficha de cadastro/);assert.match(panel,/Documentos do paciente/);
 const paper=api.renderPaper('clinical',{date:'2026-12-30',registrationOnly:true,assessment:{}},p);assert.match(paper,/FICHA DE CADASTRO/);assert.match(paper,/Assinatura do farmacêutico/);assert.doesNotMatch(paper,/Data do atendimento/);
});
test('anamnese contém uma única seção de exames sem formulário redundante',()=>{
 api.startVisit(api.data.patients[0].id);
 const html=api.conversation();assert.equal((html.match(/Solicitação de exames \(opcional\)/g)||[]).length,1);assert.doesNotMatch(html,/id="lab-exam-form"/);
});
test('atalho do cadastro para exames usa atendimento correto e recebe clique delegado',()=>{
 const p=api.data.patients[0],v=api.data.visits.find(x=>x.patientId===p.id);assert.ok(v);
 api.ui.patientId=p.id;api.ui.visitId=null;
 api.handleClick({target:{closest:selector=>{assert.match(selector,/data-patient-doc/);assert.match(selector,/data-patient-registration/);return {dataset:{patientDoc:'labs',patientId:p.id,visitId:v.id}}}}});
 assert.equal(api.ui.page,'conversation');assert.equal(api.ui.visitId,v.id);
});
test('arquivo isolado, histórico preservado, reativação sem duplicação',()=>{
 const p=api.data.patients[0],id=p.id;
 const oldVisits=JSON.stringify(api.data.visits),oldMaps=JSON.stringify(api.data.monitoringCases);
 ctx.confirm=()=>true;api.ui.patientId=id;api.ui.archivedPatients=false;
 api.changePatientArchive(true);
 assert.ok(p.archivedAt);assert.ok(!api.filteredPatientRegistry().some(x=>x.id===id));
 assert.ok(!api.activeVisits().some(x=>x.patientId===id));
 assert.ok(!api.mapCases('pressure').some(x=>x.patientId===id));
 assert.equal(JSON.stringify(api.data.visits),oldVisits);assert.equal(JSON.stringify(api.data.monitoringCases),oldMaps);
 api.ui.archivedPatients=true;api.ui.search='';api.ui.patientId=id;
 assert.ok(api.filteredPatientRegistry().some(x=>x.id===id));
 assert.match(api.archivedPatientHistory(p),/Somente consulta/);
 api.startVisit(id);assert.equal(JSON.stringify(api.data.visits),oldVisits);
 api.changePatientArchive(false);assert.equal(p.archivedAt,undefined);
 api.ui.archivedPatients=false;assert.ok(api.filteredPatientRegistry().some(x=>x.id===id));
 assert.equal(JSON.stringify(api.data.visits),oldVisits);ctx.confirm=()=>false;
});
test('filtro de privacidade bloqueia nome conhecido, telefone, documento e nascimento',()=>{
 const p={name:'Pessoa Inventada',phone:'(81) 99999-0000',dob:'1990-01-01',address:'Rua Inventada 123'};
 for(const text of ['Pessoa Inventada com dor','contato (81) 99999-0000','CPF: 123.456.789-00','nascimento: 01/01/1990','teste@example.org','Rua Inventada 123'])
  assert.equal(api.obviousPersonalIdentifier(text,[p]),true,text);
 assert.equal(api.obviousPersonalIdentifier('Adulto 35 anos, 70 kg, cefaleia e glicemia 110 mg/dL',[p]),false);
});
let failures=0;
for(const [name,fn] of cases){
  try{fn();console.log('PASSOU:',name)}catch(e){failures++;console.error('FALHOU:',name,e.message)}
}
console.log('Testes do fluxo clínico:',cases.length,'falhas:',failures);
if(failures)process.exitCode=1;
