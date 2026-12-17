import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {apply} from './index.js';
const file=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const manifest=JSON.parse(file('./package.json'));
test('portable manifest, public identity, and full browser registration',()=>{
  assert.equal(manifest.name,'@local/drock-media');
  assert.match(file('cordis.patch.yml'),/id: drock-media\r?\n +name: '@local\/drock-media'/);
  for(const name of manifest.files.filter(n=>/\.(?:js|yml|json)$/.test(n)))assert.doesNotMatch(file(name),/file:\/\/|app\.asar|[A-Z]:[\/\\]Users|host-v\d+\.js|image-api\.mjs/i,name);
  const modules=new Map(),slots=new Set(),effects=[];
  const sandbox={window:{__ModuleLoader__:{load:m=>modules.set(m.id,m.factory)}},document:{baseURI:'https://example.invalid/',hidden:false,addEventListener(){},removeEventListener(){}},URL,AbortController,setTimeout,clearTimeout};
  vm.runInNewContext(file('./client.js'),sandbox);
  assert.deepEqual([...modules.keys()],[manifest.name,manifest.name+'/progress']);
  const load=id=>id==='react'?{createElement(){}}:modules.get(id)(load);
  load(manifest.name).apply({locale:{register(){}},effect:fn=>effects.push(fn()),slots:{inject:(_,fn)=>fn(),register:({id})=>{slots.add(id);return ()=>{};}}});
  assert.deepEqual([...slots].sort(),['drock-media-launcher','drock-media-progress','drock-media-results','drock-media-settings']);
  for(const dispose of effects.reverse())dispose?.();
});
for(const legacy of [false,true])test('Host registration and get with '+(legacy?'v1.0 settings':'empty settings'),async()=>{
  const previous={revision:4,imageModel:'gpt-image-2',mjModel:'midjourney-v8.1',videoModel:'miniMax-Hailuo-02',videoSeconds:6,videoSize:'720P'};
  const settings=legacy?new Map([['defaults',structuredClone(previous)]]):new Map();
  const jobs=new Map(),routes=new Map(),cleanup=[];let tool;
  await apply({storageDomain:{open:async spec=>{assert.equal(spec.name,'drock_media');assert.equal(spec.version,1);return {table:n=>({settings,jobs})[n],async close(){}};}},
    connection:{fetch:{register:route=>{routes.set(route.path,route);return ()=>{};}}},
    agents:{list:()=>[],turnBoundaryOf:()=>({lastTurn:1})},workingDirectory:{ensure:async()=>'.'},
    credentials:{readRecord:async()=>({kind:'api-key',key:'test-only-key-never-exposed'}),describeRecord:async()=>({configured:true})},
    tools:{register:t=>{tool=t;return ()=>{};}},timer:{interval:()=>()=>{}},effect:f=>cleanup.push(f()),systemPrompt:{section:()=>()=>{}}});
  try{
    assert.equal(tool.name,'drock_media');assert.equal(routes.size,2);
    const info=await tool.execute({action:'get'},{agent:{id:'test',session:{}},signal:new AbortController().signal});
    assert.equal(info.pluginVersion,manifest.version);assert.equal(info.universalMedia,true);
    assert.ok(!JSON.stringify(info).includes('test-only-key-never-exposed'));
    for(const kind of ['image','mj','video']){
      assert.ok(info[kind+'Providers'].length>0);
      if(legacy)assert.equal(info.settings[kind+'Model'],previous[kind+'Model']);
    }
    const response=await routes.get('/api/drock-media').fetch(new Request('https://example.invalid/api/drock-media',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({type:'client-request',rpcId:'smoke',method:'drock-media',payload:{action:'get'}})}));
    assert.equal((await response.json()).result.value.pluginVersion,manifest.version);
    if(legacy)assert.deepEqual(settings.get('defaults'),previous);else assert.equal(settings.size,0);
  }finally{for(const dispose of cleanup.reverse())await dispose?.();}
});
