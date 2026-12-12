'use strict'
function analyze(events, minutes = 15, translate = zh=>zh) {
  if (!Array.isArray(events) || !events.length || events.length > 500)
    throw Error(translate('请选择含 1–500 条事件的 JSON 数组','Choose a JSON array with 1–500 events'))
  const actors = new Set()
  let paths = 0
  const ordered = events.map((e,i) => {
    const at = typeof e?.time === 'string' ? Date.parse(e.time) : NaN
    if (!Number.isFinite(at) || !/(Z|[+-]\d\d:\d\d)$/.test(e.time) ||
        typeof e.actor !== 'string' || !e.actor.trim() || e.actor.length > 80 ||
        !Array.isArray(e.files) || !e.files.length ||
        e.files.some(f => typeof f !== 'string' || !f.trim() || f.length > 2048))
      throw Error(translate('第 '+(i+1)+' 条数据有误，请检查 time（含时区）、actor 和 files','Invalid event '+(i+1)+'. Check time (with timezone), actor and files.'))
    actors.add(e.actor)
    paths += e.files.length
    if (actors.size > 12 || paths > 20000) throw Error(translate('单次最多 12 位参与者、20,000 个文件记录，请缩小范围','Limit: 12 contributors and 20,000 file entries.'))
    return {at,actor:e.actor,files:[...new Set(e.files)],sha:e.sha}
  }).sort((a,b)=>a.at-b.at)
  const latest = new Map()
  ordered.forEach((e,i)=>{
    e.links = []
    for (const path of e.files) {
      const prev = latest.get(path)
      if (prev !== undefined && ordered[prev].actor !== e.actor &&
          e.at - ordered[prev].at <= minutes*60000) {
        e.links.push({path,prev})
      }
      latest.set(path,i)
    }
  })
  return ordered
}
if (typeof module !== 'undefined') module.exports = {analyze}
