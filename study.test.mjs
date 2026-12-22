import test from 'node:test'
import assert from 'node:assert/strict'
import {world,score} from './design.mjs'
import {reduceWorld,summarize,tail,estimate} from './stats.mjs'
test('fixed schedule, correct evidence and parity',()=>{
  for(let i=0;i<256;i++){
    const w=world('pilot',i)
    assert.deepEqual(w,world('pilot',i))
    assert.notDeepEqual(w.bits,world('main',i).bits)
    assert.equal(w.calls.length,14)
    assert.equal(new Set(w.calls.map(c=>c.prompt)).size,14)
    for(const [x,b] of Object.entries(w.bits))assert.equal(w.truth[x],b.filter(Boolean).length%2)
    for(const c of w.calls){
      const x=c.cue==='F'?w.focal:'E'
      if(['F','U'].includes(c.cue))assert(c.prompt.includes('Verified parity for '+x+' = '+w.truth[x]))
    }
    assert(score(w,w.calls[0],'unknown').every(r=>r.state==='invalid'))
  }
})
test('known synthetic effect, transitions and gate',()=>{
  const rows=Array.from({length:1024},(_,i)=>{
    const w=world('demo',i)
    return reduceWorld(w,w.calls.map(c=>c.targets.map(x=>{
      if(x===w.focal)return w.truth[x]
      if(c.mode==='optional'&&c.cue==='F')return '?'
      return w.truth[x]^Number(i%4===0||(c.mode==='joint'&&c.cue==='F'&&i%4===1))
    }).join(' ')))
  })
  const r=summarize(rows)
  assert(r.pass&&r.tests.interaction.reject)
  assert.equal(r.tests.primary.d,-.25)
  assert.equal(r.transitions['optional correct->skip'],2304)
  assert.equal(r.tests.abstention.d,1)
  assert(!summarize(rows.slice(0,2)).pass)
})
test('reference normal tail and degenerate sample',()=>{
  assert(Math.abs(tail(1.959964)-.05)<.000001)
  assert.equal(estimate([0,0]).ci95,null)
})
