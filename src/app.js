
/* ClinFormulas v0.8.14 — pesquisa científica autenticada, biblioteca SQLite e rascunhos para revisão; NÃO usar pacientes reais. */
'use strict';
const IMG = 'assets/clinformulas-install-512.png';
const iconPaths = {
  home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  patients:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  sparkles:'<path d="m12 3 1.9 5.7L20 11l-6.1 2.3L12 19l-1.9-5.7L4 11l6.1-2.3zM19 18l.6 1.4L21 20l-1.4.6L19 22l-.6-1.4L17 20l1.4-.6z"/>',
  files:'<rect x="4" y="4" width="12" height="16" rx="2"/><path d="M8 8h4M8 12h4M8 16h4M18 8h2v13H8"/>',
  prescription:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M9 7h6M9 12h4M9 17h6"/>',
  bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21a2 2 0 0 0 4 0"/>',
  compare:'<path d="M7 3v12m0 0-4-4m4 4 4-4M17 21V9m0 0-4 4m4-4 4 4"/><path d="M3 3h18M3 21h18"/>',
  science:'<path d="M9 3h6M10 3v7L4 19a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-6-9V3M7 17h10"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1-2 2-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21h-3v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1-2-2 .1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H6v-3h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1 2-2 .1.1a1.7 1.7 0 0 0 1.8.3 1.7 1.7 0 0 0 1-1.5V5h3v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1 2 2-.1.1a1.7 1.7 0 0 0-.3 1.8 1.7 1.7 0 0 0 1.5 1H21v3h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  shield:'<path d="m12 2 9 4v6c0 5-3.5 8-9 10-5.5-2-9-5-9-10V6zM9 12l2 2 4-4"/>',
  send:'<path d="m22 2-7 20-4-9-9-4zM22 2 11 13"/>',
  edit:'<path d="M12 20h9M16 3a2 2 0 0 1 3 3L8 17l-5 1 1-5z"/>',
  trash:'<path d="M3 6h18M8 6V4h8v2m3 0-1 15H6L5 6M10 10v7M14 10v7"/>',
  printer:'<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/>',
  link:'<path d="M10 13a5 5 0 0 0 8 .4l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-8-.4l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  info:'<circle cx="12" cy="12" r="10"/><path d="M12 11v6M12 7h.01"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  chart:'<path d="M4 20V4M4 20h17M8 16l4-5 4 3 5-8"/>',
};
const I = (name,size=20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]||iconPaths.info}</svg>`;
const E = x => String(x??'').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const S = (name,value='',opts='')=>`<div class="field"><label for="${E(name)}">${E(opts||name)}</label><input id="${E(name)}" name="${E(name)}" value="${E(value)}"></div>`;
// Pacientes reais NÃO entram no localStorage na versão protegida.
const clinicalCloudMode=location.hostname==='lifemag-ia-clinico.merciocamposfar07.workers.dev';
const data=clinicalCloudMode?initialState():readStore();
const clinicalStatus={loading:clinicalCloudMode,ready:!clinicalCloudMode,
 revision:0,pending:0,error:null,updatedAt:null,authRequired:false,attachmentCheck:null};
let clinicalSaveQueue=Promise.resolve();
function clinicalSyncLabel(){
 if(clinicalStatus.error)return 'Armazenamento indisponível. Atualize a página; não insira dados.';
 if(clinicalStatus.pending)return 'Salvando no prontuário protegido...';
 return clinicalStatus.ready?'Dados sincronizados no servidor seguro':'Conectando armazenamento clínico...';
}
function updateClinicalSyncUi(){
 const el=document.getElementById('clinical-sync-state');
 if(el){el.textContent=clinicalSyncLabel();el.hidden=clinicalStatus.ready&&!clinicalStatus.pending&&!clinicalStatus.error;}
}
async function initializeClinicalRecords(){
 if(!clinicalCloudMode)return;
 clinicalStatus.authRequired=false;
 try{
  const [response,probe]=await Promise.all([
   fetch('/api/clinical/state',{
    credentials:'same-origin',headers:{accept:'application/json'}}),
   fetch('/api/clinical/selftest',{
    method:'POST',credentials:'same-origin',
    headers:{'content-type':'application/json'},
    body:'{}'})
  ]);
  if(response.status===401||probe.status===401){
   clinicalStatus.authRequired=true;
   throw Error('Sessão profissional ausente neste aplicativo. Entre com seu PIN para abrir o prontuário.');
  }
  const test=await probe.json();
  if(!probe.ok||test.ok!==true||test.syntheticOnly!==true||test.written!==true||test.archived!==true||test.reactivated!==true||test.deleted!==true)
   throw Error(String(test.error||'Banco clínico não passou no teste de gravação'));
  clinicalStatus.attachmentCheck=test.attachments?.ok===true?true:test.attachments?.ok===false?false:null;
  const result=await response.json();
  if(!response.ok||result.ok!==true||!Number.isSafeInteger(result.revision))
   throw Error(String(result.error||'Falha ao abrir prontuário'));
  const next={...initialState(),...(result.state||{}),settings:{...initialState().settings,...result.state?.settings}};
  if(!Array.isArray(next.patients)||!Array.isArray(next.visits))
   throw Error('Estrutura de dados clínicos inválida');
  Object.assign(data,next);
  anonymousResearch.chat=Array.isArray(data.researchMessages)?
    data.researchMessages.slice(-50).filter(m=>m&&
     (m.role==='user'||m.role==='assistant')&&typeof m.text==='string'):[];
  clinicalStatus.revision=result.revision;
  clinicalStatus.updatedAt=result.updatedAt||null;
  clinicalStatus.error=null;
  clinicalStatus.authRequired=false;
  clinicalStatus.ready=true;
 }catch(error){
  clinicalStatus.error=String(error?.message||'Prontuário protegido indisponível').slice(0,160);
  clinicalStatus.ready=false;
 }finally{clinicalStatus.loading=false;render()}
}
function persistClinicalState(action='update'){
 if(!clinicalStatus.ready){toast('Prontuário indisponível. Nenhum dado foi salvo.');return}
 const snapshot=JSON.parse(JSON.stringify(data));
 clinicalStatus.pending++;
 updateClinicalSyncUi();
 clinicalSaveQueue=clinicalSaveQueue.then(async()=>{
  if(!clinicalStatus.ready)return;
  const response=await fetch('/api/clinical/state',{
   method:'PUT',credentials:'same-origin',
   headers:{'content-type':'application/json'},
   body:JSON.stringify({revision:clinicalStatus.revision,state:snapshot,action})
  });
  const result=await response.json();
  if(!response.ok||result.ok!==true)
   throw Error(String(result.error||'Não foi possível salvar no servidor'));
  clinicalStatus.revision=result.revision;
  clinicalStatus.updatedAt=result.updatedAt||null;
 }).catch(error=>{
  clinicalStatus.error=String(error?.message||'Falha de armazenamento').slice(0,180);
  clinicalStatus.ready=false;
  toast('Falha ao salvar: ' + clinicalStatus.error);
  render();
 }).finally(()=>{clinicalStatus.pending=Math.max(0,clinicalStatus.pending-1);updateClinicalSyncUi()});
}

const VALID_PAGES = ['home','patients','conversation','editor','formulas','prescriptions','followup','simulator','science','docs','settings','orientation','pressure','glucose'];
const pageFromUrl = () => { const page = decodeURIComponent(location.hash.replace(/^#\//,'')); return VALID_PAGES.includes(page) ? page : 'home'; };
const ui = { page:pageFromUrl(), patientId:null, visitId:null, notices:[], search:'', toastTimer:0, doc:'prescription', serviceVisitId:null, printProfile:'farmacia', mapId:null, archivedPatients:false };
const anonymousResearch={chat:[],currentDraftId:null};
const quickRecipe={messageId:null};
function persistResearchConversation(){
 if(!clinicalCloudMode||!clinicalStatus.ready)return;
 data.researchMessages=anonymousResearch.chat.slice(-50).map(m=>({
  id:String(m.id||uid('msg')),role:m.role==='assistant'?'assistant':'user',
  text:String(m.text||'').slice(0,16000),
  sources:Array.isArray(m.sources)?m.sources.slice(0,8):[],
  draft:m.draft&&typeof m.draft==='object'?m.draft:null,
  createdAt:String(m.createdAt||new Date().toISOString())
 }));
 persist();
}
const examSession={patientId:null,items:[],loaded:false,busy:false,error:""}; // apenas metadados na memória; bytes no prontuário protegido
const aiSession={ready:false,checked:false,busy:false,consensusReady:false,indexReady:false,message:'Servidor de IA ainda não conectado.'};
const scienceCheck={busy:false,diagnostics:null,error:null,lastCheck:null,searchBusy:false,searchQuery:'',libraryResults:null,searchError:null};
const consensusCheck={busy:false,status:null,articles:0,error:null,checkedAt:null,used:null,monthlyLimit:null};
const anvisaImport={
  busy:false,activeId:null,error:null,latest:null,records:[],coverage:[],checked:false,batchReport:[]
};
const officialAnvisaDocuments=[
  ['fb8-volume-i','Farmacopeia Brasileira — Volume I','Métodos e textos gerais',true],
  ['fb8-volume-ii-dispositivos','Farmacopeia — Vol. II: Dispositivos médicos','Monografias de dispositivos',false],
  ['fb8-volume-ii-gases','Farmacopeia — Vol. II: Gases medicinais','Monografias de gases',false],
  ['fb8-volume-ii-hemocomponentes','Farmacopeia — Vol. II: Hemoderivados','Hemocomponentes e hemoderivados',false],
  ['fb8-volume-ii-insumos','Farmacopeia — Vol. II: Insumos e especialidades','Matérias-primas farmacêuticas',false],
  ['fb8-volume-ii-plantas','Farmacopeia — Vol. II: Plantas medicinais','Monografias vegetais',true],
  ['fb8-volume-ii-biologicos','Farmacopeia — Vol. II: Produtos biológicos','Monografias biológicas',false],
  ['fb8-volume-ii-radiofarmacos','Farmacopeia — Vol. II: Radiofármacos','Monografias de radiofármacos',false],
  ['fn3-2026','Formulário Nacional — 3ª edição','133 monografias',true],
  ['fffb3-2026','Formulário de Fitoterápicos — 3ª edição','85 espécies; 236 formulações',true]
];
async function refreshAnvisaIngestions(){
 if(!aiSession.indexReady)return;
 try{
  const response=await fetch('/api/science/anvisa-ingestions',{credentials:'same-origin'});
  const result=await response.json();
  anvisaImport.records=Array.isArray(result.records)?result.records:[];
  const check=await fetch('/api/science/anvisa-coverage',{credentials:'same-origin'});
  if(check.ok){const data=await check.json();anvisaImport.coverage=Array.isArray(data.coverage)?data.coverage:[]}
 }catch(_){anvisaImport.error='Não foi possível consultar o andamento dos compêndios.'}
 finally{anvisaImport.checked=true;render()}
}
async function prepareAnvisaBatch(){
 if(anvisaImport.busy||!aiSession.indexReady)return;
 if(!confirm('Tentar obter três PDFs públicos Anvisa 2026? O volume de plantas requer divisão por partes. O conteúdo ficará pendente de revisão.'))return;
 anvisaImport.busy=true;anvisaImport.error=null;anvisaImport.batchReport=[];
 render();
 const publicIds=officialAnvisaDocuments.filter(x=>x[3]&&x[0]!=='fb8-volume-ii-plantas').map(x=>x[0]);
 for(const id of publicIds){
  anvisaImport.activeId=id;render();
  try{
   const res=await fetch('/api/science/ingest-anvisa',{
    method:'POST',credentials:'same-origin',
    headers:{'content-type':'application/json'},
    body:JSON.stringify({id})
   });
   const result=await res.json();
   anvisaImport.batchReport.push({id,ok:res.ok,text:res.ok?
    String(result.sections||0)+' trechos extraídos para revisão':
    String(result.error||'Falha').slice(0,180)});
  }catch(_){anvisaImport.batchReport.push({id,ok:false,text:'Servidor indisponível nesta tentativa'})}
 }
 anvisaImport.busy=false;anvisaImport.activeId=null;
 try{
  const response=await fetch('/api/science/anvisa-ingestions',{credentials:'same-origin'});
  const data=await response.json();
  anvisaImport.records=Array.isArray(data.records)?data.records:[];
 }catch(_){}
 render();
}
async function uploadAnvisaParts(fileList){
 if(anvisaImport.busy||!aiSession.indexReady)return;
 const files=Array.from(fileList||[]);
 const manifestFile=files.find(x=>x.name==='manifesto-anvisa.json');
 if(!manifestFile){toast('Selecione manifesto-anvisa.json e todos os PDFs das partes.');return}
 let manifest,ordered;
 try{
  if(manifestFile.size>1024*1024)throw Error('Manifesto acima de 1 MB');
  manifest=JSON.parse(await manifestFile.text());
  if(manifest.schema!=='lifemag-anvisa-parts-v1'||
    !officialAnvisaDocuments.some(x=>x[0]===manifest.catalogId)||
    !/^[a-f0-9]{64}$/i.test(String(manifest.originalSha256||''))||
    !Number.isSafeInteger(manifest.totalPages)||manifest.totalPages<1||
    !Number.isSafeInteger(manifest.totalParts)||manifest.totalParts<1||manifest.totalParts>500||
    !Array.isArray(manifest.parts)||manifest.parts.length!==manifest.totalParts)
   throw Error('Manifesto inválido para catálogo Anvisa 2026');
  const pdfs=new Map(files.filter(x=>x.name.toLowerCase().endsWith('.pdf')).map(x=>[x.name,x]));
  if(pdfs.size!==manifest.totalParts)throw Error('Faltam PDFs correspondentes ao manifesto');
  ordered=manifest.parts.slice().sort((a,b)=>a.partNumber-b.partNumber);
  let page=1;
  for(let i=0;i<ordered.length;i++){
   const p=ordered[i],file=pdfs.get(p.filename);
   if(!file||p.partNumber!==i+1||p.partCount!==manifest.totalParts||
      p.pageStart!==page||!Number.isSafeInteger(p.pageEnd)||p.pageEnd<page||
      p.totalPages!==manifest.totalPages||file.size!==p.pdfBytes||
      file.size>40*1024*1024||!/^[a-f0-9]{64}$/i.test(String(p.pdfSha256||'')))
    throw Error('Arquivo ausente ou página inválida: '+String(p.filename));
   page=p.pageEnd+1;
  }
  if(page!==manifest.totalPages+1)throw Error('Manifesto não cobre todas as páginas');
 }catch(error){anvisaImport.error=String(error?.message||error).slice(0,230);render();return}
 if(!confirm('Importar '+manifest.totalParts+' partes e '+manifest.totalPages+
 ' páginas para revisão? Nenhuma dose será validada automaticamente.'))return;
 anvisaImport.busy=true;anvisaImport.activeId=manifest.catalogId;
 anvisaImport.error=null;anvisaImport.batchReport=[];render();
 try{
  for(const p of ordered){
   const file=files.find(f=>f.name===p.filename);
   const bytes=await file.arrayBuffer();
   const digest=await crypto.subtle.digest('SHA-256',bytes);
   const sha=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
   if(sha!==String(p.pdfSha256).toLowerCase())throw Error('SHA-256 divergente: '+p.filename);
   const body=new FormData();
   body.append('id',manifest.catalogId);body.append('file',file,file.name);
   for(const [k,v] of Object.entries({
     partNumber:p.partNumber,partCount:p.partCount,pageStart:p.pageStart,
     pageEnd:p.pageEnd,totalPages:p.totalPages,originalSha256:manifest.originalSha256,
     pdfSha256:p.pdfSha256
   }))body.append(k,String(v));
   const res=await fetch('/api/science/upload-anvisa-pdf',{
    method:'POST',credentials:'same-origin',body
   });
   const result=await res.json();
   if(!res.ok)throw Error('Parte '+p.partNumber+'/'+manifest.totalParts+': '+
    String(result.error||'Falha na conversão'));
   anvisaImport.batchReport.push({id:p.filename,ok:true,
    text:String(result.sections||0)+' trechos, páginas '+p.pageStart+'-'+p.pageEnd});
   render();
  }
  toast('Partes extraídas; conferir cobertura e revisar antes de usar clinicamente.');
 }catch(error){anvisaImport.error=String(error?.message||error).slice(0,250)}
 finally{
  anvisaImport.busy=false;anvisaImport.activeId=null;
  await refreshAnvisaIngestions();render();
 }
}

async function uploadAnvisaDocument(id,file){
 if(anvisaImport.busy||!officialAnvisaDocuments.some(x=>x[0]===id))return;
 if(!file||!file.name.toLowerCase().endsWith('.pdf')){toast('Selecione um PDF oficial');return}
 if(file.size>46*1024*1024){toast('O PDF ultrapassa 46 MiB. Divida o volume antes de enviar.');return}
 if(!confirm('Converter este PDF oficial e guardar o texto em quarentena científica para revisão?'))return;
 anvisaImport.busy=true;anvisaImport.activeId=id;
 anvisaImport.error=null;anvisaImport.latest=null;render();
 try{
  const data=new FormData();data.append('id',id);data.append('file',file,file.name);
  const res=await fetch('/api/science/upload-anvisa-pdf',{
   method:'POST',credentials:'same-origin',body:data});
  const result=await res.json();
  if(!res.ok)throw Error(String(result.error||'Falha ao converter PDF'));
  anvisaImport.latest=result;
  toast('PDF recebido: '+String(result.sections||0)+' trechos aguardando revisão.');
 }catch(error){anvisaImport.error=String(error?.message||'Erro de importação').slice(0,250)}
 finally{
  anvisaImport.busy=false;anvisaImport.activeId=null;
  try{
    const res=await fetch('/api/science/anvisa-ingestions',{credentials:'same-origin'});
    const data=await res.json();anvisaImport.records=Array.isArray(data.records)?data.records:[];
  }catch(_){}
  render();
 }
}
async function ingestAnvisaDocument(id){
 if(anvisaImport.busy||!officialAnvisaDocuments.some(x=>x[0]===id))return;
 if(!confirm('Preparar a extração do PDF oficial de 2026? O arquivo ficará em biblioteca privada aguardando revisão profissional, sem liberar doses automaticamente.'))return;
 anvisaImport.busy=true;anvisaImport.activeId=id;
 anvisaImport.error=null;anvisaImport.latest=null;render();
 try{
  const response=await fetch('/api/science/ingest-anvisa',{
   method:'POST',credentials:'same-origin',
   headers:{'content-type':'application/json'},
   body:JSON.stringify({id})
  });
  const result=await response.json();
  if(!response.ok)throw Error(String(result.error||'A extração não pôde ser concluída'));
  anvisaImport.latest=result;
  toast('Documento preparado em '+String(result.sections||0)+' trechos. Revisão pendente.');
 }catch(error){anvisaImport.error=String(error?.message||'Falha de importação').slice(0,250)}
 finally{
  anvisaImport.busy=false;anvisaImport.activeId=null;
  try{
   const res=await fetch('/api/science/anvisa-ingestions',{credentials:'same-origin'});
   const data=await res.json();anvisaImport.records=Array.isArray(data.records)?data.records:[];
  }catch(_){}
  render();
 }
}

async function initializeScientificAssistant(){
  // A versão GitHub Pages não possui backend: nunca envia dados para uma URL externa.
  if(location.protocol!=='https:'||!location.hostname||location.hostname.endsWith('.github.io'))return;
  try{
    const res=await fetch('/api/capabilities',{credentials:'same-origin',headers:{accept:'application/json'}});
    const info=await res.json();
    aiSession.ready=Boolean(res.ok&&info.authenticated&&info.ready);
    aiSession.consensusReady=Boolean(res.ok&&info.consensus==='key_configured');
    aiSession.indexReady=Boolean(res.ok&&['binding_configured','durable_sqlite_configured'].includes(info.internalScienceIndex));
    aiSession.message=aiSession.ready?'Motor habilitado. A recuperação das fontes e a geração serão verificadas a cada consulta.':'Serviço de IA ainda indisponível.';
  }catch(_){aiSession.message='Não foi possível verificar a conexão com a IA.'}
  aiSession.checked=true;
  if(ui.page==='conversation')render();
}
function allowedScientificReference(item){
  if(!item||typeof item.url!=='string')return false;
  try{
    const url=new URL(item.url);
    const hosts=new Set(['pubmed.ncbi.nlm.nih.gov','www.ncbi.nlm.nih.gov',
      'www.gov.br','gov.br','www.who.int','who.int','www.anvisa.gov.br','anvisa.gov.br',
      'consensus.app','www.consensus.app','doi.org','www.doi.org',
      'bibliotecadigital.anvisa.gov.br','bvsms.saude.gov.br',
      'www.nice.org.uk','nice.org.uk','ods.od.nih.gov','www.endocrine.org','endocrine.org']);
    return url.protocol==='https:'&&hosts.has(url.hostname);
  }catch(_){return false}
}
async function sendScientificQuestion(v,question,useConsensus='auto'){
  if(!aiSession.ready||aiSession.busy)return false;
  aiSession.busy=true;render();
  try{
    // Apenas mensagem digitada pelo farmacêutico. NÃO enviar fichas, nomes ou cadastros.
    // Rascunhos anônimos podem retomar uma discussão sobre a mesma composição,
    // sem enviar nomes, dados de cadastro, prontuários ou arquivos.
    const activeCase=v===anonymousResearch?(data.anonymousDrafts||[])
      .find(d=>d.id===v.currentDraftId):null;
    const context=activeCase?
      '\nComposição anônima anterior, NÃO validada: '+
      activeCase.ingredients.slice(0,10).map(x=>x.name+' '+x.dose+' '+x.unit).join('; ')+
      '. Forma: '+activeCase.presentation+'. Proposta anterior: '+activeCase.formulaName+
      '. Avalie novamente toda a segurança e evidência para a dúvida seguinte.':'';
    // Em pesquisa sem cadastro, manter o contexto das últimas falas ANÔNIMAS.
    // Não incluir prontuários, nomes de pacientes, fichas ou exames anexados.
    // O formulário já inseriu a fala atual; excluir a última para não duplicar.
    const previous=(v.chat||[]).filter(m=>m.role==='user')
      .slice(-4,-1).map(m=>String(m.text||'').slice(0,600)).join(' | ');
    // O cadastro fornece somente dados demográficos numéricos ou categóricos,
    // nunca nome, telefone, endereço, identificação ou data de nascimento.
    let demographicContext='';
    if(v!==anonymousResearch){
      const p=patientFor(v);
      const details=[];
      const born=parseISODate(p?.dob||'');
      if(born){
        const today=new Date();
        let age=today.getFullYear()-born.getFullYear();
        if(today.getMonth()<born.getMonth()||
          (today.getMonth()===born.getMonth()&&today.getDate()<born.getDate()))age--;
        if(age>=0&&age<=120)details.push(age+' anos');
      }
      if(['Masculino','Feminino'].includes(p?.sex))details.push('sexo '+p.sex.toLowerCase());
      const weight=Number(p?.weight);
      if(weight>=15&&weight<=300)details.push('peso '+weight+' kg');
      if(details.length)demographicContext='CONTEXTO NÃO IDENTIFICÁVEL DO CADASTRO: '+
        details.join(', ')+'.\n';
    }
    const clinicalHistory=previous?'DADOS CLÍNICOS ANTERIORES: '+previous+
      '\nINFORMAÇÃO NOVA: ':'';
    const questionWithContext=(demographicContext+clinicalHistory+
      question.slice(0,1550)+context.slice(0,300)).slice(0,2450);
    if(obviousPersonalIdentifier(questionWithContext,data.patients)){toast('Identificação pessoal detectada. Retire nomes, contatos, documentos e datas de nascimento antes de usar a IA. O prontuário não foi enviado.');return false;}
    if(clinicalCloudMode&&!confirm('Confira o texto que será enviado à Workers AI e os termos de pesquisa às fontes científicas externas. Não inclua dados que identifiquem alguém. Cancelar não interfere no prontuário.\n\n'+questionWithContext))return false;
    const response=await fetch('/api/assist',{method:'POST',credentials:'same-origin',
      headers:{'content-type':'application/json','accept':'application/json'},
      body:JSON.stringify({question:questionWithContext,useConsensus:aiSession.consensusReady?(useConsensus===true?true:'auto'):false})});
    const result=await response.json();
    if(!response.ok)throw Error(String(result.error||'Pesquisa indisponível'));
    if(!result.requiresProfessionalReview||!Array.isArray(result.sources)||typeof result.answer!=='string')
      throw Error('Resposta incompleta. A análise não será registrada.');
    v.chat.push({id:uid('msg'),role:'assistant',text:result.answer.slice(0,16000),
      sources:result.sources.filter(allowedScientificReference).slice(0,8),
      draft:result.draft&&typeof result.draft==='object'?result.draft:null,
      createdAt:new Date().toISOString(),requiresProfessionalReview:true});
    if(v!==anonymousResearch)persist();else persistResearchConversation();
    toast(result.needsMoreInfo?'Responda às perguntas na mesma conversa.':'Resposta recebida. Revise as evidências e a proposta.');
    return true;
  }catch(error){
    const reason=String(error?.message||'Serviço científico indisponível').slice(0,160);
    if(v===anonymousResearch){
      v.chat.push({id:uid('msg'),role:'assistant',text:'A consulta não foi concluída: '+reason,sources:[]});
      persistResearchConversation();
    }
    toast(reason);return false;
  }
  finally{aiSession.busy=false;render()}
}

// A IA não assina nem libera prescrições. O farmacêutico escolhe importar um
// rascunho rastreável para revisão manual no Studio Magistral.
function importFormulaDraft(message){
  const v=visit(),d=message?.draft;
  if(!v||!d||!['draft','preliminary_draft'].includes(d.decision)||
      !Array.isArray(d.ingredients)||!d.ingredients.length||
      d.ingredients.some(x=>!x.dose_supported)||d.red_flags?.length){
    toast('Proposta sem doses verificadas ou com alerta clínico: não foi possível importar.');
    return;
  }
  const essential=d.ingredients.filter(x=>x.role!=='OPCIONAL');
  if(!essential.length){
    toast('Proposta contém somente itens opcionais. Selecione uma composição essencial antes de importar.');
    return;
  }
  if(v.ingredients.length&&!confirm('Substituir a composição atual por este rascunho da IA? A versão anterior será preservada no histórico.'))return;
  v.revisions.push({savedAt:new Date().toISOString(),origin:'before_ai_draft_import',
    ingredients:JSON.parse(JSON.stringify(v.ingredients)),formulaName:v.formulaName,posology:v.posology});
  v.formulaName=String(d.formula_name||'Proposta magistral');
  v.presentation=String(d.pharmaceutical_form||'');
  v.quantity=String(d.quantity||'');
  v.route=String(d.route||'');
  v.posology=String(d.posology||'');
  v.schedules=String(d.daily_schedule||'');
  v.meals=String(d.meal_relation||'');
  if(Number.isInteger(d.initial_duration_days)&&d.initial_duration_days>0)
    v.duration=d.initial_duration_days;
  v.observations=[
    'Rascunho para revisão — não é receita emitida.',
    'Itens OPCIONAIS excluídos do receituário inicial por custo-benefício; podem ser adicionados após revisão.',
    d.extension_criteria?'Critérios de extensão: '+d.extension_criteria:'',
    (d.monitoring||[]).length?'Monitoramento: '+d.monitoring.join('; '):'',
    (d.interactions||[]).length?'Interações a verificar: '+d.interactions.join('; '):'',
    (d.contraindications||[]).length?'Contraindicações a verificar: '+d.contraindications.join('; '):''
  ].filter(Boolean).join('\n');
  v.ingredients=essential.map(x=>({
    id:uid('ing'),name:String(x.name||''),
    dose:String(x.dose_value||''),unit:String(x.dose_unit||'mg'),
    role:String(x.role||'OPCIONAL'),
    target:String(x.rationale||''),
    evidence:'Trechos recuperados: '+(x.references||[]).map(ref=>'['+ref+']').join(', ')+
      '. Dose textual encontrada, ainda requer verificação individual.'
  }));
  v.aiDraftPendingReview=true;
  v.aiDraftImportedAt=new Date().toISOString();
  persist();
  setPage('editor');
  toast('Rascunho importado. Revise composição, doses, posologia e interações.');
}

const persist = (action='update') => {
 if(clinicalCloudMode){persistClinicalState(action);return;}
 try{writeStore(data)}catch(_){toast('Não foi possível salvar no navegador.')}
};
const activePatients=()=>patientRegistry(data,false);
const activePatientId=id=>!id||activePatients().some(p=>p.id===id);
const activeVisits=()=>data.visits.filter(v=>activePatientId(v.patientId));
const patient = () => data.patients.find(p=>p.id===ui.patientId) || null;
const visit = () => activeVisits().find(v=>v.id===ui.visitId) || null;
const patientFor = v => data.patients.find(p=>p.id===v.patientId)||null;
const latestVisits = () => [...activeVisits()].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
const getAlerts=()=>activeVisits().filter(v=>v.duration && v.startDate && daysUntil(alertDate(v))<=0 && daysUntil(endDate(v))>=-2 && v.status!=='finalizado'&&v.status!=='rascunho').sort((a,b)=>alertDate(a).localeCompare(alertDate(b)));
const navTop=[['home','Visão geral','home'],['patients','Pacientes','patients'],['conversation','Conversa inteligente','sparkles'],['editor','Studio Magistral','edit'],['formulas','Minhas fórmulas','files'],['prescriptions','Receituário','prescription'],['orientation','Orientação farmacêutica','prescription'],['pressure','Mapa hipertensivo','heart'],['glucose','Mapa de glicemia','chart']];
const navBottom=[['followup','Acompanhar','bell'],['conversation','IA','sparkles'],['science','Ciência','science'],['docs','Documentos','files']];
const renderBrand=()=>`<div class="brandline"><img class="logo-image" src="${IMG}" alt="Ícone oficial ClinFormulas"><div><div class="brandname">Clin<em>Formulas</em></div><div class="brandsub">Inteligência Clínica e Magistral</div></div></div>`;
function toast(message){let node=document.querySelector('.toast');if(node)node.remove();node=document.createElement('div');node.className='toast';node.textContent=message;document.body.appendChild(node);clearTimeout(ui.toastTimer);ui.toastTimer=setTimeout(()=>node.remove(),3100);}
function resetPageScroll(){document.getElementById("app")?.scrollTo?.(0,0);scrollTo(0,0);}
function setPage(next){
  if(!VALID_PAGES.includes(next)) return;
  if(next!=='patients'&&isArchivedPatient(patient())){ui.patientId=null;ui.visitId=null;}
  if(ui.page!==next) history.pushState({lifemagPage:next},'', '#/'+next);
  ui.page=next;
  render();
  resetPageScroll();
  // Ao entrar na Central Científica, consulta automaticamente as fontes (sem gasto de IA).
  if(next==='science'&&aiSession.ready&&!scienceCheck.lastCheck&&!scienceCheck.busy)
    void checkScientificServices('sources');
  if(next==='science'&&aiSession.indexReady&&!anvisaImport.checked)
    void refreshAnvisaIngestions();
}
function useVisit(v){if(!activePatientId(v.patientId)){toast('Paciente arquivado. Reative antes de alterar o atendimento.');return false;}ui.visitId=v.id;ui.patientId=v.patientId;return true;}
function createVisit(pid=null,kind='clinical'){
 const id=activePatients().some(p=>p.id===pid)?pid:null;
 const v={id:uid('at'),patientId:id,date:yyyyMmDd(),startDate:yyyyMmDd(),assessment:emptyClinicalAssessment(),duration:null,status:'rascunho',kind,formulaName:kind==='industrial'?'Orientação farmacêutica':kind==='clinical'?'Atendimento':'Nova formulação',presentation:kind==='magistral'?'Cápsulas':'',route:'',quantity:'',posology:'',schedules:'',meals:'',observations:'',protocol:'',ingredients:[],chat:[],revisions:[]};
 data.visits.push(v);persist();useVisit(v);return v;
}
function startVisit(pid=null,destination='conversation'){
 if(!activePatientId(pid)){toast('Reative o paciente antes de iniciar atendimento.');return;}
 createVisit(pid,destination==='editor'?'magistral':destination==='orientation'?'industrial':'clinical');
 setPage(destination);
}
function visitPatientSelector(v){
 return '<div class="field context-patient"><label for="visit-patient">Paciente (opcional no rascunho)</label><select id="visit-patient"><option value="">Sem paciente — rascunho independente</option>'+
 activePatients().map(p=>'<option value="'+E(p.id)+'" '+(v.patientId===p.id?'selected':'')+'>'+E(p.name)+'</option>').join('')+'</select></div>';
}
function pageLabel(){return {home:'Início',patients:'Pacientes',conversation:'Conversa Inteligente',editor:'Studio Magistral',formulas:'Minhas fórmulas',prescriptions:'Receituário',followup:'Acompanhamento',simulator:'Simulador',science:'Central Científica',docs:'Documentos',settings:'Configurações',orientation:'Orientação farmacêutica',pressure:'Mapa hipertensivo',glucose:'Mapa de glicemia capilar'}[ui.page]||'ClinFormulas';}
function layout(){const count=getAlerts().length;return `<div class="app-shell ${ui.page==='home'?'is-home':''}">
<aside class="side">${renderBrand()}<div class="side-label">ESPAÇO CLÍNICO</div><nav aria-label="Navegação principal">${navTop.map(([p,label,ic])=>`<button class="nav-item ${p===ui.page?'active':''}" data-page="${p}">${I(ic)} ${label}</button>`).join('')}</nav><div class="side-label">FERRAMENTAS ESPECIALIZADAS</div><nav aria-label="Ferramentas">${navBottom.map(([p,label,ic])=>`<button class="nav-item ${p===ui.page?'active':''}" data-page="${p}">${I(ic)} ${label}${p==='followup'&&count?` <span class="badge warn">${count}</span>`:''}</button>`).join('')}<button class="nav-item ${ui.page==='simulator'?'active':''}" data-page="simulator">${I('compare')} Simulador</button><button class="nav-item ${ui.page==='settings'?'active':''}" data-page="settings">${I('settings')} Configurações</button></nav><div class="side-footer">${I('shield',16)} ${clinicalCloudMode?'<strong>Prontuário protegido</strong><br>Utilize com revisão profissional; validação clínica independente ainda pendente.':'<strong>Protótipo de desenvolvimento</strong><br>Utilize apenas dados fictícios. Sem proteção de prontuários ou validação clínica.'}</div></aside>
<main class="main"><header class="topbar"><div class="mobile-brand">${renderBrand()}</div><span class="kicker">PAINEL CLÍNICO / ${E(pageLabel())}</span><div class="top-actions"><span class="badge neutral">v0.8.14</span><button class="round-icon" data-page="followup" aria-label="Acompanhamentos">${I('bell')}${count?`<span class="count-dot">${count}</span>`:''}</button><button class="round-icon" data-page="settings" aria-label="Foto e dados profissionais">${professionalPhotoSrc()?`<img class="profile-mini" src="${professionalPhotoSrc()}" alt="" />`:I('settings')}</button></div></header>${clinicalCloudMode?'<p class="clinical-sync" id="clinical-sync-state" role="status" '+(clinicalStatus.ready&&!clinicalStatus.pending&&!clinicalStatus.error?'hidden':'')+'>'+E(clinicalSyncLabel())+'</p>':''}${pageContent()}</main></div>
<nav class="bottomnav" aria-label="Navegação principal e ferramentas"><button class="${ui.page==='home'?'active':''}" data-page="home" aria-label="Voltar ao início">${I('home')}<span>Início</span></button>${navBottom.map(([p,label,ic])=>`<button class="${p===ui.page?'active':''} ${p==='conversation'?'ai-center':''}" data-page="${p}" ${p==='conversation'?'aria-label="Abrir Conversa Inteligente"':''}>${p==='conversation'?`<span class="ai-orb">${I('sparkles',29)}</span>`:I(ic)}<span>${label}</span></button>`).join('')}</nav>`;}
function pageHeader(title,desc,right=''){return `<div class="pageheader"><div><h1>${title}</h1><p>${desc}</p></div><div>${right}</div></div>`;}
function empty(title,desc,iconName='info'){return `<div class="empty">${I(iconName,32)}<strong>${E(title)}</strong><br>${E(desc)}</div>`;}
function professionalPhotoSrc() {
  const photo = data.settings?.photoData;
  return typeof photo === 'string' && /^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(photo) ? photo : '';
}
function professionalPortrait() {
  const src = professionalPhotoSrc();
  return src
    ? `<img class="professional-portrait" src="${src}" alt="Foto do farmacêutico" />`
    : `<span class="professional-portrait portrait-placeholder" aria-label="Foto não configurada">${I('patients',34)}</span>`;
}
function home() {
  const due=getAlerts(), info=data.settings;
  const prof=E(info.professional||'Profissional farmacêutico');
  return `<div class="home-intro"><section class="welcome-panel" aria-label="Identificação do farmacêutico">
    <button class="portrait-button" type="button" data-page="settings" aria-label="Adicionar ou alterar foto profissional">${professionalPortrait()}</button>
    <div class="welcome-name"><strong>${prof}</strong><span>${E(info.role||'Farmacêutico Clínico')} · ${E(info.crf||'')}</span></div>
    <button class="welcome-notifications" type="button" data-page="followup" aria-label="Ver acompanhamentos">${I('bell',25)}${due.length?`<span class="count-dot">${due.length}</span>`:''}</button>
  </section>
  <section class="home-brand-banner"><div class="home-brand-main">${renderBrand()}<h1>Bem-vindo(a), ${prof}!</h1><p>Ciência, segurança e precisão para uma prescrição magistral mais eficiente e baseada em evidências.</p></div>
  <div class="tilegrid" aria-label="Acesso rápido">
  ${[['sparkles','Nova formulação','Abra o editor magistral','new-formula'],['patients','Pacientes','Cadastre e consulte os atendimentos','patients'],['files','Minhas fórmulas','Acesse e edite formulações salvas','formulas'],['prescription','Receituário','Visualize e revise receituários','prescriptions'],['prescription','Orientação farmacêutica','Tratamento e medicamentos industrializados','orientation'],['heart','Mapa hipertensivo','Aferir e acompanhar pressão arterial','pressure'],['chart','Mapa de glicemia','Registrar teste rápido de glicemia','glucose']].map(([ic,title,desc,act])=>`<button class="tile" ${act==='new-formula'?'data-action="new-formula"':`data-page="${act}"`}><span class="icon-bg">${act==='new-formula'?`<img src="${IMG}" class="tile-logo" alt="" />`:I(ic,27)}</span><strong>${title}</strong><span>${desc}</span><span class="tile-chevron" aria-hidden="true">${I('arrow',17)}</span></button>`).join('')}
  </div>
  <button class="science-banner" data-page="science" type="button"><span class="science-banner-icon">${I('science',26)}</span><span><strong>Baseada em evidências</strong><small>Fontes científicas e atualizações em um só lugar.</small></span>${I('arrow',21)}</button>
  </section></div>
  <div class="section-heading"><h2>Seu acompanhamento</h2><button class="btn compact" data-page="followup">Ver todos ${I('arrow',17)}</button></div>
  <div class="cols-2"><div class="panel"><div class="panel-title"><h3>Atendimentos recentes</h3><span class="pill">${activeVisits().length} ativos</span></div>${activeVisits().length?latestVisits().slice(0,4).map(v=>visitRow(v)).join(''):empty('Nenhum atendimento salvo','Cadastre um paciente fictício para começar.','calendar')}</div><div class="panel"><div class="panel-title"><h3>Alertas previstos</h3><span class="badge ${due.length?'warn':'ok'}">${due.length?due.length+' atenção':'Sem alertas'}</span></div>${due.length?due.slice(0,3).map(v=>alertRow(v)).join(''):empty('Nenhum alerta vencendo','Os lembretes serão calculados pela data real de início.','bell')}<div class="notice blue">${I('info',17)} ${clinicalCloudMode?'Acompanhamento registrado no prontuário. Notificações externas ainda não certificadas.':'Demonstração local. Ainda sem IA clínica ou notificações externas.'}</div></div></div>`;
}
function filteredPatientRegistry(){
 const term=ui.search.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 return patientRegistry(data,ui.archivedPatients).filter(p=>
  (p.name+' '+p.phone).toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(term));
}
function examPanel(p){
 if(!p)return '<section class="exam-selection"><h3>Exames e documentos (opcionais)</h3><p>Salve o cadastro antes de anexar um exame. Isso não impede o atendimento.</p></section>';
 if(!clinicalCloudMode)return '<section class="exam-selection"><h3>Exames e documentos (opcionais)</h3><p>Nenhum exame é salvo ou enviado no protótipo público.</p></section>';
 const same=examSession.patientId===p.id;
 const items=same?examSession.items:[];
 return '<section class="exam-selection"><h3>Exames e documentos (opcionais)</h3><p>Arquivos privados de até 5 MB; não são enviados à IA.</p>'+
 (!isArchivedPatient(p)?'<div class="btnrow"><label class="btn compact exam-picker">Anexar PDF ou imagem<input id="patient-exam-gallery" type="file" accept="application/pdf,image/jpeg,image/png,image/heic,image/heif" multiple></label><label class="btn compact exam-picker">Tirar foto<input id="patient-exam-camera" type="file" accept="image/*" capture="environment"></label></div>':'')+
 '<button type="button" class="btn compact" data-action="load-exams" '+(examSession.busy?'disabled':'')+'>Consultar anexos salvos</button>'+
 (same&&examSession.busy?'<p role="status">Acessando prontuário…</p>':'')+
 (same&&examSession.error?'<p class="notice warn" role="alert">'+E(examSession.error)+'</p>':'')+
 (same&&examSession.loaded?items.length?items.map(x=>'<div class="listline"><div><strong>'+E(x.name)+'</strong><p>'+Math.ceil(x.bytes/1024)+' KB · '+E(fmtDate(x.created_at.slice(0,10)))+'</p></div><a class="btn compact" href="/api/clinical/attachments?patient='+encodeURIComponent(p.id)+'&amp;id='+encodeURIComponent(x.id)+'" download>Baixar</a></div>').join(''):'<p>Nenhum exame anexado.</p>':'')+'</section>';
}
async function loadPatientExams(p,files=[]){
 if(!p||!clinicalCloudMode||!clinicalStatus.ready||examSession.busy)return;
 examSession.patientId=p.id;examSession.items=[];examSession.loaded=false;examSession.busy=true;examSession.error='';
 let uploaded=0,failed=0;
 const path='/api/clinical/attachments?patient='+encodeURIComponent(p.id);
 try{
  // Aguarda eventual gravação do cadastro, sem bloquear outras etapas.
  await clinicalSaveQueue;
  if(!clinicalStatus.ready)throw Error('Confirme a sincronização do cadastro.');
  if(files.length&&!isArchivedPatient(p)){
   for(const file of files.slice(0,6)){
    if(!file.size||file.size>5*1024*1024){failed++;continue;}
    try{
     const response=await fetch(path,{method:'POST',credentials:'same-origin',headers:{'content-type':'application/octet-stream','x-exam-name':encodeURIComponent(file.name||'Exame')},body:file});
     const result=await response.json();
     if(!response.ok||!result.ok){failed++;continue;} uploaded++;
    }catch(_){failed++;}
   }
  }
  const response=await fetch(path,{credentials:'same-origin',cache:'no-store'});
  const result=await response.json();
  if(!response.ok||!result.ok||!Array.isArray(result.items))throw Error('Não foi possível consultar anexos.');
  examSession.items=result.items;examSession.loaded=true;
  if(failed)examSession.error=failed+' arquivo(s) não foram salvos. Confira formato, tamanho e espaço disponível.';
  if(uploaded)toast(uploaded+' exame(s) salvo(s) no prontuário.');
 }catch(error){examSession.error=String(error.message||'Falha no armazenamento de exames').slice(0,140);}
 finally{examSession.busy=false;if(ui.page==='patients'&&ui.patientId===p.id)render();}
}
function archivedPatientHistory(p){
 if(!p||!isArchivedPatient(p))return '<div class="panel"><p>Selecione um paciente arquivado para consultar seu histórico.</p></div>';
 const detail=(label,value)=>value?'<p><strong>'+E(label)+':</strong> '+E(value)+'</p>':'';
 const rows=data.visits.filter(v=>v.patientId===p.id);
 const maps=(data.monitoringCases||[]).filter(m=>m.patientId===p.id);
 return '<div class="panel"><h3>'+E(p.name)+'</h3><p>Arquivado em '+E(fmtDate(p.archivedAt.slice(0,10)))+' · Somente consulta.</p>'+
 '<div class="btnrow"><button class="btn primary" data-action="reactivate-patient">Reativar paciente</button><button class="btn danger" data-action="delete-patient">Excluir cadastro</button></div>'+
 detail('Telefone',p.phone)+detail('Nascimento',p.dob?fmtDate(p.dob):'')+detail('Sexo',p.sex)+detail('Endereço',p.address)+detail('Peso (kg)',p.weight)+detail('Altura (cm)',p.height)+detail('Observações',p.notes)+
 '<h3>Histórico de atendimentos</h3>'+ (rows.map(v=>'<details class="panel"><summary>'+E(fmtDate(v.date)+' · '+(v.formulaName||'Atendimento'))+'</summary>'+
 Object.entries(normalizeClinicalAssessment(v.assessment)).map(([k,val],i)=>detail(['Motivo','Sintomas','Histórico','Medicações','Alergias','Exames','Riscos','Plano'][i],val)).join('')+
 (v.ingredients||[]).map(i=>detail('Substância',i.name+' '+i.dose+' '+i.unit)).join('')+
 detail('Tratamento',v.treatmentName)+detail('Posologia',v.posology)+detail('Apresentação',v.presentation)+detail('Horários',v.schedules)+detail('Refeições',v.meals)+detail('Duração',v.duration)+detail('Orientações',v.observations)+detail('Reavaliação',v.followUp)+detail('Exames solicitados',(v.labExamRequest?.exams||[]).join('; '))+
 '</details>').join('')||'<p>Sem atendimentos.</p>')+
 '<h3>Mapas registrados</h3>'+ (maps.map(m=>'<details class="panel"><summary>'+E(MAP_TYPES[m.type].title+' · '+m.records.length+' aferições')+'</summary>'+monitoringChart(m.type,sortedMeasurements(m))+'<div class="monitoring-overflow">'+monitoringTable(m.type,sortedMeasurements(m))+'</div></details>').join('')||'<p>Sem mapas.</p>')+examPanel(p)+'</div>';
}
function patientCard(p){
 const visits=data.visits.filter(v=>v.patientId===p.id).length;
 return `<div class="person-row ${ui.patientId===p.id?'active':''}"><div><strong>${E(p.name)}</strong><br><span>${E(p.phone||'Sem telefone')} · ${visits} atendimento(s)</span></div>
 <div class="patient-row-actions">
 <button type="button" class="btn compact" data-select-patient="${E(p.id)}" aria-label="Editar cadastro de ${E(p.name)}">${I('edit',15)} ${isArchivedPatient(p)?'Consultar':'Editar'}</button>
 <button type="button" class="btn compact" ${isArchivedPatient(p)?'data-reactivate-patient':'data-archive-patient'}="${E(p.id)}">${isArchivedPatient(p)?'Reativar':'Arquivar'}</button>
 <button type="button" class="btn compact danger" data-delete-patient="${E(p.id)}" aria-label="Excluir cadastro de ${E(p.name)}">${I('trash',15)} Excluir</button>
 </div></div>`;
}
function patients(){const p=patient();if(ui.archivedPatients)return pageHeader('Pacientes arquivados','Histórico preservado; reative para retomar o atendimento.','<button class="btn" data-action="active-registry">Pacientes ativos</button>')+
 '<div class="top-panels"><div class="panel"><h3>Buscar no arquivo</h3><div class="field"><input id="patient-filter" value="'+E(ui.search)+'" placeholder="Nome ou telefone"></div><div id="patient-results">'+(filteredPatientRegistry().map(patientCard).join('')||empty('Nenhum paciente arquivado','O arquivo é separado da lista ativa.'))+'</div></div>'+archivedPatientHistory(p)+'</div>';
 return pageHeader('Pacientes','Cadastre informações essenciais e mantenha o histórico associado ao paciente.',`<button class="btn primary" data-action="new-visit">${I('plus')} Novo atendimento</button>`)+`<div class="top-panels"><div class="panel"><div class="panel-title"><h3>Pacientes ativos</h3><button class="btn compact" data-action="archived-registry">Arquivados (${patientRegistry(data,true).length})</button></div><div class="field"><label>Buscar pelo nome ou telefone</label><input id="patient-filter" value="${E(ui.search)}" placeholder="Buscar..." /></div><div class="menu-rows" id="patient-results" style="margin-top:13px">${filteredPatientRegistry().map(patientCard).join('')||empty('Nenhum paciente','Use o formulário para cadastrar.')}</div></div>
