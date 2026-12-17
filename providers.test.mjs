import assert from 'node:assert/strict';
import test from 'node:test';
import {Media,parameters,losslessJson} from './media.js';
import {endpoint} from './image-providers.js';
import {BASE,defaults} from './catalog.js';

// Exact mirror of DSH/PTC snapshotPtcJsonValue lossless-JSON boundary.
function assertLosslessJson(value,path='$'){
 if(value===null||typeof value==='boolean'||typeof value==='string')return;
 if(typeof value==='number'){assert.ok(Number.isFinite(value)&&!Object.is(value,-0),`non-lossless number at ${path}`);return;}
 assert.equal(typeof value,'object',`unexpected ${typeof value} at ${path}`);
 if(Array.isArray(value)){
  assert.equal(Object.getPrototypeOf(value),Array.prototype,`non-plain array at ${path}`);
  assert.equal(Reflect.ownKeys(value).length,value.length+1,`sparse/extra array keys at ${path}`);
  for(let i=0;i<value.length;i++){assert.ok(Object.hasOwn(value,i),`hole at ${path}[${i}]`);assertLosslessJson(value[i],`${path}[${i}]`);}
  return;
 }
 const proto=Object.getPrototypeOf(value);
 assert.ok(proto===Object.prototype||proto===null,`non-plain object at ${path}`);
 for(const k of Reflect.ownKeys(value)){
  assert.equal(typeof k,'string',`symbol key at ${path}`);
  assert.ok(Object.prototype.propertyIsEnumerable.call(value,k),`non-enumerable key at ${path}.${String(k)}`);
  assertLosslessJson(value[k],`${path}.${k}`);
 }
}

const png='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jH1sAAAAASUVORK5CYII=';
const output={data:[{b64_json:png}]};
const ctx={sessionId:'session-mock',turn:7};
const custom={name:'分组 A',baseUrl:'https://example.invalid/v1',model:'nano-banana-3',protocol:'auto'};
const secret='fixture-only-1';
function fixture(t){
 const keys=new Map([['image','legacy-image'],['mj','legacy-mj'],['video','legacy-video']]);
 const calls=[],replies=[],files=[],storage={jobs:new Map(),settings:new Map()};
 const domain={table(name){const map=storage[name];return {get:k=>structuredClone(map.get(k)),put:async(k,v)=>map.set(k,structuredClone(v)),entries:()=>structuredClone([...map])};}};
 const services={credential:async k=>keys.get(k),credentialInfo:async k=>({configured:keys.has(k)}),
  setCredential:async(k,v)=>keys.set(k,v),removeCredential:async k=>keys.delete(k),
  readImage:async()=>Buffer.from(png,'base64'),saveFile:async(b,type,name)=>{files.push({b,type,name});return {path:'mock/'+name,bytes:b.length};},
  fetch:async(url,opts)=>{calls.push({url:String(url),...opts});const next=replies.shift();if(next instanceof Error)throw next;if(next instanceof Response)return next;return Response.json(next??output);}};
 const m=new Media(domain,services);t.after(()=>m.close());
 const save=(provider=custom,key=secret,revision=m.config().revision)=>m.execute({action:'provider-save',revision,provider,key});
 const select=imageProvider=>m.execute({action:'save',revision:m.config().revision,settings:{...m.config(),imageProvider}});
 const run=(requestId,options={})=>m.execute({action:'generate',requestId,prompt:'paper birds',...options},ctx);
 const remove=providerId=>m.execute({action:'provider-delete',providerId,revision:m.config().revision});
 return {m,keys,storage,calls,replies,files,save,select,run,remove,domain,services};
}

test('root, version, subpath and exact endpoints resolve without guessing by model',()=>{
 for(const [url,protocol,base] of [
  ['https://example.invalid','openai','https://example.invalid/v1'],
  ['https://example.invalid/p/v1/images/generations/','openai','https://example.invalid/p/v1'],
  ['https://example.invalid/images/generations','openai','https://example.invalid'],
  ['https://example.invalid/chat/completions','chat','https://example.invalid'],
  ['https://example.invalid/v1/chat/completions','chat','https://example.invalid/v1'],
  ['https://example.invalid/p/v1beta/models','gemini','https://example.invalid/p/v1beta'],
  ['https://generativelanguage.googleapis.com','gemini','https://generativelanguage.googleapis.com/v1beta'],
  ['https://example.invalid/v1/models/test:generateContent','gemini','https://example.invalid/v1']]){
  const t=endpoint({baseUrl:url,model:'nano-banana-3'});assert.equal(t.resolvedProtocol,protocol);assert.equal(t.apiBase,base);
 }
 for(const baseUrl of ['http://example.invalid','https://u:p@example.invalid','https://example.invalid/v1?key=abc','file:///tmp','https://example.invalid/#x'])assert.throws(()=>endpoint({baseUrl}));
 assert.throws(()=>endpoint({baseUrl:'https://example.invalid/v1/images/generations',protocol:'chat'}));
});

