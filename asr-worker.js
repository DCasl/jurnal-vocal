/* Jurnal vocal — motor Whisper local (rulează în Web Worker, nu blochează interfața).
   Încarcă transformers.js de pe CDN; modelele vin de pe huggingface.co și rămân în cache-ul browserului. */
const TJS = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
let T = null;                       // modulul transformers.js
let spot = null, main = null, info = {};
const files = {};                   // progres descărcare pe fișiere

const PROFILES = {
  'turbo-compact':  {repo:'onnx-community/whisper-large-v3-turbo', device:'webgpu', mb:560,  dtypes:[{encoder_model:'q4f16', decoder_model_merged:'q4f16'}, {encoder_model:'q4', decoder_model_merged:'q4'}]},
  'turbo-balanced': {repo:'onnx-community/whisper-large-v3-turbo', device:'webgpu', mb:760,  dtypes:[{encoder_model:'q4', decoder_model_merged:'q4'}]},
  'turbo-full':     {repo:'onnx-community/whisper-large-v3-turbo', device:'webgpu', mb:1600, dtypes:[{encoder_model:'fp16', decoder_model_merged:'q4'}, {encoder_model:'q4', decoder_model_merged:'q4'}]},
  'small-wasm':     {repo:'onnx-community/whisper-small',          device:'wasm',   mb:250,  dtypes:['q8']},
  'test-tiny':      {repo:'onnx-community/whisper-tiny',           device:'wasm',   mb:45,   dtypes:['q8']}
};
const SPOT_REPO = 'onnx-community/whisper-base.en';
const LANGNAME = {ro:'romanian', en:'english', de:'german', fr:'french', ru:'russian'};

const post = (type, o) => self.postMessage(Object.assign({type}, o||{}));
function progress(p){
  if(!p || !p.file) return;
  if(p.status==='progress' || p.status==='download' || p.status==='done'){
    const f = files[p.file] || (files[p.file] = {loaded:0,total:0});
    if(p.status==='progress'){ f.loaded = p.loaded; f.total = p.total; }
    if(p.status==='done'){ f.loaded = f.total = f.total || f.loaded; }
    let l=0, t=0; for(const k in files){ l += files[k].loaded; t += files[k].total; }
    post('progress', {loaded:l, total:t, file:p.file});
  }
}
async function f16(){
  try{ const a = await navigator.gpu.requestAdapter(); return !!(a && a.features.has('shader-f16')); }catch(e){ return false; }
}
async function load(m){
  if(!T){ T = await import(TJS); T.env.allowLocalModels = false; T.env.useBrowserCache = true; }
  const prof = PROFILES[m.profile];
  if(!prof) throw new Error('Profil necunoscut: '+m.profile);
  let device = prof.device;
  if(device==='webgpu' && !(self.navigator && navigator.gpu && await navigator.gpu.requestAdapter().catch(()=>null))){
    throw new Error('WEBGPU_LIPSA');
  }
  const hasF16 = device==='webgpu' ? await f16() : false;
  let lastErr = null;
  for(const dtype of prof.dtypes){
    const needF16 = JSON.stringify(dtype).match(/f16/);
    if(needF16 && !hasF16) continue;
    try{
      main = await T.pipeline('automatic-speech-recognition', prof.repo, {device, dtype, progress_callback:progress});
      info = {profile:m.profile, device, dtype, mb:prof.mb};
      lastErr = null; break;
    }catch(e){ lastErr = e; main = null; if(/network|fetch|load failed|abort|timeout|nu s-a putut descărca/i.test(String((e&&e.message)||e))) throw e; }   // eroare de rețea: nu încerca alt format (ar descărca alt fișier mare)
  }
  if(!main) throw lastErr || new Error('Nu s-a putut încărca modelul (lipsește suportul shader-f16 pentru varianta compactă).');
  if(m.spotter){
    spot = await T.pipeline('automatic-speech-recognition', SPOT_REPO, {device:'wasm', dtype:'q8', progress_callback:progress});
  } else spot = null;
  info.spotter = !!spot;
}
async function asr(m){
  const pipe = m.model==='spot' ? spot : main;
  if(!pipe) throw new Error('Model neîncărcat');
  const t0 = performance.now();
  const opt = {return_timestamps:false};
  if(m.model!=='spot'){ if(m.lang!=='auto') opt.language = LANGNAME[m.lang] || 'romanian'; opt.task = 'transcribe'; }   // auto: Whisper ghicește limba fiecărei fraze
  if(m.audio.length > 29*16000){ opt.chunk_length_s = 30; opt.stride_length_s = 5; }
  const out = await pipe(m.audio, opt);
  const text = (Array.isArray(out) ? out.map(o=>o.text).join(' ') : out.text || '').trim();
  return {text, ms:Math.round(performance.now()-t0)};
}
let chain = Promise.resolve();
self.onmessage = ev => {
  const m = ev.data;
  chain = chain.then(async () => {
    try{
      if(m.type==='load'){ await load(m); post('ready', {info}); }
      else if(m.type==='asr'){ const r = await asr(m); post('result', {id:m.id, text:r.text, ms:r.ms}); }
    }catch(e){ post('error', {id:m.id, where:m.type, message:String((e && e.message) || e)}); }
  });
};
