// Modelo único de geração do LifeMag. Usa somente o binding Workers AI existente.
import {FORMULA_SCHEMA} from './clinical-draft.js';

export const GPT_OSS_MODEL='@cf/openai/gpt-oss-120b';
export const GPT_OSS_REASONING='high';
const MAX_OUTPUT_TOKENS=6000;

// A Responses API pode não impor o schema no provedor; conferimos todos os
// campos localmente antes de normalizar a proposta clínica.
function conforms(value,schema){
 if(schema.enum&&!schema.enum.includes(value))return false;
 if(schema.type==='object'){
  if(!value||typeof value!=='object'||Array.isArray(value))return false;
  return (schema.required||[]).every(k=>Object.hasOwn(value,k))&&
    Object.entries(schema.properties||{}).every(([k,s])=>!Object.hasOwn(value,k)||conforms(value[k],s));
 }
 if(schema.type==='array')return Array.isArray(value)&&value.every(x=>conforms(x,schema.items));
 if(schema.type==='string')return typeof value==='string';
 if(schema.type==='integer')return Number.isInteger(value);
 return false;
}

export function parseGptOssDraft(response){
 // Nunca use os itens de raciocínio, texto parcial, recusas ou chamadas de ferramentas.
 if(response?.status!=='completed'||!Array.isArray(response.output)||response.error)return null;
 if(response.output.some(x=>x?.type!=='reasoning'&&x?.type!=='message'))return null;
 const messages=response.output.filter(x=>x?.type==='message');
 if(messages.length!==1)return null;
 const message=messages[0];
 if(message.role!=='assistant'||(message.status&&message.status!=='completed')||
    !Array.isArray(message.content)||!message.content.length||
    message.content.some(x=>x?.type!=='output_text'||typeof x.text!=='string'))return null;
 const text=message.content.map(x=>x.text).join('').trim();
 if(!text||text.length>64000)return null;
 try{
  // Aceita apenas um documento JSON completo, com ou sem cerca Markdown externa.
  // Nenhum fragmento ou texto livre é convertido em uma prescrição.
  const fenced=/^```(?:json)?[ \t]*\r?\n([\s\S]*?)\r?\n```$/i.exec(text);
  const raw=JSON.parse(fenced?fenced[1]:text);
  if(conforms(raw,FORMULA_SCHEMA))return raw;
  // Decisões sem tratamento não precisam preencher os campos da receita.
  // Somente listas e texto tipados, sem ingredientes/opções/doses.
  if(!raw||!['insufficient_info','red_flags','insufficient_evidence'].includes(raw.decision)||
     typeof raw.objective!=='string'||!raw.objective.trim()||
     (raw.ingredients!==undefined&&(!Array.isArray(raw.ingredients)||raw.ingredients.length))||
     (raw.industrial_options!==undefined&&(!Array.isArray(raw.industrial_options)||raw.industrial_options.length)))return null;
  const keys=['monitoring','interactions','contraindications','missing_information','red_flags','limitations'];
  if(keys.some(k=>raw[k]!==undefined&&(!Array.isArray(raw[k])||!raw[k].every(x=>typeof x==='string'))))return null;
  if(raw.decision==='red_flags'&&!raw.red_flags?.length)return null;
  if(raw.decision==='insufficient_info'&&!raw.missing_information?.length)return null;
  if(raw.decision==='insufficient_evidence'&&!raw.limitations?.length)return null;
  const safe={decision:raw.decision,objective:raw.objective,formula_name:'',quantity:'',pharmaceutical_form:'',route:'',ingredients:[],industrial_options:[],posology:'',meal_relation:'',daily_schedule:'',initial_duration_days:0,reassessment_days:0,extension_criteria:''};
  for(const k of keys)safe[k]=raw[k]||[];
  return conforms(safe,FORMULA_SCHEMA)?safe:null;
 }catch(_){return null}
}

export async function generateClinicalDraft(ai,systemPrompt,question){
 // Uma única chamada ao modelo fixo. Sem fallback nem provedor externo pago.
 const result=await ai.run(GPT_OSS_MODEL,{
  input:[
   {role:'system',content:systemPrompt+'\nRetorne APENAS um objeto JSON válido, sem Markdown. Se não houver indicação segura de tratamento, use decision=insufficient_info, red_flags ou insufficient_evidence; não invente doses, deixe os campos de tratamento vazios, os dias como 0 e detalhe as informações faltantes, sinais efetivamente relatados e limitações. Para proposta terapêutica, todos os campos obrigatórios e tipos devem seguir este schema: '+JSON.stringify(FORMULA_SCHEMA)},
   {role:'user',content:'DESCRIÇÃO CLÍNICA ANÔNIMA / OBJETIVO DO FARMACÊUTICO:\n'+question}
  ],
  reasoning:{effort:GPT_OSS_REASONING},
  max_output_tokens:MAX_OUTPUT_TOKENS,stream:false,store:false
 });
 return parseGptOssDraft(result);
}