test('legacy settings survive; isolated credentials, revision, edited addresses and deletion',async t=>{
 const {m,storage,save,keys,select,remove,calls}=fixture(t);
 const original={...defaults,revision:14,imageSize:'21:9',imageQuality:'high',imageModel:'gemini-3-pro-image-preview'};delete original.imageProvider;
 storage.settings.set('defaults',original);
 assert.equal(m.config().imageProvider,'drock');
 const v=await save(), first=v.imageProviders[0];assert.equal(v.settings.revision,15);assert.equal(v.imageDefault.model,original.imageModel);
 assert.ok(first.configured);assert.equal(first.baseUrl,custom.baseUrl);assert.equal(keys.size,4);
 assert.ok(!JSON.stringify(v).includes(secret));assert.ok(!JSON.stringify([...storage.settings]).includes(secret));
 await assert.rejects(save(first,'updated-only',14),/设置已被修改/);assert.equal(keys.size,4);
 await assert.rejects(save({...first,baseUrl:'https://different.invalid'},''),/重新输入/);
 await assert.rejects(m.execute({action:'provider-discover',provider:{...first,baseUrl:'https://different.invalid'}}),/重新输入/);
 await assert.rejects(save({...custom,name:'extra',id:'image'}),/不存在/);
 assert.equal(calls.length,0);
 const updated=(await save({...first,name:'分组更名'},'')).imageProviders[0];assert.equal(updated.id,first.id);
 await select(updated.id);await assert.rejects(remove(updated.id),/先切换/);
 const chat=await m.execute({action:'get'},ctx);assert.equal(chat.imageDefault.model,'nano-banana-3');assert.ok(!JSON.stringify(chat).includes('example.invalid'));assert.ok(!JSON.stringify(chat).includes('credentialId'));
 await save(updated,'fixture-only-2');assert.equal(keys.size,4);assert.ok(![...keys.values()].includes(secret));
 await select('drock');await remove(updated.id);assert.equal(keys.size,3);assert.equal(m.config().imageModel,original.imageModel);assert.equal(m.config().imageQuality,'high');
 await assert.rejects(select(first.id),/不存在/);
});

test('key rotation rolls back on write failures, UI-only actions denied from chat',async t=>{
 const {m,save,keys}=fixture(t);const p=(await save()).imageProviders[0];
 m.settings.put=async()=>{throw Error('fixture failure');};
 await assert.rejects(save(p,'replacement'),/fixture failure/);assert.equal(keys.size,4);assert.ok([...keys.values()].includes(secret));
 for(const action of ['provider-save','provider-discover','provider-delete','save','credential']){
  assert.ok(!parameters.properties.action.enum.includes(action));await assert.rejects(m.execute({action},ctx),/管理仅限/);
 }
});

test('read-only discovery supports draft and saved keys, Gemini and OpenAI lists, check defaults',async t=>{
 const {m,calls,replies,save,select,keys}=fixture(t);
 replies.push({models:[{name:'models/gemini-3-pro-image-preview'},'nano-banana-3',{name:'models/nano-banana-3'}]});
 const p={...custom,baseUrl:'https://api.invalid/v1beta/models/nano-banana-3:generateContent'};
 const result=await m.execute({action:'provider-discover',provider:p,key:secret});
 assert.equal(result.model,p.model);assert.deepEqual(result.models,['gemini-3-pro-image-preview','nano-banana-3']);
 assert.equal(keys.size,3);assert.equal(m.config().revision,0);assert.equal(calls[0].url,'https://api.invalid/v1beta/models');assert.equal(calls[0].headers['x-goog-api-key'],secret);
 const a=(await save()).imageProviders[0];await select(a.id);
 replies.push({data:[{id:'text-model'},{id:secret},{id:'nano-banana-3'}]});
 const checked=await m.execute({action:'check',kind:'image'},ctx);assert.deepEqual(checked.models,['nano-banana-3','text-model']);assert.equal(calls[1].headers.Authorization,'Bearer '+secret);
 replies.push({data:[]});await m.execute({action:'check',kind:'image'});assert.equal(calls[2].url,custom.baseUrl+'/models');
 replies.push({data:[]});await m.execute({action:'check',kind:'image',provider:'drock'});assert.equal(calls[3].url,BASE+'/models');
 assert.ok(calls.every(c=>c.method==='GET'&&!c.body));
});

