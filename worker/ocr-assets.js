// Public, immutable OCR engine files only; no user data or arbitrary upstream URLs.
// Executable files are verified against the pinned npm release before being served.
const BASE='https://cdn.jsdelivr.net/npm/';
const ASSETS={
 'tesseract.min.js':['tesseract.js@7.0.0/dist/tesseract.min.js','application/javascript','000c27d9cd0def655f77b36c72a389c0ab13793aa31cb4d7aab56d09c0afbc7e'],
 'worker.min.js':['tesseract.js@7.0.0/dist/worker.min.js','application/javascript','576b7df7e3393e137e51849357c9adb53fe7ac1bb69bfa06cf3d61520f182c6d'],
 'tesseract-core-lstm.js':['tesseract.js-core@7.0.0/tesseract-core-lstm.js','application/javascript','6510efc4e8b45c5465df30679b9911ffe0071cd2ee982fa064e6f5136ef2de85'],
 'tesseract-core-lstm.wasm':['tesseract.js-core@7.0.0/tesseract-core-lstm.wasm','application/wasm','66b17df6e20c5329a17ffa9c202a47eaa3e32500b253d4c7f38e7f2bc01457c3'],
 'por.traineddata.gz':['@tesseract.js-data/por@1.0.0/4.0.0_best_int/por.traineddata.gz','application/octet-stream',null],
};
export async function serveOcrAsset(request){
 const url=new URL(request.url),name=url.pathname.slice('/ocr/v7/'.length);
 const item=Object.hasOwn(ASSETS,name)?ASSETS[name]:null;
 const fail=(status)=>new Response('OCR indisponível',{status,headers:{'cache-control':'no-store','content-type':'text/plain'}});
 if(request.method!=='GET')return fail(405);
 if(!item||url.search)return fail(404);
 try{
  const source=await fetch(BASE+item[0],{redirect:'error',headers:{accept:'*/*'}});
  if(!source.ok||Number(source.headers.get('content-length'))>12*1024*1024)return fail(502);
  const bytes=await source.arrayBuffer();
  if(!bytes.byteLength||bytes.byteLength>12*1024*1024)return fail(502);
  if(item[2]){
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
   if(digest!==item[2])return fail(502);
  }else{const b=new Uint8Array(bytes);if(b[0]!==31||b[1]!==139)return fail(502);}
  return new Response(bytes,{headers:{
   'content-type':item[1],'cache-control':'public, max-age=31536000, immutable','x-content-type-options':'nosniff',
   'content-security-policy':"default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'; worker-src 'self'",
   'referrer-policy':'no-referrer'
  }});
 }catch(_){return fail(502);}
}
