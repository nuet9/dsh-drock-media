// Each paid request uses exactly one adapter. Never probe alternate submission URLs.
import {BASE} from './catalog.js?v=1.1.0';
import {authHeaders,boundedBytes,request,normalize,generationRequest} from './image-adapters.js?v=1.1.0';
import {endpoint} from './image-providers.js?v=1.1.0';
import {upstreamProgress} from './progress.js';

export function prepareMJ(provider,body) {
  const {model,prompt}=body, refs=(body.file_list??[]).map(r=>r.url);
  const target=endpoint(provider,'mj');
  if(target.resolvedProtocol==='mjProxy'){
    if(refs.some(r=>!r.startsWith('data:image/')))throw Error('MJ Proxy 参考图请用本地文件或 data URI');
    const version=model.match(/^(?:midjourney-|mj-)?v?(\d+(?:\.\d+)?)$/i)?.[1];
    if(!version && !/^(?:midjourney|mj|default)$/i.test(model))throw Error('MJ Proxy 请填写 midjourney-v7 等版本，或使用 default');
    const text=version && !/(?:^|\s)--(?:v|version|niji)\s/i.test(prompt)?prompt+' --v '+version:prompt;
    return {target,model,route:'/submit/imagine',body:{prompt:text,...(refs.length?{base64Array:refs}:{})}};
  }
  if(target.resolvedProtocol==='openai' && (provider.format==='file_list' || (target.apiBase===BASE && provider.format==='auto')))
    return {target,model,route:'/images/generations',body};
  const prepared=generationRequest({...provider,format:provider.format==='auto'?'standard':provider.format},{prompt,model},{imageSize:'auto',imageQuality:'auto'},refs);
  return {...prepared,target};
}

export function prepareVideos(target,model,a,c,refs){
  if(refs.length>1 || a.audio?.length || a.videos?.length || a.seed!=null || a.imageMode || a.generateAudio!=null)throw Error('OpenAI Videos 仅支持一张起始参考图，不支持所选扩展参数');
  const seconds=a.seconds??c.videoSeconds;
  if(!Number.isInteger(seconds)||seconds<1||seconds>60)throw Error('请核对视频时长');
  const size=String(a.size??c.videoSize).toLowerCase();
  const dims={'480p':['854x480','480x854'],'720p':['1280x720','720x1280'],'1080p':['1920x1080','1080x1920']};
  const pixels=dims[size]?.[a.ratio==='9:16'?1:0]??size;
  if(!/^\d{3,4}x\d{3,4}$/.test(pixels)||a.ratio==='1:1')throw Error('OpenAI Videos 请使用有效横版或竖版分辨率');
  const body=new FormData();body.set('model',model);body.set('prompt',a.prompt.trim());body.set('seconds',String(seconds));body.set('size',pixels);
  if(refs.length){
    const ref=/^data:(image\/(png|jpeg|webp));base64,(.+)$/.exec(refs[0]);
    if(!ref)throw Error('OpenAI Videos 参考图请用本地文件或 data URI');
    body.set('input_reference',new Blob([Buffer.from(ref[3],'base64')],{type:ref[1]}),'frame.'+ref[2]);
  }
  return {target,model,route:'/videos',body};
}

function taskId(value,key){
  const id=String(value??'');
  if(!/^[A-Za-z0-9_-]{1,200}$/.test(id)||id.includes(key))throw Error('未收到有效任务编号，请核对服务商记录');
  return id;
}
function safeUrl(raw,key){
  if(typeof raw!=='string'||raw.includes(key))return;
  try{const u=new URL(raw);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href;}catch{}
}
function mediaResult(json,target,key,polling){
  if(target.resolvedProtocol==='mjProxy'){
    const status=String(json.status??'').toLowerCase();
    if(['failure','failed','error','cancelled'].includes(status)||(!polling&&json.code!=null&&![1,21,22].includes(Number(json.code))))return {status:'failed',message:'MJ Proxy 未接受或未完成任务，请核对服务商记录'};
    const url=safeUrl(json.imageUrl,key);if(url)return {status:'completed',data:[{url}]};
    if(!polling)return {task_id:taskId(json.result??json.id,key),status:'queued'};
    return {status:status==='success'?'completed':'running',progress:upstreamProgress(json)};
  }
  if(['openai','chat'].includes(target.resolvedProtocol))return normalize(json,target,key,polling);
  const record=json.data && !Array.isArray(json.data)?json.data:json;
  const status=String(record.status??json.status??'queued').toLowerCase();
  if(['failed','failure','error','cancelled','canceled'].includes(status))return {status:'failed',message:String(record.message??json.message??'视频生成失败').split(key).join('[已隐藏]').slice(0,350)};
  const out=[json.data,record.data,json.result?.data,record.videos].find(Array.isArray)??[record];
  const files=out.flatMap(r=>{const url=safeUrl(typeof r==='string'?r:r?.url??r?.video_url??r?.videoUrl??r?.output?.url??r?.content?.video_url,key);return url?[{url}]:typeof r?.b64_json==='string'?[{b64_json:r.b64_json}]:[];});
  if(files.length)return {status:'completed',data:files};
  const progress=upstreamProgress(json);
  const result={status,progress};
  if(!polling)result.task_id=taskId(json.task_id??json.id??record.task_id??record.id,key);
  if(target.resolvedProtocol==='videos'&&['completed','succeeded','success'].includes(status))result.data=[{videoContent:true}];
  return result;
}
export async function submitMedia(services,prepared,key,signal){
  const {target,route,body}=prepared;
  const json=await request(services,target,key,route,body,signal,96*1024*1024);
  return mediaResult(json,target,key,false);
}
export async function pollMedia(services,provider,target,id,signal){
  const key=await services.credential(provider.credentialId);
  const task=encodeURIComponent(id);
  const route=({mjProxy:'/task/'+task+'/fetch',videos:'/videos/'+task,videoJson:'/videos/tasks/'+task})[target.resolvedProtocol]??'/images/tasks/'+task;
  const json=await request(services,target,key,route,null,signal,96*1024*1024);
  return mediaResult(json,target,key,true);
}
export async function videoContent(services,provider,target,id,signal){
  if(target.resolvedProtocol!=='videos')throw Error('视频下载协议不匹配');
  const key=await services.credential(provider.credentialId);if(!key)throw Error('视频接口未配置 Key');
  const r=await services.fetch(target.apiBase+'/videos/'+encodeURIComponent(id)+'/content',{method:'GET',headers:authHeaders(target,key),redirect:'error',signal});
  if(!r.ok)throw Error('视频下载 HTTP '+r.status);
  return boundedBytes(r,512*1024*1024);
}