test('OpenAI Images: text, multipart edits, no company fields; same request never resubmitted',async t=>{
 const {m,save,run,calls,select,files}=fixture(t);
 const a=(await save()).imageProviders[0];await select(a.id);
 const [j,k]=await Promise.all([run('openai-1',{size:'21:9'}),run('openai-1',{size:'21:9'})]);
 assert.deepEqual(j,k);assert.equal(j.status,'completed');assert.equal(calls.length,1);assert.equal(files[0].type,'png');
 assert.equal(calls[0].url,custom.baseUrl+'/images/generations');assert.equal(calls[0].redirect,'error');
 assert.deepEqual(JSON.parse(calls[0].body),{model:custom.model,prompt:'paper birds',n:1,size:'1792x768'});
 await run('openai-2',{images:['ref.png']});assert.equal(calls[1].url,custom.baseUrl+'/images/edits');assert.equal(calls[1].body.get('image').type,'image/png');assert.equal(calls[1].headers['Content-Type'],undefined);
 await select('drock');await run('openai-1',{size:'21:9'});assert.equal(calls.length,2);
 await run('openai-3',{provider:a.id,model:'gpt-image-1',quality:'low'});assert.equal(JSON.parse(calls[2].body).quality,'low');
 await assert.rejects(run('openai-4',{provider:a.id,mask:'https://example.invalid/a.png'}),/遮罩/);
 await assert.rejects(run('openai-5',{provider:'not-saved'}),/不存在/);assert.equal(calls.length,3);
 assert.equal((await m.execute({action:'get'},ctx)).jobs.length,3);
});

test('FreeFly OpenAI Images: JSON image array, supported ratio and resolution fields',async t=>{
 const {save,run,calls}=fixture(t);
 const provider={...custom,baseUrl:'https://ai.freeflyagain.xyz/v1',resolution:'2K'};
 const a=(await save(provider)).imageProviders[0];
 await run('freefly-1',{provider:a.id,images:['ref.png'],size:'21:9'});
 assert.equal(calls[0].url,provider.baseUrl+'/images/generations');
 assert.equal(calls[0].headers['Content-Type'],'application/json');
 assert.deepEqual(JSON.parse(calls[0].body),{model:provider.model,prompt:'paper birds',n:1,image:['data:image/png;base64,'+png],image_size:'2K'});
 await save({...a,resolution:'auto'},'');
 await run('freefly-2',{provider:a.id,size:'16:9'});
 assert.deepEqual(JSON.parse(calls[1].body),{model:provider.model,prompt:'paper birds',n:1,aspect_ratio:'16:9'});
 await run('freefly-3',{provider:a.id,size:'21:9'});
 assert.deepEqual(JSON.parse(calls[2].body),{model:provider.model,prompt:'paper birds',n:1});
 assert.equal(calls.some(call=>call.body instanceof FormData),false);
});

test('Gemini native: resolution, aspect ratio, inline reference and image response',async t=>{
 const {save,replies,run,calls,files}=fixture(t);
 await assert.rejects(save({...custom,protocol:'gemini',model:'other/bad'}),/单个模型/);
 const a=(await save({...custom,protocol:'gemini',baseUrl:'https://gem.invalid',model:'models/nano-banana-3',resolution:'4K',auth:'bearer'})).imageProviders[0];
 assert.equal(a.model,'nano-banana-3');
 replies.push({candidates:[{content:{parts:[{text:'ok'},{inlineData:{mimeType:'image/png',data:png}}]}}]});
 const job=await run('gemini-1',{provider:a.id,size:'16:9',images:['ref.png']});
 assert.equal(job.status,'completed');assert.equal(files.length,1);assert.equal(calls[0].url,'https://gem.invalid/v1beta/models/nano-banana-3:generateContent');
 assert.equal(calls[0].headers.Authorization,'Bearer '+secret);const b=JSON.parse(calls[0].body);
 assert.deepEqual(b.generationConfig.imageConfig,{aspectRatio:'16:9',imageSize:'4K'});assert.equal(b.contents[0].parts[1].inlineData.data,png);
 await assert.rejects(run('gemini-2',{provider:a.id,n:2}),/不会自动拆/);assert.equal(calls.length,1);
});

