import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium, webkit } from 'playwright';
const output='homologacao-navegador';
await fs.mkdir(output,{recursive:true});
const engines=[['chromium',chromium],['webkit',webkit]];
for (const [name,engine] of engines){
 const browser=await engine.launch({headless:true});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 const errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:8765/');
 await page.waitForFunction(()=>typeof renderPaper==='function');
 await page.evaluate(()=>{
  const p={id:'test_patient',name:'PACIENTE FICTÍCIO — TESTE',phone:'',dob:'1990-01-01',sex:'Feminino',address:'Endereço fictício',notes:'Homologação sem validade clínica'};
  data.patients.push(p);
  const v=createVisit(p.id,'magistral');
  Object.assign(v,{ingredients:[{id:'ing_test',name:'Substância fictícia',dose:'1',unit:'mg'}],quantity:'30 unidades',posology:'Exemplo fictício',duration:30,treatmentName:'Produto fictício',treatmentPresentation:'Exemplo',treatmentDuration:'30 dias',labExamRequest:{context:{purpose:'Consulta pontual'},exams:['Hemograma completo']}});
  window.fixtures={p,v};
 });
 await page.evaluate(()=>{const d=createVisit(null,'magistral');window.draftId=d.id;setPage('formulas');});
 await page.locator('[data-delete-visit-draft]').waitFor();
 assert.equal(await page.locator('[data-delete-visit-draft]').count(),1);
 page.once('dialog',d=>d.dismiss());
 await page.locator('[data-delete-visit-draft]').click();
 assert.equal(await page.locator('[data-delete-visit-draft]').count(),1);
 page.once('dialog',d=>d.accept());
 await page.locator('[data-delete-visit-draft]').click();
 assert.equal(await page.locator('[data-delete-visit-draft]').count(),0);
 assert.ok(await page.evaluate(()=>data.visits.some(v=>v.id===fixtures.v.id)&&!data.visits.some(v=>v.id===draftId)));
 await page.evaluate(()=>setPage('patients'));
 assert.equal(await page.locator('[data-archive-patient]').count(),1);
 page.once('dialog',d=>d.accept());
 await page.locator('[data-archive-patient]').click();
 assert.equal(await page.locator('[data-archive-patient]').count(),0);
 await page.locator('[data-action="archived-registry"]').click();
 assert.equal(await page.locator('[data-reactivate-patient]').count(),1);
 page.once('dialog',d=>d.accept());
 await page.locator('[data-reactivate-patient]').click();
 await page.locator('[data-action="active-registry"]').click();
 assert.equal(await page.locator('[data-archive-patient]').count(),1);
 await page.evaluate(()=>setPage('pressure'));
 const style=await page.evaluate(()=>{const root=document.querySelector('#app'),field=document.querySelector('.field input');root.scrollTop=150;return {top:root.getBoundingClientRect().top,scroll:root.scrollTop,windowScroll:window.scrollY,border:getComputedStyle(field).borderTopColor,borderWidth:getComputedStyle(field).borderTopWidth};});
 assert.ok(style.top>=12&&style.scroll>0&&style.windowScroll===0);
 assert.equal(style.border,'rgb(100, 124, 144)');assert.equal(style.borderWidth,'2px');
 await page.evaluate(()=>setPage('home'));
 assert.equal(await page.evaluate(()=>document.querySelector('#app').scrollTop),0);
 const warnings=[];
 for(const width of [320,375,390,430,768,1280]){
  await page.setViewportSize({width,height:844});
  for(const route of ['home','patients','editor','formulas','prescriptions','followup','simulator','science','docs','settings','orientation','pressure','glucose','conversation']){
   const result=await page.evaluate(route=>{
    setPage(route);
    const w=document.documentElement.clientWidth;
    return {route,scroll:document.documentElement.scrollWidth,w,bad:[...document.querySelectorAll('main input,main select,main textarea,main .panel,main .btn')].filter(n=>{const r=n.getBoundingClientRect();return r.width>0&&(r.right>w+1||r.left< -1)}).slice(0,5).map(n=>n.id||n.className)};
   },route);
   if(result.scroll>result.w+1||result.bad.length){
    result.elements=await page.evaluate(()=>[...document.querySelectorAll('main *')].map(n=>({tag:n.tagName,id:n.id,cl:typeof n.className==='string'?n.className:'',right:n.getBoundingClientRect().right,scroll:n.scrollWidth,client:n.clientWidth})).filter(x=>x.right>document.documentElement.clientWidth+1||x.scroll>x.client+2).slice(0,25));
    warnings.push({width,...result});
   }
  }
 }
 console.log(name,'84 verificações de largura; ocorrências:',JSON.stringify(warnings));
 await page.setViewportSize({width:390,height:844});
 for(const doc of ['clinical','prescription','attendance','labs','service','protocol','orientation','pressure','glucose']){
  const result=await page.evaluate(async doc=>{
   const {p,v}=fixtures;
   const rows=[];
   for(let i=1;i<=7;i++)for(let j=0;j<3;j++){
    if(i===4&&j===1)continue;
    rows.push({id:'r'+i+j,date:'2026-12-'+(24+i),time:['07:30','13:30','19:30'][j],systolic:130+i,diastolic:80+j,pulse:70,glucose:100+i*3+j*12,context:j?'Após refeição':'Jejum',minutesAfterMeal:j?120:null,antihypertensiveAdherence:'Tomou',glucoseMedicationAdherence:'Tomou'});
   }
   const m={id:'map_test',type:doc,patientId:p.id,records:rows,closedAt:'2026-12-31T22:00:00Z',periodStart:'2026-12-25',periodEnd:'2026-12-31',conduct:'Simulação de acompanhamento, sem validade clínica.'};
   const root=document.querySelector('#print-root');
   root.innerHTML=renderPaper(doc,v,p,['pressure','glucose'].includes(doc)?m:{performed:'Teste fictício',result:'Sem validade clínica'});
   root.classList.add('measure-print');
   await Promise.all([...root.querySelectorAll('img')].map(x=>x.decode()));
   paginatePrint(root);
   await Promise.all([...root.querySelectorAll('img')].map(x=>x.decode()));
   const pages=[...root.children];
   const geom=pages.map(p=>({sheet:p.classList.contains('print-sheet'),height:p.getBoundingClientRect().height,contentBottom:p.querySelector('.print-content').getBoundingClientRect().bottom,footerTop:p.querySelector('.print-foot')?.getBoundingClientRect().top??null,footer:!!p.querySelector('.print-sign')}));
   const count=root.querySelectorAll('.map-reading strong').length;
   const units=[...root.querySelectorAll('.map-reading strong')].every(x=>x.textContent.includes(doc==='glucose'?'mg/dL':'mmHg'));
   let buf=null;
   if(pages.every(p=>p.classList.contains('print-sheet'))){
    const pdf=buildPrintPdf(pages.map(rasterPrintPage));
    buf=await new Promise(resolve=>{let r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.readAsDataURL(pdf)});
   }
   root.classList.remove('measure-print');return {geom,buf,count,units};
  },doc);
  console.log(name,doc,JSON.stringify(result.geom));
  assert.ok(result.buf,doc+' não gerou PDF direto');
  assert.equal(result.geom.filter(p=>p.footer).length,1,doc+' assinatura');
  assert.ok(result.geom.every(p=>p.footerTop===null||p.contentBottom<=p.footerTop+1),doc+' conteúdo invadiu assinatura');
  if(['pressure','glucose'].includes(doc)){assert.equal(result.count,20);assert.ok(result.units);}
  const pdf=Buffer.from(result.buf,'base64');assert.equal(pdf.subarray(0,5).toString(),'%PDF-');
  await fs.writeFile(output+'/'+name+'-'+doc+'.pdf',pdf);
 }
 assert.deepEqual(errors,[],'erros de execução');
 await fs.writeFile(output+'/'+name+'-larguras.json',JSON.stringify(warnings,null,2));
 assert.deepEqual(warnings,[],'extravasamento lateral');
 }finally{await browser.close();}
}
