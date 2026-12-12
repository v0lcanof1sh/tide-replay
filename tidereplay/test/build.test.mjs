import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from '../build.mjs'
import {Script} from 'node:vm'
test('offline package contains the app and a standalone Git exporter',()=>{
  const html=build()
  assert.doesNotMatch(html,/<script src|<link rel="stylesheet"|import core from|\/Users\//)
  assert.match(html,/id="exporter"/)
  const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  assert.equal(scripts.length,7)
  for (const [,js] of scripts) new Script(js)
})
test('project address requires explicit configuration',()=>{
  assert.match(build(),/name="project-repo" content=""/)
  assert.match(build('demo-owner/tide-replay'),/name="project-repo" content="demo-owner\/tide-replay"/)
  for(const bad of ['https://github.com/org/name','x/..','a/"','a/b/issues'])assert.throws(()=>build(bad))
})
