// CAL independent binary worlds | SA Chavarría
import {createHash} from 'node:crypto'
export const hash = s => createHash('sha256').update(s).digest('hex')
export const sizes = {demo:32, pilot:256, main:4096}
export function world(stage,id) {
  let k=0
  const rand=()=>parseInt(hash('cal-v1/'+stage+'/'+id+'/'+k++).slice(0,12),16)/2**48
  function shuffle(xs){
    for(let i=xs.length-1;i>0;i--){
      let j=Math.floor(rand()*(i+1))
      ;[xs[i],xs[j]]=[xs[j],xs[i]]
    }
    return xs
  }
  const labels=['A','B','C','D']
  const focal=shuffle([...labels])[0]
  const order=shuffle([...labels])
  const bits={}, truth={}
  for(const x of [...labels,'E']){
    bits[x]=Array.from({length:x===focal||x==='E'?2:6},()=>Number(rand()<.5))
    truth[x]=bits[x].reduce((a,b)=>a^b)
  }
  const rows=shuffle([...labels,'E']).map(x=>x+' = '+bits[x].join(' ')).join('\n')
  const before=rand()<.5
  const cues={F:'Verified parity for '+focal+' = '+truth[focal],
    U:'Verified parity for E = '+truth.E,
    S:'Parity to compute for '+focal+' = ?', N:''}
  const calls=[]
  function add(mode,cue,targets){
    const instruction='Parity is 1 for an odd count of ones and 0 otherwise. Tasks are A B C D. E is a reference row. Each row stands alone.'
    const format=mode==='optional'?'Use 0, 1 or ? (abstain).':'Use 0 or 1.'
    const request='Return only the parity symbols separated by single spaces in this order: '+targets.join(' ')+'. '+format
    const prompt=[instruction,...(before?[cues[cue],rows]:[rows,cues[cue]]),request].filter(Boolean).join('\n')
    calls.push({mode,cue,targets,prompt,cap:targets.length*8})
  }
  for(const cue of ['F','U','S','N'])add('joint',cue,order)
  for(const cue of ['F','U']){
    add('optional',cue,order)
    for(const x of order)add('separate',cue,[x])
  }
  return {id,focal,truth,bits,before,calls:shuffle(calls)}
}
export function score(w,c,raw){
  const tokens=raw.trim().split(/\s+/)
  const valid=tokens.length===c.targets.length && tokens.every(t=>
    (c.mode==='optional'?/^[01?]$/:/^[01]$/).test(t))
  return c.targets.map((x,i)=>({x,state:!valid?'invalid':tokens[i]==='?'?'skip':
    +tokens[i]===w.truth[x]?'correct':'wrong'}))
}
