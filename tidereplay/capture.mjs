import {createInterface} from 'node:readline'
import {createServer} from 'node:http'
import {randomBytes} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {build} from './build.mjs'

// Consume one ordered stdout stream. Never persist thread ids, prompts or command output.
export function recorder(clock=()=>new Date().toISOString()){
  const files=new Map(), threads=new Map(), events=[]
  let actor=null, total=0
  function alias(map,key,label){
    if(!map.has(key))map.set(key,label+' '+(map.size+1))
    return map.get(key)
  }
  function accept(line){
    if(!line.trim())return
    let record
    try {record=JSON.parse(line)} catch {throw Error('Invalid JSONL input. Use stdout from codex exec --json.')}
    if(record?.type==='thread.started'){
      if(typeof record.thread_id!=='string'||!record.thread_id)throw Error('Missing thread id')
      actor=alias(threads,record.thread_id,'Codex')
      return
    }
    const item=record?.item
    if(record?.type!=='item.completed'||item?.type!=='file_change'||item.status!=='completed')return
    if(!actor)throw Error('Missing thread.started. Use one complete Codex stream.')
    if(!Array.isArray(item.changes)||!item.changes.length||
       item.changes.some(c=>typeof c?.path!=='string'||!c.path.trim()))throw Error('Missing change path')
    total+=item.changes.length
    if(events.length>=500||total>20000||threads.size>12)throw Error('Recording too large. Start a new recording.')
    const paths=[...new Set(item.changes.map(c=>alias(files,c.path,'File')))]
    const event={time:clock(), actor, files:paths}
    events.push(event)
    return event
  }
  return {events,accept}
}

export async function liveView(events){
  const key='/'+randomBytes(20).toString('hex')+'/'
  const page=build().replace('<body>','<body data-live="true">')
  const clients=new Set()
  let state='waiting'
  const format=data=>'data: '+JSON.stringify(data)+'\n\n'
  const server=createServer((req,res)=>{
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('X-Frame-Options','DENY')
    if(req.method!=='GET'||req.headers.host!==server.address().address+':'+server.address().port||
       (req.headers.origin && req.headers.origin!==origin)){
      res.writeHead(403).end()
    }else if(req.url===key){
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(page)
    }else if(req.url===key+'events'){
      res.writeHead(200,{'Content-Type':'text/event-stream'})
      res.write(format({events,state}))
      clients.add(res)
      res.on('close',()=>clients.delete(res))
    }else res.writeHead(404).end()
  })
  await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok))
  const origin='http://127.0.0.1:'+server.address().port
  return {
    url:origin+key,
    send(next,event){
      state=next
      for(const client of clients)client.write(format({state,event}))
    },
    close(){for(const c of clients)c.end();server.close()}
  }
}
async function main(){
  if(process.argv.slice(2).some(s=>s!=='--live'))throw Error('Usage: codex exec --json ... | node capture.mjs [--live] > replay.json')
  const {events,accept}=recorder()
  const live=process.argv.includes('--live')?await liveView(events):null
  if(live)console.error('Tide Replay (local only): '+live.url)
  try{
    for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
      const event=accept(line)
      if(event)live?.send('recording',event)
    }
    if(!events.length)throw Error('No successful file_change items. No replay written.')
    process.stdout.write(JSON.stringify(events)+'\n')
    live?.send('finished')
  }catch(error){
    live?.send('failed')
    console.error(error.message)
    process.exitCode=1
  }
  if(live){
    console.error('Stream ended. Press Ctrl+C to close the viewer.')
    process.once('SIGINT',()=>live.close())
  }
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  main().catch(error=>{console.error(error.message);process.exitCode=1})
}
