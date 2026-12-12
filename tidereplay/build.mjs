import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
export function build(repo=''){
  if(repo && !/^[a-z\d-]+\/[a-z\d_-][a-z\d_.-]*$/i.test(repo))throw Error('Expected GitHub OWNER/REPO')
  const exporter=read('export.mjs').replace("import core from './replay.js'",()=>read('replay.js')+'\nconst core={analyze}')
  const script=(data,attrs='')=>'<script'+attrs+'>'+data.replace(/<\/script/gi,'<\\/script')+'</script>'
  return read('index.html')
    .replace('name="project-repo" content=""','name="project-repo" content="'+repo+'"')
    .replace('<link rel="stylesheet" href="screen.css">',()=>'<style>'+read('screen.css')+'</style>')
    .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>script(read(file)))
    .replace('<body>',()=>'<body>'+script(exporter,' type="text/plain" id="exporter"'))
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  writeFileSync('Tide-Replay.html',build(process.argv[2]))
}
