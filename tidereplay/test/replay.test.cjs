const test=require('node:test')
const assert=require('node:assert/strict')
const {analyze}=require('../replay.js')
const {execFileSync}=require('node:child_process')
const fs=require('node:fs')
const os=require('node:os')
const path=require('node:path')
const event=(minute,actor,files=['file'])=>({time:new Date(minute*60000).toISOString(),actor,files})
test('only latest edit per path, inclusive boundary, deduplication and stable order',()=>{
  const r=analyze([event(18,'b',['file','file','x']),event(0,'a'),event(3,'a',['file','x']),event(18,'c')])
  assert.deepEqual(r.map(e=>e.links.length),[0,0,2,1])
  assert.deepEqual(r[2].links,[{path:'file',prev:1},{path:'x',prev:1}])
  assert.equal(r[3].links[0].prev,2)
  assert.equal(analyze([event(0,'a'),event(16,'b')])[1].links.length,0)
})
test('reject invalid timestamps, missing records and oversized inputs',()=>{
  for(const value of [null,[],[null],[event(0,'a',[])],[{...event(0,'a'),time:'2026-01-01'}],
    Array.from({length:13},(_,i)=>event(i,String(i))),Array(501).fill(event(1,'a'))])
    assert.throws(()=>analyze(value))
})
test('public fixture and time window',()=>{
  global.window={}
  require('../examples/orca.js')
  const events=window.orcaEvents
  assert.equal(events.length,22)
  assert.equal(new Set(events.map(e=>e.sha)).size,22)
  assert.equal(analyze(events,5).flatMap(e=>e.links).length,0)
  const hits=analyze(events).flatMap(e=>e.links)
  assert.deepEqual(hits.map(e=>e.prev),[8,13])
  assert.ok(hits.every(e=>e.path.endsWith('/en.json')))
})
test('export root and edits from Git, preserve exact Unicode paths only when requested',t=>{
  const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'tidereplay-test-'))
  t.after(()=>fs.rmSync(cwd,{recursive:true,force:true}))
  const env={...process.env,GIT_CONFIG_GLOBAL:os.devNull,GIT_CONFIG_NOSYSTEM:'1',GIT_COMMITTER_NAME:'Test',GIT_COMMITTER_EMAIL:'test@example.invalid'}
  const git=(...args)=>execFileSync('git',args,{cwd,env,encoding:'utf8'})
  const exportRepo=(...extra)=>execFileSync(process.execPath,[path.resolve(__dirname,'../export.mjs'),cwd,'5',...extra],{env,encoding:'utf8'})
  git('init','-q')
  const file='内部文档\nname.md'
  for(const name of ['Alice','Bob']){
    fs.writeFileSync(path.join(cwd,file),name)
    git('add','--',file)
    git('commit','-qm','PRIVATE MESSAGE','--author='+name+' <'+name+'@example.invalid>')
  }
  const json=exportRepo()
  assert.doesNotMatch(json,/Alice|Bob|@|内部|PRIVATE/)
  assert.equal(analyze(JSON.parse(json))[1].links.length,1)
  assert.equal(JSON.parse(exportRepo('--paths'))[0].files[0],file)
})
