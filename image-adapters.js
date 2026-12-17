import {endpoint, modelId, providerModel, imageFormat} from './image-providers.js?v=1.1.0';
import {imageSizes, resolveImageSize} from './catalog.js?v=1.1.0';
import {upstreamProgress} from './progress.js';

const dataImage = /^data:(image\/(?:png|jpeg|webp));base64,/i;
const maxReply = 96 * 1024 * 1024;
export async function boundedBytes(r,max) {
  if (Number(r.headers?.get('content-length')) > max) { await r.body?.cancel(); throw Error('结果文件过大'); }
  const parts = []; let size = 0;
  for await (const part of r.body) {
    size += part.length;
    if (size > max) throw Error('结果文件超过下载上限');
    parts.push(part);
  }
  return Buffer.concat(parts);
}

function redact(text, key) {
  return String(text).split(key).join('[已隐藏]').replace(/(?:data:image\/[^;]+;base64,|https?:\/\/)\S+/gi,'[媒体]').slice(0,350);
}
export async function request(services, target, key, route, body, signal, limit) {
  if (!key) throw Error('此接口未配置 Key，请在插件中填写');
  const headers = authHeaders(target,key);
  const options = {method:body ? 'POST' : 'GET',headers,redirect:'error',signal};
  if (body instanceof FormData) options.body = body;
  else if (body) { headers['Content-Type'] = 'application/json'; options.body = JSON.stringify(body); }
  let r;
  try { r = await services.fetch(target.apiBase + route, options); }
  catch { throw Error(signal.aborted ? '接口请求已取消或超时' : '接口连接失败，请检查地址、HTTPS 证书和网络（不跟随重定向）'); }
  let json;
  try { json = JSON.parse((await boundedBytes(r, r.ok ? limit : 128 * 1024)).toString('utf8')); }
  catch { throw Object.assign(Error(`HTTP ${r.status}：响应不是有效 JSON 或超过上限，请检查协议及接口地址`),{http:r.status}); }
  if (!r.ok || json?.error) {
    const hint = [401,403].includes(r.status) ? '请检查 Key、认证方式和分组权限' : r.status === 404 ? '请检查接口地址和协议' : '请求失败';
    const text = json?.error?.message ?? json?.message ?? hint;
    const apiMessage=redact(text,key);
    throw Object.assign(Error(`HTTP ${r.status}：${apiMessage}`),{http:r.status,apiCode:json?.error?.code??json?.code,apiMessage});
  }
  return json;
}

