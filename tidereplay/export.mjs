import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import core from './replay.js'
const [repo, count='30', flag] = process.argv.slice(2)
if (!repo || !/^\d+$/.test(count) || +count < 1 || +count > 500 || (flag && flag !== '--paths')) {
  console.error('Usage: node export.mjs REPO [1-500] [--paths]')
  process.exit(1)
}
function git(...args) {
  return execFileSync('git',['-C',resolve(repo),...args],{encoding:'utf8',maxBuffer:8*1024*1024})
}
const alias = (map,v,prefix)=>{
  if (!map.has(v)) map.set(v,prefix+(map.size+1))
  return map.get(v)
}
try {
  const actors=new Map(), paths=new Map(), out=[]
  const log=git('log','--no-show-signature','--no-merges','-n',count,'--format=%H%x00%ct%x00%ae','HEAD','--')
  for (const line of log.trimEnd().split('\n').reverse()) {
    if (!line) continue
    const [sha,sec,mail]=line.split('\0')
    const files=git('diff-tree','--root','--no-commit-id','--no-renames','--name-only','-r','-z',sha,'--')
      .split('\0').filter(Boolean)
    if (!files.length) continue
    out.push({time:new Date(Number(sec)*1000).toISOString(),actor:alias(actors,mail,'Dev '),
      files:flag==='--paths'?files:files.map(f=>alias(paths,f,'File '))})
  }
  core.analyze(out)
  process.stdout.write(JSON.stringify(out,null,2)+'\n')
} catch (error) {
  console.error('无法导出。请检查仓库历史或减少提交数。',error.message)
  process.exitCode=1
}
