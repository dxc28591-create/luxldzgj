'use strict'
// Only the bundled course functions are executable. Editable fields are JSON values.
const liveRegistry=new Map()
function live(id,n,run,custom={}){
  const key=id+'/'+n
  if(liveRegistry.has(key))throw Error('重复注册 '+key)
  liveRegistry.set(key,{run,custom})
}
function liveCheck(x,depth=0){
  if(depth>14)throw Error('嵌套过深，请先用小样本。')
  if(typeof x==='number'&&!Number.isFinite(x))throw Error('输入需要有限数值。')
  if(x&&typeof x==='object')for(const v of Object.values(x))liveCheck(v,depth+1)
}
function liveFloat(v){
  if(typeof v==='number')return Number.isFinite(v)?Number(v.toPrecision(7)):String(v)
  if(v===undefined)return '未定义'
  if(typeof v==='string')return v.length>150?v.slice(0,150)+'…':v
  if(v&&typeof v==='object')return JSON.stringify(v).slice(0,220)
  return v
}
function liveSnap(name,value){
  if(ArrayBuffer.isView(value))value=Array.from(value)
  let shape=[],a=value
  while(Array.isArray(a)){shape.push(a.length);a=a[0]}
  let ragged=false,min=Infinity,max=-Infinity,numeric=true,bool=true,total=0
  const values=[]
  function visit(v,depth){
    if(Array.isArray(v)){
      if(v.length!==shape[depth])ragged=true
      for(const item of v)visit(item,depth+1)
      return
    }
    if(depth!==shape.length)ragged=true
    if(total<12)values.push(liveFloat(v))
    total++
    if(typeof v!=='number'&&typeof v!=='boolean')numeric=false
    if(typeof v!=='boolean')bool=false
    if(Number.isFinite(v)||typeof v==='boolean'){
      min=Math.min(min,+v);max=Math.max(max,+v)
    }
  }
  visit(value,0)
  const dtype=!total?'空数组':value===null?'NoneType':numeric?(bool?'bool':'number'):
      typeof value==='string'?'str':!shape.length?'对象':'序列'
  const v={name,dtype,shape:ragged?[value.length]:shape,ragged,total,values}
  if(numeric&&min!==Infinity)v.limits=[liveFloat(min),liveFloat(max)]
  if(!ragged&&numeric&&total>1&&shape.length>=2){
    let plane=value
    for(let i=2;i<shape.length;i++)plane=plane[0]
    const h=plane.length,w=plane[0].length,r=Math.min(h,24),c=Math.min(w,24)
    v.grid=Array.from({length:r},(_,i)=>Array.from({length:c},(_,j)=>{
      let sum=0,n=0
      for(let y=Math.floor(i*h/r);y<Math.floor((i+1)*h/r);y++)
        for(let x=Math.floor(j*w/c);x<Math.floor((j+1)*w/c);x++){sum+=+plane[y][x];n++}
      return liveFloat(sum/n)
    }))
  }
  return v
}
async function liveRun(key,p,count){
  const {run}=liveRegistry.get(key)
  if(JSON.stringify(p).length>48000)throw Error('教学实验最多输入 48000 个字符，请缩小样本。')
  liveCheck(p)
  const events=[]
  let volume=0
  function snapshot(dict){
    return Object.entries(dict).map(([k,v])=>{
      const item=liveSnap(k,v)
      volume+=item.total
      if(volume>1500000)throw Error('本次中间数据过多，请缩小尺寸或减少轮数。')
      return item
    })
  }
  function emit(n,inputs,outputs,why=''){
    if(events.length>=250)throw Error('本次超过 250 步，请减少循环次数或缩小样本。')
    if(!Number.isInteger(n)||n<1||n>count||!Object.keys(outputs).length)throw Error('模块编号或输出有误 '+n)
    events.push({n,inputs:snapshot(inputs),outputs:snapshot(outputs),why})
  }
  const result=await run(structuredClone(p),emit)
  if(!events.length)throw Error('当前输入没有执行步骤，请换一个非空示例。')
  return {events,result}
}
self.onmessage=async({data:{id,n,params,count,first}})=>{
  try{
    const group=typeof id==='string'?(id==='C21'&&+n===1?'python':
      ['C3','C5','C6'].includes(id)?'python':id==='C21'?'dl':['C22','C26','C27'].includes(id)?'advanced':'cv'):
      id<100?'python':id<166?'cv':id<=227?'dl':'advanced'
    const key=id+'/'+n
    if(!liveRegistry.size)importScripts('live-'+group+'.js?v=1')
    const {custom}=liveRegistry.get(key)
    if(!params&&typeof id==='string'){self.postMessage({custom});return}
    const p=params??custom.defaults??first
    const {events,result}=await liveRun(key,p,count)
    const raw=JSON.stringify(result,(_,v)=>typeof v==='number'?liveFloat(v):v)
    self.postMessage({events,result:raw?.slice(0,2400)+(raw?.length>2400?'…':''),custom})
  }catch(e){
    const message=e instanceof TypeError||e instanceof RangeError?'请检查参数类型、取值范围与各行的长度。':e.message
    self.postMessage({error:message||'参数无法计算，请检查输入。'})
  }
}
