import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {upstreamProgress,progressJobs} from './progress.js';

test('only documented numeric progress is admitted; missing and invalid remain indeterminate',()=>{
  assert.equal(upstreamProgress({}),undefined);
  assert.equal(upstreamProgress({progress:'42%'}),42);
  assert.equal(upstreamProgress({data:{progress:0.4,progress_unit:'fraction'}}),40);
  for(const progress of [-1,101,NaN,'nearly done']) assert.equal(upstreamProgress({progress}),undefined);
});

test('progress endpoint is scoped, hides internal fields and never calls upstream',()=>{
  const jobs=new Map([['a',{requestId:'a',sessionId:'A',createdAt:'2026-01-01',outputDirectory:'secret',status:'running'}],['b',{requestId:'b',sessionId:'B',createdAt:'2026-01-02'}]]);
  const media={jobs,publicJob:j=>({...j})};
  assert.deepEqual(progressJobs(media,'A'),{jobs:[{requestId:'a',sessionId:'A',createdAt:'2026-01-01',status:'running'}]});
  assert.throws(()=>progressJobs(media,''));
});

test('media exact Fetch routes rely on Connection owner admission and do not re-admit requests',()=>{
  const source=readFileSync(new URL('./index.js',import.meta.url),'utf8');
  assert.equal((source.match(/ctx\.connection\.fetch\.register\(/g)||[]).length,2);
  assert.equal(source.includes('connection.admit('),false);
  assert.equal(source.includes('connection.requestRejection'),false);
});


test('Host progress route imports and calls its cache projection',()=>{
  const source=readFileSync(new URL('./index.js',import.meta.url),'utf8');
  assert.match(source,/import\s*\{\s*progressJobs\s*\}\s*from\s*['"]\.\/progress\.js['"]/);
  assert.match(source,/value:progressJobs\(media,a\.sessionId\)/);
});
