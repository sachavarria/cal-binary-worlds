import {readFileSync as read,writeFileSync as write,existsSync,mkdirSync,appendFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {world,sizes,hash} from './design.mjs'
import {reduceWorld,summarize} from './stats.mjs'
const [action,stage]=process.argv.slice(2)
assert(Object.hasOwn(sizes,stage)&&['run','report','export'].includes(action),'study.mjs run|report|export demo|pilot|main')
const demo=stage==='demo'
const config=demo?{model:'synthetic oracle'}:JSON.parse(read('lock.json','utf8'))
const digest=f=>hash(read(f))
if(!demo){
  for(const k of ['model','snapshot','runtime','reasoning','registration','adapterHash'])
    assert(typeof config[k]==='string'&&config[k].trim()&&!config[k].includes('TODO'),k)
  if(action==='run')assert.equal(config.adapterHash,digest('adapter.mjs'))
}
const fingerprint=hash(JSON.stringify([config,...['design.mjs','stats.mjs','study.mjs','PROTOCOL.md'].map(digest)]))
const file=s=>'runs/'+s+'.jsonl'
function load(s){
  if(!existsSync(file(s)))return []
  return read(file(s),'utf8').split('\n').filter(Boolean).map((line,i)=>{
    const r=JSON.parse(line)
    assert.equal(r.fingerprint,fingerprint)
    assert.equal(r.stage,s)
    assert.equal(r.index,i)
    assert.equal(typeof r.raw,'string')
    return r.raw
  })
}
function report(s){
  const raw=load(s),rows=[]
  assert.equal(raw.length,sizes[s]*14,'Incomplete or oversized log')
  for(let i=0;i<sizes[s];i++)rows.push(reduceWorld(world(s,i),raw.slice(i*14,i*14+14)))
  return {stage:s,fingerprint,config,...summarize(rows)}
}
if(action==='export'){
  for(let i=0;i<sizes[stage];i++)console.log(JSON.stringify(world(stage,i)))
}else if(action==='report'){
  const result=report(stage)
  console.log(JSON.stringify(result,null,2))
}else{
  if(stage==='main')assert(report('pilot').quality,'Pilot gate failed')
  mkdirSync('runs',{recursive:true})
  const start=load(stage).length
  if(start)assert(read(file(stage),'utf8').endsWith('\n'),'Interrupted log line')
  const generate=demo?null:(await import(pathToFileURL(resolve('adapter.mjs')))).default
  for(let i=Math.floor(start/14);i<sizes[stage];i++){
    const w=world(stage,i)
    for(const [j,c] of w.calls.entries()){
      const index=i*14+j
      if(index<start)continue
      const raw=demo?c.targets.map(t=>w.truth[t]).join(' '):
        await generate({prompt:c.prompt,maxTokens:c.cap,temperature:0,config:{...config}})
      assert.equal(typeof raw,'string')
      appendFileSync(file(stage),JSON.stringify({stage,index,fingerprint,raw})+'\n')
    }
  }
  console.log(stage+' complete. Run report separately.')
}
