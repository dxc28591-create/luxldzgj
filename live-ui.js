'use strict'
const liveLab=(()=>{
 const groups=()=>coursesByCode.groups
 function catalog(root){
   root.innerHTML=`<div class="live-directory">
    <div><h2>逐课实验</h2><p>300 节课 · 385 张图</p></div>
    <label>查课号或算法<input type="search" placeholder="例如 221、卷积、学习率" aria-label="查课号或算法"></label>
    <label>选择实验<select aria-label="选择逐课实验"></select></label>
    <a class="btn primary">进入实验 →</a>
   </div>`
   const a=root.querySelector('a'),input=root.querySelector('input'),select=root.querySelector('select')
   const items=Object.values(groups()).flat()
   function choose(){a.href='#map/'+select.value}
   function filter(){
     const q=input.value.trim().toLowerCase()
     const filtered=items.filter(d=>!q||(/^\d+$/.test(q)?d.id===+q:(d.title+' '+lessons[d.id-1].title).toLowerCase().includes(q)))
     select.innerHTML=filtered.length?filtered.map(d=>`<option value="${d.id}/${d.n}">${String(d.id).padStart(3,'0')} / ${d.n}　${esc(d.title)}</option>`).join(''):'<option>未找到这节课</option>'
     select.disabled=!filtered.length
     a.hidden=!filtered.length
     choose()
   }
   select.onchange=choose;input.oninput=filter;filter()
 }
 const short=v=>{
   const value=v.ragged?'变长 · '+v.shape[0]+' 项':v.shape.length?'['+v.shape.join(' × ')+']':v.values[0]===null?'None':String(v.values[0])
   const name=v.name.length>10?v.name.slice(0,9)+'…':v.name
   return name+'  '+(value.length>20?value.slice(0,18)+'…':value)
 }
 const pretty=v=>Array.isArray(v)&&v.length<=32&&v.some(Array.isArray)?'[\n  '+v.map(x=>JSON.stringify(x)).join(',\n  ')+'\n]':JSON.stringify(v)
 const hints={heads:'注意力头数',num_heads:'注意力头数',lr:'学习率',layers:'层数',seed:'随机种子',threshold:'阈值',width:'宽度',height:'高度',image:'输入图像',mask:'掩膜',tokens:'词元矩阵',row:'一行数据',values:'数据',pixels:'像素值',size:'大小',temperature:'温度',kernel:'卷积核',stride:'步长',epochs:'训练轮数',weights:'权重',weight:'权重',bias:'偏置',noise:'噪声',query:'查询',keys:'键',patch:'图块边长',source:'源序列',target:'目标',vocab:'词表大小',dim:'通道数'}
 function inputHTML(k,value,i){
   const id='live-param-'+i,attr=`id="${id}" aria-label="${esc(k)}"`
   const str=typeof value==='string',number=typeof value==='number',toggle=typeof value==='boolean'
   const t=str?value:pretty(value)
   const field=toggle?`<select ${attr}><option value="true" ${value?'selected':''}>true</option><option value="false" ${value?'':'selected'}>false</option></select>`:number?
     `<input type="number" step="any" ${attr} value="${value}">`:
     `<textarea ${attr} rows="${Math.min(6,Math.max(2,t.split('\n').length))}" spellcheck="false">${esc(t)}</textarea>`
   return `<label for="${id}" class="${toggle||number?'':'live-wide'}"><span>${esc(k)} <small>${hints[k]||''}</small></span>${field}</label>`
 }
 function mount(body,d,pause,display){
   const chapter=!!d.chapterKey
   const [id,n]=chapter?('C'+d.chapterKey).split('/'):[d.id,d.n]
   const first=liveInputs[id]?.[0]
   const box=document.createElement('section')
   box.className='live-editor'
   body.before(box)
   box.innerHTML=`<div class="live-top"><b>改输入，重新运行</b>
     <span>仅在本机计算</span>
     ${chapter?'<button type="button" data-original>Python 实测回放</button>':''}
     <a href="#flows">所有实验 ↗</a></div>
     <form hidden><div class="live-options"></div>
     <div class="live-fields"></div>
     <p class="live-help"></p>
     <div class="live-actions">
       <button type="submit" class="btn primary">${icon('play')}重新运行</button>
       <button type="button" data-default>恢复默认</button>
       <label><input type="checkbox" checked> 运行后播放</label>
     </div></form>
     <p class="live-status" role="status">正在准备本地计算…</p>
     <div class="live-answer"></div>`
   const get=s=>box.querySelector(s)
   const form=get('form'),fields=get('.live-fields'),options=get('.live-options'),answer=get('.live-answer'),status=get('.live-status')
   const runButton=get('button[type=submit]')
   let presets,values,worker,timer,prev,serial=0
   function message(s,error=false){
     status.textContent=s;status.classList.toggle('live-error',error)
   }
   function stop(){
     clearTimeout(timer)
     worker?.terminate()
     worker=null
     runButton.disabled=false
   }
   function edit(p){
     values=p
     fields.innerHTML=Object.entries(p).map(([k,v],i)=>inputHTML(k,v,i)).join('')
     const params=Object.keys(p)
     if(params.some(k=>Array.isArray(p[k])||p[k]===null||typeof p[k]==='object')){
       get('.live-help').textContent='数组用英文逗号分隔，例 [[1,2],[3,4]]。空值写 null，布尔值写 true 或 false。'
     }else get('.live-help').textContent=''
   }
   function params(){
     return Object.fromEntries(Object.entries(values).map(([k,v],i)=>{
       const input=fields.querySelector('#live-param-'+i),raw=input.value
       if(typeof v==='string')return [k,raw]
       if(typeof v==='number'&&(!raw||!Number.isFinite(Number(raw))))throw Error(k+' 需要一个有效数字。')
       try{
         const value=typeof v==='number'?Number(raw):JSON.parse(raw)
         if(Array.isArray(v)&&!Array.isArray(value))throw Error()
         return [k,value]
       }catch{input.focus();throw Error(k+' 格式有误，请检查数组、引号和英文逗号。')}
     }))
   }
   function dirty(){
     pause();stop()
     message('输入已更改。点「重新运行」更新图和结果。')
   }
   function init(custom){
     presets=custom.defaults?[custom.defaults,...(custom.presets||[])]:liveInputs[id]
     options.innerHTML=`${presets.length>1?`<label>样例 <select aria-label="切换输入样例">${presets.map((_,i)=>`<option value="${i}">${i+1} / ${presets.length}</option>`).join('')}</select></label>`:''}
     <span>${esc(custom.note||(chapter?'修改参数后运行网页教学模型，原版 Python 回放仍可随时查看。':'网页用 JavaScript 计算，图下方保留对应的 Python 写法。'))}</span>`
     const select=options.querySelector('select')
     if(select)select.onchange=()=>{edit(presets[+select.value]);run(false)}
     edit(presets[0])
     form.hidden=false
     fields.oninput=dirty
     get('[data-default]').onclick=()=>{if(select)select.value='0';edit(presets[0]);run(false)}
     form.onsubmit=e=>{e.preventDefault();run(false)}
   }
   function fail(msg){
     stop()
     message(msg+(d.run?' 下方保留上一次成功结果。':' 可继续查看原图和代码。'),true)
   }
   function run(initial){
     pause();stop()
     let p
     try{if(!initial)p=params()}catch(e){fail(e.message);return}
     runButton.disabled=true
     message('正在本机计算…')
     try{worker=new Worker('live-worker.js?v=1')}catch{fail('请从课程网站打开实验，当前页面无法创建计算线程。');return}
     const current=worker
     timer=setTimeout(()=>fail('本次计算超时。请尝试更小的输入或更少的训练轮数。'),15000)
     worker.onerror=e=>{if(worker===current)fail('计算模块加载失败。请刷新页面后重试。')}
     worker.onmessage=({data})=>{
       if(current!==worker)return
       stop()
       if(!body.isConnected)return
       if(data.error){fail(data.error);return}
       if(initial)init(data.custom)
       if(chapter&&initial){message('当前为 Python 实测回放。点「重新运行」切换到上方参数的计算结果。');return}
       serial++
       const events=data.events
       const shapes=new Map()
       for(const e of events){
         const dims=e.outputs.map(v=>v.ragged?'变长 '+v.shape[0]:v.shape.length?'['+v.shape.join('×')+']':'标量')
         const hit=shapes.get(e.n)
         const info={count:(hit?.count||0)+1,dims:dims.join('、')}
         shapes.set(e.n,info)
       }
       const changes=[]
       if(prev){
         for(const [n,list] of shapes){
           const old=prev.get(n)
           if(!old)changes.push('模块 '+n+' 新执行')
           else {
             if(old.dims!==list.dims)changes.push('模块 '+n+'　'+old.dims+' → '+list.dims)
             if(old.count!==list.count)changes.push('模块 '+n+'　执行 '+old.count+' 次 → '+list.count+' 次')
           }
         }
         for(const n of prev.keys())if(!shapes.has(n))changes.push('模块 '+n+' 本次跳过')
       }
       prev=shapes
       const auto=!initial&&get('input[type=checkbox]').checked&&!matchMedia('(prefers-reduced-motion: reduce)').matches
       message('第 '+serial+' 次运行 · '+events.length+' 步 · 经过 '+shapes.size+' / '+d.notes.length+' 个模块')
       answer.innerHTML=`<div class="live-result"><b>本次结果</b><code>${esc(data.result)}</code></div>
       ${changes.length?`<details class="live-changes" open><summary>与上次相比，有 ${changes.length} 处形状或执行路径变化</summary>${changes.map(s=>`<div>${esc(s)}</div>`).join('')}</details>`:''}`
       display({events,questions:{},edges:flowData[d.chapterKey]?.edges},auto)
       if(!initial&&body.getBoundingClientRect().top>innerHeight*.64)answer.scrollIntoView({block:'start'})
     }
     worker.postMessage({id,n,params:p,first,count:d.notes.length})
   }
   if(chapter)get('[data-original]').onclick=()=>{
     stop();display(null,false);answer.innerHTML='';prev=null
     message('已切回 Python 实测回放。自定义参数仍留在上方。')
   }
   run(true)
 }
 // 章节图原有的数值是固定例题。实时图改用计算名称与动态输出。
 const dynamicNames={
   '5/2':{convert:'返回微米数'},
   '6/1':{mask0:'比较阈值',mask1:'比较阈值',mask2:'比较阈值',ratio0:'单图占比',ratio1:'单图占比',ratio2:'单图占比'},
   '6/2':{v1:'输入',v2:'输入',v3:'输入',v4:'输入',bounds0:'查询一',bounds1:'查询二',bounds2:'查询三',value0:'区间和',value1:'区间和',value2:'区间和'},
   '10/1':{h1:'模板一',h2:'模板二',h3:'模板三',sh1:'残差平方和',sh2:'残差平方和',sh3:'残差平方和'},
   '10/2':{new:'参数更新'},
   '16/2':{tree1:'树一',tree2:'树二',tree3:'树三',leaftree1:'正类概率',leaftree2:'正类概率',leaftree3:'正类概率',out:'阈值判定'},
   '21/2':{q:'查询 Q',k:'键 K',v:'值 V',scale:'缩放',out:'上下文向量'},
   '21/3':{input:'输入 X','1y':'权重 × V','2y':'权重 × V',end:'输出投影'},
   '21/5':{pos:'位置嵌入'},
   '21/6':{fc:'分类头'},
   '22/2':{pickA:'分配 A',pickB:'分配 B',best:'选择最优分配'},
   '28/1':{digits:'输入数据',train:'训练集',valid:'验证集',test:'测试集',cost:'验证成本'}
 }
 function caption(d,i){
   const [id,name]=d.notes[i]
   if(d.id){
     if(d.id===227&&d.n===2)return ['左右分类样本','图块编码','位置开关','多头编码','平均读出与分类','AdamW 更新','验证并对照'][i]
     return name.replace(/^指数为 0.5$/,'第一次幂变换').replace(/^指数为 2$/,'第二次幂变换')
   }
   return dynamicNames[d.chapterKey]?.[id]||name.split('\n')[0].replace(/^\d+ × \d+ 网格$/,'输入网格')
 }
 function stamp(el,d,i,ev){
   const labels=[...el.querySelectorAll(':scope > text')]
   const rect=el.querySelector(':scope > rect')
   if(!rect||!labels.length)return
   const first=d.id?labels[1]:labels[0],w=+rect.getAttribute('width')
   if(first&&(dynamicNames[d.chapterKey]?.[d.notes[i][0]]||d.id))first.textContent=caption(d,i)
   const label=labels.at(-1)
   if(!d.id&&(labels.length!==2||label.getAttribute('text-anchor')!=='middle'))return
   const v=ev?.outputs[0]
   const dims=!v?'跳过':v.shape.length?'['+v.shape.join('×')+']':String(v.values[0]??'None')
   const full=v?short(v):'未执行'
   label.textContent=d.id?full:(full.length*12<w-6?full:dims.length*11<w-6?dims:'见数值')
   label.removeAttribute('textLength')
   const available=w-(d.id?60:12),width=label.getComputedTextLength()
   if(width>available&&available>0){label.setAttribute('textLength',available);label.setAttribute('lengthAdjust','spacingAndGlyphs')}

   if(d.id)label.setAttribute('fill',v?'#304464':'#6b647c')
 }
 return {mount,catalog,short,stamp,caption}
})()
