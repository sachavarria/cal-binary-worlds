import {score} from './design.mjs'
export const mean=a=>a.reduce((x,y)=>x+y,0)/a.length
// Two-tailed normal probability, maximum absolute approximation error < 2e-7.
export function tail(z){
  const x=Math.abs(z),t=1/(1+.2316419*x)
  return Math.min(1,2*Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)*t*
    (.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429)))))
}
export function estimate(a){
  const d=mean(a),se=Math.sqrt(mean(a.map(x=>(x-d)**2))/(a.length-1))
  const ci=q=>se?[d-q*se,d+q*se]:null
  return {d,se,p:se?tail(d/se):1,ci95:ci(1.959964),ci90:ci(1.644854)}
}
export function reduceWorld(w,raw){
  const groups={}
  w.calls.forEach((c,i)=>{
    const key=c.mode+c.cue
    ;(groups[key]??=[]).push(...score(w,c,raw[i]))
  })
  const pick=(k,subset='other')=>groups[k].filter(r=>subset==='all'||
    (subset==='other'?r.x!==w.focal:r.x===w.focal))
  const rate=(k,state='correct',sub)=>mean(pick(k,sub).map(r=>+(r.state===state)))
  const delta=(mode,ctrl='U',state='correct',sub)=>rate(mode+'F',state,sub)-rate(mode+ctrl,state,sub)
  const primary=delta('joint')
  const metrics={primary,absolute:delta('joint','N'),sham:delta('joint','S'),
    interaction:primary-delta('separate'),abstention:delta('optional','U','skip'),
    separate:delta('separate'),optional:delta('optional'),total:4*delta('joint','N','correct','all'),
    easy:rate('jointN','correct','focal'),hard:rate('jointN'),confirmed:rate('jointF','correct','focal'),
    worstUpper:primary+rate('jointF','invalid'),worstLower:primary-rate('jointU','invalid')}
  const transitions={}
  for(const m of ['joint','optional','separate']){
    for(const a of pick(m+'U')){
      const b=pick(m+'F').find(r=>r.x===a.x)
      const key=m+' '+a.state+'->'+b.state
      transitions[key]=(transitions[key]||0)+1
    }
  }
  const rates={}
  for(const k in groups)for(const state of ['invalid','correct','skip','wrong'])
    rates[k+' '+state]=rate(k,state,'all')
  return {metrics,transitions,rates}
}
export function summarize(rows){
  const means=field=>Object.fromEntries(Object.keys(rows[0][field]).map(k=>[k,mean(rows.map(r=>r[field][k]))]))
  const rates=means('rates'),transitions={}
  for(const row of rows)for(const [k,v] of Object.entries(row.transitions))transitions[k]=(transitions[k]||0)+v
  const tests=Object.fromEntries(Object.keys(rows[0].metrics).map(k=>[k,estimate(rows.map(r=>r.metrics[k]))]))
  const {easy,hard,primary}=tests
  const quality=easy.d>=.95&&hard.d>=.60&&hard.d<=.90&&
    Object.entries(rates).every(([k,v])=>!k.endsWith(' invalid')||v<=.01)
  const pass=quality&&primary.p<.05&&primary.d<0
  const family=['absolute','sham','interaction','abstention'].sort((a,b)=>tests[a].p-tests[b].p)
  let adj=0
  family.forEach((k,i)=>{
    adj=Math.min(1,Math.max(adj,tests[k].p*(4-i)))
    tests[k].holm=adj
    tests[k].reject=pass&&adj<.05
  })
  return {n:rows.length,quality,pass,tests,rates,transitions}
}