test('Chat: inline, Markdown and remote media; CDN receives no provider credential',async t=>{
 const {save,replies,run,calls,files}=fixture(t);
 const a=(await save({...custom,baseUrl:'https://chat.invalid/v1/chat/completions'})).imageProviders[0];
 for(const [i,msg] of [{content:`![img](data:image/png;base64,${png})`},{images:[{image_url:{url:'https://cdn.invalid/a.png'}}]}].entries()){
  replies.push({id:'chat-result',choices:[{message:msg}]});if(i)replies.push(new Response(Buffer.from(png,'base64')));
  assert.equal((await run('chat-api-'+i,{provider:a.id,images:['ref.png'],size:'1:1'})).status,'completed');
 }
 assert.equal(files.length,2);assert.equal(calls[0].url,'https://chat.invalid/v1/chat/completions');assert.match(JSON.parse(calls[0].body).messages[0].content[0].text,/1:1/);
 assert.equal(calls[2].headers,undefined);assert.equal(calls[2].redirect,'error');
 replies.push({id:'chat-result',choices:[{message:{content:'No media'}}]});
 assert.equal((await run('chat-api-3',{provider:a.id})).status,'submission-unknown');assert.equal(calls.length,4);
});

test('changing the default cannot reroute older jobs, MJ, video, or explicit Drock requests',async t=>{
 const {m,save,replies,run,calls,select,services,domain}=fixture(t);
 const a=(await save()).imageProviders[0];const b=(await save({...custom,name:'分组 B'},'fixture-only-B')).imageProviders[1];
 await select(a.id);replies.push({task_id:'older',status:'queued'});await run('route-001');await select(b.id);
 const restarted=new Media(domain,services);t.after(()=>restarted.close());
 const result=await restarted.execute({action:'status',requestId:'route-001'},ctx);assert.equal(result.status,'completed');
 assert.equal(calls[1].url,custom.baseUrl+'/images/tasks/older');assert.equal(calls[1].headers.Authorization,'Bearer '+secret);
 await run('route-002');assert.equal(calls[2].headers.Authorization,'Bearer fixture-only-B');
 await run('route-003',{provider:'drock'});assert.equal(calls[3].url,BASE+'/images/generations');assert.ok(JSON.parse(calls[3].body).background);
 await run('route-004',{kind:'mj'});assert.equal(calls[4].headers.Authorization,'Bearer legacy-mj');
 replies.push({task_id:'video',status:'queued'});await run('route-005',{kind:'video'});assert.equal(calls[5].url,BASE+'/videos/generations');
 await assert.rejects(run('route-006',{kind:'mj',provider:a.id}),/仅支持普通图片/);
 const legacy={requestId:'route-007',kind:'image',status:'running',taskId:'legacy',sessionId:ctx.sessionId,files:[],createdAt:new Date().toISOString()};
 await m.jobs.put(legacy.requestId,legacy);await m.execute({action:'status',requestId:'route-007'},ctx);assert.equal(calls[6].url,BASE+'/images/tasks/legacy');
});

test('edited or removed provider pauses asynchronous tasks without probing or falling back',async t=>{
 const {m,save,remove,replies,run,calls}=fixture(t);const a=(await save()).imageProviders[0];
 replies.push({task_id:'older',status:'queued'});await run('route-008',{provider:a.id});
 await save({...a,baseUrl:'https://new.invalid'},'fixture-only-2');await m.tick();assert.equal(m.jobs.get('route-008').status,'polling-paused');
 await remove(a.id);await m.execute({action:'status',requestId:'route-008'},ctx);assert.equal(calls.length,1);
});

test('single POST under errors, no leaked Key, no company fallback, no silent retry',async t=>{
 const {m,save,keys,run,replies,calls}=fixture(t);const p=(await save()).imageProviders[0];
 replies.push(Response.json({error:{message:'Denied '+secret}},{status:401}),new Error('network timeout'),new Response('bad JSON'));
 for(const [i,status] of ['submission-failed','submission-unknown','submission-unknown'].entries()){
  const job=await run('errors-00'+i,{provider:p.id});assert.equal(job.status,status);assert.ok(!JSON.stringify(job).includes(secret));await run('errors-00'+i,{provider:p.id});
 }
 await m.tick();keys.delete(m.providers()[0].credentialId);await assert.rejects(run('errors-004',{provider:p.id}),/密钥/);assert.equal(calls.length,3);
});

