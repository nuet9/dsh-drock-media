import {randomUUID} from 'node:crypto';
import {BASE,catalog} from './catalog.js?v=1.1.0';

const protocols = ['auto', 'openai', 'chat', 'gemini'];
const providerLimit = 33;
const formats = ['auto','standard','image','file_list'];

// A pre-0.3 installation has a shared credential. Project it as one editable API.
export function legacyImage(model) {
  return {id:'drock',name:'通用生图',model,baseUrl:BASE,protocol:'auto',auth:'auto',format:'auto',resolution:'auto',credentialId:'image'};
}
export function legacyProvider(kind,model){
  if(kind==='image')return legacyImage(model);
  return {id:'original-'+kind,name:kind==='mj'?'通用 MJ':'通用视频',model,baseUrl:BASE,protocol:'auto',auth:'auto',format:'auto',resolution:'auto',credentialId:kind};
}
export function imageFormat(provider, target, model) {
  if (target.resolvedProtocol !== 'openai') return target.resolvedProtocol;
  const format = provider.format ?? 'auto';
  if (!formats.includes(format)) throw Error('未知图片请求格式');
  if (format !== 'auto') return format;
  if (target.apiBase !== BASE) return 'standard';
  return catalog.some(p=>p.kind==='image' && p.id===model) ? 'file_list' : 'image';
}
const idPattern = /^[a-zA-Z0-9_][\w.+:@/-]{0,199}$/;
export function modelId(value) {
  const model = typeof value === 'string' ? value.trim() : '';
  if (!idPattern.test(model) || model.includes('..') || model.includes('//') || model.endsWith('/')) {
    throw Error('请填写有效的生图模型 ID，例如 nano-banana-3');
  }
  return model;
}

