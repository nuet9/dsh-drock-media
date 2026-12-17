/* Drock media settings. Browser module; React is supplied by Harness. */
window.__ModuleLoader__.load({
  id: '@local/drock-media',
  factory(require) {
    const React = require('react'), h = React.createElement, ns = 'drock-media';
    const fields = ['imageQuality', 'imageSize', 'mjProvider', 'videoProvider', 'videoSeconds', 'videoSize'];
    const kinds = ['image', 'mj', 'video'];
    const dict = {
      zh: {
        title:'生图 / 生视频', close:'关闭', intro:'保持普通聊天模型，描述需求后会自动选择对应的生图 / 生视频工具。生成请求会消耗积分。',
        settings:'默认生成参数', jobs:'最近任务', image:'图片', mj:'MJ 图片', video:'视频',
        mjProviders:'通用 MJ API', videoProviders:'通用视频 API', mjDefaultLabel:'MJ 默认接口', videoDefaultLabel:'视频默认接口',
        mjProxy:'MJ Proxy', videos:'OpenAI Videos', videoJson:'视频 JSON', mjSecret:'mj-api-secret', mediaAdvanced:'高级选项 · 协议与认证',
        mjHint:'支持 Images、Chat 和 MJ Proxy。填 /mj/submit/imagine 可识别 MJ Proxy，模型可填 midjourney-v7 或 default。',
        videoHint:'根地址默认使用 /videos/generations。使用 OpenAI Videos 时请填 /v1/videos 或在高级选项中指定。',
        mediaAddress:'可填 HTTPS 根地址、含版本号的地址或完整提交端点。Key 只填在密码框。',
        providers:'通用生图 API', providerDefault:'图片默认接口', addProvider:'＋ 添加接口', editProvider:'编辑接口', newProvider:'添加接口',
        switchHint:'选中接口后可编辑地址和模型。切换默认接口后，请点下方的「保存默认设置」。',
        legacy:'请重新打开 Harness 加载新版媒体接口。', missingProvider:'接口不存在，请选择其他接口。',
        name:'接口名称（选填）', nameHint:'留空时使用模型 ID', baseUrl:'接口地址（HTTPS）', addressHint:'可填根地址、/v1、/v1beta 或完整端点。Key 只填在密码框。',
        protocol:'接口协议', automatic:'自动识别', openai:'OpenAI Images', chat:'OpenAI Chat', gemini:'Gemini 原生',
        autoHint:'按地址识别协议。普通根地址默认 OpenAI Images，特殊网关可在高级选项指定格式。',
        advanced:'高级选项 · 协议、认证与分辨率', auth:'认证方式', authAuto:'自动（Gemini 用 x-goog-api-key，其余用 Bearer）', resolution:'分辨率（Gemini 与 image 数组）',
        format:'Images 请求格式', standard:'标准 · multipart 编辑', file_list:'JSON · file_list', imageArray:'JSON · image 数组',
        saveActive:'保存并设为默认', activated:'默认接口已更新', selectedApi:'当前生效', pendingApi:'尚未保存切换',
        originalKey:'管理历史任务的密钥', sharedNote:'以下密钥已与当前接口分开保留。移除后，历史任务和使用原图片密钥的 MJ 可能无法继续查询。',
        deleteShared:'确认删除此接口和草稿？原始 Key 将保留给历史任务。', pinnedModel:'地址中已指定模型。要切换模型，请改填不含模型 ID 的 API 根地址。',
        useDetected:'唯一的候选模型已填入，请确认后保存。', editFirst:'请先保存或收起上方的接口编辑区。',
        key:'API Key', enterKey:'必填', retainKey:'留空保留原 Key', replaceKey:'地址已更改，须重新输入 Key',
        modelId:'模型 ID', discover:'识别并获取模型', pickModel:'从列表选择模型', selectModel:'请选择模型', found:'目录模型数', truncated:'仅显示部分模型，可手填 ID',
        discoverHint:'仅向此地址读取模型目录，不会提交生成任务。', manualHint:'服务商不提供目录时可手填模型 ID。',
        needAddress:'请填写 HTTPS 接口地址。', needModel:'请选择或手动输入模型 ID。',
        imageHint:'质量和尺寸按接口支持的参数发送。Chat 和 Gemini 每次一张。',
        saveProvider:'保存接口', savedProvider:'接口已保存。', addedProvider:'新接口已保存，默认接口未变。',
        closeEditor:'收起编辑区', deleteProvider:'删除接口', deletedProvider:'接口已删除。', switchBeforeDelete:'删除前，请先选择其他默认接口并保存默认设置。',
        routeWarning:'删除接口或更改地址、协议、认证方式，可能暂停该接口未完成任务的查询。', confirmDelete:'确认删除接口', deleteAsk:'删除以下接口、已保存的 Key 和该接口的未保存修改？', discardProviderAsk:'此接口有未保存的修改或 Key。要放弃这些内容吗？其他草稿不受影响。', discardProvider:'放弃接口草稿',
        qualityAuto:'auto · 自动', qualityLow:'low · 低', qualityMedium:'medium · 中', qualityHigh:'high · 高',
        model:'默认模型', quality:'图片质量', imageSize:'图片尺寸', videoSize:'视频尺寸 / 清晰度', seconds:'视频时长（秒）',
        defaults:'留空使用默认值', limits:'时长和画幅按视频服务要求填写。海螺支持 6 或 10 秒，1080P 仅支持 6 秒。',
        configured:'已配置', unconfigured:'未配置', removeKey:'移除已保存的 Key', removeConfirm:'移除所选接口的 Key？相关任务可能无法继续查询。原接口的环境变量或备用凭据仍可能生效。', confirmRemove:'确认移除',
        save:'保存默认设置', saved:'默认设置已保存', keySaved:'Key 已保存，输入内容已清除', keyRemoved:'已移除保存的 Key', loading:'读取中…', working:'处理中…',
        reload:'重新读取', reloadHint:'如遇版本冲突，重新读取后再修改；本地草稿会被替换。', error:'操作失败', failed:'RPC 请求失败', invalid:'Host 返回了无效数据',
        conflict:'保存未完成。若提示 revision / 版本冲突，请先重新读取最新设置再修改。', dirty:'有未保存修改', discardAsk:'存在未保存的设置或 Key 输入。要放弃这些内容吗？', discardClose:'放弃并关闭', discardReload:'放弃并重新读取', cancel:'继续编辑',
        empty:'暂无任务。请在对话中描述图片或视频需求。', refresh:'查询并下载', refreshHint:'仅刷新已有任务；下载完成的结果会显示文件路径。', refreshed:'任务已刷新',
        requestId:'请求 ID', taskId:'任务 ID', status:'状态', created:'创建时间', files:'文件', noFiles:'尚无已下载文件', bytes:'字节', pending:'等待中', queued:'排队中', running:'进行中', submitted:'已提交', processing:'处理中', succeeded:'已完成', completed:'已完成', success:'已完成', failedStatus:'失败', cancelled:'已取消',
        requiredKey:'请先输入非空 Key', invalidSeconds:'视频时长须为正整数，或留空使用默认值。'
      },
      en: {
        title:'Images / Videos', close:'Close', intro:'Keep your usual chat model. Describe what you need and the corresponding image or video tool will be selected automatically. Generation requests consume credits.',
        settings:'Generation defaults',jobs:'Recent jobs',image:'Image',mj:'MJ image',video:'Video',
        mjProviders:'MJ APIs',videoProviders:'Video APIs',mjDefaultLabel:'Default MJ API',videoDefaultLabel:'Default video API',
        mjProxy:'MJ Proxy',videos:'OpenAI Videos',videoJson:'Video JSON',mjSecret:'mj-api-secret',mediaAdvanced:'Advanced · Protocol and authentication',
        mjHint:'Supports Images, Chat and MJ Proxy. Use /mj/submit/imagine for MJ Proxy with midjourney-v7 or default.',
        videoHint:'Root URLs use /videos/generations by default. For OpenAI Videos enter /v1/videos or select the protocol in Advanced.',
        mediaAddress:'Use an HTTPS root, versioned URL or full submission endpoint. Enter the key only in the password field.',
        providers:'Image APIs', providerDefault:'Default image API', addProvider:'＋ Add API', editProvider:'Edit API', newProvider:'Add API',
        switchHint:'Select an API to edit its URL and model. Click Save defaults below to apply a switch.',
        legacy:'Reopen Harness to load the updated media settings.', missingProvider:'API unavailable. Choose a different API.',
        name:'API name (optional)', nameHint:'Defaults to the model ID', baseUrl:'API URL (HTTPS)', addressHint:'Enter a root URL, /v1, /v1beta or full endpoint. Use the password field for your key.',
        protocol:'Protocol', automatic:'Auto-detect', openai:'OpenAI Images', chat:'OpenAI Chat', gemini:'Native Gemini',
        autoHint:'The URL determines the protocol. Bare domains default to OpenAI Images. Override unusual formats in Advanced.',
        advanced:'Advanced · Protocol, authentication and resolution', auth:'Authentication', authAuto:'Auto (x-goog-api-key for Gemini, Bearer otherwise)', resolution:'Resolution (Gemini and image array)',
        format:'Images request format', standard:'Standard · multipart edits', file_list:'JSON · file_list', imageArray:'JSON · image array',
        saveActive:'Save and set as default', activated:'Default API updated', selectedApi:'Active', pendingApi:'Unsaved switch',
        originalKey:'Manage retained keys',sharedNote:'These keys are separate from the current APIs. Removing a key can interrupt older jobs and MJ fallback.',
        deleteShared:'Delete this API and draft? The shared key stays available to older jobs and MJ.', pinnedModel:'The URL specifies a model. Use a base URL without a model ID to change it.',
        useDetected:'Filled the only likely model. Review it before saving.', editFirst:'Save or close the API editor first.',
        key:'API key', enterKey:'Required', retainKey:'Leave blank to keep the current key', replaceKey:'URL changed. Re-enter the key.',
        modelId:'Model ID', discover:'Detect and fetch models', pickModel:'Choose from list', selectModel:'Select model', found:'Models returned', truncated:'Partial list, manual entry supported',
        discoverHint:'Only reads this API’s model catalog. No generation request will be made.', manualHint:'You can type the model ID without a list.',
        needAddress:'Enter an HTTPS API URL.', needModel:'Type a model ID or choose one from the list.',
        imageHint:'Quality and size depend on API support. Chat and Gemini generate one image at a time.',
        saveProvider:'Save API', savedProvider:'API saved.', addedProvider:'API added. Your default is unchanged.',
        closeEditor:'Close editor', deleteProvider:'Delete API', deletedProvider:'API deleted.', switchBeforeDelete:'Choose a different default API and save defaults before deleting this one.',
        routeWarning:'Removing the API or changing its URL, protocol or authentication may pause polling for its unfinished jobs.', confirmDelete:'Confirm deletion', deleteAsk:'Delete the following API, its saved key and its unsaved changes?', discardProviderAsk:'Discard unsaved edits or key for this API? Other drafts will be kept.', discardProvider:'Discard API draft',
        qualityAuto:'auto', qualityLow:'low', qualityMedium:'medium', qualityHigh:'high',
        model:'Default model', quality:'Image quality', imageSize:'Image size', videoSize:'Video size / resolution', seconds:'Video duration (seconds)',
        defaults:'Leave blank for default',limits:'Use the duration and size supported by the video service. Hailuo supports 6 or 10 seconds, only 6 at 1080P.',
        configured:'Configured',unconfigured:'Not configured',removeKey:'Remove saved key',removeConfirm:'Remove the saved key? Related jobs may be interrupted. Environment or fallback keys may still apply.',confirmRemove:'Confirm removal',
        save:'Save defaults', saved:'Default settings saved', keySaved:'Key saved and input cleared', keyRemoved:'Saved Key removed', loading:'Loading…', working:'Working…',
        reload:'Reload', reloadHint:'For revision conflicts, reload before editing again; local drafts will be replaced.', error:'Operation failed', failed:'RPC request failed', invalid:'Host returned invalid data',
        conflict:'Save did not complete. If the error indicates a revision conflict, reload the latest settings and edit again.', dirty:'Unsaved changes', discardAsk:'There are unsaved settings or Key inputs. Discard them?', discardClose:'Discard and close', discardReload:'Discard and reload', cancel:'Keep editing',
        empty:'No jobs yet. Describe your image or video request in chat.', refresh:'Query and download', refreshHint:'Refresh only existing jobs. Downloaded results appear as file paths.', refreshed:'Job refreshed',
        requestId:'Request ID', taskId:'Task ID', status:'Status', created:'Created', files:'Files', noFiles:'No downloaded files yet', bytes:'bytes', pending:'Pending', queued:'Queued', running:'Running', submitted:'Submitted', processing:'Processing', succeeded:'Completed', completed:'Completed', success:'Completed', failedStatus:'Failed', cancelled:'Cancelled',
        requiredKey:'Enter a nonempty Key first', invalidSeconds:'Video duration must be a positive integer, or blank for the default.'
      }
    };
    const css = '.drm-launch{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;padding:5px;border:0;border-radius:7px;background:transparent;color:var(--dsw-alias-label-primary);cursor:pointer}.drm-launch:hover,.drm-launch[aria-expanded=true]{background:var(--dsw-alias-bg-layer-2)}.drm-launch:focus-visible{outline:2px solid var(--dsw-alias-brand-primary)}'+
'.drm{position:fixed;inset:auto;left:50%;top:6vh;transform:translateX(-50%);margin:0;z-index:1200;box-shadow:0 18px 60px color-mix(in srgb,var(--dsw-alias-label-primary) 14%,transparent);box-sizing:border-box;width:min(880px,calc(100vw - 24px));max-height:88vh;padding:0;border:1px solid var(--dsw-alias-border-l2);border-radius:12px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:14px}.drm::backdrop{background:transparent}.drm header{cursor:move;touch-action:none;user-select:none}.drm header button{cursor:pointer}.drm *{box-sizing:border-box}.drm header,.drm footer{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;padding:14px 18px}.drm header{border-bottom:1px solid var(--dsw-alias-border-l1)}.drm h2{font-size:16px;margin:0}.drm h3{font-size:14px;margin:0 0 12px}.drm p{margin:6px 0;line-height:1.6}.drm-body{padding:14px 18px;max-height:calc(88vh - 140px);overflow:auto}.drm section{margin:16px 0;padding:14px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px}.drm-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px}.drm label{display:flex;flex-direction:column;gap:5px}.drm input,.drm select{font:inherit;color:inherit;background:var(--dsw-alias-bg-base);border:1px solid var(--dsw-alias-border-l2);border-radius:6px;padding:8px;width:100%;min-width:0}.drm button{font:inherit;color:inherit;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l2);border-radius:6px;padding:6px 10px;cursor:pointer}.drm button:disabled{opacity:.5;cursor:default}.drm :focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}.drm a{color:var(--dsw-alias-brand-primary)}.drm-note{color:var(--dsw-alias-label-secondary);font-size:12px;overflow-wrap:anywhere}.drm-row{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:8px 0}.drm-error{color:var(--dsw-alias-state-error-primary);white-space:pre-wrap;overflow-wrap:anywhere}.drm-success{color:var(--dsw-alias-state-success-primary)}.drm-warning{color:var(--dsw-alias-state-warn-primary)}.drm-job{padding:10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;margin-top:8px}';
    const panelCss = '.drm[open]{display:flex;flex-direction:column}.drm .drm-body{min-height:90px;max-height:none}.drm header,.drm footer,.drm-feedback{flex:none}'+
      '.drm-feedback{padding:0 18px;max-height:24vh;overflow:auto}.drm-feedback progress{display:block;width:100%;height:4px;accent-color:var(--dsw-alias-brand-primary)}'+
      '.drm .drm-controls{padding:0;border:none;margin:0;min-width:0}.drm .drm-provider-row{align-items:flex-end}.drm-provider-row>label{flex:1 1 220px;min-width:0}'+
      '.drm .drm-accent{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-base);font-weight:600;min-height:36px}'+
      '.drm .drm-danger{color:var(--dsw-alias-state-error-primary)}.drm .drm-provider{overflow-wrap:anywhere}.drm .drm-provider h3{margin-bottom:6px}'+
      '.drm-editor{margin-top:12px;padding-top:12px;border-top:1px solid var(--dsw-alias-border-l1)}.drm-editor summary{cursor:pointer;padding:8px 0}.drm-editor .drm-grid{margin:6px 0}'+
      '.drm .drm-pair{grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr))}.drm .drm-grid>*{min-width:0}.drm .drm-provider-row button{min-height:36px}';
    const clean = value => {
      const draft = Object.fromEntries(fields.map(key => [key, value?.settings?.[key] ?? '']));
      if (Array.isArray(value?.imageProviders)) draft.imageProvider = value.settings.imageProvider || 'drock';
      return draft;
    };
    const endpointModel = url => {
      const match=url?.trim().match(/\/models\/([^/?#]+):generateContent\/*$/i);
      try { return match ? decodeURIComponent(match[1]) : ''; } catch { return ''; }
    };
    const providerDraft = (item,kind) => ({kind,
      id:item?.id, name:item?.name ?? '', baseUrl:item?.baseUrl ?? '', model:item?.model ?? '',
      format:item?.format ?? 'auto', protocol:item?.protocol ?? 'auto', auth:item?.auth ?? 'auto', resolution:item?.resolution ?? 'auto', key:''
    });
    // Only carry locally changed defaults across our own successful provider transaction.
    const rebase = (base, draft, next) => Object.fromEntries(Object.entries(next).map(([key,value]) =>
      [key, draft[key] === base[key] ? value : draft[key]]));
    return {
      inject:['slots','connection','locale'],
      apply(ctx) {
        for (const [lang, strings] of Object.entries(dict)) ctx.locale.register(ns, lang, strings);
        let visible = false;
        const listeners = new Set();
        const subscribe = fn => { listeners.add(fn); return () => listeners.delete(fn); };
        const setOpen = value => { visible = value; listeners.forEach(fn => fn()); };
        async function rpc(payload, t) {
          const response = await fetch('/api/drock-media', {method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'client-request',rpcId:crypto.randomUUID(),method:'drock-media',payload})});
          if (!response.ok) throw new Error('HTTP '+response.status);
          const envelope = await response.json(), result = envelope.result;
          if (!result || result.ok !== true) throw new Error(result?.error?.message || t('failed'));
          return result.value;
        }
        function Icon() {
          return h('svg', {width:22,height:22,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.5,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},
            h('path',{d:'M4 4.5h13a2 2 0 0 1 2 2V12M14 19.5H4a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2Z'}),
            h('circle',{cx:7,cy:9,r:1.3}),h('path',{d:'m3 17 5-5 3.5 3 2-2M16 14l6 3.5-6 3.5Z'}));
        }
        function Launcher({t}) {
          const open = React.useSyncExternalStore(subscribe, () => visible);
          return h(React.Fragment,null,h('style',null,css+".drm-launch{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;align-self:center;flex:0 0 28px;width:28px;height:28px;min-width:28px;min-height:28px;max-width:28px;max-height:28px;padding:0;margin:0;border:0;border-radius:7px;line-height:0;vertical-align:middle;overflow:hidden;outline:none;box-shadow:none;background:transparent;color:var(--dsw-alias-label-primary);cursor:pointer}.drm-launch>svg,.drm-launch>img{display:block;flex:none;width:18px;height:18px;max-width:18px;max-height:18px;object-fit:contain}.drm-launch:hover,.drm-launch[aria-expanded=true],.drm-launch[aria-pressed=true]{background:var(--dsw-alias-bg-layer-2)}.drm-launch:focus,.drm-launch:focus:not(:focus-visible){outline:none;box-shadow:none}.drm-launch:focus-visible{outline:none;box-shadow:inset 0 0 0 2px var(--dsw-alias-brand-primary)}"),h('button',{type:'button',className:'drm-launch',title:t('title'),'aria-label':t('title'),'aria-haspopup':'dialog','aria-expanded':open,onClick:()=>setOpen(true)},h(Icon)));
        }
        function Panel({t}) {
          const open = React.useSyncExternalStore(subscribe, () => visible);
          const dialog = React.useRef(null), returnFocus = React.useRef(null), confirmRef = React.useRef(null), inFlight = React.useRef(false);
          const [data,setData] = React.useState(null), [draft,setDraft] = React.useState(clean(null)), [base,setBase] = React.useState(clean(null));
          const [busy,setBusy] = React.useState(false), [error,setError] = React.useState(''), [message,setMessage] = React.useState('');
          const [confirm,setConfirm] = React.useState(null), [remove,setRemove] = React.useState(null);
          const [editor,setEditor] = React.useState(null), [discovery,setDiscovery] = React.useState(null);
          const [keyCleared,setKeyCleared] = React.useState(false);
          const hasProviders = data?.universalMedia===true && kinds.every(k=>Array.isArray(data[k+'Providers']));
          const group=editor?.kind??'image', activeField=group+'Provider';
          const providers=hasProviders?data[group+'Providers']:[],original=providers.find(p=>p.id===editor?.id);
          const pinned=group==='image'?endpointModel(editor?.baseUrl):'';
          const retained=hasProviders?kinds.filter(k=>data.credentials[k]?.configured && !data[k+'Providers'].some(p=>p.sharedKey)):[];
          const dirtySettings = JSON.stringify(draft) !== JSON.stringify(base);
          const dirtyEditor = editor && JSON.stringify(editor) !== JSON.stringify(providerDraft(original,group));
          const dirty = dirtySettings || dirtyEditor;
          const changedAddress = original && editor.baseUrl.trim().replace(/\/+$/, '') !== original.baseUrl;
          const blockedDelete = original && original.id === base[activeField];
          const validate = value => {
            if (!value?.settings || !Array.isArray(value.catalog) || !Array.isArray(value.jobs) || !value.credentials) throw new Error(t('invalid'));
          };
          const adopt = (value, keepDefaults = false) => {
            validate(value);
            const next = clean(value);
            setData(value); setBase(next); setDraft(keepDefaults ? rebase(base,draft,next) : next);
          };
          const showEditor = next => {
            setRemove(null); setEditor(next); setKeyCleared(false); setDiscovery(null); setMessage(''); setError('');
          };
          async function work(fn) {
            if (inFlight.current) return;
            inFlight.current = true; setBusy(true); setError(''); setMessage('');
            try { await fn(); } catch (e) { setError(e?.message || String(e)); } finally { inFlight.current = false; setBusy(false); }
          }
          const load = () => work(async () => {
            adopt(await rpc({action:'get'},t));
            showEditor(null);
          });
          React.useEffect(() => {
            const el = dialog.current;
            if (open) { returnFocus.current = document.activeElement; if (!el.open) el.show(); load(); }
            else if (el.open) { el.close(); const target = returnFocus.current; if (target?.isConnected) target.focus(); }
          }, [open]);
          React.useEffect(() => { if (confirm) confirmRef.current?.focus(); }, [confirm]);
          React.useEffect(() => {
            if (!open || !dirty) return;
            const warn = event => { event.preventDefault(); event.returnValue = ''; };
            window.addEventListener('beforeunload',warn);
            return () => window.removeEventListener('beforeunload',warn);
          }, [open,dirty]);
          React.useEffect(() => () => { if (dialog.current?.open) dialog.current.close(); }, []);
          const drag = React.useRef(null);
          const startDrag = event => {
            if(event.button!==0 || event.target.closest('button'))return;
            const el=dialog.current, rect=el.getBoundingClientRect();
            drag.current={x:event.clientX,y:event.clientY,left:rect.left,top:rect.top};
            event.currentTarget.setPointerCapture(event.pointerId);event.preventDefault();
          };
          const moveDrag = event => {
            if(!drag.current)return;const el=dialog.current, d=drag.current;
            const left=Math.max(8,Math.min(window.innerWidth-el.offsetWidth-8,d.left+event.clientX-d.x));
            const top=Math.max(8,Math.min(window.innerHeight-el.offsetHeight-8,d.top+event.clientY-d.y));
            Object.assign(el.style,{left:left+'px',top:top+'px',transform:'none'});
          };
          const endDrag = () => {drag.current=null;};
          React.useEffect(()=>{if(!open)return;const fit=()=>{const el=dialog.current,r=el.getBoundingClientRect();Object.assign(el.style,{left:Math.max(8,Math.min(innerWidth-r.width-8,r.left))+'px',top:Math.max(8,Math.min(innerHeight-r.height-8,r.top))+'px',transform:'none'});};window.addEventListener('resize',fit);return()=>window.removeEventListener('resize',fit);},[open]);
          const finishClose = () => {
            setConfirm(null); showEditor(null);
            setData(null); setDraft(clean(null)); setBase(clean(null)); setOpen(false);
          };
          const request = action => {
            if (busy) return;
            if (confirm) { setConfirm(null); return; }
            if (dirty) setConfirm({action}); else if (action === 'close') finishClose(); else load();
          };
          const change = (key,value) => { setDraft(previous=>({...previous,[key]:value})); setMessage(''); setError(''); };
          const switchEditor = next => {
            if (dirtyEditor) setConfirm({action:'switch',next}); else showEditor(next);
          };
          const editField = (field,value) => {
            if (['baseUrl','protocol','key','auth'].includes(field)) setDiscovery(null);
            // A newly typed key also belongs to the address it was entered for.
            if(field === 'baseUrl' && editor.key) setKeyCleared(true);
            if(field === 'key') setKeyCleared(false);
            setEditor(previous=>{
              const next={...previous,[field]:value};
              if(field==='baseUrl'){
                Object.assign(next,{key:'',protocol:'auto',auth:'auto',format:'auto',model:'',resolution:'auto'});
                next.model=group==='image'?endpointModel(value):'';
              }
              if(field==='protocol')next.format='auto';
              return next;
            });
            setMessage(''); setError('');
          };
          const submitProvider = (action,makeDefault=false) => work(async () => {
            const {id,protocol,auth,resolution,format} = editor;
            const baseUrl = editor.baseUrl.trim(), key = editor.key.trim();
            const provider = {id,baseUrl,protocol,auth,resolution,format};
            if (!/^https:\/\//i.test(baseUrl)) throw new Error(t('needAddress'));
            if (!key && changedAddress) throw new Error(t('replaceKey'));
            if (!key && !original?.configured) throw new Error(t('requiredKey'));
            const payload = {action,kind:group,provider,...(key ? {key} : {})};
            if (action === 'provider-discover') {
              setDiscovery(null);
              const result = await rpc(payload,t);
              if (!Array.isArray(result?.models) || !result.models.every(m=>typeof m === 'string')) throw new Error(t('invalid'));
              setDiscovery(result);
              const pick=result.model || result.suggestedModel;
              if (pick && !editor.model.trim()) editField('model',pick);
              return;
            }
            provider.name = editor.name.trim(); provider.model = pinned || editor.model.trim();
            if (!provider.model) throw new Error(t('needModel'));
            const result = await rpc({...payload,makeDefault,revision:data.settings.revision},t);
            adopt(result,true);
            const updated=result[group+'Providers'].find(p=>p.id===id) || result[group+'Providers'].find(p=>!providers.some(old=>old.id===p.id));
            if(makeDefault || (id && draft[activeField]===id && updated?.id!==id)){
              setDraft(prev=>({...prev,[activeField]:makeDefault ? result.settings[activeField] : updated?.id ?? result.settings[activeField]}));
            }
            showEditor(null);
            setMessage(makeDefault ? t('activated')+' · '+result[group+'Default'].model : t(id ? 'savedProvider' : 'addedProvider'));
          });
          const acceptConfirm = () => {
            setConfirm(null);
            if (confirm.action === 'switch') showEditor(confirm.next);
            else if (confirm.action === 'delete') work(async () => {
              if (!original || blockedDelete) throw new Error(t('switchBeforeDelete'));
              adopt(await rpc({action:'provider-delete',kind:group,revision:data.settings.revision,providerId:original.id},t),true);
              if (draft[activeField]===original.id) setDraft(prev=>({...prev,[activeField]:base[activeField]}));
              showEditor(null); setMessage(t('deletedProvider'));
            });
            else if (confirm.action === 'close') finishClose();
            else load();
          };
          const save = () => work(async () => {
            if(!hasProviders)throw Error(t('legacy'));
            if(dirtyEditor)throw Error(t('editFirst'));
            const seconds = draft.videoSeconds;
            if (seconds !== '' && (!Number.isSafeInteger(Number(seconds)) || Number(seconds) <= 0)) throw new Error(t('invalidSeconds'));
            try { adopt(await rpc({action:'save',revision:data.settings.revision,settings:{...draft,videoSeconds:seconds === '' ? '' : Number(seconds)}},t)); }
            catch (e) { throw new Error((e?.message || String(e)) + '\n' + t('conflict')); }
            setMessage(t('saved'));
          });
          const removeCredential = (kind,providerId) => work(async()=>{
            const result=await rpc({action:'credential-remove',kind,providerId,revision:data.settings.revision},t);
            adopt(result,true);setRemove(null);setDiscovery(null);setMessage(t('keyRemoved'));
          });
          const removeControl = (kind,providerId) => {
            const id=providerId||kind;
            return remove===id ? h('div',{className:'drm-confirm'},h('p',null,t('removeConfirm')),
              h('button',{type:'button',disabled:busy,onClick:()=>removeCredential(kind,providerId)},t('confirmRemove')),
              h('button',{type:'button',disabled:busy,onClick:()=>setRemove(null)},t('cancel'))) :
              h('button',{type:'button',className:'drm-danger',disabled:busy||!!dirtyEditor,onClick:()=>setRemove(id)},t('removeKey'));
          };
          const protocolLabel = value => ['openai','chat','gemini','mjProxy','videos','videoJson'].includes(value) ? t(value) : t('automatic');
          const apiLabel = api => [protocolLabel(api.resolvedProtocol),api.resolvedProtocol==='openai' && t(api.resolvedFormat==='image'?'imageArray':api.resolvedFormat),t(api.configured?'configured':'unconfigured')].filter(Boolean).join(' · ');
          const providerInput = (field,label,placeholder,type='text') => h('label',null,t(label),h('input',{
            type, readOnly:field==='model' && !!pinned, value:field==='model' && pinned ? pinned : editor[field], placeholder, disabled:busy, spellCheck:false, autoComplete:type === 'password' ? 'new-password' : 'off',
            onChange:event=>editField(field,event.target.value)
          }));
          const providerChoice = (field,options) => h('label',null,t(field),
            h('select',{value:editor[field],disabled:busy,onChange:event=>editField(field,event.target.value)},
              ...options.map(([value,title])=>h('option',{key:value,value},title))));
          const editorForm = () => h('div',{className:'drm-editor',key:editor.id || 'add'},
            h('h3',null,t(original?'editProvider':'newProvider')),
            h('div',{className:'drm-grid drm-pair'},providerInput('baseUrl','baseUrl','https://api.example.com/v1','url'),
              providerInput('key','key',t(changedAddress?'replaceKey':original?.configured?'retainKey':'enterKey'),'password')),
            h('p',{className:'drm-note'},t(group==='image'?'addressHint':'mediaAddress')),
            (changedAddress || (keyCleared && !original)) && !editor.key.trim() && h('p',{className:'drm-warning'},t('replaceKey')),
            original && (changedAddress || editor.protocol!==original.protocol || editor.auth!==original.auth) && h('p',{className:'drm-warning'},t('routeWarning')),
            h('div',{className:'drm-row drm-provider-row'},
              providerInput('model','modelId',group==='mj'?'midjourney-v7':group==='video'?'seedance-2.0-fast / sora-2':'gpt-image-1 / nano-banana-3'),
              !pinned && !!discovery?.models.length && h('label',null,t('pickModel'),h('select',{
                value:discovery.models.includes(editor.model) ? editor.model : '',disabled:busy,
                onChange:event=>editField('model',event.target.value)
              },h('option',{value:'',disabled:true},t('selectModel')),...discovery.models.map(id=>h('option',{key:id,value:id},id)))),
              h('button',{type:'button',disabled:busy,onClick:()=>submitProvider('provider-discover')},t('discover'))),
            pinned ? h('p',{className:'drm-note',role:'status'},t('pinnedModel')+(discovery?' · '+t('found')+' '+discovery.models.length:'')) : discovery ? h('p',{className:'drm-note',role:'status'},
              [protocolLabel(discovery.resolvedProtocol),t('found')+' '+discovery.models.length,discovery.truncated && t('truncated'),!discovery.models.length && t('manualHint'),discovery.suggestedModel===editor.model && !discovery.model && t('useDetected')].filter(Boolean).join(' · ')) :
              h('p',{className:'drm-note'},t('discoverHint')+' '+t('manualHint')),
            h('div',{className:'drm-grid drm-pair'},providerInput('name','name',t('nameHint')),
              h('details',null,h('summary',null,t(group==='image'?'advanced':'mediaAdvanced')),
                h('div',{className:'drm-grid drm-pair'},
                  providerChoice('protocol',[['auto',t('automatic')],...({image:['openai','chat','gemini'],mj:['openai','chat','mjProxy'],video:['videoJson','videos']})[group].map(id=>[id,t(id)])]),
                  group!=='video' && ['auto','openai'].includes(editor.protocol) && providerChoice('format',[['auto',t('automatic')],['standard',t('standard')],['image',t('imageArray')],['file_list',t('file_list')]]),
                  providerChoice('auth',[['auto',t('automatic')],['bearer','Bearer'],...(group==='mj'?[['mjSecret','mj-api-secret']]:group==='image'?[['google','x-goog-api-key']]:[])]),
                  group==='image' && providerChoice('resolution',['auto','1K','2K','4K'].map(value=>[value,value]))),
                original?.configured && removeControl(group,original.id))),
            h('p',{className:'drm-note'},t(group==='image'?'autoHint':group+'Hint')),
            h('div',{className:'drm-row'},
              (!original || original.id!==base[activeField]) && h('button',{type:'button',className:'drm-accent',disabled:busy,onClick:()=>submitProvider('provider-save',true)},t('saveActive')),
              h('button',{type:'button',className:original && original.id===base[activeField]?'drm-accent':'',disabled:busy,onClick:()=>submitProvider('provider-save')},t('saveProvider')),
              h('button',{type:'button',disabled:busy,onClick:()=>switchEditor(null)},t('closeEditor')),
              original && h('button',{type:'button',className:'drm-danger',disabled:busy||blockedDelete,onClick:()=>setConfirm({action:'delete'})},t('deleteProvider')),
              blockedDelete && h('span',{className:'drm-note'},t('switchBeforeDelete'))));
          const providerSection = kind => {
            const field=kind+'Provider',title=t(kind==='image'?'providers':kind+'Providers');
            const list=data[kind+'Providers'], item=list.find(p=>p.id===draft[field]);
            return h('section',{key:kind,className:'drm-provider','data-kind':kind,'aria-label':title},
              h('h3',null,title),
              h('div',{className:'drm-row drm-provider-row'},
                h('label',null,t(kind==='image'?'providerDefault':kind+'DefaultLabel'),h('select',{value:draft[field],disabled:busy||!!editor,onChange:e=>change(field,e.target.value)},
                  !item && h('option',{value:draft[field],disabled:true},t('missingProvider')),...list.map(p=>h('option',{key:p.id,value:p.id},p.name+' · '+p.model)))),
                h('button',{type:'button',disabled:busy||!item||!!editor,onClick:()=>switchEditor(providerDraft(item,kind))},t('editProvider')),
                h('button',{type:'button',className:'drm-accent',disabled:busy||!!editor,onClick:()=>switchEditor(providerDraft(null,kind))},t('addProvider'))),
              item && h('p',{className:item.configured?'drm-note':'drm-warning'},apiLabel(item)),
              draft[field]!==base[field] && h('p',{className:'drm-warning'},t('pendingApi')+' · '+t('selectedApi')+' '+(data[kind+'Default']?.name||'—')),
              editor?.kind===kind && editorForm());
          };
          const textField = (field,label,type='text') => h('label',{key:field},t(label),h('input',{type,value:draft[field],disabled:busy,placeholder:t('defaults'),min:type==='number'?1:undefined,step:type==='number'?1:undefined,onChange:event=>change(field,event.target.value)}));
          const choiceField = (field,label,options) => h('label',{key:field},t(label),h('select',{value:draft[field],disabled:busy,onChange:event=>change(field,event.target.value)},!options.some(([value])=>value===draft[field])&&h('option',{value:draft[field]},draft[field]),...options.map(([value,title])=>h('option',{key:value,value},title))));
          const sizeOptions=[['auto','auto'],['1:1','1:1'],['3:2','3:2'],['4:3','4:3'],['16:9','16:9'],['21:9','21:9'],['2:3','2:3'],['3:4','3:4'],['9:16','9:16'],['9:21','9:21']];
          const statusText = status => status === 'failed' ? t('failedStatus') : (['pending','queued','running','submitted','processing','succeeded','completed','success','cancelled'].includes(status) ? t(status) : status);
          return h('dialog',{ref:dialog,className:'drm','aria-label':t('title'),onKeyDown:event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();request('close');}},onCancel:event=>{event.preventDefault();request('close');},onClose:()=>{if(visible)setOpen(false);}},
            h('style',null,css+".drm-launch{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;align-self:center;flex:0 0 28px;width:28px;height:28px;min-width:28px;min-height:28px;max-width:28px;max-height:28px;padding:0;margin:0;border:0;border-radius:7px;line-height:0;vertical-align:middle;overflow:hidden;outline:none;box-shadow:none;background:transparent;color:var(--dsw-alias-label-primary);cursor:pointer}.drm-launch>svg,.drm-launch>img{display:block;flex:none;width:18px;height:18px;max-width:18px;max-height:18px;object-fit:contain}.drm-launch:hover,.drm-launch[aria-expanded=true],.drm-launch[aria-pressed=true]{background:var(--dsw-alias-bg-layer-2)}.drm-launch:focus,.drm-launch:focus:not(:focus-visible){outline:none;box-shadow:none}.drm-launch:focus-visible{outline:none;box-shadow:inset 0 0 0 2px var(--dsw-alias-brand-primary)}"),h('header',{onPointerDown:startDrag,onPointerMove:moveDrag,onPointerUp:endDrag,onPointerCancel:endDrag},h('h2',null,t('title')),h('button',{type:'button',disabled:busy,onClick:()=>request('close'),'aria-label':t('close')},'×')),
            h('style',null,panelCss),
            h('div',{className:'drm-feedback'},
              confirm ? h('div',{className:'drm-confirm',role:'alert'},
                h('p',null,confirm.action === 'delete' ? t(original.sharedKey?'deleteShared':'deleteAsk')+' '+original.name+' · '+t('routeWarning') : t(confirm.action === 'switch'?'discardProviderAsk':'discardAsk')),
                h('div',{className:'drm-row'},h('button',{type:'button',ref:confirmRef,onClick:()=>setConfirm(null)},t('cancel')),
                  h('button',{type:'button',className:'drm-danger',onClick:acceptConfirm},t(({switch:'discardProvider',delete:'confirmDelete',close:'discardClose',reload:'discardReload'})[confirm.action])))) :
              h(React.Fragment,null,
                error && h('p',{className:'drm-error',role:'alert'},t('error')+': '+error),message && h('p',{className:'drm-success',role:'status'},message),
                busy && h('p',{className:'drm-note',role:'status'},t(data?'working':'loading'),h('progress',{'aria-label':t(data?'working':'loading')})))),
            h('div',{className:'drm-body','aria-busy':busy},h('p',null,t('intro')),
              data && h('fieldset',{className:'drm-controls',disabled:!!confirm||!hasProviders},
                !hasProviders ? h('p',{className:'drm-warning'},t('legacy')) : h(React.Fragment,null,
                  h('p',{className:'drm-note'},t('switchHint')),...kinds.map(providerSection)),
                h('section',{'aria-label':t('settings')},h('h3',null,t('settings')),h('div',{className:'drm-grid'},choiceField('imageQuality','quality',[['auto',t('qualityAuto')],['low',t('qualityLow')],['medium',t('qualityMedium')],['high',t('qualityHigh')]]),choiceField('imageSize','imageSize',sizeOptions),textField('videoSeconds','seconds','number'),textField('videoSize','videoSize')),
                  h('p',{className:'drm-note'},t('imageHint')+' '+t('limits'))),
                retained.length>0 && h('details',null,h('summary',null,t('originalKey')),h('p',{className:'drm-note'},t('sharedNote')),
                  ...retained.map(k=>h('div',{className:'drm-row',key:k},t(k),removeControl(k)))),
                h('section',{'aria-label':t('jobs')},h('h3',null,t('jobs')),h('p',{className:'drm-note'},t('refreshHint')),
                  !data.jobs.length && h('p',{className:'drm-note'},t('empty')),
                  ...[...data.jobs].sort((a,b)=>(Date.parse(b.createdAt)||0)-(Date.parse(a.createdAt)||0)).map(job=>h('article',{className:'drm-job',key:job.requestId},
                    h('div',{className:'drm-row'},h('strong',null,[kinds.includes(job.kind)?t(job.kind):job.kind,job.providerName,job.model].filter(Boolean).join(' · ')),h('span',null,t('status')+': '+statusText(job.status)),h('button',{disabled:busy,onClick:()=>work(async()=>{const updated=await rpc({action:'refresh',requestId:job.requestId},t);if(!updated||updated.requestId!==job.requestId)throw new Error(t('invalid'));setData(previous=>({...previous,jobs:previous.jobs.map(item=>item.requestId===updated.requestId?updated:item)}));setMessage(t('refreshed'));})},t('refresh'))),
                    h('p',{className:'drm-note'},t('created')+': '+job.createdAt),h('p',{className:'drm-note'},t('requestId')+': '+job.requestId),job.taskId&&h('p',{className:'drm-note'},t('taskId')+': '+job.taskId),job.error&&h('p',{className:'drm-error'},typeof job.error==='string'?job.error:job.error.message||JSON.stringify(job.error)),
                    h('p',{className:'drm-note'},t('files')),Array.isArray(job.files)&&job.files.length?h('ul',null,...job.files.map((file,index)=>h('li',{key:file.path+index},h('code',null,file.path),' · '+file.bytes+' '+t('bytes')))):h('p',{className:'drm-note'},t('noFiles'))))))),
            h('footer',null,h('div',null,h('button',{type:'button',disabled:busy||!!confirm,onClick:()=>request('reload')},t('reload')),h('p',{className:'drm-note'},t('reloadHint'))),h('div',{className:'drm-row'},dirty&&h('span',{className:'drm-warning'},t('dirty')),h('button',{type:'button',disabled:busy||!!confirm||!hasProviders||!dirtySettings||!!dirtyEditor,onClick:save},t('save')))));
        }
        require('@local/drock-media/progress').apply(ctx);
        ctx.slots.inject('sidebar.footer.action',()=>ctx.slots.register({name:'sidebar.footer.action',id:'drock-media-launcher',order:87,locale:ns,label:()=>ctx.locale.bind(ns)('title')},Launcher));
        ctx.slots.inject('shell.overlay',()=>ctx.slots.register({name:'shell.overlay',id:'drock-media-settings',order:23,locale:ns},Panel));
      }
    };
  }
});
/* Append after client.js, then call require('@local/drock-media/progress').apply(ctx)
 * inside the original apply. Registering this lazy module alone does not activate it.
 * TurnLocation is props.turn; its numeric coordinate is props.turn.turn.
 */
