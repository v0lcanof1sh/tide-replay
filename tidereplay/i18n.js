'use strict'
let english=new URLSearchParams(location.search).get('lang')==='en'
const L=(zh,en)=>english?en:zh
function localize(){
  document.documentElement.lang=L('zh-CN','en')
  document.title='Tide Replay · '+L('协作回放','Team replay')
  document.getElementById('language').textContent=L('EN','中文')
  document.querySelectorAll('[data-en]').forEach(el=>{
    el.dataset.zh??=el.textContent
    el.textContent=L(el.dataset.zh,el.dataset.en)
  })
  document.querySelectorAll('[data-aria]').forEach(el=>{
    el.dataset.original??=el.getAttribute('aria-label')
    el.setAttribute('aria-label',L(el.dataset.original,el.dataset.aria))
  })
  const field=document.getElementById('message')
  field.placeholder=L('一句话也可以。请删去私有路径、姓名和代码。','One sentence is fine. Remove private paths, names and code.')
}
localize()
document.getElementById('language').onclick=()=>{
  english=!english
  localize()
  const current=chosen, file=$('path').textContent
  $('error').textContent=''
  load(source,true)
  select(index,current,file)
  document.dispatchEvent(new Event('localechange'))
}
