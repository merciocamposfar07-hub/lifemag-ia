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
  const raw=JSON.parse(text);
  return conforms(raw,FORMULA_SCHEMA)?raw:null;
 }catch(_){return null}
}

export async function generateClinicalDraft(ai,systemPrompt,question){
 // Uma única chamada ao modelo fixo. Sem fallback nem provedor externo pago.
 const result=await ai.run(GPT_OSS_MODEL,{
  input:[
   {role:'system',content:systemPrompt+'\nRetorne APENAS um objeto JSON válido, sem Markdown, com todos os campos obrigatórios e os tipos deste schema: '+JSON.stringify(FORMULA_SCHEMA)},
   {role:'user',content:'DESCRIÇÃO CLÍNICA ANÔNIMA / OBJETIVO DO FARMACÊUTICO:\n'+question}
  ],
  reasoning:{effort:GPT_OSS_REASONING},
  max_output_tokens:MAX_OUTPUT_TOKENS,stream:false,store:false
 });
 return parseGptOssDraft(result);
}