test('PTC lossless JSON contract holds across sync generate, status, get, check, discover and legacy records',async t=>{
 const {m,save,run,replies,storage}=fixture(t);
 const freefly={...custom,name:'banana 3',baseUrl:'https://ai.freeflyagain.xyz/v1',model:'nano-banana-3',resolution:'2K'};
 const savedView=await save(freefly);assertLosslessJson(savedView);
 const p=savedView.imageProviders[0];
 // Discovery without Gemini :generateContent suffix must omit undefined inferred model.
 replies.push({data:[{id:'nano-banana-3'}]});
 const discovered=await m.execute({action:'provider-discover',provider:p});
 assertLosslessJson(discovered);assert.equal(Object.hasOwn(discovered,'model'),false);
 // Synchronous FreeFly generation (no task_id) must never attach taskId: undefined.
 const generated=await run('nano-banana-sync-01',{provider:p.id,images:['ref.png']});
 assert.equal(generated.status,'completed');assert.equal(Object.hasOwn(generated,'taskId'),false);
 assertLosslessJson(generated);
 // Subsequent status and get on the same session must also pass PTC lossless JSON validation.
 const statusResult=await m.execute({action:'status',requestId:'nano-banana-sync-01'},ctx);
 assertLosslessJson(statusResult);assert.equal(Object.hasOwn(statusResult,'taskId'),false);
 // Poisoned legacy in-memory record with taskId: undefined and missing provider optional fields still recovers cleanly.
 storage.jobs.set('poisoned-sync-01',{requestId:'poisoned-sync-01',kind:'image',model:'nano-banana-3',sessionId:ctx.sessionId,status:'completed',taskId:undefined,createdAt:new Date().toISOString(),files:[]});
 storage.settings.set('defaults',{...m.config(),imageProvider:'missing-provider-id',providers:[{id:p.id,name:p.name,baseUrl:p.baseUrl,model:p.model,credentialId:m.providers()[0].credentialId}]});
 const poisonedStatus=await m.execute({action:'status',requestId:'poisoned-sync-01'},ctx);
 assertLosslessJson(poisonedStatus);
 const viewResult=await m.execute({action:'get'},ctx);
 assertLosslessJson(viewResult);assert.equal(viewResult.imageDefault,null);
 replies.push({data:[{id:'nano-banana-3'}]},new Error());
 assertLosslessJson(await m.execute({action:'check',kind:'image',provider:p.id},ctx));
 assertLosslessJson(await m.execute({action:'check',kind:'image',provider:p.id},ctx));
 assertLosslessJson(losslessJson({ok:true,drop:undefined,zero:-0,nested:[1,undefined,{skip:undefined,keep:'yes'}]}));
});

import {runSix} from './six-views.js';
const sixFixture=provider=>({action:'generate',kind:'image',provider,model:'nano-banana-3',sixViews:['front','back','top','bottom','left','right'].map(d=>({requestId:'six-deadbeef122443-'+d,prompt:'paint '+d,size:'21:9',images:[d+'.png','design.jpg']}))});
test('six views concurrently reach POST with image_size=2K. Same IDs never post twice',async t=>{
 const {m,save,services,storage,run}=fixture(t);
 const id=(await save({...custom,baseUrl:'https://ai.freeflyagain.xyz/v1',resolution:'4K'})).imageProviders[0].id;
 const a=sixFixture(id);let started=0,inFlight=0,max=0;const captures=[];
 let release;const barrier=new Promise(r=>release=r);const timer=setTimeout(()=>release(),2000);t.after(()=>clearTimeout(timer));
 services.fetch=async(url,opts)=>{captures.push(JSON.parse(opts.body));started++;max=Math.max(max,++inFlight);if(started===6)release();await barrier;inFlight--;return Response.json(output)};
 const plan=await runSix(m,{...a,dryRun:true},ctx);assert.equal(plan.submitted,0);assert.equal(storage.jobs.size,0);assert.equal(started,0);
 const reply=await runSix(m,a,ctx);assertLosslessJson(reply);assert.equal(max,6);assert.equal(reply.completed,6);assert.equal(reply.files.length,6);assert.equal(storage.jobs.size,6);
 assert.ok(captures.every(b=>b.image_size==='2K'&&b.image.length===2&&b.n===1));assert.equal(new Set(captures.map(b=>b.prompt)).size,6);
 await runSix(m,a,ctx);assert.equal(started,6);
 await run('ordinary-0a',{provider:id});assert.equal(captures[6].image_size,'4K');
 await run('six-deadbeef122444-left',{provider:id,images:['u.png']});assert.equal(captures[7].image_size,'2K');
});
test('six view failures stay local. Reject invalid groups without any POST. Explicit 4K and partial selection',async t=>{
 const {m,save,calls,replies}=fixture(t);
 const id=(await save({...custom,baseUrl:'https://ai.freeflyagain.xyz/v1'})).imageProviders[0].id;
 const a=sixFixture(id);const v=a.sixViews;
 for(const bad of [[],v.concat(v[0]),[v[0],v[0]],[v[0],{...v[1],images:v[0].images}],[v[0],{...v[1],prompt:''}]])await assert.rejects(runSix(m,{...a,sixViews:bad},ctx));
 assert.equal(calls.length,0);
 replies.push(Response.json({error:{message:'bad parameter'}},{status:400}),output);
 const res=await runSix(m,{...a,resolution:'4K',sixViews:v.slice(0,2)},ctx);assert.equal(calls.length,2);assert.equal(res.completed,1);assert.equal(res.files.length,1);assert.equal(res.views.filter(x=>x.status==='submission-failed').length,1);assert.ok(calls.every(b=>JSON.parse(b.body).image_size==='4K'));
 await assert.rejects(runSix(m,a,{...ctx,sessionId:"different"}));assert.equal(calls.length,2);
});