export function authHeaders(target,key) {
  if (target.auth==='google'||(target.auth==='auto' && target.resolvedProtocol==='gemini'))return {'x-goog-api-key':key};
  if (target.auth==='mjSecret'||(target.auth==='auto' && target.resolvedProtocol==='mjProxy'))return {'mj-api-secret':key};
  return {Authorization:'Bearer '+key};
}
export async function discover(services, target, key, signal, kind='image') {
  const json = await request(services, target, key, '/models', null, signal, 8 * 1024 * 1024);
  const rows = Array.isArray(json) ? json : json?.data?.models ?? json?.models ?? json?.data;
  if (!Array.isArray(rows)) throw Error('未识别到模型列表，可以手动填写模型 ID');
  const ids = new Set();
  for (const row of rows) {
    const raw = typeof row === 'string' ? row : row?.id ?? row?.name ?? row?.model;
    if (typeof raw !== 'string' || raw.includes(key)) continue;
    try { ids.add(modelId(raw.replace(/^models\//,''))); } catch { /* not a usable model id */ }
  }
  const hint=kind==='mj'?/midjourney|^mj(?:-|$)|niji/i:kind==='video'?/video|veo|sora|seedance|hailuo|kling|wan[-_.0-9]|vidu|runway|t2v|i2v/i:/image|banana|flux|dall-e|imagen|seedream|recraft|qwen-vl|stable-diffusion/i;
  const likelyImage = id => Number(hint.test(id));
  const models = [...ids].sort((a,b) => likelyImage(b) - likelyImage(a)).slice(0,500);
  const candidates=models.filter(likelyImage);
  const truncated=ids.size>models.length || !!json.nextPageToken || !!json.has_more;
  const suggestedModel=!truncated && candidates.length===1 ? candidates[0] : undefined;
  return {models,truncated,resolvedProtocol:target.resolvedProtocol,baseUrl:target.baseUrl,
    ...(suggestedModel ? {suggestedModel} : {}),
    ...(target.inferredModel !== undefined ? {model:target.inferredModel} : {})};
}

function inlineImage(uri) {
  const match = uri.match(dataImage);
  if (!match) throw Error('该协议的参考图需为本地文件或图片 data URI，不能直接使用外链');
  return {mimeType:match[1], data:uri.slice(match[0].length)};
}
function aspectRatio(size) {
  if (size === 'auto') return undefined;
  if (Object.hasOwn(imageSizes,size)) return size;
  const preset = Object.entries(imageSizes).find(([,pixels]) => pixels === size);
  if (preset) return preset[0];
  const [w,h] = size.split('x').map(Number);
  const gcd = (a,b) => b ? gcd(b,a%b) : a;
  const unit = gcd(w,h);
  return `${w/unit}:${h/unit}`;
}

export function generationRequest(provider, args, prefs, refs) {
  const target = endpoint(provider);
  const model = providerModel(args.model ?? provider.model,target);
  if (target.inferredModel && target.inferredModel!==model) throw Error('模型 ID 与完整 Gemini 端点不一致');
  const n = args.n ?? 1;
  const prompt = args.prompt.trim();
  const size = args.size ?? prefs.imageSize;
  const pixels = resolveImageSize(size);
  const quality = args.quality ?? prefs.imageQuality;
  if (typeof size !== 'string' || !/^(auto|[1-9]\d{2,3}x[1-9]\d{2,3})$/.test(pixels) || !['auto','low','medium','high'].includes(quality)) throw Error('图片尺寸或质量不合法');
  const format=imageFormat(provider,target,model);
  if (args.mask && format !== 'file_list') throw Error('该请求格式不支持 HTTPS 遮罩，请核对接口文档');
  if (format === 'file_list') {
    const fields={model,prompt,n,background:true,size:pixels,quality};
    if (args.mask) {
      if (!model.startsWith('gpt-image') || !refs.length || !/^https:\/\//.test(args.mask)) throw Error('遮罩需要 GPT Image 参考图和 HTTPS mask');
      fields.mask_url=args.mask;
    }
    if (refs.length) fields.file_list=refs.map(url=>({url}));
    return {target,model,route:'/images/generations',body:fields};
  }
  if (target.resolvedProtocol === 'openai') {
    if (format==='image') {
      const fields = {model,prompt,n};
      const ratio = aspectRatio(size);
      if (!refs.length && ['4:3','1:1','3:4','16:9','9:16'].includes(ratio)) fields.aspect_ratio = ratio;
      if (provider.resolution && provider.resolution !== 'auto') fields.image_size = provider.resolution;
      if (refs.length) fields.image = refs;
      return {target,model,route:'/images/generations',body:fields};
    }
    const fields = {model,prompt,n};
    if (size !== 'auto') fields.size = pixels;
    if (quality !== 'auto' && (/^gpt-image/i.test(model) || args.quality)) fields.quality = quality;
    if (!refs.length) return {target,model,route:'/images/generations',body:fields};
    const form = new FormData();
    for (const [name,value] of Object.entries(fields)) form.append(name,String(value));
    refs.forEach((uri,i) => {
      const {data,mimeType} = inlineImage(uri);
      const image = new Blob([Buffer.from(data,'base64')],{type:mimeType});
      form.append(refs.length > 1 ? 'image[]' : 'image',image,`ref-${i+1}.${mimeType.split('/')[1]}`);
    });
    return {target,model,route:'/images/edits',body:form};
  }
  if (n !== 1) throw Error('Chat / Gemini 每次只支持一张，不会自动拆成多次付费请求');
  const ratio = aspectRatio(size);
  if (target.resolvedProtocol === 'chat') {
    const text = ratio ? `${prompt}\nAspect ratio: ${ratio}.` : prompt;
    const content = refs.length ? [{type:'text',text},...refs.map(url => ({type:'image_url',image_url:{url}}))] : text;
    return {target,model,route:'/chat/completions',body:{model,messages:[{role:'user',content}],stream:false}};
  }
  const imageConfig = {};
  if (ratio) imageConfig.aspectRatio = ratio;
  if (provider.resolution && provider.resolution !== 'auto') imageConfig.imageSize = provider.resolution;
  const generationConfig = {responseModalities:['TEXT','IMAGE']};
  if (Object.keys(imageConfig).length) generationConfig.imageConfig = imageConfig;
  const parts = [{text:prompt},...refs.map(uri => ({inlineData:inlineImage(uri)}))];
  return {target,model,route:'/models/'+encodeURIComponent(model)+':generateContent',body:{contents:[{role:'user',parts}],generationConfig}};
}

// Keep only the media and explicit task state. Never retain provider headers, prose or raw payloads.
export function normalize(json, target, key, polling) {
  const data = [];
  function add(value) {
    if (typeof value !== 'string' || !value || data.length >= 4) return;
    if (dataImage.test(value)) value = value.replace(dataImage,'');
    if (/^https:\/\//i.test(value)) {
      if (value.includes(key) || value.length > 16384) throw Error('生成结果地址异常，已停止下载');
      const u = new URL(value);
      if (u.username || u.password) throw Error('生成结果地址中不能包含账号或密码');
      if (!data.some(item => item.url === value)) data.push({url:value});
    } else if (/^[a-zA-Z0-9+/]+={0,2}$/.test(value) && value.length >= 16) {
      if (!data.some(item => item.b64_json === value)) data.push({b64_json:value});
    }
  }
  function addItem(item) {
    if (typeof item === 'string') add(item);
    else if (item && !item.thought) add(item.b64_json ?? item.url ?? item.image_url?.url ?? item.image_url ?? item.inlineData?.data ?? item.inline_data?.data ?? item.base64);
  }
  const list = [json?.data,json?.data?.data,json?.result?.data,json?.images,json?.data?.images].find(Array.isArray);
  if (list) list.forEach(addItem);
  else addItem(json?.data ?? json);
  const parts = json?.candidates?.[0]?.content?.parts;
  if (Array.isArray(parts)) parts.forEach(addItem);
  const msg = json?.choices?.[0]?.message;
  if (Array.isArray(msg?.images)) msg.images.forEach(addItem);
  if (Array.isArray(msg?.content)) msg.content.forEach(addItem);
  if (typeof msg?.content === 'string') {
    const text = msg.content.trim();
    if (/^(?:https:\/\/|data:image\/)[^\s]+$/i.test(text)) add(text);
    else for (const match of text.matchAll(/!\[[^\]]*\]\(<?((?:https:\/\/|data:image\/)[^\s)>]+)>?\)/gi)) add(match[1]);
  }
  if (data.length) return {status:'completed',data};
  const status = String(json?.status ?? json?.data?.status ?? '').toLowerCase();
  if (['failed','error','cancelled','canceled'].includes(status) || json?.promptFeedback?.blockReason) return {status:'failed',message:'上游未生成图片，请检查服务商的任务详情'};
  // Only the Images-compatible task convention is supported. Chat completion IDs are not task IDs.
  const id = json?.task_id ?? json?.data?.task_id ?? json?.id ?? json?.data?.id;
  const pending = ['queued','running','processing','pending','in_progress'].includes(status);
  if (target.resolvedProtocol === 'openai' && (pending || !status) && (polling || (typeof id === 'string' && /^[\w-]{1,200}$/.test(id) && !id.includes(key)))) {
    const progress = upstreamProgress(json);
    return {status:status || 'queued',...(polling ? {} : {task_id:id}),...(progress !== undefined ? {progress} : {})};
  }
  throw Error('没有找到可下载的图片或兼容的任务 ID，请核对服务商记录和协议');
}
export async function submitImage(services, prepared, key, signal) {
  const {target, route, body} = prepared;
  const json = await request(services, target, key, route, body, signal, maxReply);
  return normalize(json, target, key, false);
}
export async function pollImage(services, provider, taskId, signal) {
  const target = endpoint(provider);
  const key = await services.credential(provider.credentialId);
  const json = await request(services, target, key, '/images/tasks/'+encodeURIComponent(taskId), null, signal, maxReply);
  return normalize(json, target, key, true);
}
