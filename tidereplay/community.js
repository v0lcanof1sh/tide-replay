'use strict'
;(()=>{
  const repo=document.querySelector('meta[name="project-repo"]').content
  const version=document.querySelector('meta[name="version"]').content
  const dialog=$('feedback')
  function renderDialog(){
  const prompts=[
    L('哪一步最有用？下次会在什么场景打开它？','What helped you? When would you use it again?'),
    L('你做了什么？期待看到什么？实际发生了什么？','What did you do, expect and see?'),
    L('你想完成什么任务？现在卡在哪一步？','What are you trying to do? What got in your way?')
  ]
  $('release').textContent='v'+version+L(' · 支持 Codex CLI 实时回放、接力定位和中英文切换。',' · Codex CLI streaming, file handoffs and bilingual controls.')
  if(repo){
    const root='https://github.com/'+repo
    const link=document.createElement('a')
    link.href=root
    link.target='_blank'
    link.rel='noopener noreferrer'
    link.textContent=L('打开项目主页 ↗','Open the project ↗')
    $('subscribe').replaceChildren(link,L('，登录后选择 Watch → Custom → Releases，接收新版本通知。',' and choose Watch → Custom → Releases for updates.'))
    $('issue').href=root+'/issues/new/choose'
    $('issue').hidden=false
  }
  $('kind').onchange=()=>{
    $('question').textContent=prompts[$('kind').selectedIndex]
    $('status').textContent=''
  }
  $('kind').onchange()
  }
  renderDialog()
  function openFeedback(){
    stop()
    $('status').textContent=''
    dialog.showModal()
  }
  $('community').onclick=openFeedback
  $('close-dialog').onclick=()=>dialog.close()
  $('message').oninput=()=>{
    $('copy').disabled=$('save').disabled=!$('message').value.trim()
    $('status').textContent=''
  }
  const draft=()=>['Tide Replay v'+version+' · '+$('kind').value,'',$('message').value.trim()].join('\n')
  $('copy').onclick=async()=>{
    try {
      await navigator.clipboard.writeText(draft())
      $('status').textContent=repo?L('已复制，请在 GitHub 粘贴并确认后提交。','Copied. Review and submit on GitHub.'):L('已复制，可以发给邀请你试用的人。','Copied. Share it with your host.')
    } catch {
      $('status').textContent=L('浏览器未允许复制。请保存草稿，或选中文字手动复制。','Copy unavailable. Save your draft or copy the text manually.')
    }
  }
  function download(name,content){
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}))
    link.download=name
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  }
  $('save').onclick=()=>{
    download('tide-feedback.txt',draft())
    $('status').textContent=L('已请求下载草稿，内容仍在本地。','Download requested. Your draft stays local.')
  }
  const exporter=$('exporter')
  function showExporter(){
  if(exporter){
    const button=document.createElement('button')
    button.textContent=L('下载导出工具','Get exporter')
    button.onclick=()=>download('export.mjs',exporter.textContent)
    $('export-help').replaceChildren(button,L('  在下载目录运行下方命令，再导入生成的 JSON。需要 Node.js 和 Git。默认用编号代替邮箱和文件路径。',' Run this in your downloads directory with Node.js and Git. Import the JSON. Emails and paths are aliased by default.'))
  }
  }
  showExporter()
  let step=0
  function reset(){
    $('guide').hidden=source!=='orca'
    step=0
    $('instruction').textContent=L($('instruction').dataset.zh,$('instruction').dataset.en)
    $('walk').textContent=L($('walk').dataset.zh,$('walk').dataset.en)
  }
  document.addEventListener('replaychange',reset)
  document.addEventListener('localechange',()=>{reset();renderDialog();showExporter()})
  $('walk').onclick=()=>{
  const stops=[
    ['4628f6b',L('1 / 3　看绿色箭头。AmethystLiang 修改了 en.json。','1 / 3　Follow the green arrow. AmethystLiang edited en.json.'),L('下一位 →','Next →')],
    ['335757d',L('2 / 3　14 分 44 秒后，nwparker 也改了它。虚线连接这两位作者。','2 / 3　14m 44s later, nwparker edited it too. Follow the dotted line.'),L('再往后看 →','Next edit →')],
    ['f3b7693',L('3 / 3　又过了 13 分 46 秒，harrychan52 接手。点下方的提交编号可以核实改动。','3 / 3　13m 46s later, harrychan52 took over. Open a commit below to check the changes.'),L('说说体验','Give feedback')]
  ]
    if(step===stops.length){reset();openFeedback();return}
    stop()
    const next=step
    const [sha,description,action]=stops[next]
    if(Number($('window').value)<15){
      $('window').value='15'
      load('orca')
    }
    const i=events.findIndex(e=>e.sha.startsWith(sha))
    if(i<0){reset();return}
    select(i,0,events[i].files.find(path=>path.endsWith("/en.json")))
    step=next+1
    $('instruction').textContent=description
    $('walk').textContent=action
  }
})()