test('old primary image API is editable without migrating secrets or changing defaults on read',async t=>{
 const {m,keys,storage,save,calls,replies,run}=fixture(t);
 const original={...defaults,revision:16,imageModel:'gpt-image-2.6-flare',imageQuality:'high',imageSize:'21:9'};
 storage.settings.set('defaults',original);const panel=await m.view();const p=panel.imageDefault;
 assert.deepEqual(storage.settings.get('defaults'),original);assert.equal(p.baseUrl,BASE);assert.equal(p.resolvedFormat,'file_list');
 assert.equal(panel.imageProviders.length,1);assert.ok(!panel.catalog.some(c=>c.kind==='image'));
 replies.push({data:[{id:'new-image-9'},{id:'text-model'}]});
 const discovery=await m.execute({action:'provider-discover',provider:p});assert.equal(discovery.suggestedModel,'new-image-9');
 assert.equal(calls[0].method,'GET');assert.equal(calls[0].headers.Authorization,'Bearer legacy-image');
 replies.push({id:'job-A'});const j=await run('primary-01',{images:['ref.png'],mask:'https://images.invalid/m.png'});
 assert.equal(j.taskId,'job-A');assert.equal(calls[1].url,BASE+'/images/generations');
 const body=JSON.parse(calls[1].body);assert.equal(body.file_list[0].url,'data:image/png;base64,'+png);
 assert.deepEqual([body.background,body.size,body.quality,body.mask_url],[true,'1792x768','high','https://images.invalid/m.png']);
 const saved=await save({...p,model:'new-image-9'},'');assert.equal(saved.imageDefault.model,'new-image-9');
 assert.equal(saved.settings.imageModel,'new-image-9');assert.equal(keys.size,3);assert.equal(saved.settings.revision,17);
 await m.tick();assert.equal(calls[2].url,BASE+'/images/tasks/job-A');assert.equal(m.jobs.get('primary-01').status,'completed');
 const chat=await m.view(ctx.sessionId);assert.ok(!JSON.stringify(chat).includes('baseUrl'));assertLosslessJson(chat);
});

test('replacing the primary URL uses only a dedicated key and retires the company alias',async t=>{
 const {m,save,run,calls,replies,keys,storage,domain,services}=fixture(t);
 const p=(await m.view()).imageDefault;const next={...p,baseUrl:'https://relay.invalid/v1/chat/completions',model:'other-model'};
 await assert.rejects(save(next,''),/重新输入/);await assert.rejects(m.execute({action:'provider-discover',provider:next}),/重新输入/);assert.equal(calls.length,0);
 replies.push({status:'running',task_id:'old-id'});await run('replace-01');
 const saved=await save(next);assert.equal(saved.imageDefault.resolvedProtocol,'chat');assert.notEqual(saved.settings.imageProvider,'drock');
 assert.equal(saved.imageProviders.length,1);assert.equal(keys.get('image'),'legacy-image');assert.ok(!JSON.stringify([...storage.settings]).includes(secret));
 const restarted=new Media(domain,services);t.after(()=>restarted.close());await restarted.tick();
 assert.equal(restarted.jobs.get('replace-01').status,'polling-paused');assert.equal(calls.length,1);
 await assert.rejects(run('replace-02',{provider:'drock'}),/不存在/);
 replies.push({choices:[{message:{content:'data:image/png;base64,'+png}}]});
 const generated=await run('replace-03');assert.equal(generated.model,'other-model');assert.equal(generated.status,'completed');
 assert.equal(calls[1].url,next.baseUrl);assert.equal(calls[1].headers.Authorization,'Bearer '+secret);
 await run('replace-04',{kind:'mj'});assert.equal(calls[2].url,BASE+'/images/generations');assert.equal(calls[2].headers.Authorization,'Bearer legacy-mj');
});

test('one save can select a new API; removing the old entry does not revive it or delete shared keys',async t=>{
 const {m,remove,keys,run,calls}=fixture(t);
 const saved=await m.execute({action:'provider-save',revision:0,makeDefault:true,provider:{baseUrl:'https://new.invalid',model:'vendor/image-2027'},key:secret});
 assert.equal(saved.imageDefault.name,'vendor/image-2027');assert.equal(saved.settings.revision,1);
 const cleaned=await remove('drock');assert.deepEqual(cleaned.imageProviders,[saved.imageDefault]);assert.equal(keys.get('image'),'legacy-image');
 await run('new-api-1');assert.equal(calls[0].url,'https://new.invalid/v1/images/generations');assert.ok(!('background' in JSON.parse(calls[0].body)));
 await assert.rejects(remove(saved.imageDefault.id),/先切换/);
});