export function providerModel(value, target) {
  const model = modelId(value);
  if (target.resolvedProtocol !== 'gemini') return model;
  const id = model.replace(/^models\//,'');
  if (id.includes('/')) throw Error('Gemini 原生接口需要单个模型 ID，可带 models/ 前缀');
  return modelId(id);
}

// An explicit endpoint is stronger evidence than the model name. Never try a second POST.
export function endpoint(input,kind='image') {
  const protocol = input?.protocol ?? 'auto';
  const auth = input?.auth ?? 'auto';
  const allowed=kind==='video'?['auto','videoJson','videos']:kind==='mj'?['auto','openai','chat','mjProxy']:protocols;
  const auths=kind==='video'?['auto','bearer']:kind==='mj'?['auto','bearer','mjSecret']:['auto','bearer','google'];
  if (!allowed.includes(protocol) || !auths.includes(auth)) throw Error('此类别不支持所选协议或认证方式');
  const raw = typeof input?.baseUrl === 'string' ? input.baseUrl.trim() : '';
  const invalid = () => Error('请输入 HTTPS 接口地址，请勿包含账号、Key、查询参数或锚点');
  if (!/^https:\/\//i.test(raw) || raw.length > 1024 || /[\s\\?#]/.test(raw)) throw invalid();
  let url;
  try { url = new URL(raw); } catch { throw invalid(); }
  if (!url.hostname || url.username || url.password || /(?:^|\/)(?:sk-|AIza)[\w-]{12,}/i.test(url.pathname)) throw invalid();
  const path = url.pathname.replace(/\/+$/, '');
  const media=path.match(/\/(videos(?:\/generations)?|mj(?:-(?:fast|relax|turbo))?(?:\/submit\/imagine)?|submit\/imagine)$/i);
  if (media || kind==='video' || protocol==='mjProxy') {
    const video=media?.[1].toLowerCase().startsWith('videos');
    if(media && (video ? kind!=='video' : kind!=='mj'))throw Error('该地址与所选接口类型不一致');
    if(/\/(?:chat\/completions|images\/(?:generations|edits)|models\/[^/]+:generateContent)$/i.test(path))throw Error('该地址与所选接口类型不一致');
    const explicit=media && (video ? media[1].toLowerCase()==='videos'?'videos':'videoJson' : 'mjProxy');
    if(explicit && protocol!=='auto' && protocol!==explicit)throw Error('协议与完整地址不一致');
    const resolvedProtocol=protocol!=='auto'?protocol:explicit || (url.hostname==='api.openai.com'?'videos':'videoJson');
    let prefix;
    if(resolvedProtocol==='mjProxy'){
      prefix=media?path.replace(/\/submit\/imagine$/i,''):path.replace(/\/models$/i,'')+'/mj';
    }else prefix=media?path.slice(0,media.index):path?path.replace(/\/models$/i,''):'/v1';
    return {baseUrl:url.origin+path,apiBase:url.origin+prefix,protocol,resolvedProtocol,auth};
  }
  const suffix = path.match(/\/(images\/(?:generations|edits)|chat\/completions|models\/([^/]+):generateContent|models)$/i);
  const explicit = suffix?.[2] ? 'gemini' : /^chat\//i.test(suffix?.[1]) ? 'chat' : /^images\//i.test(suffix?.[1]) ? 'openai' : null;
  if (explicit && protocol !== 'auto' && protocol !== explicit) throw Error('所选协议与地址中的端点不一致，请改用根地址或自动识别');
  const prefix = suffix ? path.slice(0, suffix.index) : path;
  const native = /\/v1(?:beta|alpha)$/i.test(prefix) || (url.hostname === 'generativelanguage.googleapis.com' && !/\/openai$/i.test(prefix));
  const resolvedProtocol = protocol !== 'auto' ? protocol : explicit ?? (native ? 'gemini' : 'openai');
  if (kind==='mj' && resolvedProtocol==='gemini')throw Error('MJ 不支持 Gemini 原生地址');
  const apiBase = url.origin + (path ? prefix : resolvedProtocol === 'gemini' ? '/v1beta' : '/v1');
  const baseUrl = url.origin + path;
  let inferredModel;
  if (suffix?.[2]) {
    try { inferredModel = modelId(decodeURIComponent(suffix[2])); } catch { throw Error('请检查 Gemini 端点中的模型 ID'); }
  }
  return {baseUrl, apiBase, protocol, resolvedProtocol, auth, inferredModel};
}

function validKey(key) {
  if (typeof key !== 'string' || !/^[!-~]{1,4096}$/.test(key.trim()) || /[\r\n]/.test(key)) throw Error('请在此接口的 Key 栏填写有效密钥');
  return key.trim();
}
export function providerById(list, id) {
  const item = list.find(p => p.id === id);
  if (!item) throw Error('生图接口不存在或已删除，请重新选择；未切换到其他接口');
  return item;
}
export async function describeProviders(services, list, forChat,kind='image') {
  return Promise.all(list.map(async p => {
    const {id,name,baseUrl,model,protocol='auto',auth='auto',resolution='auto',format='auto'} = p;
    const {configured} = await services.credentialInfo(p.credentialId);
    const target=endpoint(p,kind);
    return {id,name,model,protocol,auth,resolution,format,resolvedProtocol:target.resolvedProtocol,
      resolvedFormat:kind==='mj'&&target.resolvedProtocol==='openai'&&format==='auto'?(target.apiBase===BASE?'file_list':'standard'):imageFormat(p,target,model),configured,...(!forChat ? {baseUrl,sharedKey:p.credentialId===kind} : {})};
  }));
}

// A draft may reuse a stored key only at its original address, never at a new destination.
export function draftTarget(list, input, key, kind='image') {
  const previous = input?.id ? providerById(list, input.id) : null;
  const target = endpoint(input,kind);
  const fresh = key !== undefined && key !== '' ? validKey(key) : undefined;
  if (!fresh && !previous) throw Error('请先输入此接口的 Key');
  if (!fresh && previous.baseUrl !== target.baseUrl) throw Error('修改接口地址后请重新输入 Key，原密钥不会发送到新地址');
  if (fresh && target.baseUrl.includes(fresh) && fresh.length >= 8) throw Error('请勿将 Key 写入地址');
  return {previous, target, fresh};
}

// Store metadata and revision in one settings write. Key rotation uses a fresh record so
// a failed write cannot bind the old URL to a new credential (or the reverse).
export async function changeProvider(services, list, active, a, commit, kind='image') {
  if (a.action === 'provider-delete') {
    const old = providerById(list, a.providerId);
    if (old.id === active) throw Error('请先切换并保存其他默认接口，再删除此接口');
    await commit(list.filter(p => p.id !== old.id));
    if (old.credentialId !== kind) await services.removeCredential(old.credentialId).catch(() => { throw Error('接口已删除，但旧凭据清理失败，请重新读取并检查凭据管理'); });
    return;
  }
  const input = a.provider;
  const {previous, target, fresh} = draftTarget(list, input, a.key, kind);
  if (!previous && list.length >= providerLimit) throw Error('接口数量已达上限，请先删除不使用的接口');
  const model = providerModel(input.model?.trim?.() || target.inferredModel, target);
  if (target.inferredModel && model!==target.inferredModel) throw Error('模型 ID 与完整 Gemini 端点不一致，请核对地址或模型');
  const name = (typeof input.name === 'string' ? input.name.trim() : '') || model.slice(0,60);
  if (name.length > 60 || /[\u0000-\u001f]/.test(name)) throw Error('请填写不超过 60 字的接口名称');
  if (list.some(p => p.id !== previous?.id && p.name.toLowerCase() === name.toLowerCase())) throw Error('接口名称已存在，请用不同名称区分分组');
  if (fresh && fresh.length >= 8 && (name.includes(fresh) || model.includes(fresh))) throw Error('名称和模型 ID 不能包含 Key');
  const format = input.format ?? 'auto';
  if (!formats.includes(format) || (format !== 'auto' && target.resolvedProtocol !== 'openai')) throw Error('该接口不支持所选图片请求格式，请改用自动识别');
  const resolution = input.resolution ?? 'auto';
  if (!['auto', '1K','2K','4K'].includes(resolution)) throw Error('图片分辨率应为 auto、1K、2K 或 4K');
  const {baseUrl, protocol, auth} = target;
  // Retire the company alias when the user replaces the endpoint. Never forward a named company request elsewhere.
  const replaceAlias = previous?.id === 'drock' && (target.apiBase !== BASE || protocol !== previous.protocol || auth !== previous.auth);
  const id = previous && !replaceAlias ? previous.id : (kind==='image'?'img':kind)+'-' + randomUUID();
  const credentialId = fresh ? 'provider-' + randomUUID() : previous.credentialId;
  const value = {id,name,baseUrl,protocol,auth,format,resolution,model,credentialId};
  if (fresh) await services.setCredential(credentialId, fresh);
  else if (!(await services.credentialInfo(credentialId)).configured) throw Error('此接口未配置 Key，请重新输入');
  const next = a.makeDefault === true || previous?.id === active ? id : active;
  const updated = previous ? list.map(p => p.id === previous.id ? value : p) : [...list,value];
  // Keep existing custom API order stable across the first save of the legacy projection.
  updated.sort((a,b)=>Number(a.id==='drock')-Number(b.id==='drock'));
  try { await commit(updated, next); }
  catch (error) {
    if (fresh) await services.removeCredential(credentialId);
    throw error;
  }
  if (fresh && previous && previous.credentialId !== kind) await services.removeCredential(previous.credentialId).catch(() => { throw Error('新配置已保存，但旧凭据清理失败，请重新读取并检查凭据管理'); });
}
