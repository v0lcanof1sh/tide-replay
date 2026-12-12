import {test} from 'node:test'
import assert from 'node:assert/strict'
import {recorder,liveView} from '../capture.mjs'
const begin=id=>JSON.stringify({type:'thread.started',thread_id:id})
const edit=(path,status='completed')=>JSON.stringify({type:'item.completed',item:{type:'file_change',status,changes:[{path,kind:'update'}]}})
test('Codex stream filters failures, commands, text and identifying fields',()=>{
  const r=recorder(()=> '2026-12-10T11:00:00Z')
  r.accept(begin('private-thread'))
  r.accept(edit('/private/a','failed'))
  r.accept('{"type":"item.completed","item":{"type":"command_execution","aggregated_output":"secret"}}')
  r.accept('{"type":"item.completed","item":{"type":"agent_message","text":"secret"}}')
  r.accept(edit('/private/b'))
  r.accept(begin('other'))
  r.accept(edit('/private/b'))
  assert.deepEqual(r.events,[1,2].map(i=>({time:'2026-12-10T11:00:00Z',actor:'Codex '+i,files:['File 1']})))
})
test('reject malformed data without disclosing input',()=>{
  const r=recorder()
  assert.throws(()=>r.accept('private text'),/Invalid JSONL/)
  assert.throws(()=>r.accept(edit('/a')),/Missing thread/)
})
test('local viewer accepts only its own route and streams replay metadata',async t=>{
  const live=await liveView([])
  t.after(()=>live.close())
  assert.equal((await fetch(new URL('/',live.url))).status,404)
  assert.equal((await fetch(live.url,{headers:{Origin:'https://example.org'}})).status,403)
  assert.match(await (await fetch(live.url)).text(),/data-live="true"/)
  const reader=(await fetch(live.url+'events')).body.getReader()
  const next=async()=>new TextDecoder().decode((await reader.read()).value)
  assert.match(await next(),/waiting/)
  live.send('recording',{actor:'Codex 1'})
  assert.match(await next(),/Codex 1/)
  await reader.cancel()
})