test('compatible relays can opt into image arrays or file_list without depending on their host name',async t=>{
 const {save,run,calls}=fixture(t);
 const p=(await save({...custom,format:'image',resolution:'2K'})).imageProviders[0];
 await run('format-01',{provider:p.id,images:['input.png']});
 const json=JSON.parse(calls[0].body);assert.equal(json.image_size,'2K');assert.equal(json.image[0],'data:image/png;base64,'+png);
 await save({...p,format:'file_list',model:'vendor-image'},'');await run('format-02',{provider:p.id,images:['ref.png']});
 const asyncBody=JSON.parse(calls[1].body);assert.ok(asyncBody.background);assert.equal(asyncBody.file_list.length,1);
 await assert.rejects(save({...p,protocol:'chat',format:'image'},''),/请求格式/);assert.equal(calls.length,2);
});

test('model discovery never chooses among multiple candidates or from an incomplete response',async t=>{
 const {m,replies,calls,save}=fixture(t);
 replies.push({data:['new-image','other-image']},{models:['new-image'],nextPageToken:'other-page'});
 for(let i=0;i<2;i++)assert.equal((await m.execute({action:'provider-discover',provider:custom,key:secret})).suggestedModel,undefined);
 const baseUrl='https://relay.invalid/v1beta/models/gemini-image:generateContent';
 await assert.rejects(save({...custom,baseUrl}),/不一致/);const result=await save({baseUrl,model:''});
 assert.equal(result.imageProviders[0].model,'gemini-image');assert.ok(calls.every(c=>c.method==='GET'));
});