<div class="panel"><div class="panel-title"><h3>${p?'Cadastro selecionado':'Novo cadastro'}</h3>${p?`<button class="btn compact" data-action="clear-patient">Novo</button><button class="btn compact" data-action="archive-patient">Arquivar</button><button class="btn compact danger" data-action="delete-patient">Excluir cadastro</button>`:''}</div><form id="patient-form"><div class="form-grid">${field('name','Nome completo',p?.name||'',true)}${field('phone','Telefone',p?.phone||'',false,'tel')}${field('dob','Data de nascimento',p?.dob||'',false,'date')}<div class="field"><label for="patient-sex">Sexo (opcional)</label><select id="patient-sex" name="sex">
<option value="" ${!p?.sex?'selected':''}>Não informado</option>
<option value="Masculino" ${p?.sex==='Masculino'?'selected':''}>Masculino</option>
<option value="Feminino" ${p?.sex==='Feminino'?'selected':''}>Feminino</option>
</select></div>${field('address','Endereço do paciente',p?.address||'')}${field('weight','Peso (kg)',p?.weight||'',false,'number')}${field('height','Altura (cm)',p?.height||'',false,'number')}<div class="field full"><label for="patient-notes">Observações gerais do cadastro (dados fictícios)</label><textarea id="patient-notes" name="notes" placeholder="Informações gerais; a avaliação clínica é preenchida a cada atendimento.">${E(p?.notes||'')}</textarea></div></div><div class="form-actions"><button class="btn primary" type="submit">${I('check')} ${p?'Salvar alterações':'Cadastrar paciente'}</button></div></form>${p?`<div class="form-actions clinical-start"><button class="btn primary" type="button" data-action="new-visit">${I('plus')} Iniciar avaliação clínica</button></div><hr class="divider"><div class="btnrow"><button type="button" class="btn compact" data-patient-map="pressure">Mapa hipertensivo</button><button type="button" class="btn compact" data-patient-map="glucose">Mapa de glicemia</button></div>${patientDocumentPanel(p)}<h3>Atendimentos desse paciente</h3>${data.visits.filter(v=>v.patientId===p.id).map(visitRow).join('')||'<p class="muted small">Ainda não há atendimentos.</p>'}`:''}${examPanel(p)}<div class="notice blue">Somente demonstração com dados fictícios. Nenhum cadastro é importado de outro sistema.</div></div></div>`;}
function patientPhoneDigits(value){
 const digits=String(value).replace(/\D/g,'');
 return /^\s*\+55/.test(value)||(/^55\d{10,11}$/.test(digits))?digits.slice(2):digits;
}
function formatPatientPhone(value){
 const digits=patientPhoneDigits(value);
 if(!/^[1-9]{2}(?:[2-5]\d{7}|9\d{8})$/.test(digits))return '';
 return '('+digits.slice(0,2)+') '+digits.slice(2,-4)+'-'+digits.slice(-4);
}
const patientPhoneHint='Informe o telefone com DDD: 10 dígitos para fixo ou 11 para celular.';
function field(name,label,val='',required=false,type='text'){return `<div class="field"><label for="${name}">${label}${required?' *':''}</label><input id="${name}" name="${name}" type="${type}" ${type==='number'?'step="any"':''} ${name==='phone'?'inputmode="numeric" autocomplete="tel-national" placeholder="DDD e telefone"':''} value="${E(val)}" ${required?'required':''}></div>`;}
function canDeleteVisitDraft(v){return v?.patientId===null&&v.status==='rascunho';}
function deleteVisitDraftButton(v){return canDeleteVisitDraft(v)?`<button type="button" class="btn compact danger" data-delete-visit-draft="${E(v.id)}" aria-label="Excluir rascunho de ${E(v.formulaName||'atendimento')}">${I('trash',15)} Excluir rascunho</button>`: '';}
function deleteVisitDraft(id){
 const v=data.visits.find(x=>x.id===id);if(!canDeleteVisitDraft(v))return;
 if(aiSession.busy){toast("Aguarde a resposta da IA antes de excluir.");return;}
 if(!confirm("Excluir definitivamente este rascunho sem paciente? Nenhum cadastro ou atendimento vinculado será excluído."))return;
 data.visits=data.visits.filter(x=>x.id!==id);
 if(ui.visitId===id)ui.visitId=null;
 if(ui.serviceVisitId===id)ui.serviceVisitId=null;
 persist("delete-visit-draft");render();toast("Rascunho removido. Confirme a sincronização.");
}
function visitRow(v){const p=patientFor(v);return `<div class="listline"><div><strong>${E(p?.name||'Rascunho sem paciente')}</strong><p>${I('calendar',12)} ${fmtDate(v.date)} · ${E(p?.phone||'Sem telefone')} · ${E(v.formulaName||'Rascunho')}</p></div><div class="visit-actions"><button class="btn compact" data-review-visit="${v.id}">Avaliação</button><button class="btn compact" data-open-visit="${v.id}">${v.kind==='industrial'?'Orientação':'Fórmula'} ${I('arrow',14)}</button>${deleteVisitDraftButton(v)}</div></div>`;}
function alertRow(v){const p=patientFor(v),remain=daysUntil(endDate(v));return `<div class="listline"><div><strong>${E(p?.name||'Paciente')}</strong><p>${fmtDate(v.date)} · ${E(p?.phone||'—')} · Término ${fmtDate(endDate(v))}</p><span class="badge warn">${remain<0?'Reavaliação pendente':remain===0?'Termina hoje':remain+' dias restantes'}</span></div><button class="btn compact" data-open-visit="${v.id}">Abrir</button></div>`;}
function pickVisit(){const v=visit();return !v?`<div class="notice blue"><button class="btn primary" data-action="new-formula">Nova formulação</button> ou <button class="btn compact" data-page="formulas">Abrir rascunho salvo</button>.</div>`:'';}
function clinicalField(name,label,value,hint=''){return `<div class="field full"><label for="clinical-${name}">${label}</label><textarea id="clinical-${name}" name="${name}" rows="3" maxlength="5000" ${hint?`placeholder="${E(hint)}"`:''}>${E(value||'')}</textarea></div>`;}
function assessmentPanel(v){
 const a=normalizeClinicalAssessment(v.assessment);
 return `<section class="clinical-assessment panel"><h3>Sintomas e queixas</h3>${visitPatientSelector(v)}
 <form id="assessment-form"><div class="form-grid">${clinicalField('symptoms','Sintomas, duração e evolução',a.symptoms,'Descreva as queixas sem nome, CPF ou telefone para análise científica.')}
 <details class="field full"><summary>Informações complementares (opcionais)</summary>
 ${clinicalField('chiefComplaint','Motivo da consulta e objetivo clínico',a.chiefComplaint)}
 ${clinicalField('clinicalHistory','Histórico e condições clínicas',a.clinicalHistory)}
 ${clinicalField('medications','Medicamentos em uso',a.medications)}
 ${clinicalField('allergies','Alergias e reações adversas',a.allergies)}
 ${clinicalField('labResults','Exames e resultados relevantes',a.labResults)}
 ${clinicalField('riskFactors','Contraindicações, restrições e fatores de risco',a.riskFactors)}
 ${clinicalField('followUpPlan','Conduta planejada e reavaliação',a.followUpPlan)}</details></div>
 ${examSelection(v)}
 <div class="form-actions"><button class="btn" type="submit">Salvar avaliação</button><button class="btn primary" type="submit" value="analyze" ${aiSession.busy?'disabled':''}>Analisar sintomas</button></div>
 <p class="muted small">A análise utiliza a descrição clínica e informações complementares revisadas e anonimizadas. Os dados complementares não bloqueiam cadastro, navegação ou salvamento.</p></form></section>`;
}
async function analyzeAssessment(v){
 const a=normalizeClinicalAssessment(v.assessment);
 const description=[['Sintomas',a.symptoms],['Objetivo',a.chiefComplaint],['Medicamentos',a.medications],['Alergias',a.allergies],['Histórico clínico',a.clinicalHistory],['Riscos',a.riskFactors],['Exames',a.labResults]].filter(([,value])=>value).map(([name,value])=>name+': '+value.slice(0,name==='Sintomas'?600:140)).join('\n').slice(0,1450);
 if((a.symptoms||a.chiefComplaint).trim().length<5){toast('Descreva os sintomas para analisar. A avaliação já está salva.');return;}
 if(!aiSession.ready){toast('Avaliação salva. A IA ainda não está disponível neste endereço.');return;}
 if(aiSession.busy)return;
 v.chat.push({id:uid('msg'),role:'user',text:description,createdAt:new Date().toISOString()});
 persist();render();void sendScientificQuestion(v,description,'auto');
}
function clinicalAssessmentSummary(v){const a=normalizeClinicalAssessment(v.assessment);return `<div class="clinical-summary"><p><strong>Objetivo:</strong> ${E(a.chiefComplaint||'Não informado')}</p><p><strong>Medicamentos:</strong> ${E(a.medications||'Não informado')}</p><p><strong>Alergias:</strong> ${E(a.allergies||'Não informado')}</p><p><strong>Riscos:</strong> ${E(a.riskFactors||'Não informado')}</p><button class="btn compact" type="button" data-page="conversation">Revisar avaliação clínica</button></div>`;}

function renderAnonymousDrafts(){
  const items=Array.isArray(data.anonymousDrafts)?data.anonymousDrafts.filter(d=>activePatientId(d.linkedPatientId)):[];
  if(!items.length)return '';
  return '<section class="panel anonymous-drafts" aria-label="Rascunhos anônimos">'+
    '<h3>Rascunhos de formulações sem cadastro</h3>'+
    '<p class="muted small">Identifique apenas como Caso 01, Caso 02 etc. Não registre nomes ou exames reais neste armazenamento demonstrativo.</p>'+
    items.map(d=>'<div class="draft-list-item"><div><strong>'+E(d.label)+'</strong><p>'+
      E(d.formulaName)+' · '+E(String(d.ingredients?.length||0))+' substância(s)'+
      (d.linkedPatientId?' · já vinculado a cadastro demonstrativo':' · sem paciente')+'</p></div>'+
      '<div class="draft-buttons"><button type="button" class="btn compact" data-open-anon-draft="'+E(d.id)+'">Reabrir na IA</button>'+
      (d.linkedPatientId?'':(activePatients().length?
        '<select aria-label="Vincular a paciente de demonstração" data-draft-patient="'+E(d.id)+'">'+
        '<option value="">Selecionar paciente...</option>'+
        activePatients().map(p=>'<option value="'+E(p.id)+'">'+E(p.name)+'</option>').join('')+
        '</select><button type="button" class="btn compact" data-link-anon-draft="'+E(d.id)+'">Vincular e revisar</button>':
        '<button type="button" class="btn compact" data-page="patients">Cadastrar paciente</button>'))+
      '<button type="button" class="btn compact danger" data-delete-anon-draft="'+E(d.id)+'">Excluir</button></div></div>').join('')+'</section>';
}
function saveAnonymousCase(messageId){
  const message=anonymousResearch.chat.find(m=>m.id===messageId);
  if(!message?.draft){toast('A IA ainda não produziu um rascunho estruturado.');return}
  const count=(data.anonymousDrafts||[]).length+1;
  const label=prompt('Código do rascunho sem nome real (ex.: Caso 01):','Caso '+String(count).padStart(2,'0'));
  if(label===null)return;
  if(!/^Caso(?:\s|-)[0-9]{1,6}(?:-[A-Z])?$/i.test(String(label).trim())){
    toast('Use um código como Caso 01, sem nome ou identificação de paciente.');return
  }
  const d=createAnonymousFormulaDraft(data,message.draft,label,message.sources);
  if(!d){toast('Não foi possível salvar a proposta.');return}
  anonymousResearch.currentDraftId=d.id;
  persist();render();
  toast('Rascunho anônimo salvo para continuar ou vincular depois.');
}
function openAnonymousCase(draftId){
  const draft=(data.anonymousDrafts||[]).find(d=>d.id===draftId);
  if(!draft)return;
  anonymousResearch.currentDraftId=draft.id;
  ui.visitId=null;
  const details=[
    'Rascunho salvo: '+draft.label,
    'Formulação: '+draft.formulaName,
    ...draft.ingredients.map(x=>'• '+x.name+' '+x.dose+' '+x.unit+' ['+x.role+']'),
    'Posologia registrada: '+(draft.posology||'a definir'),
    'Duração prevista: '+(draft.duration||'a definir')+' dias',
    'Revisão profissional ainda necessária.'
  ].join('\n');
  anonymousResearch.chat=[{id:uid('msg'),role:'assistant',text:details,sources:draft.sources||[]}];
  setPage('conversation');
}
function linkAnonymousCase(draftId){
  const select=document.querySelector('[data-draft-patient="'+draftId+'"]');
  const patientId=select?.value;
  if(!patientId){toast('Selecione primeiro um paciente cadastrado.');return}
  if(!confirm('Vincular este rascunho ao cadastro demonstrativo selecionado? A revisão profissional continuará obrigatória.'))return;
  const v=linkAnonymousDraftToPatient(data,draftId,patientId);
  if(!v){toast('Não foi possível vincular o rascunho.');return}
  useVisit(v);
  persist();setPage('editor');
}
function deleteAnonymousCase(draftId){
  const record=(data.anonymousDrafts||[]).find(d=>d.id===draftId);
  if(!record)return;
  if(!confirm('Excluir definitivamente o rascunho '+record.label+'? Esta ação não apaga atendimentos já vinculados.'))return;
  data.anonymousDrafts=data.anonymousDrafts.filter(d=>d.id!==draftId);
  if(anonymousResearch.currentDraftId===draftId)anonymousResearch.currentDraftId=null;
  persist();render();
}
function changePatientArchive(archived,patientId=ui.patientId){
 const p=data.patients.find(x=>x.id===patientId);if(!p||isArchivedPatient(p)===archived)return;
 if(aiSession.busy){toast('Aguarde a resposta da IA antes de arquivar ou reativar.');return;}
 if(!confirm(archived?'Arquivar '+p.name+'? O histórico será preservado.':'Reativar '+p.name+'?'))return;
 if(!setPatientArchived(data,p.id,archived))return;
 ui.patientId=null;ui.visitId=null;ui.mapId=null;ui.mapPatientId=null;ui.serviceVisitId=null;
 examSession.patientId=null;examSession.items=[];ui.search='';
 persist(archived?'archive':'reactivate');render();
 toast(archived?'Paciente arquivado. Confirme a sincronização.':'Paciente reativado. Confirme a sincronização.');
}
function deleteSelectedPatient(patientId=ui.patientId){
  const p=data.patients.find(x=>x.id===patientId);
  if(!p)return;
  if(aiSession.busy){toast('Aguarde a resposta da IA antes de excluir.');return;}
  const count=data.visits.filter(v=>v.patientId===p.id).length;
  const mapCount=(data.monitoringCases||[]).filter(m=>m.patientId===p.id).length;
  if(!confirm('Confirma excluir o cadastro de '+p.name+' e '+count+' atendimento(s) e '+mapCount+' mapa(s) associado(s)? A exclusão remove esses registros da base ativa, mas cópias de recuperação, conversas científicas independentes e PDFs baixados podem permanecer. Use apenas quando permitido pelas obrigações de guarda; prefira arquivar.'))return;
  const result=deletePatientRecord(data,p.id);
  if(!result.deleted)return;
  data.anonymousDrafts=(data.anonymousDrafts||[]).filter(d=>d.linkedPatientId!==p.id);
  if(ui.patientId===p.id)ui.patientId=null;
  if(ui.mapPatientId===p.id){ui.mapId=null;ui.mapPatientId=null;}
  if(ui.visitId&&!data.visits.some(v=>v.id===ui.visitId))ui.visitId=null;
  if(examSession.patientId===p.id){examSession.patientId=null;examSession.items=[];}
  persist('delete');render();toast('Exclusão solicitada. Confirme a sincronização do prontuário.');
}

function scientificOnly(){
 const online=aiSession.ready;
 const history=anonymousResearch.chat.map(m=>{
  const who=m.role==='assistant'?'CLINFORMULAS':'FARMACÊUTICO';
  const sources=Array.isArray(m.sources)?m.sources.filter(allowedScientificReference):[];
  const citations=sources.length?
    '<details class="chat-sources"><summary>Fontes científicas ('+sources.length+')</summary>'+
    sources.map(ref=>'<a target="_blank" rel="noopener noreferrer" href="'+E(ref.url)+'">'+
      E(ref.title||'Referência')+'</a>').join('')+'</details>':'';
  const actionable=m.role==='assistant'&&m.draft&&
    ['draft','preliminary_draft'].includes(m.draft.decision)&&
    Array.isArray(m.draft.ingredients)&&m.draft.ingredients.length&&
    m.draft.ingredients.every(x=>x.dose_supported)&&
    !(m.draft.red_flags||[]).length?
    '<button type="button" class="btn primary compact" data-fast-recipe="'+E(m.id)+
      '">Revisar e preparar receituário</button>':'';
  return '<article class="chat-bubble '+(m.role==='assistant'?'assistant':'user')+
   '"><div class="chat-label">'+who+'</div><div class="chat-text">'+
    E(m.text)+'</div>'+citations+actionable+'</article>';
 }).join('');
 return '<section class="research-page">'+
  pageHeader('Conversa Inteligente','Pesquisa e proposta magistral em uma conversa contínua.')+
  '<div class="panel research-panel">'+
   '<div class="research-title"><h3>Conversa clínica</h3>'+
    '<span class="research-indicator '+(online?'connected':'offline')+'">'+
    (online?'IA científica conectada':'Serviço indisponível')+'</span></div>'+
   '<div class="research-thread">'+
    '<div class="research-history" id="research-history" role="log" aria-live="polite">'+
      (history||'<p class="research-welcome">Descreva o objetivo terapêutico e os dados clínicos disponíveis, sem identificar o paciente. A IA buscará evidências e apresentará propostas para revisão quando possível.</p>')+
      (aiSession.busy?'<p class="research-thinking" role="status">Consultando fontes científicas...</p>':'')+
    '</div>'+
    '<form id="research-form" class="chat-input research-input">'+
      '<textarea name="message" maxlength="2500" rows="3" required aria-label="Mensagem para ClinFormulas" placeholder="Descreva o caso ou peça ajustes na formulação..."></textarea>'+
      '<button type="submit" class="btn primary" '+(aiSession.busy?'disabled':'')+
        ' aria-label="Enviar mensagem">'+(aiSession.busy?'Analisando...':I('send'))+'</button>'+
    '</form>'+
   '</div>'+
   (quickRecipe.messageId?
  '<form id="quick-recipe-form" class="quick-recipe-form">'+
    '<strong>Preparar receituário — identificação do paciente</strong>'+
    '<p>Dados usados apenas no prontuário privado; a fórmula será aberta no editor para sua revisão.</p>'+
    (activePatients().length?'<label>Paciente já cadastrado<select name="selectedPatient"><option value="">Novo paciente</option>'+
      activePatients().map(p=>'<option value="'+E(p.id)+'">'+E(p.name)+'</option>').join('')+
      '</select></label>':'')+
    '<label>Nome completo (para novo cadastro)<input name="patientName" autocomplete="off" placeholder="Nome do paciente"></label>'+
    '<label>Telefone (para novo cadastro)<input name="patientPhone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="DDD e telefone"></label>'+
    '<button class="btn primary" type="submit">Abrir formulação no Studio Magistral</button>'+
    '<button class="btn subtle" type="button" data-cancel-fast-recipe="1">Cancelar</button>'+
   '</form>':'')+
 '<div class="research-actions">'+
    '<button type="button" class="btn compact subtle" data-reset-research="1">Nova conversa</button>'+
    '<button type="button" class="btn compact subtle" data-page="patients">Atendimento e receituário</button>'+
   '</div>'+
   '<p class="research-privacy">Exames e histórico clínico são avaliados conforme a indicação. As propostas exigem conferência farmacêutica antes da emissão.</p>'+
  '</div>'+renderAnonymousDrafts()+
  '<details class="research-visits"><summary>Atendimentos e formulações (opcional)</summary>'+
    pickVisit()+'</details></section>';
}
function conversation(){const v=visit();if(!v)return scientificOnly();const p=patientFor(v);return pageHeader('Conversa Inteligente',`Paciente: ${E(p?.name||'—')} · Atendimento em ${fmtDate(v.date)}`,`<button class="btn primary" data-page="editor">${I('edit')} Abrir Studio Magistral</button>`)+assessmentPanel(v)+`<div class="cols-2"><div class="panel"><div class="chat-shell clinical-chat"><div class="chat-bubble assistant"><div class="chat-label">ASSISTENTE CLINFORMULAS</div>Descreva os sintomas ou o objetivo clínico para iniciar. A ficha e os exames podem ser preenchidos depois. ${aiSession.ready?'O serviço científico está conectado. Utilize apenas questões clínicas anônimas. As fontes recuperadas precisam de revisão farmacêutica. O Consensus pode complementar o PubMed quando necessário, se disponível.':'A integração com IA científica ainda não foi conectada nesta versão. Você pode criar e revisar a formulação manualmente no Studio Magistral.'}</div>${(v.chat||[]).map(m=>`<div class="chat-bubble ${m.role==='assistant'?'assistant':'user'}"><div class="chat-label">${m.role==='assistant'?'CLINFORMULAS — REVISÃO FARMACÊUTICA OBRIGATÓRIA':'FARMACÊUTICO'}</div><div class="chat-text">${E(m.text)}</div>${m.role==='assistant'&&Array.isArray(m.sources)&&m.sources.length?`<div class="chat-sources"><strong>Fontes científicas recuperadas:</strong>${m.sources.map(src=>`<a href="${E(src.url)}" target="_blank" rel="noopener noreferrer">${E(src.title||'Artigo PubMed')} — ${E(src.date||'')}</a>`).join('')}</div>`:''}${['draft','preliminary_draft'].includes(m.draft?.decision)&&m.draft?.ingredients?.length&&m.draft.ingredients.every(x=>x.dose_supported)&&!(m.draft.red_flags||[]).length?`<button type="button" class="btn compact" data-import-draft="${E(m.id)}">Levar proposta ao Studio Magistral (rascunho)</button>`:''}</div>`).join('')}<form class="chat-input" id="chat-form"><textarea name="message" required maxlength="2500" placeholder="${aiSession.ready?'Ex.: cansaço, fadiga e indisposição. Escreva sem nome, CPF ou prontuário.':'Descreva objetivos fictícios; servidor científico ainda não conectado...'}"></textarea><button class="btn primary" type="submit" ${aiSession.busy?'disabled':''} aria-label="${aiSession.ready?'Consultar IA e PubMed':'Registrar observação'}">${aiSession.busy?'Analisando...':I('send')}</button></form></div></div>
<div class="panel"><h3>Atendimento atual</h3><div class="info-columns"><div class="stat"><b>${v.ingredients.length}</b><span>Substâncias</span></div><div class="stat"><b>${Number(v.duration)||'—'}</b><span>Dias</span></div><div class="stat"><b>${(v.revisions||[]).length}</b><span>Versões</span></div></div><div class="accent-band" style="margin-top:16px"><strong>Motor / Coadjuvante</strong><p class="muted small" style="margin:7px 0 0">A função clínica, alvo sintomático e evidências ficarão aqui e no editor — nunca no PDF da receita.</p></div><div class="notice">As propostas são rascunhos para revisão farmacêutica, com doses e substâncias respaldadas pelas fontes disponíveis.</div><div class="btnrow"><button class="btn primary" data-page="editor">${I('plus')} Criar formulação</button><button class="btn" data-action="orientation-from-visit">Orientação / industrializado</button><button class="btn" data-page="science">${I('science')} Fontes</button></div></div></div>`;}
function editor(){const v=visit();if(!v)return pageHeader('Studio Magistral','Editor de formulação com revisão profissional.')+pickVisit();const p=patientFor(v);const reviewNotice=v.aiDraftPendingReview?'<div class="notice blue"><strong>Rascunho importado da IA — revisão farmacêutica pendente.</strong><p>Confira composição, doses, interações, contraindicações, horários e quantidade antes de emitir qualquer documento.</p><button type="button" class="btn primary" data-action="confirm-ai-review">Confirmar revisão clínica concluída</button></div>':'';return reviewNotice+pageHeader('Studio Magistral',`${E(p?.name||'—')} · ${fmtDate(v.date)}`,`<div class="btnrow"><button class="btn subtle" data-page="conversation">${I('sparkles')} Voltar à conversa</button><button class="btn subtle" data-page="simulator">${I('compare')} Comparar versões</button></div>`)+visitPatientSelector(v)+`<div class="cols-2"><div class="panel"><h3>Composição magistral</h3><form id="formula-form"><div class="form-grid">${field('formulaName','Nome da formulação',v.formulaName||'')}${field('presentation','Forma farmacêutica',v.presentation||'')}${field('quantity','Quantidade para manipular',v.quantity||'')}${field('route','Via de administração',v.route||'')}${field('posology','Posologia',v.posology||'')} ${field('schedules','Horários',v.schedules||'')}${field('meals','Relação com refeições',v.meals||'')}${field('duration','Duração do tratamento (dias)',v.duration??'',false,'number')}${field('date','Data do atendimento',v.date||yyyyMmDd(),false,'date')}${field('startDate','Data efetiva de início',v.startDate||v.date,false,'date')}<div class="field full"><label>Orientações adicionais (aparecem na receita)</label><textarea name="observations">${E(v.observations||'')}</textarea></div></div><hr class="divider"/><div class="panel-title"><h3>Substâncias e concentração</h3><button type="button" class="btn compact" data-action="add-ingredient">${I('plus')} Adicionar</button></div><div class="ingredients">${v.ingredients.length?v.ingredients.map(ingredientRow).join(''):empty('Fórmula vazia','Adicione ingredientes para começar.','science')}</div><div class="form-actions"><button type="submit" class="btn primary">${I('check')} Salvar formulação</button></div></form></div>
<div class="panel"><h3>Revisão clínica interna</h3>${clinicalAssessmentSummary(v)}<p class="muted small">Motor, coadjuvante, função por sintoma, riscos e evidências são campos internos e não entram no PDF.</p>${v.ingredients.length?v.ingredients.map(ing=>`<div class="source"><div class="row-between"><strong>${E(ing.name||'Ingrediente')}</strong><span class="badge">${E(ing.role||'Não classificado')}</span></div><p>${E(ing.target||'Alvo clínico ainda não informado.')}</p><p class="muted">${E(ing.evidence||'Evidência não registrada/validada.')}</p></div>`).join(''):empty('Sem análise','Cadastre os componentes e suas justificativas.')}<hr class="divider"/><h3>Protocolo complementar (opcional)</h3><div class="field"><label>Atividade física e hábitos alimentares — texto educativo</label><textarea id="protocol-text" rows="5" placeholder="Intensidade progressiva, preferências, alimentação saudável...">${E(v.protocol||'')}</textarea></div><button class="btn compact" data-action="save-protocol" style="margin-top:9px">Salvar protocolo</button><div class="notice blue">O PDF mantém apenas informações do paciente e prescrição; a análise MOTOR/COADJUVANTE é interna.</div></div></div>`;}
const MAP_TYPES={
 pressure:{title:'Mapa hipertensivo',unit:'mmHg',source:'https://www.gov.br/conitec/pt-br/midias/protocolos/2026/pcdt-resumido/pcdt-resumido-da-hipertensao-arterial-sistemica',note:'Registro seriado de aferições. Não equivale à MAPA de 24 h ou MRPA protocolizada.'},
 glucose:{title:'Mapa de glicemia capilar',unit:'mg/dL',source:'https://www.gov.br/conitec/pt-br/midias/protocolos/2026/pcdt-diabete-melito-tipo-2',note:'Registro de testes rápidos capilares. Não confirma diagnóstico isoladamente; metas dependem do paciente e do contexto da medição.'}
};
const MEDICATION_ADHERENCE=['Não informado','Tomou','Não tomou','Não se aplica'];
const MEDICATION_USE=['Não informado','Sim','Não'];
const selectClinical=(name,label,values)=>'<div class="field"><label for="'+E(name)+'">'+E(label)+'</label><select name="'+E(name)+'" id="'+E(name)+'">'+values.map(v=>'<option value="'+E(v)+'">'+E(v)+'</option>').join('')+'</select></div>';
const safeChoice=(v,allowed)=>allowed.includes(v)?v:allowed[0];
const usageSummary=r=>['Ansiedade: '+safeChoice(r.anxietyMedication,MEDICATION_USE),'Depressão: '+safeChoice(r.depressionMedication,MEDICATION_USE),'Outras: '+safeChoice(r.medicationUse,MEDICATION_USE)].join(' · ');
const GLUCOSE_CONTEXTS=['Não informado','Jejum','Antes de refeição','Após refeição','Casual','Ao deitar','Madrugada'];
function mapCases(type){return (data.monitoringCases||[]).filter(c=>c.type===type&&activePatientId(c.patientId));}
function activeMap(type){return mapCases(type).find(c=>c.id===ui.mapId)||null;}
function mapCaseLabel(c){return (data.patients.find(p=>p.id===c.patientId)?.name||'Sem paciente')+' · '+fmtDate(c.createdAt.slice(0,10))+' · '+c.records.length+' aferição(ões) · '+(c.closedAt?'Encerrado':'Em aberto')+' · '+c.id.slice(-6);}
function newMonitoringCase(type){
 if(!MAP_TYPES[type])return;
 if(!activePatientId(ui.mapPatientId))ui.mapPatientId=null;
 const m={id:uid('map'),type,patientId:ui.mapPatientId||null,createdAt:new Date().toISOString(),records:[]};
 (data.monitoringCases??=[]).push(m);ui.mapId=m.id;persist();render();
}
function linkMonitoringPatient(value){
 const m=activeMap(ui.page);if(!m||m.closedAt)return;
 const pid=value||null;if(pid&&!activePatients().some(p=>p.id===pid))return;
 if(m.records.length&&m.patientId!==pid&&!confirm('Confirme que todas as aferições deste mapa pertencem exclusivamente ao paciente selecionado.')){render();return;}
 m.patientId=pid;ui.mapPatientId=pid;persist();render();
}
function measurementAlert(type,r){
 if(type==='pressure'&&(r.systolic>=180||r.diastolic>=120))return 'PA muito elevada. Avalie prontamente, confirme a técnica e repita se seguro. Sinais de lesão aguda ou sintomas graves exigem emergência; não aguarde outra aferição.';
 if(type==='glucose'&&r.glucose<54)return 'Glicemia muito baixa. Avalie e intervenha imediatamente conforme protocolo; alteração de consciência ou convulsão exige emergência.';
 if(type==='glucose'&&r.glucose<70)return 'Glicemia baixa. Avalie e intervenha conforme protocolo; reavalie a medida.';
 if(type==='glucose'&&r.glucose>=250)return 'Glicemia muito elevada. Avalie prontamente sintomas, contexto e necessidade de encaminhamento; sinais de descompensação exigem emergência.';
 return '';
}
function numericMeasurement(value,min,max){const raw=String(value??'').trim();if(!/^\d+$/.test(raw))return null;const n=Number(raw);return Number.isInteger(n)&&n>=min&&n<=max?n:null;}
function normalizeMeasurement(type,val){
 if(!parseISODate(val.date)||val.date>yyyyMmDd()||!/^([01]\d|2[0-3]):[0-5]\d$/.test(val.time||''))return null;
 const record={id:uid('med'),date:val.date,time:val.time,notes:String(val.notes||'').trim().slice(0,500),
  medicationUse:safeChoice(val.medicationUse,MEDICATION_USE),medicationNames:String(val.medicationNames||'').trim().slice(0,1000)};
 if(type==='glucose')record.glucoseMedicationAdherence=safeChoice(val.glucoseMedicationAdherence,MEDICATION_ADHERENCE);
 if(type==='pressure'){
  record.antihypertensiveAdherence=safeChoice(val.antihypertensiveAdherence,MEDICATION_ADHERENCE);
  record.controlledMedication=safeChoice(val.controlledMedication,MEDICATION_USE);
  record.anxietyMedication=safeChoice(val.anxietyMedication,MEDICATION_USE);
  record.depressionMedication=safeChoice(val.depressionMedication,MEDICATION_USE);
  record.systolic=numericMeasurement(val.systolic,1,350);
  record.diastolic=numericMeasurement(val.diastolic,1,250);
  record.pulse=String(val.pulse||'').trim()?numericMeasurement(val.pulse,1,300):null;
  if(record.systolic===null||record.diastolic===null||record.systolic<=record.diastolic||(String(val.pulse||'').trim()&&record.pulse===null))return null;
 }else if(type==='glucose'){
  record.glucose=numericMeasurement(val.glucose,1,1000);
  record.context=GLUCOSE_CONTEXTS.includes(val.context)?val.context:'Não informado';
  record.minutesAfterMeal=record.context==='Após refeição'&&String(val.minutesAfterMeal||'').trim()?numericMeasurement(val.minutesAfterMeal,1,1440):null;
  if(record.glucose===null||(record.context==='Após refeição'&&String(val.minutesAfterMeal||'').trim()&&record.minutesAfterMeal===null))return null;
 }else return null;
 return record;
}
function saveMonitoring(form){
 const type=ui.page;
 const values=trimForm(readForm(form));
 const record=normalizeMeasurement(type,values);
 if(!record){toast('Confira a data, horário e valores numéricos da aferição.');return;}
 let m=activeMap(type);
 if(m?.closedAt){toast('Mapa encerrado. Crie um novo para continuar.');return;}
 if(!m){
  m={id:uid('map'),type,patientId:ui.mapPatientId||null,createdAt:new Date().toISOString(),records:[]};
  (data.monitoringCases??=[]).push(m);ui.mapId=m.id;
 }
 m.records.push(record);persist();render();
 toast(measurementAlert(type,record)||'Aferição registrada. Confirme a sincronização.');
}
function sortedMeasurements(m){return [...(m?.records||[])].sort((a,b)=>(a.date+'T'+a.time).localeCompare(b.date+'T'+b.time));}
function average(records,key){const ns=records.map(r=>r[key]).filter(Number.isFinite);return ns.length?(ns.reduce((a,b)=>a+b,0)/ns.length).toFixed(1).replace('.',','):'—';}
const PRESSURE_PERIODS=['Manhã','Tarde','Noite / madrugada'];
function pressurePeriod(time){const h=Number(String(time||'').slice(0,2));return h>=5&&h<12?PRESSURE_PERIODS[0]:h>=12&&h<18?PRESSURE_PERIODS[1]:PRESSURE_PERIODS[2];}
function pressureDaySummary(rows){
 const today=rows.filter(r=>r.date===yyyyMmDd());
 return '<div class="pressure-periods">'+PRESSURE_PERIODS.map(period=>{const n=today.filter(r=>pressurePeriod(r.time)===period).length;return '<div><strong>'+E(period)+'</strong><span>'+ (n?n+' aferição(ões)':'Sem registro hoje')+'</span></div>';}).join('')+'</div><p class="muted small">Manhã: 05h–11h59; tarde: 12h–17h59; noite/madrugada: 18h–04h59. Horário livre.</p>';
}
function monitoringTable(type,rows){
 const isPA=type==='pressure';
 const header=isPA?['Data / período','Hora','PAS','PAD','FC (bpm)','Anti-hipertensivo','Uso de medicamentos','Observações']:['Data','Hora','Glicemia (mg/dL)','Contexto','Medicações e observações'];
 const lines=rows.map(r=>r?.blankPeriod?[r.blankPeriod,...header.slice(1).map(()=> '')]:r?[
 fmtDate(r.date)+(isPA?' · '+pressurePeriod(r.time):''),r.time,...(isPA?[r.systolic,r.diastolic,r.pulse??'—',safeChoice(r.antihypertensiveAdherence,MEDICATION_ADHERENCE),usageSummary(r)]:[r.glucose,r.context+(r.minutesAfterMeal?' ('+r.minutesAfterMeal+' min)':'')]),
 [!isPA?('Uso de medicamentos: '+safeChoice(r.medicationUse,MEDICATION_USE)+' · Adesão: '+safeChoice(r.glucoseMedicationAdherence,MEDICATION_ADHERENCE)):'',r.medicationNames?'Medicações: '+r.medicationNames:'',type==='pressure'&&[r.anxietyMedication,r.depressionMedication,r.medicationUse].some(v=>v&&v!=='Não informado')?usageSummary(r):'',r.notes,measurementAlert(type,r)].filter(Boolean).join(' | ')
 ]:header.map(()=> ''));
 return '<table class="print-table measurement-table"><thead><tr>'+header.map(x=>'<th>'+E(x)+'</th>').join('')+'</tr></thead><tbody>'+lines.map(row=>'<tr>'+row.map(x=>'<td>'+E(x||' ')+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}
const GLUCOSE_COLORS={'Não informado':'#64748b','Jejum':'#1559a7','Antes de refeição':'#087f5b','Após refeição':'#7b32ad','Casual':'#b45309','Ao deitar':'#a11a64','Madrugada':'#334155'};
const ADHERENCE_COLORS={'Tomou':'#16803d','Não tomou':'#b91c1c','Não informado':'#64748b','Não se aplica':'#fff'};
function monitoringChart(type,records){
 if(!records.length)return '';
 const displayed=records.slice(-30),pressure=type==='pressure',keys=pressure?['systolic','diastolic']:['glucose'];
 const values=displayed.flatMap(r=>keys.map(k=>r[k]));
 const min=Math.max(0,Math.min(...values)-10),max=Math.max(min+20,Math.max(...values)+10);
 const x=i=>45+(displayed.length===1?142:i*284/(displayed.length-1)), y=v=>150-(v-min)*126/(max-min);
 const dot=(cx,cy,fill,r=3.8,stroke=fill)=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.2"/>';
 const label=(x,y,str,size=11)=>'<text x="'+x+'" y="'+y+'" font-family="Arial,sans-serif" font-size="'+size+'" fill="#16324b">'+E(str)+'</text>';
 const legend=(x,y,color,str,stroke=color)=>dot(x,y-4,color,4.4,stroke)+label(x+11,y,str,11);
 const series=keys.map((k,j)=>{
  const color=pressure?(j?'#b45309':'#1559a7'):'#1559a7';
  return '<polyline points="'+displayed.map((r,i)=>x(i)+','+y(r[k])).join(' ')+'" stroke="'+color+'" stroke-width="2.4" fill="none"/>'+
    displayed.map((r,i)=>dot(x(i),y(r[k]),pressure?color:GLUCOSE_COLORS[r.context]||GLUCOSE_COLORS['Não informado'])).join('');
 }).join('');
 let footer='',height=pressure?267:243;
 if(pressure){
  footer=displayed.map((r,i)=>{const a=safeChoice(r.antihypertensiveAdherence,MEDICATION_ADHERENCE);return dot(x(i),174,ADHERENCE_COLORS[a],3.5,a==='Não se aplica'?'#64748b':ADHERENCE_COLORS[a]);}).join('')+
    label(45,188,'Adesão antes da aferição (marcadores abaixo do eixo)',10)+
    legend(48,209,'#1559a7','PAS — sistólica')+legend(191,209,'#b45309','PAD — diastólica')+
    legend(48,229,ADHERENCE_COLORS['Tomou'],'Tomou')+legend(191,229,ADHERENCE_COLORS['Não tomou'],'Não tomou')+
    legend(48,249,ADHERENCE_COLORS['Não informado'],'Não informado')+legend(191,249,'#fff','Não se aplica','#64748b');
 }else{
  const contexts=[...new Set(displayed.map(r=>GLUCOSE_CONTEXTS.includes(r.context)?r.context:'Não informado'))];
  footer=label(45,190,'Linha azul: evolução da glicemia · Pontos: condição',10)+contexts.map((c,i)=>legend(i%2?191:48,210+Math.floor(i/2)*18,GLUCOSE_COLORS[c],c)).join('');
  height=216+Math.floor((contexts.length-1)/2)*18;
 }
 const dates=displayed.length===1?'<text x="187" y="164" text-anchor="middle" font-size="10" fill="#16324b">'+E(fmtDate(displayed[0].date))+'</text>':
 '<text x="45" y="164" font-size="10" fill="#16324b">'+E(fmtDate(displayed[0].date))+'</text><text x="329" y="164" text-anchor="end" font-size="10" fill="#16324b">'+E(fmtDate(displayed.at(-1).date))+'</text>';
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="345" height="'+height+'" viewBox="0 0 345 '+height+'"><rect width="345" height="'+height+'" fill="white"/><path d="M43 22V150H329" stroke="#64748b" fill="none"/>'+
 [min,Math.round((min+max)/2),max].map(v=>'<path d="M43 '+y(v)+'H329" stroke="#d8e3ec"/><text x="38" y="'+(y(v)+4)+'" text-anchor="end" font-family="Arial,sans-serif" font-size="10" fill="#173650">'+v+'</text>').join('')+
 series+dates+footer+'</svg>';
 // Imagem SVG autocontida: preserva linhas e legendas no PDF rasterizado existente.
 return '<figure class="measurement-chart"><figcaption>'+displayed.length+' aferições · '+MAP_TYPES[type].unit+'</figcaption><img width="345" height="'+height+'" src="data:image/svg+xml,'+encodeURIComponent(svg)+'" alt="'+(pressure?'Gráfico colorido da pressão sistólica e diastólica, com marcadores de adesão ao anti-hipertensivo.':'Gráfico colorido da glicemia por condição da aferição.')+'"><p>Ordem cronológica, sem escala temporal. Cores identificam séries e contexto, não diagnóstico ou controle clínico.</p></figure>';
}
function monitorStats(type,rows){
 if(!rows.length)return '';
 return type==='pressure'?'Média descritiva: '+average(rows,'systolic')+' / '+average(rows,'diastolic')+' mmHg · '+rows.length+' aferições':rows.length+' aferições · '+GLUCOSE_CONTEXTS.map(ctx=>{const r=rows.filter(x=>x.context===ctx);return r.length?ctx+': '+average(r,'glucose')+' mg/dL (n='+r.length+')':'';}).filter(Boolean).join(' · ');
}
function monitoringMedicationFields(){
 return '<section class="medication-entry full" id="medication-entry" hidden><h3>Medicações em uso</h3><div class="field"><label for="medication-names">Nome e concentração (opcional)</label><textarea id="medication-names" name="medicationNames" rows="3" maxlength="1000" placeholder="Uma medicação por linha"></textarea></div><div class="btnrow medication-photo-actions"><label class="btn" for="medication-camera">Tirar foto</label><input id="medication-camera" class="medication-photo-input" type="file" accept="image/*" capture="environment" data-medication-photo><label class="btn" for="medication-gallery">Escolher foto</label><input id="medication-gallery" class="medication-photo-input" type="file" accept="image/*" data-medication-photo></div><p class="small muted">Fotografe somente a embalagem, sem dados de pacientes. A Gemma 4 analisa a imagem na Cloudflare; confira nome e concentração antes de salvar.</p><p class="small" id="medication-ocr-status" role="status"></p><div id="medication-ocr-review" hidden><div class="field"><label for="medication-ocr-text">Medicamentos identificados — revise antes de usar</label><textarea id="medication-ocr-text" rows="4" maxlength="1000"></textarea></div><button class="btn" type="button" data-action="use-medication-ocr">Usar texto revisado</button></div></section>';
}
function medicationDetailsVisible(values){
 return ['medicationUse','controlledMedication','anxietyMedication','depressionMedication'].some(k=>values[k]==='Sim')||
 ['antihypertensiveAdherence','glucoseMedicationAdherence'].some(k=>['Tomou','Não tomou'].includes(values[k]));
}
function updateMonitoringMedicationFields(form){
 const section=form?.querySelector('#medication-entry');if(!section)return;
 const names=form.querySelector('#medication-names');
 section.hidden=!medicationDetailsVisible(readForm(form))&&!names.value.trim();
}
async function medicationPhotoCanvas(file){
 if(!file||file.size>15*1024*1024||!file.type.startsWith('image/'))throw Error('Imagem inválida');
 const url=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});
 const img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url;});
 if(!img.naturalWidth||!img.naturalHeight||img.naturalWidth*img.naturalHeight>65000000)throw Error('Imagem inválida');
 const scale=Math.min(1,1500/Math.max(img.naturalWidth,img.naturalHeight));
 const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale));
 const context=c.getContext('2d');context.fillStyle='#fff';context.fillRect(0,0,c.width,c.height);context.drawImage(img,0,0,c.width,c.height);return c;
}
function medicationVisionError(result,status){
 const messages={invalid_image:'Foto não aceita pelo servidor.',budget_unavailable:'Controle de franquia indisponível.',model_unavailable:'Modelo visual não configurado.',daily_limit:'Limite diário de reconhecimento alcançado.',quota_or_capacity:'Franquia ou capacidade da IA visual temporariamente indisponível.',invalid_response:'A IA retornou um formato inválido.',response_truncated:'A resposta da IA foi interrompida.',provider_error:'O serviço de IA visual recusou ou não concluiu a análise.',origin_denied:'Sessão ou origem não autorizada.'};
 const code=typeof result?.code==='string'?result.code:'';
 const provider=/^\d{4}$/.test(String(result?.providerCode||''))?' / CF '+result.providerCode:'';
 return (Object.hasOwn(messages,code)?messages[code]:'Não foi possível reconhecer a foto.')+' (HTTP '+status+(Object.hasOwn(messages,code)?' / '+code:'')+provider+'). Digite o nome e registre normalmente.';
}
async function recognizeMedicationPhoto(form,file){
 const status=form.querySelector('#medication-ocr-status'),review=form.querySelector('#medication-ocr-review');
 if(form.dataset.ocrBusy==='yes')return;
 if(!review.hidden){status.textContent='Confirme ou apague o texto da foto anterior antes de fotografar outro medicamento.';return;}
 if(!clinicalCloudMode){status.textContent='A IA visual funciona somente no ClinFormulas protegido. Você pode digitar o nome.';return;}
 form.dataset.ocrBusy='yes';status.textContent='Preparando foto da embalagem…';
 let canvas,timeout,stage='imagem';const controller=new AbortController();
 try{
  canvas=await medicationPhotoCanvas(file);
  if(!form.isConnected)return;
  // Re-encode to remove EXIF and limit the image size sent to the model.
  let image=canvas.toDataURL('image/jpeg',.82);
  if(image.length>950000)image=canvas.toDataURL('image/jpeg',.62);
  if(image.length>950000)throw Error('Imagem muito grande');
  if(!confirm('Enviar somente a embalagem à Gemma 4 (Cloudflare)? Confira que não há rosto, receita, etiqueta de dispensação ou identificação do paciente. Se preferir, digite a medicação.')){status.textContent='Envio cancelado. Você pode digitar a medicação.';return;}
  status.textContent='Gemma 4 está identificando nome e concentração…';
  timeout=setTimeout(()=>controller.abort(),45000);
  stage='rede';const response=await fetch('/api/medications/recognize',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json','accept':'application/json'},body:JSON.stringify({image}),signal:controller.signal});
  stage='resposta';const result=await response.json().catch(()=>null);
  if(!form.isConnected)return;
  if(!response.ok||!result?.ok){
   status.textContent=medicationVisionError(result,response.status);
   return;
  }
  if(result.model!=='@cf/google/gemma-4-26b-a4b-it'||!result.requiresProfessionalReview||typeof result.text!=='string'||result.text.length>1000)throw Error('Resposta inválida');
  if(!result.text.trim()){status.textContent='Nenhuma medicação legível. Tente outra foto ou digite o nome.';return;}
  form.querySelector('#medication-ocr-text').value=result.text;review.hidden=false;
  status.textContent='Reconhecido pela Gemma 4. Confira o nome e a concentração diretamente na embalagem.';
 }catch(_){if(form.isConnected)status.textContent=(controller.signal.aborted?'Tempo de resposta da IA excedido.':stage==='imagem'?'Não foi possível preparar a foto.':stage==='rede'?'Falha na comunicação com o servidor.':'Resposta da IA não reconhecida.')+' Digite o nome e registre normalmente.';}
 finally{clearTimeout(timeout);if(canvas){canvas.width=0;canvas.height=0;}form.dataset.ocrBusy='no';}
}
function confirmMedicationOCR(form){
 const field=form?.querySelector('#medication-names'),review=form?.querySelector('#medication-ocr-review'),text=form?.querySelector('#medication-ocr-text');
 if(!field||!review||review.hidden||!text)return;
 const value=text.value.trim();if(!value){review.hidden=true;return;}
 const combined=[field.value.trim(),value].filter(Boolean).join('\n');
 if(combined.length>1000){form.querySelector('#medication-ocr-status').textContent='O texto excede 1.000 caracteres. Revise a lista antes de confirmar.';return;}
 field.value=combined;review.hidden=true;text.value='';form.querySelector('#medication-ocr-status').textContent='Texto adicionado. Você pode fotografar outra medicação ou registrar a aferição.';
}

function monitoringPage(type){
 const config=MAP_TYPES[type],m=activeMap(type),rows=sortedMeasurements(m),last=rows.at(-1);
 const now=new Date(),time=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
 return pageHeader(config.title,config.note,'<button class="btn" data-action="new-map">Novo mapa</button>')+
 '<div class="panel"><div class="field"><label for="map-case">Mapa em acompanhamento</label><select id="map-case"><option value="">'+(ui.mapPatientId?'Nova aferição — paciente selecionado':'Nova aferição sem paciente')+'</option>'+mapCases(type).map(c=>'<option value="'+E(c.id)+'" '+(m?.id===c.id?'selected':'')+'>'+E(mapCaseLabel(c))+'</option>').join('')+'</select></div>'+
 (m&&!m.closedAt?'<div class="field"><label for="map-patient">Vincular paciente (opcional)</label><select id="map-patient"><option value="">Sem paciente</option>'+activePatients().map(p=>'<option value="'+E(p.id)+'" '+(p.id===m.patientId?'selected':'')+'>'+E(p.name)+'</option>').join('')+'</select></div>':'')+
 (m?.closedAt?'<p class="notice blue">Mapa encerrado em '+E(fmtDate(m.closedAt.slice(0,10)))+'. Para novas aferições, inicie outro mapa.</p>':'')+(type==='pressure'?pressureDaySummary(rows):'')+'<form id="monitoring-form" '+(m?.closedAt?'hidden':'')+'><div class="form-grid">'+field('date','Data',yyyyMmDd(),true,'date')+field('time','Horário',time,true,'time')+
 (type==='pressure'?field('systolic','Sistólica (mmHg)','',true,'number')+field('diastolic','Diastólica (mmHg)','',true,'number')+field('pulse','Frequência cardíaca (bpm)','',false,'number')+selectClinical('antihypertensiveAdherence','Tomou o anti-hipertensivo antes da aferição?',MEDICATION_ADHERENCE)+selectClinical('anxietyMedication','Faz uso de medicamento para ansiedade?',MEDICATION_USE)+selectClinical('depressionMedication','Faz uso de medicamento para depressão?',MEDICATION_USE):
 field('glucose','Glicemia capilar (mg/dL)','',true,'number')+'<div class="field"><label for="glucose-context">Condição da aferição</label><select name="context" id="glucose-context">'+GLUCOSE_CONTEXTS.map(c=>'<option>'+E(c)+'</option>').join('')+'</select></div>'+field('minutesAfterMeal','Minutos após refeição (opcional)','',false,'number'))+
 selectClinical('medicationUse',type==='pressure'?'Faz uso de outras medicações?':'Faz uso de medicação para controle da glicemia?',MEDICATION_USE)+(type==='glucose'?selectClinical('glucoseMedicationAdherence','Tomou a medicação antes da aferição?',MEDICATION_ADHERENCE):'')+monitoringMedicationFields()+clinicalField('notes','Sintomas e observações (opcional)','')+'</div><div class="form-actions"><button class="btn primary" type="submit">Registrar aferição</button></div></form>'+
 (last&&measurementAlert(type,last)?'<div role="alert" class="notice warn">'+E(measurementAlert(type,last))+'</div>':'')+
 '<p class="muted small">Alertas não substituem avaliação clínica, inclusive em crianças e gestantes. <a target="_blank" rel="noopener" href="'+E(config.source)+'">Protocolo de referência do Ministério da Saúde</a>.</p></div>'+
 '<div class="panel"><h3>Histórico de aferições</h3>'+(rows.length?'<p><strong>'+E(monitorStats(type,rows))+'</strong></p>'+monitoringChart(type,rows)+'<div class="monitoring-overflow">'+monitoringTable(type,rows)+'</div>':empty('Nenhuma aferição','Registre a primeira aferição para iniciar o acompanhamento.'))+
 (rows.length&&!m?.closedAt?'<section class="map-close"><h3>Encerrar acompanhamento</h3><p>Confira o período. As ausências serão registradas como sem aferição registrada.</p><div class="form-grid">'+field('map-start','Início do período',rows[0].date,true,'date')+field('map-end','Fim do período',yyyyMmDd(),true,'date')+'</div>'+clinicalField('map-conduct','Conduta farmacêutica (opcional)','')+'<p class="small">Registre a avaliação, orientações prestadas, monitoramento e encaminhamento, quando indicado.</p><button class="btn primary" data-action="close-map">Encerrar mapa</button></section>':'')+
 (m?.closedAt?printProfileControl()+'<div class="btnrow"><button class="btn primary" data-action="print-map">'+I('printer')+' Emitir mapa final em PDF</button></div>':'')+'</div>';

}
function mapDays(start,end){
 if(!parseISODate(start)||!parseISODate(end)||start>end)return [];
 const days=[];for(let t=Date.parse(start),last=Date.parse(end);t<=last&&days.length<=366;t+=86400000)days.push(new Date(t).toISOString().slice(0,10));
 return days.length<=366?days:[];
}
function closeMonitoring(){
 const m=activeMap(ui.page),rows=sortedMeasurements(m);
 if(!m||m.closedAt||!rows.length)return;
 const start=document.getElementById('map-start')?.value,end=document.getElementById('map-end')?.value;
 if(!mapDays(start,end).length||end>yyyyMmDd()||start>rows[0].date||end<rows.at(-1).date){toast('Informe um período de até 366 dias que inclua todas as aferições.');return;}
 if(!confirm('Encerrar este mapa? Os registros existentes serão preservados; períodos sem aferição aparecerão no relatório.'))return;
 m.periodStart=start;m.periodEnd=end;m.closedAt=new Date().toISOString();
 m.conduct=String(document.querySelector('[name="map-conduct"]')?.value||'').trim().slice(0,2000);
 persist();render();toast('Mapa encerrado. Aguarde a sincronização antes de emitir.');
}
function dailyMapTable(type,days,rows){
 const period=r=>pressurePeriod(r.time);
 const cell=r=>{
  const result=type==='pressure'?r.systolic+'/'+r.diastolic+' mmHg':r.glucose+' mg/dL';
  const details=type==='pressure'?['FC '+(r.pulse??'—')+' bpm',safeChoice(r.antihypertensiveAdherence,MEDICATION_ADHERENCE)]:[r.context+(r.minutesAfterMeal?' ('+r.minutesAfterMeal+' min)':''),safeChoice(r.glucoseMedicationAdherence,MEDICATION_ADHERENCE)];
  return '<div class="map-reading"><strong>'+E(r.time+'  '+result)+'</strong><small>'+E(details.join(' · '))+'</small></div>';
 };
 return '<table class="print-table map-daily-table"><thead><tr><th>Data</th><th>Manhã</th><th>Tarde</th><th>Noite</th></tr></thead><tbody>'+
 days.map(day=>'<tr><th>'+E(fmtDate(day))+'</th>'+PRESSURE_PERIODS.map(p=>{
  const records=rows.filter(r=>r.date===day&&period(r)===p);
  return '<td>'+(records.length?records.map(cell).join(''):'<span class="map-missing">Sem registro</span>')+'</td>';
 }).join('')+'</tr>').join('')+'</tbody></table>';
}
function printMapChart(type,days,rows){
 const slots=days.flatMap(day=>PRESSURE_PERIODS.map(period=>rows.filter(r=>r.date===day&&pressurePeriod(r.time)===period)));
 if(!slots.some(x=>x.length))return '';
 const pressure=type==='pressure',keys=pressure?['systolic','diastolic']:['glucose'];
 const values=slots.flat().flatMap(r=>keys.map(k=>r[k]));
 const min=Math.max(0,Math.floor((Math.min(...values)-5)/10)*10),max=Math.max(min+20,Math.ceil((Math.max(...values)+5)/10)*10);
 const x=(i,j=0,n=1)=>42+(i+(j+.5)/n)*630/slots.length;
 const y=v=>111-(v-min)*92/(max-min);
 const lines=keys.map((k,index)=>{
  const color=index?'#a34d12':'#195ca3';let path='',active=false,points='';
  slots.forEach((slot,i)=>{
   if(!slot.length){active=false;return;}
   slot.forEach((r,j)=>{const px=x(i,j,slot.length),py=y(r[k]);path+=(active?'L':'M')+px+' '+py+' ';active=true;
    points+='<circle cx="'+px+'" cy="'+py+'" r="3.4" fill="'+(pressure?color:GLUCOSE_COLORS[r.context]||'#64748b')+'"/>';});
  });
  return '<path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="2"/>'+points;
 }).join('');
 const label=(x,y,t,anchor='start')=>'<text x="'+x+'" y="'+y+'" font-family="Arial,sans-serif" text-anchor="'+anchor+'" font-size="12" fill="#192c3f">'+E(t)+'</text>';
 const grid=[min,Math.round((min+max)/2),max].map(v=>'<path d="M42 '+y(v)+'H672" stroke="#cbd5e1"/>'+label(36,y(v)+4,v,'end')).join('');
 const dates=days.map((d,i)=>label(x(i*3+1),128,d.slice(8,10)+'/'+d.slice(5,7),'middle')).join('');
 const legend=pressure?'<div class="map-legend"><span class="map-legend-blue">●</span> Sistólica (PAS) <span class="map-legend-orange">●</span> Diastólica (PAD)</div>':'<div class="map-legend">'+[...new Set(slots.flat().map(r=>r.context))].map(c=>'<span style="color:'+E(GLUCOSE_COLORS[c]||'#64748b')+'">●</span> '+E(c)).join(' · ')+'</div>';
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="690" height="134" viewBox="0 0 690 134"><rect width="690" height="134" fill="white"/>'+grid+lines+dates+'</svg>';
 return '<figure class="map-print-chart"><img width="690" height="134" src="data:image/svg+xml,'+encodeURIComponent(svg)+'" alt="Gráfico de evolução por período, com lacunas onde não houve registro.">'+legend+'</figure>';
}
function monitoringPaper(type,m,p){
 const rows=sortedMeasurements(m),config=MAP_TYPES[type];
 const days=mapDays(m?.periodStart||rows[0]?.date||yyyyMmDd(),m?.periodEnd||rows.at(-1)?.date||yyyyMmDd());
 const covered=new Set(rows.map(r=>r.date+' '+pressurePeriod(r.time))).size;
 const notes=rows.map(r=>({date:r.date,time:r.time,text:[r.medicationNames?'Medicações: '+r.medicationNames:'',type==='pressure'&&[r.anxietyMedication,r.depressionMedication,r.medicationUse].some(v=>v&&v!=='Não informado')?usageSummary(r):'',r.notes,measurementAlert(type,r)].filter(Boolean).join(' · ')})).filter(x=>x.text);
 return '<div class="map-print-summary"><strong>Paciente: '+E(p?.name||'Sem paciente vinculado')+'</strong><p>Registro: '+E(m?.id?.slice(-12)||'—')+' · Período: '+E(fmtDate(days[0]))+' a '+E(fmtDate(days.at(-1)))+' ('+days.length+' dias)</p><p>'+rows.length+' aferições registradas · '+covered+' de '+days.length*3+' períodos com registro · '+Math.max(0,days.length*3-covered)+' sem registro</p><p>Encerrado: '+E(m?.closedAt?fmtDate(m.closedAt.slice(0,10)):'Não encerrado')+'</p></div>'+
 '<h2>Registro de aferições</h2>'+Array.from({length:Math.ceil(days.length/7)},(_,i)=>dailyMapTable(type,days.slice(i*7,i*7+7),rows)).join('')+
 '<h2>Evolução das aferições</h2><p>'+E(monitorStats(type,rows))+'</p>'+
 Array.from({length:Math.ceil(days.length/7)},(_,i)=>printMapChart(type,days.slice(i*7,i*7+7),rows)).join('')+
 notes.map(x=>'<p class="map-note">'+E(fmtDate(x.date)+' '+x.time+' — '+x.text)+'</p>').join('')+
 '<div class="print-section map-conduct"><strong>Conduta farmacêutica:</strong><p>'+E(m?.conduct||'________________________________________________________')+'</p></div>'+
 '<p class="map-note">'+E(config.note)+' Fonte: Ministério da Saúde. Cores indicam séries e contexto, não diagnóstico.</p>';
}
function previewMonitoring(type,blank){
 if(ui.printProfile==='autonomo'&&!data.settings.professionalAddress){toast('Preencha o endereço profissional autônomo nas configurações para emitir nesse perfil.');return;}
 if(!MAP_TYPES[type])return;
 if(clinicalCloudMode&&(!clinicalStatus.ready||clinicalStatus.pending)){toast('Aguarde a sincronização do prontuário.');return;}
 const root=document.getElementById('print-root');if(root.classList.contains('measure-print'))return;
 const m=activeMap(type);
 if(!m?.closedAt||!m?.records.length||blank){toast('Encerre o mapa antes de emitir o documento final.');return;}
 const p=data.patients.find(x=>x.id===(m?.patientId||ui.mapPatientId))||{};
 // Mapas anônimos podem ser impressos como registro sem identificação, não como laudo.
 root.innerHTML=renderPaper(type,{date:yyyyMmDd()},p,blank?null:m);
 openPaper(root);
}

function orientation(){
 const v=visit();
 if(!v||v.kind!=='industrial')return pageHeader('Orientação farmacêutica','Tratamento com medicamentos industrializados ou medidas não farmacológicas.', '<button class="btn primary" data-action="new-orientation">Nova orientação</button>');
 return pageHeader('Orientação farmacêutica','Registre a conduta, sem exigir formulação magistral.', '<button class="btn" data-action="new-orientation">Nova orientação independente</button>')+
 visitPatientSelector(v)+`<div class="panel"><form id="orientation-form"><div class="form-grid">
 ${field('treatmentName','Medicamento / princípio ativo / tratamento',v.treatmentName||'')}
 ${field('treatmentPresentation','Apresentação e concentração',v.treatmentPresentation||'')}
 ${field('posology','Dose por tomada e frequência',v.posology||'')}
 ${field('route','Via',v.route||'')}${field('schedules','Horários / intervalo',v.schedules||'')}
 ${field('meals','Jejum, antes, durante ou após refeições',v.meals||'')}
 ${field('treatmentDuration','Duração do tratamento',v.treatmentDuration||'')}
 ${field('quantity','Quantidade / embalagens',v.quantity||'')}
 ${clinicalField('observations','Orientações, contraindicações, interações e monitoramento',v.observations)}
 ${clinicalField('followUp','Reavaliação e encaminhamento',v.followUp)}
 </div><div class="form-actions"><button type="submit" class="btn primary">Salvar orientação</button><button type="button" class="btn" data-page="conversation">Analisar sintomas com IA</button></div></form>
 <div class="notice">Antes de orientar, confira a indicação, apresentação, bula, contraindicações e a classificação do produto na Anvisa. Orientação não substitui receituário exigido. <a href="https://consultas.anvisa.gov.br/#/bulario/" target="_blank" rel="noopener">Bulário</a> · <a href="https://www.gov.br/anvisa/pt-br/setorregulado/regularizacao/medicamentos/medicamentos-isentos-de-prescricao/lista-de-medicamentos-isentos-de-prescricao-lmip" target="_blank" rel="noopener">LMIP</a>.</div>
 ${printProfileControl()}<button type="button" class="btn" data-doc="orientation">${I('printer')} Visualizar orientação</button></div>`;
}
function ingredientRow(ing){return `<div class="ingredient-row" data-ingredient-id="${ing.id}"><div class="ingredient-header"><span class="badge ${ing.role==='MOTOR'?'ok':'neutral'}">${E(ing.role||'A definir')}</span><button type="button" class="btn compact danger" data-remove-ingredient="${ing.id}" title="Remover substância">${I('trash')}</button></div><div class="two-col-row"><div class="field"><label>Substância</label><input data-ing-field="name" value="${E(ing.name||'')}" placeholder="Nome"></div><div class="field"><label>Dose</label><input data-ing-field="dose" value="${E(ing.dose||'')}" placeholder="Ex.: 200"></div><div class="field"><label>Unidade</label><select data-ing-field="unit">${['mg','mcg','g','UI','%','mL'].map(x=>`<option ${ing.unit===x?'selected':''}>${x}</option>`).join('')}</select></div><div></div></div><details class="ingredient-details"><summary>Análise exclusiva do farmacêutico</summary><div class="field" style="margin-top:10px"><label>Classificação da função</label><select data-ing-field="role"><option value="">Selecionar</option><option ${ing.role==='MOTOR'?'selected':''}>MOTOR</option><option ${ing.role==='COADJUVANTE'?'selected':''}>COADJUVANTE</option></select></div><div class="field"><label>Sintomas/alvos clínicos e justificativa</label><textarea data-ing-field="target">${E(ing.target||'')}</textarea></div><div class="field"><label>Fonte, força de evidência e alertas</label><textarea data-ing-field="evidence">${E(ing.evidence||'')}</textarea></div></details></div>`;}
function formulas(){return pageHeader('Minhas fórmulas','Formulações podem começar anônimas e ser vinculadas depois, após revisão.',`<button class="btn primary" data-action="new-formula">${I('plus')} Nova formulação</button>`)+`<div class="panel"><h3>Histórico de formulações</h3>${activeVisits().length?latestVisits().map(visitRow).join(''):empty('Nenhuma formulação vinculada','Você pode iniciar uma proposta anônima pela IA.','files')}</div>`+renderAnonymousDrafts();}
function prescriptions(){return pageHeader('Receituário','Emissão demonstrativa e revisão antes de imprimir ou salvar em PDF.',`<button class="btn" data-page="docs">Outros documentos</button>`)+`<div class="panel">${printProfileControl()}<div class="notice">Todos os documentos produzidos nesta versão trazem a identificação de RASCUNHO — SEM ASSINATURA. Não utilizar para atendimento real.</div>${activeVisits().some(v=>v.kind!=='industrial')?latestVisits().filter(v=>v.kind!=='industrial').map(v=>`<div class="listline"><div><strong>${E(v.formulaName)}</strong><p>${E(patientFor(v)?.name||'—')} · ${fmtDate(v.date)} · ${v.ingredients.length} substância(s)</p></div><button class="btn compact" data-print-visit="${v.id}">${I('printer')} Abrir modelo</button>${deleteVisitDraftButton(v)}</div>`).join(''):empty('Nenhum receituário','Acesse Nova formulação para começar sem cadastro prévio.')}</div>`;}
function followup(){return pageHeader('Acompanhamento','Lembrete 3 dias antes do término, calculado pela data real de início.',`<button class="btn" data-action="test-sound">${I('bell')} Testar som</button>`)+`<div class="panel"><div class="notice blue">O aviso visual funciona no protótipo quando você abre o aplicativo. Push em segundo plano e som automático dependem de infraestrutura e permissões ainda não implementadas.</div>${activeVisits().length?latestVisits().map(v=>{const p=patientFor(v),t=endDate(v),a=alertDate(v),d=daysUntil(t);return `<div class="listline"><div><strong>${E(p?.name||'—')}</strong><p>Atendimento: ${fmtDate(v.date)} · ${E(p?.phone||'—')}</p><p>Início: ${fmtDate(v.startDate)} · Término: ${fmtDate(t)} · Aviso: ${fmtDate(a)}</p><span class="badge ${daysUntil(a)<=0?'warn':'neutral'}">${d<0?'Data ultrapassada':d+' dia(s) restantes'}</span></div><div class="btnrow"><button class="btn compact" data-open-visit="${v.id}">Ver</button><button class="btn compact" data-complete="${v.id}">${v.status==='rascunho'?'Iniciar acompanhamento':v.status==='finalizado'?'Reabrir':'Concluir'}</button>${deleteVisitDraftButton(v)}</div></div>`;}).join(''):empty('Nenhum tratamento','Os atendimentos aparecerão aqui.','bell')}</div>`;}
function simulator(){const v=visit();return pageHeader('Simulador de Formulações','Compare alterações entre versões salvas, sem simular ganhos clínicos inexistentes.')+`<div class="panel"><div class="field"><label>Selecione uma formulação</label><select id="sim-visit"><option value="">Selecionar...</option>${activeVisits().map(x=>`<option value="${x.id}" ${v?.id===x.id?'selected':''}>${E(patientFor(x)?.name)} — ${E(x.formulaName)}</option>`).join('')}</select></div><hr class="divider"/>${!v?empty('Selecione uma fórmula','Compare versões após registrar pelo menos duas revisões.', 'compare'): (v.revisions?.length||0)<2?empty('Sem comparação disponível','Salve a mesma formulação após editar seus componentes para registrar versões.', 'compare'):diffVersions(v)}</div>`;}
function diffVersions(v){const old=v.revisions.at(-2),newer=v.revisions.at(-1);if(!old||!newer)return '';const fmt=i=>`${E(i.name||'—')} ${E(i.dose||'')} ${E(i.unit||'')}`;const ia=old.ingredients||[],ib=newer.ingredients||[];let a=new Map(ia.map(x=>[x.id,x])),b=new Map(ib.map(x=>[x.id,x]));let diffs=[];for(const [id,item] of b){if(!a.has(id))diffs.push(`Adicionada: ${fmt(item)}`);else if(JSON.stringify([item.name,item.dose,item.unit])!==JSON.stringify([a.get(id).name,a.get(id).dose,a.get(id).unit]))diffs.push(`Alterada: ${fmt(a.get(id))} → ${fmt(item)}`);}for(const [id,item]of a){if(!b.has(id))diffs.push(`Removida: ${fmt(item)}`);}return `<div class="row-between"><h3>Últimas versões</h3><span class="badge">${v.revisions.length} revisões</span></div><p class="muted small">${fmtDate(old.savedAt?.slice(0,10))} → ${fmtDate(newer.savedAt?.slice(0,10))}</p>${diffs.length?diffs.map(d=>`<div class="source">${d}</div>`).join(''):'<p class="muted">Não houve mudança de substâncias e doses entre estas versões.</p>'}<div class="notice">Comparações de eficácia, interações e benefício incremental ainda exigem o motor científico a ser implementado.</div>`;}
const sources=[['PubMed / NCBI','Pesquisa clínica, doses, mecanismos, segurança e estudos','https://pubmed.ncbi.nlm.nih.gov/','Farmacologia'],['Farmacopeia Brasileira (8ª)','Padrões oficiais de qualidade; monografias ainda não indexadas automaticamente','https://www.gov.br/anvisa/pt-br/assuntos/farmacopeia/farmacopeia-brasileira','Farmacologia'],['Formulário Nacional (3ª)','Fórmulas oficinais, bases e preparo; acesso ao documento oficial','https://www.gov.br/anvisa/pt-br/assuntos/farmacopeia/formulario-nacional','Farmacologia'],['Formulário de Fitoterápicos (3ª)','Preparações fitoterápicas oficiais e advertências','https://www.gov.br/anvisa/pt-br/assuntos/farmacopeia/formulario-fitoterapico','Farmacologia'],['Compêndios Anvisa 2026','Página oficial de acesso às novas edições, incluindo Farmacopeia Homeopática (4ª)','https://www.gov.br/anvisa/pt-br/assuntos/noticias-anvisa/2026/entram-em-vigor-os-novos-compendios-da-farmacopeia-brasileira','Farmacologia'],['Conitec / PCDT','Protocolos clínicos e diretrizes','https://www.gov.br/conitec/pt-br','Farmacologia'],['OMS / WHO','Diretrizes de atividade física e saúde','https://www.who.int/','Atividade física'],['ACSM','Treinamento resistido, força e condicionamento','https://acsm.org/','Atividade física'],['Guia de Atividade Física do Brasil','Ministério da Saúde — recomendações nacionais','https://www.gov.br/saude/pt-br','Atividade física'],['Guia Alimentar do Brasil','Ministério da Saúde — educação alimentar','https://www.gov.br/saude/pt-br','Alimentação']];
function science(){
 const consensusStatusNames={
  ok:'Funcionando — artigos científicos recuperados',
  not_configured:'API ainda não configurada na Cloudflare',
  invalid_credentials:'Chave inválida ou revogada',
  quota_exhausted:'Cota do Consensus esgotada',
  monthly_budget_unavailable:'Controle de cota indisponível',
  internal_monthly_budget_reached:'Limite interno de pesquisas atingido',
  billing_issue:'Problema de faturamento no Consensus',
  no_results:'Consulta realizada, sem artigos retornados',
  source_error:'Consulta à API falhou',
  test_unavailable:'Verificação indisponível',
  origin_denied:'Origem não autorizada'
 };
 const consensusTestResult=consensusCheck.status?
  '<div class="science-data-row" role="status"><strong>Teste real Consensus</strong>'+
    '<p>'+E(consensusStatusNames[consensusCheck.status]||consensusCheck.status)+'</p>'+
    '<p>'+E(String(consensusCheck.articles))+' artigos recuperados no teste'+
    (consensusCheck.checkedAt?' · '+E(new Date(consensusCheck.checkedAt).toLocaleString('pt-BR',{timeZone:'America/Recife'})):'')+
    '</p>'+
    (consensusCheck.used!==null?'<p>Chamadas reservadas pelo ClinFormulas neste mês: '+
       E(consensusCheck.used)+' de '+E(consensusCheck.monthlyLimit)+
       '. A cota real também considera chamadas feitas em outros aplicativos.</p>':'')+
    '</div>':'';
 const statusRows=[
  ['PubMed / Europe PMC',aiSession.ready?
   'Busca científica online configurada; teste a recuperação para confirmar o resultado atual.':
   'Serviço ainda não identificado como disponível neste domínio.'],
  ['Farmacopeia, Formulário Nacional e Fitoterápicos',
   'Consulta online automática às páginas oficiais. O servidor tenta importar automaticamente os dez arquivos, com prioridade para plantas medicinais. O PDF de ~55 MB recebe tentativa específica; erro de memória ou conversão exige processamento externo segmentado.'],
  ['Conitec / PCDT, OMS e guias brasileiros','Referências catalogadas, sem conteúdo indexado e aprovado.'],
  ['Consensus',aiSession.consensusReady?'Chave configurada; pesquisa opcional e sujeita à cota.':
   'Chave da API ainda não configurada; o Consensus conectado ao ChatGPT é independente.']
 ];
 const result=scienceCheck.diagnostics;
 let checkResult='';
 if(result){
   const x=result;
   if(x.pubmed){
     const ix=x.officialIndex||{};
     const sync=Array.isArray(ix.autoSync)?ix.autoSync:[];
     const sourceNames=Object.fromEntries(officialAnvisaDocuments.map(v=>[v[0],v[1]]));
     const statusNames={
       extracted_pending_review:'PDF convertido — revisão pendente',
       import_failed:'Falha na importação',
       in_progress:'Processamento em andamento',
       stalled:'Tentativa interrompida — sem conclusão',
       already_extracted_pending_review:'Documento já extraído',
       all_extracted_pending_review:'Todos os PDFs extraídos; revisão pendente',
       retry_cooldown:'Aguardando nova tentativa',
       official_overviews_available:'Somente sínteses institucionais',
       approved_content_available:'Documentos revisados disponíveis',
       configured_empty_or_unverified:'Ainda sem documentos revisados',
       official_overview_available:'Sínteses disponíveis',
       content_retrievable:'Conteúdo revisado disponível',
       external_api_registered:'Pesquisa externa vinculada',
       official_pages_unavailable:'Páginas institucionais indisponíveis',
       not_configured:'Não configurado',
       finished:'Execução encerrada',
       started:'Execução iniciada',
       failed:'Execução interrompida',
       ok:'Funcionando'
     };
     const labelFor=v=>statusNames[String(v||'')]||String(v||'Sem informação').replaceAll('_',' ');
     const timeFor=v=>{
       const t=new Date(String(v||''));
       return Number.isNaN(t.getTime())?'Horário não registrado':
        t.toLocaleString('pt-BR',{timeZone:'America/Recife',
         day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
     };
     const named=v=>sourceNames[String(v||'')]||String(v||'Documento científico');
     const scheduler=ix.scheduler||null;
     let schedulerText=scheduler?labelFor(scheduler.status)+' · '+timeFor(scheduler.lastRunAt):
       'Nenhuma execução registrada no banco científico';
     if(scheduler?.detail){
       try{
         const detail=JSON.parse(scheduler.detail);
         schedulerText+=' · '+labelFor(detail.outcome)+(detail.documentId?' · '+named(detail.documentId):'');
       }catch(_){schedulerText+=' · '+String(scheduler.detail).slice(0,180)}
     }
     const plant=sync.find(v=>v.documentId==='fb8-volume-ii-plantas');
     const plantDetails=plant?
       '<strong>'+E(labelFor(plant.status))+'</strong>'+
       '<p>Último registro: '+E(timeFor(plant.checkedAt))+'</p>'+
       '<p>'+E(String(plant.message||'Sem descrição da tentativa').slice(0,240))+'</p>':
       '<strong>Sem tentativa registrada</strong><p>O volume de plantas permanece prioritário na fila automática.</p>';
     const history=sync.length?
       '<details class="science-sync-history"><summary>Ver histórico dos '+E(String(sync.length))+
       ' documentos monitorados</summary>'+
       sync.map(v=>'<div class="science-sync-entry"><strong>'+E(named(v.documentId))+'</strong>'+
        '<p>'+E(labelFor(v.status))+' · '+E(timeFor(v.checkedAt))+'</p>'+
        '<p>'+E(String(v.message||'Sem mensagem').slice(0,240))+'</p></div>').join('')+'</details>':
       '<p>Nenhum PDF com tentativa registrada nesta biblioteca.</p>';
     checkResult=
      '<div class="science-data-row"><strong>Versão do servidor</strong><p>'+E(x.version||'não identificada')+'</p></div>'+
      '<div class="science-data-row"><strong>PubMed / Europe PMC</strong><p>'+E(String(x.pubmed.articles||0))+
       ' artigos recuperados · '+E(labelFor(x.pubmed.status))+'</p></div>'+
      '<div class="science-data-row"><strong>Importação prioritária: Plantas Medicinais</strong>'+
       plantDetails+'</div>'+
      '<div class="science-data-row"><strong>Agendamento Cloudflare</strong><p>'+E(schedulerText)+'</p></div>'+
      '<div class="science-data-row"><strong>Sincronização automática de PDFs</strong>'+
       history+'</div>'+
      '<div class="science-data-row"><strong>Biblioteca científica</strong>'+
       '<p>'+E(String(ix.pendingReviewDocuments||0))+' documentos extraídos aguardando revisão</p>'+
       '<p>'+E(String(ix.approvedDocuments||0))+' documentos aprovados · '+
        E(String(ix.approvedPassages||0))+' trechos revisados</p></div>'+
      '<div class="science-data-row"><strong>Anvisa online</strong><p>'+
       E(String(x.anvisaOnline?.reachable||0))+' de '+E(String(x.anvisaOnline?.checked||0))+
       ' páginas institucionais acessíveis. Esta consulta é separada dos PDFs extraídos.</p></div>'+
      '<details class="science-secondary-details"><summary>Ver situação das demais fontes científicas</summary>'+
       (Array.isArray(ix.sources)?ix.sources.map(src=>
        '<div class="science-source-entry"><strong>'+E(src.name)+'</strong>'+
        '<p>'+E(labelFor(src.status))+' · '+E(String(src.approvedDocuments||0))+
        ' documentos aprovados · '+E(String(src.overviewSections||0))+' sínteses disponíveis</p></div>'
       ).join(''):'')+
       '<div class="science-source-entry"><strong>Consensus</strong><p>'+
        E(labelFor(x.consensus?.status||'not_configured'))+'</p></div>'+
       '<div class="science-source-entry"><strong>Workers AI</strong><p>'+
        E(String(x.workersAI?.model||'modelo não informado'))+' · '+
        E(String(x.workersAI?.status||'não verificado').replaceAll('_',' '))+
        ' · Execução do modelo verificada separadamente</p></div></details>';
   }else if(x.stages){
     checkResult='<div class="listline"><strong>Autoteste completo: '+(x.passed?'concluído':'não concluído')+
      '</strong><p>PubMed: '+E(x.stages.pubmed)+
      ' · Modelo: '+E(x.model||'não informado')+
      ' · Workers AI: '+E(x.stages.workersAI)+
      ' · Fontes: '+E(String(x.sourceCount||0))+
      ' · Resultado: '+E(x.draftDecision||'sem estrutura')+
      (x.reason?' · '+E(x.reason):'')+'</p></div>';
   }
 }
 const busy=scienceCheck.busy?'disabled':'';
 return pageHeader('Central de Atualização Científica','Conexões científicas automáticas do motor magistral · v0.7.10.')+
 '<div class="notice blue"><strong>Consulta científica automática:</strong> o ClinFormulas pesquisa artigos PubMed, o índice privado e páginas oficiais da Anvisa, sem você selecionar PDFs. Páginas institucionais não substituem monografias nem validam doses. O teste do motor usa somente caso fictício.</div>'+
 '<div class="panel"><h3>Diagnóstico de conexão</h3>'+
 '<p class="muted small">Verifique a recuperação de artigos gratuitamente. O autoteste completo também executa o modelo de IA e consome parte da franquia Workers AI.</p>'+
 '<div class="btnrow"><button type="button" class="btn primary" data-science-check="sources" '+busy+'>Verificar fontes</button>'+
 '<button type="button" class="btn" data-science-check="model" '+busy+'>Testar IA com caso fictício</button>'+
 '<button type="button" class="btn" data-science-sync="start" '+busy+'>Atualizar compêndios agora</button>'+
 '<button type="button" class="btn" data-test-consensus="1" '+
   (consensusCheck.busy?'disabled':'')+
   '>Testar Consensus (1 chamada)</button></div>'+
 '<p class="muted small">O teste Consensus usa apenas a pergunta científica fictícia "riboflavina e enxaqueca", sem dados de pacientes. Consome 1 chamada da cota mensal compartilhada API/MCP.</p>'+
 (consensusCheck.busy?'<p role="status">Verificando Consensus...</p>':'')+
 (consensusCheck.error?'<p class="notice">'+E(consensusCheck.error)+'</p>':'')+
 consensusTestResult+
 (scienceCheck.busy?'<p class="muted small">Consultando serviços...</p>':'')+
 (scienceCheck.error?'<div class="notice">'+E(scienceCheck.error)+'</div>':'')+
 (checkResult?'<div class="science-check-result" aria-live="polite">'+checkResult+'</div>':'')+
 '</div>'+
 '<details class="panel anvisa-import" style="margin-top:14px"><summary><strong>Ferramentas técnicas de importação (opcionais)</strong></summary><div><h3>Importação dos compêndios da Anvisa — edições 2026</h3>'+
 '<p class="muted small">O Worker converterá os PDFs em texto para a biblioteca privada. A extração preserva conteúdo para pesquisa, mas tabelas, unidades e capítulos devem ser conferidos antes de liberar doses. Limite atual: 46 MiB por PDF.</p>'+
 '<button type="button" class="btn primary" data-anvisa-batch="start" '+(anvisaImport.busy||!aiSession.indexReady?'disabled':'')+'>Tentar obter as 3 cópias públicas menores</button>'+
 '<label class="btn compact anvisa-picker">Importar volume dividido (manifesto + PDFs)'+
 '<input type="file" data-anvisa-parts accept=".pdf,.json,application/pdf,application/json" multiple '+
 (anvisaImport.busy||!aiSession.indexReady?'disabled':'')+'></label>'+
 '<p class="muted small">Para volumes acima de 46 MiB, divida por páginas e selecione o manifesto e todas as partes.</p>'+
 officialAnvisaDocuments.map(([id,title,desc,hasMirror])=>{
   const job=anvisaImport.records.find(x=>x.id.startsWith(id+'-'));
   const disabled=anvisaImport.busy||!aiSession.indexReady;
   return '<div class="listline anvisa-row"><div><strong>'+E(title)+'</strong><p>'+E(desc)+
    ' · '+(job?E(job.status)+' — '+E(String(job.sections||0))+' trechos convertidos':'ainda não extraído')+
    '</p></div><div class="anvisa-actions">'+
    (hasMirror?'<button type="button" class="btn compact" data-ingest-anvisa="'+E(id)+'" '+
    (disabled?'disabled':'')+'>'+(anvisaImport.activeId===id?'Processando...':'Obter cópia pública')+'</button>':'')+
    '<label class="btn compact anvisa-picker">Selecionar PDF oficial'+
    '<input type="file" data-anvisa-pdf="'+E(id)+'" accept="application/pdf,.pdf" '+
    (disabled?'disabled':'')+'></label></div></div>';
 }).join('')+
 (anvisaImport.coverage.length?'<div class="anvisa-report">'+
  anvisaImport.coverage.map(c=>'<p><strong>'+E(c.sourceId)+':</strong> '+
  E(String(c.importedParts))+'/'+E(String(c.expectedParts))+' partes, '+
  E(String(c.coveredPages))+'/'+E(String(c.totalPages))+' páginas — '+
  (c.completeExtraction?'extração completa, revisão pendente':'extração parcial')+
  '</p>').join('')+'</div>':'')+
 (anvisaImport.batchReport.length?'<div class="anvisa-report" role="status">'+anvisaImport.batchReport.map(item=>'<p><strong>'+E(item.id)+':</strong> '+E(item.text)+'</p>').join('')+'</div>':'')+
 (anvisaImport.error?'<p role="alert" class="notice">'+E(anvisaImport.error)+'</p>':'')+
 (anvisaImport.latest?'<p role="status" class="notice blue">Texto recebido: '+
  E(String(anvisaImport.latest.sections||0))+' trechos; revisão documental pendente.</p>':'')+
 '</div></details>'+
'<div class="panel scientific-search" style="margin-top:14px"><h3>Pesquisar conteúdo científico</h3>'+
 '<p class="muted small">Busque no conteúdo já indexado, por exemplo: fitoterápicos, cápsulas, atividade física ou Guia Alimentar. Sinopses não equivalem a monografias integrais nem validam doses.</p>'+
 '<form id="science-search-form"><div class="field"><label for="science-search-query">Tema científico (sem dados de paciente)</label>'+
 '<input id="science-search-query" name="scienceQuery" maxlength="120" minlength="4" required value="'+E(scienceCheck.searchQuery)+'" placeholder="Ex.: Farmacopeia, fitoterápicos, alimentação"></div>'+
 '<button type="submit" class="btn primary" '+(scienceCheck.searchBusy?'disabled':'')+'>'+ 
 (scienceCheck.searchBusy?'Consultando…':'Pesquisar fontes científicas')+'</button></form>'+
 (scienceCheck.searchError?'<p role="alert" class="muted">'+E(scienceCheck.searchError)+'</p>':'')+
 (scienceCheck.libraryResults?'<div class="science-library-results" aria-live="polite"><p class="muted small">'+
 E(String(scienceCheck.libraryResults.results?.length||0))+' resultados · '+E(String(scienceCheck.libraryResults.reviewedCount||0))+
 ' trechos de documentos revisados · '+E(String(scienceCheck.libraryResults.unreviewedCount||0))+' trechos de PDF ainda não conferidos · '+E(String(scienceCheck.libraryResults.overviewCount||0))+
 ' sinopses institucionais · '+E(String(scienceCheck.libraryResults.anvisaOnline?.retrievedContext||0))+' páginas oficiais online relacionadas · '+E(String(scienceCheck.libraryResults.pubmedOnline?.articles||0))+' artigos PubMed recuperados online</p>'+
 (scienceCheck.libraryResults.results||[]).map(x=>'<article class="listline"><div><strong>'+E(x.title)+
 '</strong><p>'+E(x.evidenceTier==='reviewed_document'?'Documento revisado':x.evidenceTier==='extracted_unreviewed'?'PDF oficial extraído — revisão pendente; não valida dose':x.evidenceTier==='official_web_context'?'Página consultada online — não é monografia integral':x.evidenceTier==='clinical_literature'?'Artigo PubMed com resumo (avaliar qualidade do estudo)':'Sinopse institucional (não é dose clínica)')+
 ' · '+E(x.journal||'Fonte oficial')+'</p><p>'+E(String(x.abstract||'').slice(0,800))+'</p>'+
 '<a target="_blank" rel="noopener noreferrer" href="'+E(x.url)+'">Consultar fonte oficial</a></div></article>').join('')+
 '</div>':'')+'</div>'+
'<div class="panel" style="margin-top:14px"><h3>Conexões científicas</h3>'+
 statusRows.map(([name,status])=>'<div class="listline"><div><strong>'+E(name)+'</strong><p>'+E(status)+'</p></div></div>').join('')+'</div>'+
 '<details class="panel" style="margin-top:14px"><summary><strong>Incorporar documento oficial revisado</strong></summary>'+
 '<p class="muted small">Importação de manifesto JSON com edição, URL oficial, licença, conteúdo e SHA-256 conferidos. Não envie PDF bruto, documentos de pacientes ou material ainda não revisado.</p>'+
 '<form id="science-import-form"><div class="field"><label for="science-manifest-file">Manifesto científico revisado (.json)</label>'+
 '<input id="science-manifest-file" name="manifestFile" type="file" accept=".json,application/json" required></div>'+
 '<label class="consensus-option"><input type="checkbox" name="attestation" value="yes" required/> Confirmo a revisão profissional, a origem oficial e a autorização de uso do conteúdo.</label>'+
 '<div class="form-actions"><button class="btn primary" type="submit" '+(aiSession.indexReady?'':'disabled')+'>Importar para biblioteca científica</button></div></form></details>'+
 '<div class="panel" style="margin-top:14px"><h3>Catálogo de fontes oficiais</h3>'+
 sources.map(([name,desc,url,area])=>'<div class="listline"><div><strong>'+E(name)+'</strong><p>'+E(desc)+' · '+E(area)+'</p></div><a class="btn compact" href="'+url+'" target="_blank" rel="noopener noreferrer">Abrir fonte '+I('arrow',14)+'</a></div>').join('')+'</div>';
}
async function requestAnvisaSynchronization(){
 if(scienceCheck.busy)return;
 scienceCheck.busy=true;scienceCheck.error=null;render();
 try{
  const response=await fetch('/api/science/sync-anvisa',{
   method:'POST',credentials:'same-origin',
   headers:{'content-type':'application/json'},body:'{}'
  });
  const data=await response.json();
  if(!response.ok)throw Error(String(data.error||'Erro ao agendar a coleta'));
  toast(data.status==='already_scheduled'?
   'A coleta automática já está agendada.':
   data.status==='recently_started'?
   'A coleta científica foi iniciada recentemente (intervalo mínimo de 10 minutos).':
   'Coleta dos compêndios agendada no servidor, sem arquivos manuais.');
 }catch(error){scienceCheck.error=String(error?.message||error).slice(0,220)}
 finally{scienceCheck.busy=false;render()}
}

async function searchScientificLibrary(form){
 if(scienceCheck.searchBusy)return;
 const value=String(form.elements.namedItem('scienceQuery')?.value||'').trim();
 if(value.length<4||value.length>120){toast('Informe um tema com 4 a 120 caracteres.');return}
 scienceCheck.searchBusy=true;
 scienceCheck.searchQuery=value;
 scienceCheck.searchError=null;scienceCheck.libraryResults=null;render();
 try{
   const res=await fetch('/api/science/search?q='+encodeURIComponent(value),{
     method:'GET',credentials:'same-origin',headers:{accept:'application/json'}});
   const json=await res.json();
   if(!res.ok)throw Error(json.error||'Não foi possível pesquisar o índice');
   scienceCheck.libraryResults=json;
 }catch(error){scienceCheck.searchError=String(error?.message||'Pesquisa indisponível')}
 finally{scienceCheck.searchBusy=false;render()}
}
async function testConsensusConnection(){
 if(consensusCheck.busy)return;
 consensusCheck.busy=true;consensusCheck.error=null;consensusCheck.status=null;
 render();
 try{
  const response=await fetch('/api/science/consensus-selftest',{
   method:'POST',credentials:'same-origin',
   headers:{accept:'application/json','content-type':'application/json'},
   body:'{}'
  });
  const data=await response.json();
  consensusCheck.status=String(data.status||'test_unavailable');
  consensusCheck.articles=Number(data.articles)||0;
  consensusCheck.checkedAt=data.checkedAt||new Date().toISOString();
  consensusCheck.used=Number.isInteger(data.used)?data.used:null;
  consensusCheck.monthlyLimit=Number.isInteger(data.monthlyLimit)?data.monthlyLimit:null;
  if(!response.ok)consensusCheck.error='Não foi possível concluir o teste do Consensus.';
 }catch(_){
  consensusCheck.status='test_unavailable';
  consensusCheck.error='Falha de comunicação com o serviço científico.';
 }finally{consensusCheck.busy=false;render();}
}
async function checkScientificServices(kind){
 if(scienceCheck.busy)return;
 if(!aiSession.ready){toast('Serviço protegido da IA não está disponível neste domínio.');return}
 scienceCheck.busy=true;scienceCheck.error=null;scienceCheck.diagnostics=null;render();
 try{
   const res=await fetch(kind==='model'?'/api/selftest':'/api/source-status',{
     method:kind==='model'?'POST':'GET',credentials:'same-origin',headers:{accept:'application/json'}});
   const json=await res.json();
   scienceCheck.diagnostics=json;
   if(!res.ok)scienceCheck.error=String(json.reason||json.error||'Falha ao verificar serviço científico');
 }catch(_){scienceCheck.error='Não foi possível consultar o diagnóstico da Cloudflare.'}
 finally{scienceCheck.busy=false;scienceCheck.lastCheck=new Date().toISOString();render()}
}
const FASTING_GLUCOSE='Glicemia de jejum';
const HOMA_IR_EXAM='Glicemia de jejum e insulina de jejum, com cálculo do HOMA-IR';
const LAB_EXAMS=[
 "Hemograma completo",
 "Hemoglobina glicada (HbA1c)",
 "Coagulograma (TS, TC, TP e TTPA)",
 "Fator Rh",
 "Grupo ABO",
 "Beta-hCG",
 "Fator reumatoide",
 "VDRL",
 "Proteína C reativa (PCR)",
 "ASO (ASLO / AEO)",
 "Sumário de urina",
 "Toxoplasmose IgG e IgM",
 "Rubéola IgG e IgM",
 "Teste rápido para HIV",
 "Troponina I",
 "Sangue oculto nas fezes",
 "Colesterol total",
 "Frações do colesterol",
 "Triglicerídeos",
 "Lipidograma",
 "Bilirrubina total e frações",
 "Amilase",
 HOMA_IR_EXAM,
 "Glicemia pós-prandial",
 "Ureia",
 "Creatinina",
 "Fosfatase alcalina (FA)",
 "Gama-GT (GGT)",
 "Albumina",
 "Ácido úrico",
 "TGO (AST)",
 "TGP (ALT)",
 "Proteínas totais",
 "Lactato",
 "Proteínas urinárias",
 "Capacidade de ligação do ferro",
 "Magnésio",
 "Ferro",
 "Fósforo",
 "Cálcio",
 "Sódio",
 "Potássio",
 "Cloro",
 "CK",
 "CK-MB",
 "Parasitológico de fezes",
 "25-OH vitamina D",
 "Vitamina B12",
 "Ferritina",
 "TSH",
 "T3 livre",
 "T4",
 "Zinco",
 "Selênio", FASTING_GLUCOSE, "Relação albumina/creatinina urinária (RAC)", "HBsAg", "Anti-HCV", "Urocultura com antibiograma", "Teste oral de tolerância à glicose (75 g)", "Coombs indireto", "Eletroforese de hemoglobina", "Anti-HTLV"
];
function selectedLabExams(values,includeLegacy=false){
 if(!Array.isArray(values))return [];
 const hasLegacyHemogram=includeLegacy&&values.includes("Hemograma");
 return LAB_EXAMS.flatMap(exam=>{
  if(values.includes(exam)||(exam==="Hemograma completo"&&hasLegacyHemogram))return [exam];
  return [];
 });
}
const EXAM_PURPOSES=['Não informado','Acompanhamento farmacoterapêutico','Consulta pontual'];
const EXAM_INDICATIONS=['Não informado','Hipertensão em acompanhamento','Diabetes tipo 2 em acompanhamento','Anemia / deficiência de ferro em avaliação','Monitoramento de função renal e eletrólitos','Tratamento de dislipidemia'];
const GESTATION_STATES=['Não informado','Não se aplica','Não gestante','Gestação — trimestre desconhecido','Gestação — 1º trimestre','Gestação — 2º trimestre','Gestação — 3º trimestre'];
const EXAM_SOURCES={
 hypertension:['PCDT HAS','https://www.gov.br/conitec/pt-br/midias/protocolos/2026/pcdt-resumido/pcdt-resumido-da-hipertensao-arterial-sistemica'],
 diabetes:['PCDT DM2','https://www.gov.br/conitec/pt-br/midias/protocolos/2026/pcdt-diabete-melito-tipo-2'],
 anemia:['PCDT anemia','https://www.gov.br/saude/pt-br/assuntos/pcdt/a/anemia-deficiencia-de-ferro'],
 prenatal:['Pré-natal MS','https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/saude-da-mulher/publicacoes/caderneta-brasileira-da-gestante.pdf'],
 newborn:['Triagem neonatal','https://www.gov.br/saude/pt-br/composicao/saes/triagem-neonatal'],
 child:['Puericultura','https://linhasdecuidado.saude.gov.br/portal/puericultura/unidade-de-atencao-primaria/crianca/?page=98PKR'],
 scope:['CFF — escopo','https://www.cff.org.br/userfiles/file/noticias/Nota%20T%C3%A9cnica.pdf']
};
function examPatientProfile(p,date){
 const born=parseISODate(p?.dob),at=parseISODate(date||yyyyMmDd());
 let life='Faixa etária não informada',years=null,days=null;
 if(born&&at&&born<=at){
  days=Math.round((Date.UTC(at.getFullYear(),at.getMonth(),at.getDate())-Date.UTC(born.getFullYear(),born.getMonth(),born.getDate()))/86400000);
  years=at.getFullYear()-born.getFullYear()-((at.getMonth()<born.getMonth()||(at.getMonth()===born.getMonth()&&at.getDate()<born.getDate()))?1:0);
  life=days<28?'Recém-nascido':years<2?'Bebê / lactente':years<12?'Criança':years<18?'Adolescente':years>=60?'Idoso':'Adulto';
 }
 return {life,years,days,sex:p?.sex==='Masculino'?'Masculino':p?.sex==='Feminino'?'Feminino':'Sexo não informado'};
}
function examContext(value={}){
 return {purpose:safeChoice(value.purpose,EXAM_PURPOSES),indication:safeChoice(value.indication,EXAM_INDICATIONS),gestation:safeChoice(value.gestation,GESTATION_STATES)};
}
function examSuggestions(v,p){
 const context=examContext(v.labExamRequest?.context),profile=examPatientProfile(p,v.date);
 const priority=[],complementary=[],notes=[],sources=new Set();let eligible=false;
 const add=(list,items,source)=>{list.push(...items);sources.add(source);};
 const adult=profile.years!==null&&profile.years>=18, pregnant=context.gestation.startsWith('Gestação');
 if(profile.life==='Recém-nascido'){notes.push('Conferir triagem neonatal e encaminhar à equipe de puericultura; não gerar painel laboratorial por idade.');sources.add('newborn');}
 else if(!adult){notes.push('Pediatria ou idade desconhecida: exames individualizados conforme queixas, desenvolvimento, risco e avaliação da equipe. Não há painel universal.');sources.add('child');}
 if(profile.life==='Idoso')notes.push('Revisar função renal, polifarmácia, fragilidade e exames anteriores conforme indicação; idade não justifica painel universal.');
 if(pregnant){
  notes.push('Gestação declarada: lista para conferência com pré-natal e equipe responsável, não solicitação automática. Considere exames prévios, semana gestacional e fatores de risco.');
  sources.add('prenatal');
  if(context.gestation.endsWith('1º trimestre')){
   add(priority,['Hemograma completo','Grupo ABO','Fator Rh',FASTING_GLUCOSE,'VDRL','Teste rápido para HIV','HBsAg','Anti-HCV','Sumário de urina','Urocultura com antibiograma','Toxoplasmose IgG e IgM','Anti-HTLV','Eletroforese de hemoglobina'],'prenatal');
   add(complementary,['Coombs indireto'],'prenatal');notes.push('Coombs indireto conforme fator Rh e resultados; outras investigações dependem do pré-natal.');
  }else if(context.gestation.endsWith('2º trimestre')){
   add(priority,['Teste oral de tolerância à glicose (75 g)'],'prenatal');add(complementary,['Coombs indireto','Toxoplasmose IgG e IgM'],'prenatal');notes.push('TOTG conforme semana gestacional, exames prévios e protocolo; demais conforme Rh e suscetibilidade.');
  }else if(context.gestation.endsWith('3º trimestre')){
   add(priority,['Hemograma completo',FASTING_GLUCOSE,'VDRL','Teste rápido para HIV','Sumário de urina','Urocultura com antibiograma'],'prenatal');
   add(complementary,['Coombs indireto','Toxoplasmose IgG e IgM'],'prenatal');
  }else notes.push('Informe o trimestre antes de sugerir exames do pré-natal.');
 }else if(adult){
  const i=context.indication;
  if(i===EXAM_INDICATIONS[1]){add(priority,['Creatinina','Potássio'],'hypertension');add(complementary,['Sódio','Lipidograma',FASTING_GLUCOSE,'Relação albumina/creatinina urinária (RAC)','Ácido úrico'],'hypertension');}
  if(i===EXAM_INDICATIONS[2]){add(priority,['Hemoglobina glicada (HbA1c)','Creatinina','Relação albumina/creatinina urinária (RAC)'],'diabetes');add(complementary,['Lipidograma',FASTING_GLUCOSE],'diabetes');}
  if(i===EXAM_INDICATIONS[3]){add(priority,['Hemograma completo','Ferritina'],'anemia');add(complementary,['Ferro','Capacidade de ligação do ferro'],'anemia');}
  if(i===EXAM_INDICATIONS[4]){add(priority,['Creatinina','Potássio'],'hypertension');add(complementary,['Sódio'],'hypertension');}
  if(i===EXAM_INDICATIONS[5]){add(priority,['Lipidograma'],'diabetes');notes.push('Conferir medicamento, objetivo, exames prévios e indicação de monitoramento de segurança.');}
  eligible=context.purpose===EXAM_PURPOSES[1]&&priority.length>0&&(profile.sex==='Masculino'||['Não gestante','Não se aplica'].includes(context.gestation));
 }
 const a=normalizeClinicalAssessment(v.assessment),txt=(a.symptoms+' '+a.clinicalHistory+' '+a.chiefComplaint+' '+a.medications).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const clues=[];
 if(/hipertens|pressao alta/.test(txt))clues.push('pressão arterial');
 if(/diabet|glicem|metformina|insulina/.test(txt))clues.push('controle glicêmico');
 if(/anemia|cansaco|fadiga|palidez/.test(txt))clues.push('avaliação de anemia conforme história');
 if(!pregnant&&context.indication===EXAM_INDICATIONS[0]&&profile.years!==null&&profile.years>=2&&/anemia|cansaco|fadiga|palidez/.test(txt)){
  add(complementary,['Hemograma completo','Ferritina'],'anemia');
  notes.push('Possíveis exames para discutir se houver suspeita clínica de anemia; sintomas inespecíficos não estabelecem indicação.');
 }
 if(!pregnant&&!adult&&profile.years!==null&&profile.years>=2&&context.indication===EXAM_INDICATIONS[3]){
  add(priority,['Hemograma completo','Ferritina'],'anemia');notes.push('Confirmar indicação pediátrica com equipe responsável; não marcar automaticamente.');
 }
 if(clues.length)notes.push('Termos encontrados na anamnese (podem estar negados): '+clues.join(', ')+'. Confirme a indicação antes de usar sugestões.');
 if(!priority.length&&!complementary.length)notes.push('Sem indicação confirmada para exames prioritários. Selecione contexto clínico ou marque manualmente após avaliação.');
 if(context.purpose!==EXAM_PURPOSES[1])notes.push('Consulta pontual: não presumir indicação de exame; avaliar e encaminhar quando necessário.');
 return {profile,context,priority:[...new Set(priority)],complementary:[...new Set(complementary)].filter(x=>!priority.includes(x)),notes,sources:[...sources],eligible};
}
function examSelect(name,label,options,value){
 return '<div class="field"><label for="'+name+'">'+E(label)+'</label><select id="'+name+'" name="'+name+'">'+options.map(x=>'<option '+(value===x?'selected':'')+'>'+E(x)+'</option>').join('')+'</select></div>';
}
function examSelection(v,open=false){
 const request=v.labExamRequest||{},selected=selectedLabExams(request.exams,true),s=examSuggestions(v,patientFor(v));
 const checkbox=exam=>'<label><input type="checkbox" name="exam" value="'+E(exam)+'" '+(selected.includes(exam)?'checked':'')+'> <span>'+E(exam)+'</span></label>';
 const others=LAB_EXAMS.filter(x=>!s.priority.includes(x)&&!s.complementary.includes(x));
 return '<details class="lab-exams exam-section" '+(open||request.context?'open':'')+'><summary>Solicitação de exames (opcional)</summary><input type="hidden" name="examPanel" value="1">'+
 '<p class="exam-profile"><strong>'+E(s.profile.life)+'</strong> · '+E(s.profile.sex)+(s.profile.years!==null?' · '+(s.profile.years<2?s.profile.days+' dias':s.profile.years+' anos'):'')+'</p>'+
 '<div class="form-grid">'+examSelect('examPurpose','Finalidade da consulta',EXAM_PURPOSES,s.context.purpose)+examSelect('examIndication','Indicação confirmada pelo profissional',EXAM_INDICATIONS,s.context.indication)+examSelect('examGestation','Gestação (não inferida pelo sexo)',GESTATION_STATES,s.context.gestation)+'</div>'+
 '<div class="form-actions"><button class="btn" type="submit" value="suggest-exams">Atualizar sugestões</button></div>'+
 '<div class="exam-guidance">'+s.notes.map(n=>'<p>'+E(n)+'</p>').join('')+'</div>'+
 (s.priority.length?'<fieldset class="exam-priority"><legend>Maior prioridade neste contexto</legend><div class="lab-exam-options">'+s.priority.map(checkbox).join('')+'</div></fieldset>':'')+
 (s.complementary.length?'<fieldset><legend>Complementares — conforme avaliação</legend><div class="lab-exam-options">'+s.complementary.map(checkbox).join('')+'</div></fieldset>':'')+
 '<details class="exam-manual" '+(selected.some(x=>others.includes(x))?'open':'')+'><summary>Outros exames / seleção manual ('+selected.length+' marcados no total)</summary><div class="lab-exam-options">'+others.map(checkbox).join('')+'</div></details>'+
 (s.eligible?'<div class="form-actions"><button class="btn" type="submit" value="mark-priority">Marcar prioritários para revisão</button></div>':'')+
 '<p class="muted small">Sugestões não são ordens clínicas. Examine resultados recentes, contraindicações, indicação e limites da atuação farmacêutica. '+[...new Set([...s.sources,'scope'])].map(k=>'<a href="'+E(EXAM_SOURCES[k][1])+'" target="_blank" rel="noopener">'+E(EXAM_SOURCES[k][0])+'</a>').join(' · ')+'</p>'+
 '<div class="form-actions"><button class="btn" type="submit" value="save-exams">Salvar seleção</button><button class="btn primary" type="submit" value="print-exams">Salvar e visualizar solicitação</button></div></details>';
}
function labExamForm(v,open=false){
 if(!v)return '';
 return '<form id="lab-exam-form" class="panel" data-visit-id="'+E(v.id)+'">'+examSelection(v,open)+'</form>';
}
function saveExamSelection(v,f,action){
 const entries=Array.from(new FormData(f).entries()),val=Object.fromEntries(entries);
 if(val.examPanel!=='1')return false;
 const context=examContext({purpose:val.examPurpose,indication:val.examIndication,gestation:val.examGestation});
 let exams=selectedLabExams(entries.filter(([k])=>k==='exam').map(([,x])=>x),true);
 if(!v.labExamRequest && !exams.length && Object.values(context).every(x=>x==='Não informado') && !['suggest-exams','mark-priority','save-exams','print-exams'].includes(action))return false;
 v.labExamRequest={...v.labExamRequest,context,exams};
 if(action==='mark-priority'){const s=examSuggestions(v,patientFor(v));if(s.eligible)exams=[...new Set([...exams,...s.priority])];v.labExamRequest.exams=exams;}
 return true;
}
function printExamSelection(v){
 if(!v.labExamRequest?.exams?.length){toast('Selecione pelo menos um exame para visualizar. A avaliação foi salva.');return;}
 if(!confirm('Confirme a indicação individual, exames prévios e competência profissional para a finalidade desta solicitação. O documento será um rascunho sem assinatura.'))return;
 if(clinicalCloudMode)void clinicalSaveQueue.then(()=>preview('labs',v));else preview('labs',v);
}
function serviceDocumentForm(v){
 if(!v||ui.serviceVisitId!==v.id)return '';
 return `<form id="service-document-form" class="panel">
 <h3>Declaração de Serviço Farmacêutico</h3>
 <div class="field"><label for="service-performed">Serviço realizado *</label><textarea id="service-performed" name="performed" maxlength="2000" required></textarea></div>
 <div class="field"><label for="service-result">Resultado e observações</label><textarea id="service-result" name="result" maxlength="2000"></textarea></div>
 <div class="form-actions"><button class="btn primary" type="submit">Visualizar declaração</button></div>
 </form>`;
}
const DOCUMENT_TYPES=[['clinical','Ficha clínica'],['prescription','Receituário magistral'],['attendance','Comparecimento'],['service','Serviço farmacêutico'],['labs','Exames laboratoriais'],['protocol','Protocolo complementar'],['orientation','Orientação farmacêutica']];
function patientDocumentPanel(p){
 const visits=data.visits.filter(v=>v.patientId===p.id).slice().reverse().sort((a,b)=>b.date.localeCompare(a.date));
 const selected=visits.find(v=>v.id===ui.visitId)||visits[0];
 return '<section class="patient-documents"><h3>Documentos do paciente</h3>'+printProfileControl()+'<button class="btn" type="button" data-patient-registration="'+E(p.id)+'">Ficha de cadastro</button>'+
 (visits.length?'<div class="field"><label for="patient-doc-visit">Atendimento para os documentos</label><select id="patient-doc-visit">'+visits.map(v=>'<option value="'+E(v.id)+'" '+(v.id===selected.id?'selected':'')+'>'+E(fmtDate(v.date)+' · '+v.formulaName)+'</option>').join('')+'</select></div><div class="patient-doc-grid">'+DOCUMENT_TYPES.map(([id,label])=>'<button class="btn" type="button" data-patient-doc="'+id+'" data-patient-id="'+E(p.id)+'" data-visit-id="'+E(selected.id)+'">'+E(label)+'</button>').join('')+'</div>':'<p class="muted small">Sem atendimento salvo. A ficha de cadastro e os mapas estão disponíveis; inicie um atendimento para os demais documentos.</p>')+
 (selected&&ui.serviceVisitId===selected.id?serviceDocumentForm(selected):'')+'</section>';
}
function docs(){const v=visit();return pageHeader('Documentos Clínicos','Modelos clean, com ícone oficial, farmácia e profissional identificados.')+`<div class="panel">${printProfileControl()}<div class="field"><label>Atendimento para o documento</label><select id="doc-visit"><option value="">Selecione...</option>${activeVisits().map(x=>`<option value="${x.id}" ${v?.id===x.id?'selected':''}>${E(patientFor(x)?.name||'Rascunho sem paciente')} · ${fmtDate(x.date)}</option>`).join('')}</select></div><div class="notice blue">Documentos desta fase são rascunhos demonstrativos. A declaração de comparecimento não valida presença real sem conferência.</div><div class="tilegrid" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-top:15px">${[['clinical','Ficha clínica','Cadastro e avaliação'],['prescription','Receituário','Um documento para paciente e manipulação'],['attendance','Comparecimento','Data e horários efetivos'],['service','Serviço farmacêutico','Declaração do serviço executado'],['labs','Exames laboratoriais','Solicitação vinculada ao atendimento'],['protocol','Protocolo complementar','Atividade física e alimentação educativa'],['orientation','Orientação farmacêutica','Tratamento, posologia e recomendações']].map(([doc,title,desc])=>`<button class="tile" data-doc="${doc}" style="min-height:130px"><span class="icon-bg">${I('files')}</span><strong>${title}</strong><span>${desc}</span></button>`).join('')}</div></div>`+serviceDocumentForm(v)+(ui.doc==='labs'?labExamForm(v,true):'');}
function settings() {
  const s=data.settings;
  return pageHeader('Identidade profissional','Personalize sua foto, saudação e dados utilizados nos documentos demonstrativos.')+
  `<div class="panel"><div class="profile-edit"><div>${professionalPortrait()}</div><div><h2>Sua foto profissional</h2><p>Ela aparecerá no cabeçalho e na tela inicial do ClinFormulas. Na versão protegida, integra a identificação sincronizada do profissional.</p><label class="btn primary upload-label" for="professional-photo-input">${I('edit',17)} Escolher foto</label><input class="profile-photo-input" id="professional-photo-input" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" /><button class="btn" type="button" data-action="remove-photo">Remover foto</button></div></div>
  <form id="settings-form"><div class="form-grid">${field('professional','Nome do farmacêutico',s.professional)}${field('role','Atuação',s.role)}${field('crf','Registro CRF',s.crf)}${field('contact','Contato profissional',s.contact)}${field('workplace','Estabelecimento',s.workplace)}${field('address','Endereço da farmácia',s.address)}${field('businessPhone','Telefone do estabelecimento',s.businessPhone)}${field('cnpj','CNPJ (somente confirmado)',s.cnpj)}${field('professionalAddress','Endereço profissional autônomo',s.professionalAddress)}</div><div class="notice">Utilize somente dados fictícios de pacientes nesta demonstração. Na versão protegida, identidade e foto são sincronizadas; no protótipo, ficam somente neste navegador.</div><div class="form-actions"><button class="btn primary" type="submit">${I('check')} Salvar identidade</button><button class="btn" type="button" data-page="home">${I('home',17)} Voltar ao início</button>${clinicalCloudMode?'':'<button class="btn danger" type="button" data-action="clear-demo">Limpar dados da demonstração</button>'}</div></form></div>`+
  (clinicalCloudMode?'<div class="panel"><h2>Acesso profissional</h2><p>A sessão fica ativa neste dispositivo. Use Sair para encerrar o acesso.</p><p role="status">Autoteste de anexos (arquivo fictício): ' +(clinicalStatus.attachmentCheck===true?'aprovado — gravação, leitura, arquivamento, reativação e exclusão.':clinicalStatus.attachmentCheck===false?'falhou; os demais serviços permanecem independentes.':'resultado ainda não disponível.')+'</p><a class="btn" href="/seguranca">Chave de recuperação</a><button class="btn" type="button" data-action="logout-session">Sair do ClinFormulas</button></div>':'');
}
function processProfessionalPhoto(file) {
  if(!file) return;
  const allowed=['image/jpeg','image/png','image/webp','image/heic','image/heif'];
  if(!allowed.includes(file.type) || file.size>8*1024*1024) {
    toast('Escolha uma foto JPG, PNG, WebP ou HEIC de até 8 MB.'); return;
  }
  const reader=new FileReader();
  reader.onerror=()=>toast('Não foi possível ler a foto.');
  reader.onload=()=>{
    const img=new Image();
    img.onerror=()=>toast('Formato de foto não suportado neste navegador.');
    img.onload=()=>{
      try{
        const size=256, canvas=document.createElement('canvas');
        canvas.width=size; canvas.height=size;
        const ctx=canvas.getContext('2d');
        if(!ctx) throw Error('canvas');
        const dim=Math.min(img.width,img.height);
        ctx.drawImage(img,(img.width-dim)/2,(img.height-dim)/2,dim,dim,0,0,size,size);
        const photo=canvas.toDataURL('image/jpeg',0.83);
        if(!/^data:image\/jpeg;base64,/i.test(photo)) throw Error('encoding');
        const prev=data.settings.photoData;
        data.settings.photoData=photo;
        try{persist();}catch(error){data.settings.photoData=prev;throw error;}
        render();toast('Foto profissional atualizada.');
      }catch(error){toast('Não foi possível armazenar a foto neste navegador.');}
    };
    img.src=reader.result;
  };
  reader.readAsDataURL(file);
}
function pageContent(){switch(ui.page){case'patients':return patients();case'conversation':return conversation();case'editor':return editor();case'formulas':return formulas();case'prescriptions':return prescriptions();case'orientation':return orientation();case'pressure':return monitoringPage('pressure');case'glucose':return monitoringPage('glucose');case'followup':return followup();case'simulator':return simulator();case'science':return science();case'docs':return docs();case'settings':return settings();default:return home();}}
function render(){
 const root=document.getElementById('app');
 if(clinicalCloudMode&&!clinicalStatus.ready){
  const msg=clinicalStatus.error||
   'Carregando acesso protegido aos dados clínicos...';
  root.innerHTML='<main class="clinical-gate" role="status">'+
   '<img src="'+IMG+'" alt="ClinFormulas" width="62" height="62">'+
   '<h1>ClinFormulas</h1><p>'+E(msg)+'</p>'+
   '<p>O cadastro de pacientes fica bloqueado até o armazenamento responder.</p>'+
   (clinicalStatus.error?(clinicalStatus.authRequired?
    '<button class="btn primary" data-clinical-login="1">Entrar com PIN</button> '+
    '<button class="btn" data-clinical-reload="1">Verificar novamente</button>':
    '<button class="btn primary" data-clinical-reload="1">Reabrir prontuário</button> '+
    '<button class="btn" data-clinical-login="1">Entrar com PIN</button>'):'')+
   '</main>';
  return;
 }
 root.innerHTML=layout();
 updateClinicalSyncUi();
 if(ui.page==='conversation'&&!visit()){
  const history=document.getElementById('research-history');
  if(history)history.scrollTop=history.scrollHeight;
 }
}
function readForm(form){return Object.fromEntries(new FormData(form).entries());}
function trimForm(obj){for(const k of Object.keys(obj))if(typeof obj[k]==='string')obj[k]=obj[k].trim();return obj;}
function saveFormula(form){const v=visit();if(!v)return;const next=trimForm(readForm(form));const duration=String(next.duration??'').trim();const validDuration=duration&&Number.isInteger(Number(duration))&&Number(duration)>0&&Number(duration)<=3650;Object.assign(v,next);v.duration=validDuration?Number(duration):null;v.revisions.push({ savedAt:new Date().toISOString(), ingredients:JSON.parse(JSON.stringify(v.ingredients)), formulaName:v.formulaName, posology:v.posology });persist();toast(v.duration===null?'Formulação salva. Duração permanece pendente.':'Formulação salva com versão registrada.');render();}
function preview(doc,chosen=visit(),service=null){if(ui.printProfile==='autonomo'&&!data.settings.professionalAddress){toast('Preencha o endereço profissional autônomo nas configurações para emitir nesse perfil.');return;}if(clinicalCloudMode&&(!clinicalStatus.ready||clinicalStatus.pending)){toast('Confirme que o prontuário foi sincronizado antes de emitir documentos.');return;}const v=chosen,p=v&&patientFor(v);if(!v||!p){toast('Vincule um paciente para emitir este documento individual. O rascunho permanece salvo.');return;}if(doc==='orientation'&&(!v.treatmentName||!v.posology)){toast('Salve o tratamento e a orientação antes de visualizar.');return;}if(doc==='prescription'&&v.aiDraftPendingReview){toast('Receituário bloqueado: conclua primeiro a revisão farmacêutica da proposta da IA.');setPage('editor');return;}if(doc==='service'&&!service){
 ui.serviceVisitId=v.id;render();
 document.getElementById('service-document-form')?.scrollIntoView({block:'start'});
 return;
}if(doc==='prescription'&&(!v.ingredients.length||!v.posology||!v.quantity)){toast('Complete substâncias, quantidade e posologia antes do receituário.');setPage('editor');return;}ui.doc=doc;
 const root=document.getElementById('print-root');
 if(root.classList.contains('measure-print'))return;
 root.innerHTML=renderPaper(doc,v,p,service);
 openPaper(root);
}
function openPaper(root){
 root.classList.add('measure-print');
 const previewWindow=window.open('about:blank','_blank');
 if(!previewWindow){
  root.classList.remove('measure-print');
  toast('Permita abrir uma nova aba para visualizar o PDF.');
  return;
 }
 previewWindow.opener=null;
 void openPrintPdf(root,previewWindow);
}
async function openPrintPdf(root,previewWindow){
 try {
  await Promise.all(Array.from(root.querySelectorAll('img'),image=>image.decode()));
  paginatePrint(root);
  const pages=Array.from(root.children);
  if(pages.some(page=>!page.classList.contains('print-sheet'))){
   previewWindow.close();
   window.print();
   return;
  }
  await Promise.all(Array.from(root.querySelectorAll('img'),image=>image.decode()));
  const pdf=buildPrintPdf(pages.map(rasterPrintPage));
  const url=URL.createObjectURL(pdf);
  previewWindow.location.replace(url);
  setTimeout(()=>URL.revokeObjectURL(url),300000);
 }catch(error){
  previewWindow.close();
  toast('Não foi possível abrir o PDF. Tente visualizar o documento novamente.');
 }finally{
  root.classList.remove('measure-print');
 }
}
function rasterPrintPage(page){
 const bounds=page.getBoundingClientRect();
 const canvas=document.createElement('canvas');
 canvas.width=1654;
 canvas.height=2339;
 const ctx=canvas.getContext('2d',{alpha:false});
 ctx.fillStyle='#fff';
 ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.scale(canvas.width/bounds.width,canvas.height/bounds.height);
 for(const img of page.querySelectorAll('img')){
  const box=img.getBoundingClientRect();
  ctx.drawImage(img,box.left-bounds.left,box.top-bounds.top,box.width,box.height);
 }
 for(const el of page.querySelectorAll('.map-print-summary,.map-daily-table td,.map-daily-table th')){
  const style=getComputedStyle(el),box=el.getBoundingClientRect();
  if(style.backgroundColor!=='rgba(0, 0, 0, 0)'&&style.backgroundColor!=='transparent'){
   ctx.fillStyle=style.backgroundColor;ctx.fillRect(box.left-bounds.left,box.top-bounds.top,box.width,box.height);
  }
 }
 for(const el of page.querySelectorAll('.print-head,.print-h,.print-section,.print-table td,.print-table th,.print-sign,.map-print-summary')){
  const style=getComputedStyle(el);
  const box=el.getBoundingClientRect();
  for(const side of ['Top','Bottom']){
   const width=parseFloat(style['border'+side+'Width']);
   if(!width)continue;
   ctx.fillStyle=style['border'+side+'Color'];
   ctx.fillRect(box.left-bounds.left,
    (side==='Top'?box.top:box.bottom-width)-bounds.top,box.width,width);
  }
 }
 const walker=document.createTreeWalker(page,NodeFilter.SHOW_TEXT);
 const range=document.createRange();
 for(let node=walker.nextNode();node;node=walker.nextNode()){
  if(!node.data.trim())continue;
  const style=getComputedStyle(node.parentElement);
  ctx.fillStyle=style.color;
  ctx.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
  ctx.textBaseline='alphabetic';
  const metrics=ctx.measureText('Ag');
  const ascent=metrics.fontBoundingBoxAscent||parseFloat(style.fontSize)*0.85;
  for(const line of printTextLines(node,range)){
   const width=ctx.measureText(line.text).width;
   if(!width||line.right<=line.left)continue;
   ctx.save();
   ctx.translate(line.left-bounds.left,line.top-bounds.top+ascent);
   ctx.scale((line.right-line.left)/width,1);
   ctx.fillText(line.text,0,0);
   ctx.restore();
  }
 }
 for(const item of page.querySelectorAll('.print-exam-list li')){
  const box=item.getBoundingClientRect();
  ctx.fillStyle='#182a43';
  ctx.beginPath();
  ctx.arc(box.left-bounds.left-8,box.top-bounds.top+12,1.7,0,Math.PI*2);
  ctx.fill();
 }
 const encoded=canvas.toDataURL('image/jpeg',0.93).split(',')[1];
 return {width:canvas.width,height:canvas.height,bytes:Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))};
}
function printTextLines(node,range){
 const lines=[];
 const rects=(start,end)=>{
  range.setStart(node,start);
  range.setEnd(node,end);
  return range.getClientRects();
 };
 const append=(text,box,space)=>{
  if(!box.width)return;
  const last=lines[lines.length-1];
  if(last&&Math.abs(last.top-box.top)<0.5){
   last.text+=(space?' ':'')+text;
   last.right=box.right;
  }else lines.push({text,top:box.top,left:box.left,right:box.right});
 };
 let previousEnd=0;
 for(const word of node.data.matchAll(/[^ \t\r\n\f]+/gu)){
  const start=word.index,end=start+word[0].length;
  const boxes=rects(start,end);
  if(boxes.length===1)append(word[0],boxes[0],start>previousEnd);
  else{
   let offset=start;
   for(const char of word[0]){
    const next=offset+char.length;
    const box=rects(offset,next)[0];
    if(box)append(char,box,offset===start&&start>previousEnd);
    offset=next;
   }
  }
  previousEnd=end;
 }
 return lines;
}
function buildPrintPdf(images){
 const encoder=new TextEncoder();
 const parts=[];
 const offsets=[0];
 let length=0;
 const write=value=>{
  const bytes=typeof value==='string'?encoder.encode(value):value;
  parts.push(bytes);
  length+=bytes.length;
 };
 const object=(id,body,stream)=>{
  offsets[id]=length;
  write(id+' 0 obj\n'+body);
  if(stream){write('\nstream\n');write(stream);write('\nendstream');}
  write('\nendobj\n');
 };
 const width='595.2756',height='841.8898';
 write('%PDF-1.4\n');
 object(1,'<< /Type /Catalog /Pages 2 0 R >>');
 object(2,'<< /Type /Pages /Count '+images.length+' /Kids ['+
  images.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
 for(const [i,image] of images.entries()){
  const page=3+i*3;
  object(page,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+width+' '+height+
   '] /Resources << /XObject << /Sheet '+(page+1)+' 0 R >> >> /Contents '+(page+2)+' 0 R >>');
  object(page+1,'<< /Type /XObject /Subtype /Image /Width '+image.width+' /Height '+image.height+
   ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+image.bytes.length+' >>',image.bytes);
  const commands=encoder.encode('q '+width+' 0 0 '+height+' 0 0 cm /Sheet Do Q');
  object(page+2,'<< /Length '+commands.length+' >>',commands);
 }
 const xref=length;
 write('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
 for(const offset of offsets.slice(1))write(String(offset).padStart(10,'0')+' 00000 n \n');
 write('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
 return new Blob(parts,{type:'application/pdf'});
}
function paginatePrint(root){
 const first=root.firstElementChild;
 const content=first.querySelector('.print-content');
 const footer=first.querySelector('.print-foot');
 const bottomArt=first.querySelector('.print-art-bottom');
 const blocks=Array.from(content.children);
 const pages=[first];
 const newPage=()=>{
  const page=first.cloneNode(false);
  const section=content.cloneNode(false);
  page.append(section,bottomArt.cloneNode(true));
  root.append(page);
  pages.push(page);
  return section;
 };
 const fits=page=>{
  const body=page.querySelector('.print-content');
  const limit=footer.parentElement===page
   ?footer.getBoundingClientRect().top
   :page.getBoundingClientRect().bottom-30*96/25.4;
  return body.getBoundingClientRect().bottom<=limit+0.5;
 };
 const useNaturalFlow=()=>{
  pages.slice(1).forEach(page=>page.remove());
  first.classList.remove('print-sheet');
  footer.append(bottomArt);
  content.replaceChildren(...blocks);
  first.append(footer);
 };
 first.classList.add('print-sheet');
 content.replaceChildren();
 footer.remove();
 let section=content;
 for(const block of blocks){
  section.append(block);
  if(fits(section.parentElement))continue;
  if(section.children.length===1){useNaturalFlow();return;}
  section=newPage();
  section.append(block);
  if(!fits(section.parentElement)){useNaturalFlow();return;}
 }
 section.parentElement.append(footer);
 if(fits(section.parentElement))return;
 footer.remove();
 const lastBlock=section.lastElementChild;
 const next=newPage();
 next.append(lastBlock);
 next.parentElement.append(footer);
 if(!fits(next.parentElement))useNaturalFlow();
}
function printIdentity(){const s=data.settings;return ui.printProfile==='autonomo'?{...s,workplace:'Atendimento farmacêutico autônomo',address:s.professionalAddress||'',cnpj:'',businessPhone:''}:s;}
function printProfileControl(){return '<div class="field"><label for="print-profile">Identificação no documento</label><select id="print-profile"><option value="farmacia" '+(ui.printProfile==='farmacia'?'selected':'')+'>Farmácia</option><option value="autonomo" '+(ui.printProfile==='autonomo'?'selected':'')+'>Profissional autônomo</option></select></div>';}
function renderPaper(doc,v,p,service){const s=printIdentity(), names={clinical:'FICHA CLÍNICA / CADASTRO',prescription:'RECEITUÁRIO MAGISTRAL',attendance:'DECLARAÇÃO DE COMPARECIMENTO À CONSULTA FARMACÊUTICA',labs:'SOLICITAÇÃO DE EXAMES LABORATORIAIS',service:'DECLARAÇÃO DE SERVIÇO FARMACÊUTICO',protocol:'PROTOCOLO COMPLEMENTAR',orientation:'ORIENTAÇÃO FARMACÊUTICA',pressure:'MAPA HIPERTENSIVO',glucose:'MAPA DE GLICEMIA CAPILAR'};const line=(label,value)=>`<div class="print-section"><span class="print-label">${label}:</span> ${E(value||'—')}</div>`;const header=`<div class="print-head"><img src="${IMG}" alt="Logo oficial ClinFormulas"/><div><strong class="print-brand">Clin<em>Formulas</em></strong><small>Inteligência Clínica e Magistral</small><div class="print-institution"><b>${E(s.professional)}</b><br>${E(s.role)} — ${E(s.crf)}<br><b>${E(s.workplace)}</b><br>${E(s.address)}</div></div></div>`;const common=line('Paciente',p.name)+line('Data do atendimento',fmtDate(v.date))+line('Telefone',p.phone);let body='';if(doc==='prescription'){body=common+line('Endereço do paciente',p.address)+`<table class="print-table"><thead><tr><th>Substância</th><th>Dose</th></tr></thead><tbody>${v.ingredients.map(i=>`<tr><td>${E(i.name)}</td><td>${E(i.dose)} ${E(i.unit||'mg')}</td></tr>`).join('')}</tbody></table>`+line('Apresentação',v.presentation)+line('Via de administração',v.route)+line('Quantidade para manipular',v.quantity)+line('Posologia',v.posology)+line('Horários',v.schedules)+line('Relação com refeições',v.meals)+line('Duração',v.duration+' dias')+line('Orientações',v.observations);}else if(doc==='orientation'){body=common+line('Medicamento / tratamento',v.treatmentName)+line('Apresentação e concentração',v.treatmentPresentation)+line('Dose e frequência',v.posology)+line('Via',v.route)+line('Horários',v.schedules)+line('Relação com refeições',v.meals)+line('Duração',v.treatmentDuration)+line('Quantidade',v.quantity)+line('Orientações e monitoramento',v.observations)+line('Revisão e encaminhamento',v.followUp)+ '<p>Orientação farmacêutica; não substitui receituário obrigatório.</p>';}else if(doc==='pressure'||doc==='glucose'){body=monitoringPaper(doc,service,p);}else if(doc==='clinical'&&v.registrationOnly){body=line('Paciente',p.name)+line('Nascimento',fmtDate(p.dob))+line('Sexo',p.sex)+line('Telefone',p.phone)+line('Endereço',p.address)+line('Peso (kg)',p.weight)+line('Altura (cm)',p.height)+line('Observações gerais',p.notes);names.clinical='FICHA DE CADASTRO';}else if(doc==='clinical'){body=common+line('Nascimento',fmtDate(p.dob))+line('Endereço',p.address)+line('Peso (kg)',p.weight)+line('Altura (cm)',p.height)+line('Observações gerais do cadastro',p.notes)+line('Motivo da consulta e objetivo clínico',normalizeClinicalAssessment(v.assessment).chiefComplaint)+line('Sintomas e evolução',normalizeClinicalAssessment(v.assessment).symptoms)+line('Histórico clínico',normalizeClinicalAssessment(v.assessment).clinicalHistory)+line('Medicamentos em uso',normalizeClinicalAssessment(v.assessment).medications)+line('Alergias e reações',normalizeClinicalAssessment(v.assessment).allergies)+line('Exames e resultados',normalizeClinicalAssessment(v.assessment).labResults)+line('Restrições e riscos',normalizeClinicalAssessment(v.assessment).riskFactors)+line('Plano de acompanhamento',normalizeClinicalAssessment(v.assessment).followUpPlan);}else if(doc==='attendance'){body=common+line('Horário de entrada','_________')+line('Horário de saída','_________')+`<p>Declaramos, para fins de comprovação, que a pessoa identificada compareceu à consulta farmacêutica em ${E(s.workplace)} no período efetivamente confirmado.</p>`;}else if(doc==='labs'){
 const request=v.labExamRequest||{};
 body=common+line('Finalidade',request.context?.purpose)+
  '<h2>Exames solicitados</h2><ul class="print-exam-list">'+
  selectedLabExams(request.exams,true).map(exam=>'<li>'+E(exam)+'</li>').join('')+'</ul>';
 }else if(doc==='service'){body=common+(s.cnpj?line('CNPJ',s.cnpj):'')+(s.businessPhone?line('Telefone institucional',s.businessPhone):'')+line('Serviço efetivamente realizado',service?.performed)+line('Resultado e observações',service?.result);}else{body=common+line('Formulação vinculada',v.formulaName)+line('Orientações educativas complementares',v.protocol||'Não informado')+`<p>Intensidade progressiva, iniciando leve e evoluindo gradualmente conforme condicionamento e tolerância, se aplicável.</p>`;}return `<article class="print-page ${doc==='pressure'||doc==='glucose'?'map-print':''}"><div class="print-content">${clinicalCloudMode?'<p><strong>SEM ASSINATURA — CONFERÊNCIA PROFISSIONAL</strong></p>':'<p><strong>RASCUNHO DE TESTE — SEM ASSINATURA</strong></p>'}
 <img class="print-art print-art-top" src="data:image/webp;base64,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" alt="">
 ${header}<h1 class="print-h">${names[doc]}</h1>${body}</div><div class="print-foot">
 <div class="print-sign"><span class="print-sign-label">Assinatura do farmacêutico</span><br><b>${E(s.professional)}</b><br>${E(s.role)} — ${E(s.crf)}</div></div> <img class="print-art print-art-bottom" src="data:image/webp;base64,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" alt="">
</article>`;}
function handleClick(event){const b=event.target.closest('[data-patient-registration],[data-patient-doc],[data-patient-map],[data-test-consensus],[data-delete-patient],[data-delete-visit-draft],[data-archive-patient],[data-reactivate-patient],[data-fast-recipe],[data-cancel-fast-recipe],[data-reset-research],[data-clinical-reload],[data-clinical-login],[data-science-sync],[data-page],[data-action],[data-select-patient],[data-review-visit],[data-open-visit],[data-add-ingredient],[data-remove-ingredient],[data-print-visit],[data-complete],[data-doc],[data-science-check],[data-import-draft],[data-save-anon-draft],[data-open-anon-draft],[data-link-anon-draft],[data-delete-anon-draft],[data-ingest-anvisa],[data-anvisa-batch]');if(!b)return;
if(b.dataset.patientMap){const pid=patient()?.id,type=b.dataset.patientMap;if(!pid||!activePatientId(pid)||!MAP_TYPES[type])return;const existing=mapCases(type).filter(c=>c.patientId===pid).sort((a,b)=>Number(!!a.closedAt)-Number(!!b.closedAt)||b.createdAt.localeCompare(a.createdAt))[0];ui.mapId=existing?.id||null;ui.mapPatientId=pid;setPage(type);return;}
if(b.dataset.action==='logout-session'){
  if(clinicalStatus.pending){toast('Aguarde a sincronização dos dados antes de sair.');return;}
  if(!confirm('Encerrar a sessão deste dispositivo?'))return;
  b.disabled=true;
  void fetch('/auth/logout',{method:'POST',credentials:'same-origin'}).then(r=>{
    if(r.status!==204)throw Error('logout');
    location.replace('/');
  }).catch(()=>{b.disabled=false;toast('Não foi possível encerrar a sessão. Tente novamente.');});
  return;
}
if(b.dataset.testConsensus){void testConsensusConnection();return;}
if(b.dataset.deleteVisitDraft){deleteVisitDraft(b.dataset.deleteVisitDraft);return;}
if(b.dataset.archivePatient){changePatientArchive(true,b.dataset.archivePatient);return;}
if(b.dataset.reactivatePatient){changePatientArchive(false,b.dataset.reactivatePatient);return;}
if(b.dataset.deletePatient){deleteSelectedPatient(b.dataset.deletePatient);return;}
if(b.dataset.cancelFastRecipe){quickRecipe.messageId=null;render();return;}
if(b.dataset.fastRecipe){
 const message=anonymousResearch.chat.find(m=>m.id===b.dataset.fastRecipe);
 if(!message?.draft||!['draft','preliminary_draft'].includes(message.draft.decision)||
   !message.draft.ingredients?.length||message.draft.ingredients.some(x=>!x.dose_supported)||
   message.draft.red_flags?.length){
  toast('Proposta sem doses verificadas ou com alerta; revise antes de continuar.');
  return;
 }
 if(!clinicalCloudMode||!clinicalStatus.ready){
  toast('Receituário disponível somente no acesso clínico protegido.');
  return;
 }
 quickRecipe.messageId=message.id;render();return;
}
if(b.dataset.resetResearch){
 if(!confirm('Iniciar outra conversa e encerrar o histórico atual?'))return;
 anonymousResearch.chat=[];anonymousResearch.currentDraftId=null;
 persistResearchConversation();render();return;
}
if(b.dataset.clinicalLogin){location.assign('/api/clinical/login');return;}
if(b.dataset.clinicalReload){clinicalStatus.error=null;clinicalStatus.ready=false;void initializeClinicalRecords();return;}if(b.dataset.importDraft){const v=visit();importFormulaDraft(v?.chat?.find(m=>m.id===b.dataset.importDraft));return;}if(b.dataset.saveAnonDraft){saveAnonymousCase(b.dataset.saveAnonDraft);return}
if(b.dataset.openAnonDraft){openAnonymousCase(b.dataset.openAnonDraft);return}
if(b.dataset.linkAnonDraft){linkAnonymousCase(b.dataset.linkAnonDraft);return}
if(b.dataset.deleteAnonDraft){deleteAnonymousCase(b.dataset.deleteAnonDraft);return}
if(b.dataset.anvisaBatch){void prepareAnvisaBatch();return;}
if(b.dataset.ingestAnvisa){void ingestAnvisaDocument(b.dataset.ingestAnvisa);return;}
if(b.dataset.scienceSync){void requestAnvisaSynchronization();return;}
if(b.dataset.scienceCheck){void checkScientificServices(b.dataset.scienceCheck);return;}if(b.dataset.page){const dest=b.dataset.page;if(dest==='orientation'&&visit()?.kind!=='industrial')startVisit(null,'orientation');else if(dest==='editor'&&(!visit()||visit().kind==='industrial')){const source=visit();const linked=createVisit(source?.patientId||null,'magistral');if(source){linked.assessment=normalizeClinicalAssessment(source.assessment);linked.chat=JSON.parse(JSON.stringify(source.chat||[]));linked.sourceVisitId=source.id;persist();}setPage('editor');}else {if(dest==='pressure'||dest==='glucose'){ui.mapId=null;ui.mapPatientId=null;}setPage(dest);}return;}if(b.dataset.patientRegistration){const p=patient();if(!p||p.id!==b.dataset.patientRegistration)return;preview('clinical',{patientId:p.id,date:yyyyMmDd(),assessment:{},registrationOnly:true});return;}
if(b.dataset.patientDoc){const p=patient(),v=data.visits.find(x=>x.id===b.dataset.visitId&&x.patientId===p?.id&&p.id===b.dataset.patientId);if(!v||!useVisit(v))return;if(b.dataset.patientDoc==='labs'){setPage('conversation');const el=document.querySelector('.exam-section');if(el){el.open=true;el.scrollIntoView({block:'start'});}return;}preview(b.dataset.patientDoc,v);return;}
if(b.dataset.selectPatient){const chosen=data.patients.find(p=>p.id===b.dataset.selectPatient);if(!chosen)return;ui.archivedPatients=isArchivedPatient(chosen);ui.patientId=chosen.id;ui.visitId=null;ui.serviceVisitId=null;render();return;}if(b.dataset.reviewVisit){const v=data.visits.find(x=>x.id===b.dataset.reviewVisit);if(v&&useVisit(v)){setPage('conversation');}return;}if(b.dataset.openVisit){const v=data.visits.find(x=>x.id===b.dataset.openVisit);if(v&&useVisit(v)){setPage(v.kind==='industrial'?'orientation':'editor');}return;}if(b.dataset.printVisit){const v=data.visits.find(x=>x.id===b.dataset.printVisit);if(v&&useVisit(v)){preview('prescription',v);}return;}if(b.dataset.doc==='labs'){if(!visit()){toast('Selecione primeiro um atendimento.');return;}ui.doc='labs';render();document.getElementById('lab-exam-form')?.scrollIntoView({block:'center'});return;}if(b.dataset.doc){preview(b.dataset.doc);return;}if(b.dataset.removeIngredient){const v=visit();if(!v)return;v.ingredients=v.ingredients.filter(i=>i.id!==b.dataset.removeIngredient);if(v.aiDraftImportedAt)v.aiDraftPendingReview=true;persist();render();return;}if(b.dataset.complete){const v=data.visits.find(x=>x.id===b.dataset.complete);if(v&&activePatientId(v.patientId)){v.status=v.status==='finalizado'||v.status==='rascunho'?'em acompanhamento':'finalizado';persist();render();}return;}
const a=b.dataset.action;if(a==='load-exams'){void loadPatientExams(patient());return;}if(a==='use-medication-ocr'){confirmMedicationOCR(b.closest('form'));return;}if(a==='archived-registry'||a==='active-registry'){ui.archivedPatients=a==='archived-registry';ui.patientId=null;ui.visitId=null;ui.search='';render();return;}if(a==='archive-patient'||a==='reactivate-patient'){changePatientArchive(a==='archive-patient');return;}if(a==='delete-patient'){deleteSelectedPatient();return;}if(a==='new-visit'){startVisit(ui.page==='patients'?ui.patientId:null);return;}if(a==='new-formula'){startVisit(null,'editor');return;}if(a==='new-orientation'){startVisit(null,'orientation');return;}if(a==='orientation-from-visit'){const source=visit();if(!source)return;if(source.kind==='industrial'){setPage('orientation');return;}let linked=data.visits.find(v=>v.kind==='industrial'&&v.sourceVisitId===source.id);if(!linked){linked=createVisit(source.patientId,'industrial');linked.sourceVisitId=source.id;linked.assessment=normalizeClinicalAssessment(source.assessment);linked.chat=JSON.parse(JSON.stringify(source.chat||[]));persist();}useVisit(linked);setPage('orientation');return;}if(a==='new-map'){newMonitoringCase(ui.page);return;}if(a==='close-map'){closeMonitoring();return;}if(a==='print-map'){previewMonitoring(ui.page,false);return;}if(a==='print-blank-map'){previewMonitoring(ui.page,true);return;}if(a==='clear-patient'){ui.patientId=null;render();}if(a==='add-ingredient'){const v=visit();if(v){v.ingredients.push({id:uid('ing'),name:'',dose:'',unit:'mg',role:'',target:'',evidence:''});if(v.aiDraftImportedAt)v.aiDraftPendingReview=true;persist();render();}}if(a==='confirm-ai-review'){const v=visit();if(!v?.aiDraftPendingReview)return;if(!v.ingredients.length||!v.quantity||!v.posology){toast('Complete composição, quantidade e posologia antes de confirmar.');return;}if(!confirm('Confirma ter revisado clinicamente doses, interações, contraindicações, formulação e orientações? Isso não constitui assinatura digital.'))return;v.aiDraftPendingReview=false;v.aiDraftReviewedAt=new Date().toISOString();persist();render();toast('Revisão registrada. Documentos ainda exigem assinatura profissional.');return;}if(a==='save-protocol'){const v=visit();if(v){v.protocol=document.getElementById('protocol-text')?.value||'';persist();toast('Protocolo educativo salvo.');}}if(a==='test-sound'){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error();const c=new AC(),o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=660;g.gain.setValueAtTime(.10,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.25);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.25);o.onended=()=>c.close();toast('Som de demonstração reproduzido.');}catch(e){toast('Som indisponível neste navegador.');}}if(a==='remove-photo'){delete data.settings.photoData;persist();render();toast('Foto removida.');}if(a==='clear-demo'){if(clinicalCloudMode){toast('Limpeza geral desabilitada no prontuário protegido.');return;}if(confirm('Apagar os dados locais desta demonstração?')){if(!clinicalCloudMode)localStorage.removeItem(STORAGE_KEY);Object.assign(data,initialState());if(clinicalCloudMode)persist('delete');ui.patientId=null;ui.visitId=null;setPage('home');toast(clinicalCloudMode?'Exclusão solicitada ao banco seguro. Confirme a sincronização.':'Demonstração limpa.');}}}
async function submitScientificManifest(form){
 if(!aiSession.indexReady){toast('Biblioteca científica ainda não está conectada.');return}
 const file=form.elements.namedItem('manifestFile')?.files?.[0];
 const confirmed=!!form.elements.namedItem('attestation')?.checked;
 if(!file||!confirmed){toast('Selecione manifesto revisado e confirme a responsabilidade profissional.');return}
 if(file.size>500000){toast('Manifesto excede 500 KB. Divida o documento.');return}
 try{
  const manifest=JSON.parse(await file.text());
  if(manifest.reviewStatus!=='approved'||!Array.isArray(manifest.sections)||
     !manifest.sections.length)
    throw Error('Manifesto sem aprovação ou trechos revisados');
  const hash=async input=>{
    const bytes=new TextEncoder().encode(String(input));
    const buffer=await crypto.subtle.digest('SHA-256',bytes);
    return Array.from(new Uint8Array(buffer),n=>n.toString(16).padStart(2,'0')).join('');
  };
  let allContent='';
  for(const section of manifest.sections){
    section.sha256=await hash(String(section.body||'').trim());
    allContent+=String(section.heading||'').trim()+'\n'+String(section.body||'').trim()+'\n';
  }
  manifest.sha256=await hash(allContent);
  const res=await fetch('/api/science/import-reviewed',{method:'POST',
   credentials:'same-origin',headers:{'content-type':'application/json','accept':'application/json'},
   body:JSON.stringify({manifest,attestation:true})});
  const outcome=await res.json();
  if(!res.ok)throw Error(String(outcome.error||'Manifesto não aprovado'));
  toast('Documento oficial importado. Trechos aprovados: '+String(outcome.sections||0));
  scienceCheck.lastCheck=null;
  void checkScientificServices('sources');
 }catch(error){
  toast('Falha na importação: '+String(error?.message||'Arquivo inválido').slice(0,120));
 }
}
function handleSubmit(event){
  const f=event.target;
  if(!f.matches('#lab-exam-form,#service-document-form,#quick-recipe-form,#patient-form,#settings-form,#chat-form,#research-form,#formula-form,#assessment-form,#orientation-form,#monitoring-form,#science-import-form,#science-search-form'))return;
  event.preventDefault();
  if(f.id==='monitoring-form'){saveMonitoring(f);return;}
  if(f.id==='orientation-form'){const v=visit();if(!v)return;Object.assign(v,trimForm(readForm(f)));v.kind='industrial';persist();render();toast('Orientação salva para revisão.');return;}
  if(f.id==='lab-exam-form'){
    const v=visit();if(!v||v.id!==f.dataset.visitId)return;
    const action=event.submitter?.value||'save-exams';
    saveExamSelection(v,f,action);persist();render();toast('Seleção de exames salva para revisão.');
    if(action==='print-exams')printExamSelection(v);
    return;
  }
  if(f.id==='service-document-form'){
    const v=visit(), service=trimForm(readForm(f));
    if(!v||v.id!==ui.serviceVisitId||!service.performed){
      toast('Informe o serviço realizado no atendimento selecionado.');return;
    }
    preview('service',v,service);return;
  }
  if(f.id==='quick-recipe-form'){
    const message=anonymousResearch.chat.find(m=>m.id===quickRecipe.messageId);
    const d=message?.draft;
    if(!d||!d.ingredients?.length||d.ingredients.some(x=>!x.dose_supported)||d.red_flags?.length){
      toast('Revise a proposta antes de criar um receituário.');return;
    }
    const val=trimForm(readForm(f));
    let pid=val.selectedPatient;
    if(pid&&!activePatients().some(p=>p.id===pid)){
      toast('Selecione um paciente existente.');return;
    }
    if(!pid){
      if(!val.patientName){const v=createVisit(null,'magistral');quickRecipe.messageId=null;useVisit(v);importFormulaDraft(message);return;}
      if(val.patientName.trim().length<2){toast('Informe o nome do paciente ou deixe em branco para rascunho.');return;}
      const raw=val.patientPhone||'';val.patientPhone=raw?formatPatientPhone(raw):'';
      if(raw&&!val.patientPhone){toast(patientPhoneHint);return;}
      const duplicated=findPotentialDuplicatePatient(data.patients,{
       name:val.patientName,phone:val.patientPhone},'');
      if(duplicated){if(isArchivedPatient(duplicated)){toast("Paciente arquivado. Reative antes de vincular.");return;}pid=duplicated.id;}
      else{
       pid=uid('pac');data.patients.push({id:pid,name:val.patientName.trim(),
        phone:val.patientPhone.trim(),dob:''});
      }
    }
    const label='Caso '+String((data.anonymousDrafts||[]).length+1).padStart(2,'0');
    const saved=createAnonymousFormulaDraft(data,d,label,message.sources);
    if(!saved){toast('Não foi possível preparar o rascunho.');return;}
    const v=linkAnonymousDraftToPatient(data,saved.id,pid);
    if(!v){toast('Não foi possível vincular o atendimento.');return;}
    quickRecipe.messageId=null;
    persist();useVisit(v);setPage('editor');
    toast('Proposta aberta para revisão farmacêutica; não é receita assinada.');
    return;
  }
  if(f.id==='science-search-form'){void searchScientificLibrary(f);return;}
  if(f.id==='science-import-form'){void submitScientificManifest(f);return;}
  if(f.id==='patient-form'){
    if(isArchivedPatient(patient())){toast('Reative o paciente antes de editar.');return;}
    const val=trimForm(readForm(f));
    if(!val.name||val.name.trim().length<2){toast('Informe ao menos o nome para identificar o cadastro.');return;}
    const rawPhone=val.phone||'';val.phone=rawPhone?formatPatientPhone(rawPhone):'';
    if(rawPhone&&!val.phone){toast(patientPhoneHint);return;}
    if(val.dob&&(!parseISODate(val.dob)||val.dob>yyyyMmDd())){toast('Revise a data de nascimento.');return;}
    const existing=findPotentialDuplicatePatient(data.patients,val,ui.patientId||'');
    if(existing){
      ui.patientId=existing.id;ui.archivedPatients=isArchivedPatient(existing);
      render();
      toast('Cadastro semelhante já existente. Registro selecionado; confira os dados antes de continuar.');
      return;
    }
    if(!ui.patientId||!patient()){
      const id=uid('pac');
      data.patients.push({id,...val});
      ui.patientId=id;
    }else Object.assign(patient(),val);
    persist();
    render();
    toast('Cadastro salvo. Para continuar, toque em Iniciar avaliação clínica.');
  }else if(f.id==='assessment-form'){
    const v=visit();
    if(!v){toast('Selecione um atendimento válido.');return;}
    v.assessment=normalizeClinicalAssessment(trimForm(readForm(f)));
    v.assessmentUpdatedAt=new Date().toISOString();
    saveExamSelection(v,f,event.submitter?.value);
    persist();
    render();
    toast('Avaliação clínica salva neste atendimento.');
    if(event.submitter?.value==='analyze')void analyzeAssessment(v);
    if(event.submitter?.value==='print-exams')printExamSelection(v);
  }else if(f.id==='settings-form'){
    Object.assign(data.settings,trimForm(readForm(f)));
    persist();
    render();
    toast('Identificação profissional salva.');
  }else if(f.id==='research-form'){
    const val=trimForm(readForm(f));
    if(!val.message||aiSession.busy)return;
    const question=val.message.slice(0,2500);
    anonymousResearch.chat.push({id:uid('msg'),role:'user',text:question,createdAt:new Date().toISOString()});
    persistResearchConversation();render();
    if(aiSession.ready)void sendScientificQuestion(anonymousResearch,question,'auto');
    else toast('A IA ainda não está disponível neste endereço.');
  }else if(f.id==='chat-form'){
    const val=trimForm(readForm(f));
    if(!val.message)return;
    const v=visit();if(!v)return;
    if(aiSession.busy)return;
    v.chat.push({id:uid('msg'),role:'user',text:val.message.slice(0,2500),createdAt:new Date().toISOString()});
    persist();render();
    if(aiSession.ready)void sendScientificQuestion(v,val.message.slice(0,2500),'auto');
    else toast('Observação registrada; serviço de IA indisponível neste endereço.');
  }else if(f.id==='formula-form')saveFormula(f);
}
function handleChange(e){const control=e.target;
if(control.closest?.('#monitoring-form')){
 if(control.matches('[data-medication-photo]')){const file=control.files?.[0];if(file)void recognizeMedicationPhoto(control.closest('form'),file);control.value='';return;}
 updateMonitoringMedicationFields(control.closest('form'));return;
}
if(control.hasAttribute('data-anvisa-parts')){
 const files=Array.from(control.files||[]);if(files.length)void uploadAnvisaParts(files);
 return;
}
if(control.dataset.anvisaPdf){
 const file=control.files?.[0];if(file)void uploadAnvisaDocument(control.dataset.anvisaPdf,file);
 return;
}
if(['patient-exam-gallery','patient-exam-camera'].includes(control.id)){
 const files=Array.from(control.files||[]).slice(0,6);
 control.value='';
 if(files.length)void loadPatientExams(patient(),files);
 return;
}
if(control.id==='patient-doc-visit'){const p=patient(),v=data.visits.find(x=>x.id===control.value&&x.patientId===p?.id);if(v){useVisit(v);ui.serviceVisitId=null;render();}return;}if(control.id==='map-case'){ui.mapId=control.value||null;ui.mapPatientId=activeMap(ui.page)?.patientId||null;render();return;}if(control.id==='map-patient'){linkMonitoringPatient(control.value);return;}if(control.id==='visit-patient'){const v=visit();if(v){const pid=control.value||null;if(pid&&!activePatients().some(p=>p.id===pid))return;if(v.patientId&&v.patientId!==pid&&!confirm('Alterar o vínculo deste atendimento? Confira que os registros pertencem à pessoa selecionada.')){render();return;}v.patientId=pid;ui.patientId=pid;persist();render();}return;}if(control.id==='print-profile'){ui.printProfile=control.value==='autonomo'?'autonomo':'farmacia';return;}if(control.id==='professional-photo-input'){processProfessionalPhoto(control.files?.[0]);return;}if(control.dataset.ingField){const outer=control.closest('[data-ingredient-id]');const v=visit();const x=v?.ingredients.find(i=>i.id===outer.dataset.ingredientId);if(x){x[control.dataset.ingField]=control.value;if(v.aiDraftImportedAt)v.aiDraftPendingReview=true;persist();}return;}if(control.closest?.('#formula-form') && control.name){const v=visit();if(v){v[control.name]=control.value;if(v.aiDraftImportedAt)v.aiDraftPendingReview=true;persist();}return;}if(control.id==='sim-visit'){const v=data.visits.find(x=>x.id===control.value);if(v){useVisit(v);render();}}if(control.id==='doc-visit'){const v=data.visits.find(x=>x.id===control.value);if(v){useVisit(v);render();}}}
window.addEventListener('pageshow',event=>{if(clinicalCloudMode&&event.persisted)location.reload();});
window.addEventListener('popstate',()=>{ui.page=pageFromUrl();ui.mapId=null;ui.mapPatientId=null;render();resetPageScroll();});
if(typeof addEventListener==='function')addEventListener('beforeunload',event=>{
 if(clinicalCloudMode&&clinicalStatus.pending>0){
  event.preventDefault();event.returnValue='';
 }
});
document.addEventListener('click',handleClick);document.addEventListener('submit',handleSubmit);document.addEventListener('change',handleChange);document.addEventListener('input',e=>{
 const input=e.target;
 if(input.matches('#patient-form input[name="phone"],#quick-recipe-form input[name="patientPhone"]')){
  const digits=patientPhoneDigits(input.value).slice(0,11);
  if(input.value!==digits)input.value=digits;
  return;
 }
 if(e.target.id==='patient-filter'){ui.search=e.target.value;const root=document.getElementById('patient-results');if(root)root.innerHTML=filteredPatientRegistry().map(patientCard).join('')||empty('Nenhum resultado','Revise a busca.');}});
// Uma demonstração contém apenas dados explicitamente criados pelo usuário; não há pacientes reais embutidos.
render();
void initializeClinicalRecords();
void initializeScientificAssistant();