window.__ModuleLoader__.load({
  id: '@local/drock-media/progress',
  factory(require) {
    const React = require('react'), h = React.createElement;
    return {apply(ctx) {
      const ns = 'drock-media-progress';
      const words = {
        zh: {image:'图片',mj:'MJ 图片',video:'视频',submitting:'提交中',queued:'排队中',generating:'生成中',downloading:'下载中',completed:'已完成',failed:'失败',cancelled:'已取消',elapsed:'耗时',open:'打开文件',retryVideo:'重新加载视频',unsupported:'视频加载失败，请重试或打开文件查看。',imageError:'图片加载失败，请打开文件查看。',pollError:'进度暂时无法读取，正在重试。',expired:'资源已过期',paused:'查询已暂停',uncertain:'提交结果待确认',retry:'下载重试中',unknown:'处理中',seconds:'秒',minutes:'分'},
        en: {image:'Image',mj:'MJ image',video:'Video',submitting:'Submitting',queued:'Queued',generating:'Generating',downloading:'Downloading',completed:'Completed',failed:'Failed',cancelled:'Cancelled',elapsed:'Elapsed',open:'Open file',retryVideo:'Reload video',unsupported:'Video failed to load. Retry or open the file.',imageError:'Image could not load. Open the file to view it.',pollError:'Progress is temporarily unavailable. Retrying.',expired:'Resources expired',paused:'Polling paused',uncertain:'Submission unconfirmed',retry:'Retrying download',unknown:'Processing',seconds:'s',minutes:'m'}
      };
      for (const [lang, dict] of Object.entries(words)) ctx.locale.register(ns, lang, dict);
      const css = ".drmp{margin:12px 0;overflow:hidden;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:13px}.drmp-top{display:flex;gap:12px;align-items:center;padding:12px}.drmp-art{flex:none;width:58px;height:58px;border-radius:9px;background:#080a0f;position:relative;overflow:hidden}.drmp-art:after{content:\"\";position:absolute;inset:0;background:radial-gradient(circle,#328bff 1.4px,transparent 1.65px) center/7px 7px;mask-image:radial-gradient(ellipse at center,#000 12%,#0009 43%,transparent 76%);-webkit-mask-image:radial-gradient(ellipse at center,#000 12%,#0009 43%,transparent 76%)}.drmp-main{min-width:0;flex:1}.drmp-title{display:flex;gap:8px;justify-content:space-between}.drmp-meta{margin-top:4px;color:var(--dsw-alias-label-secondary);font-size:12px}.drmp progress{display:block;width:100%;height:6px;margin-top:9px;accent-color:var(--dsw-alias-brand-primary)}.drmp-files{padding:0 12px 12px}.drmp figure{margin:8px 0 0}.drmp video,.drmp img{display:block;width:100%;max-height:440px;object-fit:contain;border-radius:7px;background:var(--dsw-alias-bg-base)}.drmp figcaption{margin-top:5px;overflow-wrap:anywhere}.drmp a{color:var(--dsw-alias-brand-primary)}.drmp-error{padding:12px;color:var(--dsw-alias-state-error-primary)}.drmp-notice{color:var(--dsw-alias-label-secondary)}";
      const flowCss = ".drmp-flow{height:5px;margin-top:9px;border-radius:4px;overflow:hidden;background:repeating-linear-gradient(90deg,#12243a 0%,#1b4677 22%,#378df4 42%,#69baff 50%,#378df4 58%,#1b4677 78%,#12243a 100%);background-size:200% 100%;animation:drmp-flow-right 2.4s linear infinite}@keyframes drmp-flow-right{from{background-position:200% 0}to{background-position:0% 0}}@media(prefers-reduced-motion:reduce){.drmp-flow{animation:none}}";
      const sessions = new Map();
      const empty = Object.freeze({jobs:[],error:false,now:0});
      let disposed = false;
      const stateOf = id => {
        if (!sessions.has(id)) sessions.set(id,{id,listeners:new Set(),snapshot:empty,timer:null,controller:null});
        return sessions.get(id);
      };
      const publish = state => state.listeners.forEach(fn => fn());
      const stop = state => {
        clearTimeout(state.timer); state.timer = null;
        state.controller?.abort(); state.controller = null;
      };
      const schedule = state => {
        clearTimeout(state.timer);
        if (!disposed && state.listeners.size && !document.hidden) state.timer = setTimeout(() => poll(state),3000);
      };
      async function poll(state) {
        if (disposed || !state.listeners.size || document.hidden || state.controller) return;
        const controller = new AbortController(); state.controller = controller;
        const timeout = setTimeout(() => controller.abort(),10000);
        try {
          const rpcId = crypto.randomUUID();
          const response = await fetch(new URL('api/drock-media',document.baseURI),{
            method:'POST',credentials:'same-origin',signal:controller.signal,
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify({type:'client-request',rpcId,method:'drock-media',payload:{action:'progress',sessionId:state.id}})
          });
          if (!response.ok) throw new Error('HTTP '+response.status);
          const envelope = await response.json();
          if (envelope.type !== 'server-response' || envelope.rpcId !== rpcId || envelope.result?.ok !== true || !Array.isArray(envelope.result.value?.jobs)) throw new Error('Invalid progress response');
          if (state.controller !== controller || disposed) return;
          state.snapshot = {jobs:envelope.result.value.jobs.filter(job => job && job.sessionId === state.id),error:false,now:Date.now()};
          publish(state);
        } catch (_) {
          if (state.controller !== controller || disposed) return;
          state.snapshot = {...state.snapshot,error:true,now:Date.now()}; publish(state);
        } finally {
          clearTimeout(timeout);
          if (state.controller === controller) {state.controller = null; schedule(state);}
        }
      }
      function subscribe(id, fn) {
        if (!id || disposed) return () => {};
        const state = stateOf(id); state.listeners.add(fn);
        if (state.listeners.size === 1) poll(state);
        return () => {
          state.listeners.delete(fn);
          if (!state.listeners.size) {stop(state); sessions.delete(id);}
        };
      }
      function useJobs(id) {
        const sub = React.useCallback(fn => subscribe(id,fn),[id]);
        const get = React.useCallback(() => id ? stateOf(id).snapshot : empty,[id]);
        return React.useSyncExternalStore(sub,get,() => empty);
      }
      ctx.effect(() => {
        const visibility = () => {
          for (const state of sessions.values()) {
            if (document.hidden) stop(state); else poll(state);
          }
        };
        document.addEventListener('visibilitychange',visibility);
        return () => {
          disposed = true; document.removeEventListener('visibilitychange',visibility);
          for (const state of sessions.values()) {stop(state); state.listeners.clear();}
          sessions.clear();
        };
      });
      const statusOf = job => String(job.status || '').toLowerCase();
      const complete = job => ['succeeded','completed','success','done'].includes(statusOf(job));
      const failed = job => ['failed','error','cancelled','canceled'].includes(statusOf(job));
      const terminal = job => complete(job) || failed(job) || ['expired','polling-paused','submission-unknown','submission-failed'].includes(statusOf(job));
      function stage(job) {
        const s = statusOf(job);
        if (complete(job)) return 'completed';
        if(s==='expired')return 'expired';if(s==='polling-paused')return 'paused';if(s==='submission-unknown')return 'uncertain';if(s==='submission-failed')return 'failed';if(s==='download-retry')return 'retry';
        if (['failed','error'].includes(s)) return 'failed';
        if (['cancelled','canceled'].includes(s)) return 'cancelled';
        if (['downloading','download'].includes(s)) return 'downloading';
        if (['queued','pending','waiting','submitted'].includes(s)) return 'queued';
        if (['submitting','created'].includes(s)) return 'submitting';
        if (['running','processing','generating','in_progress'].includes(s)) return 'generating';
        return 'unknown';
      }
      function elapsed(job, now, t) {
        const start = typeof job.createdAt === 'number' ? job.createdAt : Date.parse(job.createdAt);
        const end = terminal(job) ? (typeof job.updatedAt === 'number' ? job.updatedAt : Date.parse(job.updatedAt)) : now;
        if (!Number.isFinite(start) || !Number.isFinite(end)) return '';
        const seconds = Math.max(0,Math.floor((end-start)/1000));
        return t('elapsed')+' '+(seconds >= 60 ? Math.floor(seconds/60)+t('minutes')+' ' : '')+(seconds%60)+t('seconds');
      }
      function FileView({file,job,t,openFile}) {
        const [error,setError] = React.useState('');
        const [retry,setRetry] = React.useState(0);
        const path = file.path;
        const src = new URL((job.kind==='video'?'api/drock-media/video?requestId='+encodeURIComponent(job.requestId)+'&index='+encodeURIComponent(file.index??0):'api/file?path='+encodeURIComponent(path)),document.baseURI).href;
        const video = /\.(mp4|webm|mov|m4v|ogv|mkv)(?:$|[?#])/i.test(path) || job.kind === 'video';
        const image = !video && (/\.(png|jpe?g|webp|gif|avif|bmp)(?:$|[?#])/i.test(path) || !!file.imageRef);
        React.useEffect(() => {setError('');},[src]);
        return h('figure',null,
          video && h('video',{key:src+':'+retry,src,controls:true,playsInline:true,preload:'auto','aria-label':t('video'),onLoadedData:()=>setError(''),onCanPlay:()=>setError(''),onPlaying:()=>setError(''),onError:()=>setError(t('unsupported'))}),
          image && !error && h('img',{src,alt:job.model || t('image'),loading:'lazy',onError:()=>setError(t('imageError'))}),
          error && h('p',{className:'drmp-notice',role:'status'},error,video&&h('button',{type:'button',onClick:()=>{setError('');setRetry(v=>v+1);}},t('retryVideo'))),
          h('figcaption',null,h('a',{href:src,target:'_blank',rel:'noopener'},t('open')+' · '+path.split(/[\\/]/).pop())));
      }
      function Card({job,now,t,showFiles,openFile}) {
        const real = typeof job.progress === 'number' && Number.isFinite(job.progress) && job.progress >= 0 && job.progress <= 100;
        const percent = real ? Math.round(job.progress) : undefined;
        return h('article',{className:'drmp','aria-label':t(job.kind in words.en ? job.kind : 'image')+' · '+t(stage(job))},
          !complete(job) && h('div',{className:'drmp-top'},h('div',{className:'drmp-art','aria-hidden':true}),
            h('div',{className:'drmp-main'},h('div',{className:'drmp-title'},h('strong',null,t(job.kind in words.en ? job.kind : 'image')),h('span',{role:'status'},t(stage(job))+(real && !terminal(job) ? ' · '+percent+'%' : ''))),
              h('div',{className:'drmp-meta'},[job.model,elapsed(job,now,t)].filter(Boolean).join(' · ')),
              !terminal(job) && (real?h('progress',{max:100,value:percent,'aria-label':t(stage(job))}):h('div',{className:'drmp-flow',role:'progressbar','aria-label':t(stage(job))})))),
          job.error && h('div',{className:'drmp-error'},typeof job.error === 'string' ? job.error : job.error.message || String(job.error)),
          showFiles && Array.isArray(job.files) && h('div',{className:'drmp-files'},...job.files.filter(f=>typeof f?.path === 'string' && f.path).map(file=>h(FileView,{key:file.path,file,job,t,openFile}))));
      }
      function Dock({sessionId,t}) {
        const data = useJobs(sessionId), jobs = data.jobs.filter(job=>!terminal(job));
        if (!jobs.length && !data.error) return null;
        return h('div',{style:{width:'100%',minWidth:0,flexBasis:'100%'}},h('style',null,css+flowCss),...jobs.map(job=>h(Card,{key:job.requestId,job,now:data.now,t})),data.error && h('p',{className:'drmp-notice',role:'status'},t('pollError')));
      }
      function Tail({sessionId,turn,openFile,t}) {
        const data = useJobs(sessionId);
        // Never guess ownership for old jobs: one numeric turn coordinate, one tail.
        const number = turn?.turn;
        const jobs = Number.isInteger(number) ? data.jobs.filter(job => Number.isInteger(job.turn) && job.turn === number) : [];
        React.useEffect(()=>{
          const paths=new Set(jobs.filter(complete).flatMap(j=>(j.files||[]).map(f=>f.path.replaceAll('\\','/'))));
          if(!paths.size)return;
          const changed=new Map();
          const scan=()=>{for(const img of document.querySelectorAll('img')){if(img.closest('.drmp'))continue;let path;try{path=new URL(img.src,document.baseURI).searchParams.get('path')?.replaceAll('\\','/');}catch{}if(paths.has(path)&&!changed.has(img)){changed.set(img,img.style.display);img.style.display='none';}}};
          scan();const observer=new MutationObserver(scan);observer.observe(document.body,{childList:true,subtree:true});
          return()=>{observer.disconnect();for(const [img,display]of changed)img.style.display=display;};
        },[jobs.map(j=>j.requestId+':'+j.status).join('|')]);
        if (!jobs.length) return null;
        return h('div',null,h('style',null,css+flowCss),...jobs.map(job=>h(Card,{key:job.requestId,job,now:data.now,t,showFiles:true,openFile})));
      }
      ctx.slots.inject('conversation.composer.dock',()=>ctx.slots.register({name:'conversation.composer.dock',id:'drock-media-progress',order:30,locale:ns},Dock));
      ctx.slots.inject('conversation.chat.turnTail',()=>ctx.slots.register({name:'conversation.chat.turnTail',id:'drock-media-results',order:30,locale:ns},Tail));
    }};
  }
});
