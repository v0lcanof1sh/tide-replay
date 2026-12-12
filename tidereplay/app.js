'use strict'
const $=id=>document.getElementById(id)
const tank=aquarium($('tank'))
const demo=[
  ['Coral','src/menu.ts'],['Echo','tests/menu.spec.ts'],['Miso','src/theme.css'],
  ['Echo','src/menu.ts'],['Koi','README.md'],['Coral','tests/menu.spec.ts'],
  ['Echo','src/search.ts'],['Koi','src/theme.css'],['Miso','src/search.ts']
].map(([actor,f],i)=>({time:new Date(Date.UTC(2026,11,12,10,i*2)).toISOString(),actor,files:[f]}))
let events, names, index, chosen=0, source, timer, speed=1, custom
const time=e=>new Date(e.at).toISOString().slice(11,19)
const gap=(a,b)=>Math.floor((a.at-b.at)/60000) +L(' 分 ','m ')+Math.floor((a.at-b.at)/1000%60)+L(' 秒','s')
function stop(){clearInterval(timer);timer=null;$('play').textContent=L('▶ 播放','▶ Play')}
function select(i,linkIndex=0,focusPath){
  index=i;chosen=linkIndex
  const e=events[i],link=e.links[chosen],previous=link&&events[link.prev]
  $('clock').textContent=new Date(e.at).toISOString().slice(0,10)+'  '+time(e)+' UTC'
  $('pos').textContent=(i+1)+' / '+events.length
  $('seek').value=i;$('prev').disabled=!i;$('next').disabled=i===events.length-1
  $('who').textContent=previous?previous.actor+' → '+e.actor+'  ·  '+gap(e,previous):e.actor
  $('path').textContent=focusPath||link?.path||e.files[0]
  $('path').title=$('path').textContent
  $('path').scrollLeft=$('path').scrollWidth
  $('filelabel').textContent=L('查看 '+e.actor+' 修改的 '+e.files.length+' 个文件','Files changed by '+e.actor+' ('+e.files.length+')')
  $('filelist').replaceChildren()
  if($('files').open)showFiles()
  $('detail').textContent=L('改动 '+e.files.length+' 个文件','Files changed · '+e.files.length)
  if(source==='orca'){
    for(const item of [previous,e].filter(Boolean)){
      const a=document.createElement('a')
      a.href='https://github.com/stablyai/orca/commit/'+item.sha
      a.textContent=item.sha.slice(0,7);a.target='_blank';a.rel='noopener noreferrer'
      $('detail').append('  ·  ',a)
    }
  }
  for(const btn of $('jumps').children)btn.setAttribute('aria-current',String(btn.dataset.id===i+'-'+chosen))
  tank(names,e.actor,previous?.actor)
  document.dispatchEvent(new Event('replaychange'))
}
function showFiles(){
  const fragment=document.createDocumentFragment()
  const event=events[index]
  const previous=new Map(event.links.map(l=>[l.path,l.prev]))
  for(const path of event.files){
    const li=document.createElement('li')
    li.textContent=path
    if(previous.has(path)){
      const btn=document.createElement('button')
      const i=previous.get(path)
      btn.textContent=L('回看 '+events[i].actor+' 的改动','Replay '+events[i].actor+'’s edit')
      btn.onclick=()=>{stop();select(i)}
      li.append(' ',btn)
    }
    fragment.append(li)
  }
  $('filelist').replaceChildren(fragment)
}
$('files').ontoggle=()=>{if($('files').open)showFiles()}
function start(){
  if(index===events.length-1)select(0)
  $('play').textContent=L('Ⅱ 暂停','Ⅱ Pause')
  timer=setInterval(()=>{
    if(index<events.length-1)select(index+1)
    if(index===events.length-1)stop()
  },1800/speed)
}
function load(key,keep=false){
  const raw=key==='orca'?window.orcaEvents:key==='demo'?demo:custom
  const analyzed=analyze(raw,Number($('window').value),L)
  stop();source=key;events=analyzed
  names=[...new Set(events.map(e=>e.actor))]
  $('source').value=key
  if(key==='local')$('source').selectedOptions[0].textContent=L('本地导入','Local import')
  $('caption').textContent=key==='orca'?L('STABLYAI / ORCA   ·   公开提交样本','STABLYAI / ORCA   ·   PUBLIC SAMPLE'):key==='demo'?L('AGENT LAB   ·   模拟数据','AGENT LAB   ·   SIMULATION'):L('LOCAL   ·   本地导入','LOCAL   ·   IMPORT')
  $('context').textContent=key==='orca'?L('GitHub · 2026-12-12 · 按样本时间排序，未分析代码内容','GitHub · 2026-12-12 · Commit metadata only'):key==='demo'?L('虚构工作流 · 未连接真实 Agent','Simulated events · No connected agent'):L('本地事件 · 按提供的时间排序','Local events · Sorted by timestamp')
  $('seek').max=events.length-1
  for(const id of ['seek','play'])$(id).disabled=events.length===1
  $('files').open=false; $('jumps').replaceChildren();$('marks').replaceChildren()
  let count=0
  const list=document.createDocumentFragment()
  events.forEach((e,i)=>{
    if(e.links.length){
      const m=document.createElement('i')
      m.style.left=100*i/(events.length-1)+'%'
      $('marks').append(m)
    }
    e.links.forEach((l,k)=>{
      count++
      const prev=events[l.prev],btn=document.createElement('button')
      btn.className='jump';btn.dataset.id=i+'-'+k
      btn.title=l.path
      for(const [tag,text] of [['small',time(e)+L(' UTC · 间隔 ',' UTC · ')+gap(e,prev)],['b',l.path.split('/').pop()||l.path],['span',prev.actor+' → '+e.actor]]){
        const node=document.createElement(tag);node.textContent=text;btn.append(node)
      }
      btn.onclick=()=>{stop();select(i,k)}
      list.append(btn)
    })
  })
  $('jumps').append(list)
  if(!count)$('jumps').textContent=L('没有符合条件的接力记录。可扩大时间窗口。','No handoffs. Try a longer window.')
  const stats=[[events.length,L('事件','events')],[names.length,L('参与者','people')],[count,L('次接力','handoffs')]]
  $('stats').innerHTML=stats.map(([n,label])=>'<strong>'+n+'</strong> '+label).join('')
  const first=events.findIndex(e=>e.links.length)
  select(keep?index:Math.max(0,first))
}
$('play').onclick=()=>timer?stop():start()
$('prev').onclick=()=>{stop();select(index-1)}
$('next').onclick=()=>{stop();select(index+1)}
$('speed').onclick=()=>{
  speed=speed===1?2:speed===2?4:1
  $('speed').textContent=speed+'×'
  if(timer){stop();start()}
}
$('seek').oninput=e=>{stop();select(+e.target.value)}
$('window').onchange=()=>load(source,true)
$('source').onchange=e=>{$('error').textContent='';load(e.target.value)}
$('pick').onclick=()=>$('upload').click()
$('upload').onchange=async e=>{
  const f=e.target.files[0]
  if(!f)return
  try{
    if(f.size>5*1024*1024)throw Error(L('文件大小上限为 5 MB','File limit is 5 MB'))
    const input=JSON.parse(await f.text())
    analyze(input,15,L)
    custom=input
    if(!$('source').querySelector('[value="local"]'))$('source').add(new Option(L('本地导入','Local import'),'local'))
    load('local');$('error').textContent=''
  }catch(err){$('error').textContent=err instanceof SyntaxError?L('JSON 格式无效，请检查文件。','Invalid JSON. Check the file.'):err.message}
  e.target.value=''
}
load('orca')
