'use strict'
;(()=>{
  if(document.body.dataset.live!=='true')return
  const stream=new EventSource('events')
  const banner=$('live')
  let state='waiting',recording=[]
  banner.hidden=false
  function describe(){
    const messages={
      waiting:L('等待文件变更 · 下方仍为示例','Waiting for edits · Showing a sample below'),
      recording:L('正在接收文件变更','Receiving file edits'),
      finished:L('采集结束 · 可回放','Recording finished · Ready to replay'),
      failed:L('采集失败或没有成功的文件变更，请检查终端。','Capture failed or no successful file edits. Check the terminal.'),
      reconnecting:L('连接断开，正在重连…','Disconnected. Retrying…')
    }
    banner.textContent='Codex CLI · '+messages[state]
    if(recording.length){
      $('caption').textContent=L('CODEX CLI · 本地采集','CODEX CLI · LOCAL CAPTURE')
      $('context').textContent=L('接收时间 · 线程与文件均使用编号','Receipt time · Aliased threads and paths')
      $('source').selectedOptions[0].textContent='Codex CLI'
    }
  }
  $('pick').hidden=true
  $('source').disabled=true
  document.addEventListener('localechange',describe)
  document.addEventListener('replaychange',describe)
  stream.onmessage=e=>{
    const update=JSON.parse(e.data)
    state=update.state
    if(update.events)recording=update.events
    if(update.event)recording.push(update.event)
    if(recording.length&&(update.event||update.events)){
      custom=recording
      if(!$('source').querySelector('[value="local"]'))$('source').add(new Option('Codex CLI','local'))
      load('local')
      select(events.length-1)
    }
    describe()
    if(state==='finished'||state==='failed')stream.close()
  }
  stream.onerror=()=>{state='reconnecting';describe()}
  describe()
})()