const relay=(m,kind,provider,key=secret,makeDefault=true)=>m.execute({action:'provider-save',kind,provider,key,makeDefault,revision:m.config().revision});
const movie={baseUrl:'https://film.invalid/api/v1/videos/generations',model:'custom-video-v3'};
const imagine={baseUrl:'https://imagine.invalid/mj/submit/imagine',model:'midjourney-v7'};
const mp4=Buffer.from('000000186674797069736f6d','hex');
test('legacy defaults are projected on read and isolated from chat and each other',async t=>{
 const {m,keys,storage,calls,run}=fixture(t);
 const legacy={revision:11,mjModel:'midjourney-v8.2',videoModel:'seedance-2.0-fast',videoSize:'1080P'};storage.settings.set('defaults',legacy);
 const view=await m.view();assert.equal(view.mjDefault.model,legacy.mjModel);assert.equal(view.videoDefault.baseUrl,BASE);assert.deepEqual(storage.settings.get('defaults'),legacy);
 for(const kind of ['mj','video']){
  const provider={...view[kind+'Default'],baseUrl:'https://new.invalid/v1'};
  await assert.rejects(relay(m,kind,provider,''),/重新输入/);
  await assert.rejects(m.execute({action:'provider-discover',kind,provider}),/重新输入/);
 }
 assert.equal(calls.length,0);const saved=await relay(m,'mj',{...view.mjDefault,...imagine});
 assert.equal(saved.settings.revision,12);assert.equal(saved.videoDefault.model,legacy.videoModel);assert.equal(keys.get('mj'),'legacy-mj');
 const chat=JSON.stringify(await m.view('other-session'));assert.ok(!chat.includes('invalid')&&!chat.includes(secret)&&!chat.includes('credentialId'));
 await assert.rejects(run('kind-mismatch',{kind:'video',provider:saved.mjDefault.id}),/不存在/);assert.equal(calls.length,0);
});
test('model discovery ranks by kind, accepts full endpoints and never tests generation',async t=>{
 const {m,replies,calls}=fixture(t);
 for(const [kind,provider,model,url] of [['mj',imagine,'midjourney-v7','https://imagine.invalid/mj/models'],['video',movie,'custom-video-v3','https://film.invalid/api/v1/models']]){
  replies.push({data:['other-image','midjourney-v7','custom-video-v3']});
  const found=await m.execute({action:'provider-discover',kind,provider,key:secret});assert.equal(found.suggestedModel,model);assert.equal(found.models[0],model);assert.equal(calls.at(-1).url,url);
 }
 assert.equal(calls[0].headers['mj-api-secret'],secret);assert.ok(calls.every(r=>r.method==='GET'&&r.redirect==='error'));
 await assert.rejects(relay(m,'video',imagine),/不一致/);await assert.rejects(relay(m,'mj',movie),/不一致/);
});
test('MJ Proxy submits one imagine and resumes task on the saved endpoint after a default switch',async t=>{
 const {m,calls,replies,run}=fixture(t);await relay(m,'mj',imagine);
 replies.push({code:1,result:'mj-1'},{status:'SUCCESS',imageUrl:'https://cdn.invalid/img.png'},new Response(Buffer.from(png,'base64')));
 const job=await run('mj-native-01',{kind:'mj',images:['local.png']});assert.equal(job.taskId,'mj-1');
 const body=JSON.parse(calls[0].body);assert.equal(calls[0].url,imagine.baseUrl);assert.match(body.prompt,/--v 7/);assert.ok(body.base64Array[0].startsWith('data:'));
 await relay(m,'mj',{model:'mj-01',baseUrl:'https://other.invalid/v1'},'different');
 const result=await m.execute({action:'status',requestId:job.requestId},ctx);assert.equal(result.status,'completed');assert.equal(calls[1].url,'https://imagine.invalid/mj/task/mj-1/fetch');assert.equal(calls[1].headers['mj-api-secret'],secret);assert.ok(!calls[2].headers);assert.equal(calls.filter(x=>x.method==='POST').length,1);
});
test('MJ supports custom model IDs on Images and Chat, leaving image preferences untouched',async t=>{
 const {m,calls,run}=fixture(t);for(const [index,path] of ['images/generations','chat/completions'].entries()){
  const baseUrl='https://images.invalid/v1/'+path;const model='mj-private-'+index;const view=await relay(m,'mj',{model,baseUrl});assert.equal(view.imageDefault.id,'drock');
  const job=await run('mj-compat-'+index,{kind:'mj'});assert.equal(job.status,'completed');assert.equal(calls[index].url,baseUrl);assert.equal(JSON.parse(calls[index].body).model,model);
 }
});
test('JSON videos use the chosen key and path, download without auth and pause on endpoint replacement',async t=>{
 const {m,calls,run,replies,files}=fixture(t);const saved=await relay(m,'video',movie);
 replies.push({status:'queued',task_id:'v1'},{status:'completed',data:{video_url:'https://files.invalid/scene.mp4'}},new Response(mp4),{task_id:'v2'});
 const job=await run('video-json-01',{kind:'video',images:['ref.png']});assert.equal(calls[0].url,movie.baseUrl);assert.equal(JSON.parse(calls[0].body).model,movie.model);assert.equal(calls[0].headers.Authorization,'Bearer '+secret);
 await m.execute({action:'status',requestId:job.requestId},ctx);assert.equal(calls[1].url,'https://film.invalid/api/v1/videos/tasks/v1');assert.equal(files[0].type,'mp4');assert.equal(calls[2].headers,undefined);
 await run('video-json-02',{kind:'video'});await relay(m,'video',{...saved.videoDefault,baseUrl:'https://new.invalid/v1'},'fresh-key');
 const halted=await m.execute({action:'status',requestId:'video-json-02'},ctx);assert.equal(halted.status,'polling-paused');assert.equal(calls.length,4);
});
test('Videos multipart uses the native status and content endpoints with the original key',async t=>{
 const {m,replies,files,run,calls}=fixture(t);const baseUrl='https://sora.invalid/v1/videos';await relay(m,'video',{model:'sora-2',baseUrl});
 replies.push({id:'video_12',status:'queued'},{id:'video_12',status:'completed'},new Response(mp4));
 const job=await run('video-multipart',{kind:'video',seconds:8,size:'720p',ratio:'9:16',images:['local.png']});assert.equal(job.taskId,'video_12');
 const form=calls[0].body;assert.equal(form.get('seconds'),'8');assert.equal(form.get('size'),'720x1280');assert.equal(form.get('input_reference').type,'image/png');
 const done=await m.execute({action:'status',requestId:job.requestId},ctx);assert.equal(done.status,'completed');assert.equal(files[0].type,'mp4');assert.deepEqual(calls.map(c=>c.url),[baseUrl,baseUrl+'/video_12',baseUrl+'/video_12/content']);assert.ok(calls.every(x=>x.headers.Authorization==='Bearer '+secret&&x.redirect==='error'));
});
test('removing an API key respects revision, provider ID, category and historical credentials',async t=>{
 const {m,keys}=fixture(t);const saved=await relay(m,'video',movie);const remove={action:'credential-remove',kind:'video',providerId:saved.videoDefault.id,revision:saved.settings.revision};
 await assert.rejects(m.execute({...remove,revision:0}),/已被修改/);await assert.rejects(m.execute({...remove,kind:'mj'}),/不存在/);
 const after=await m.execute(remove);assert.equal(after.videoDefault.configured,false);assert.equal(keys.size,3);assert.equal(keys.get('video'),'legacy-video');assert.equal(after.settings.revision,2);
});
