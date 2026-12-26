'use strict'
const flowPlayer=(()=>{
 const all=Object.entries(flowData)
 const labels=['全部','Python 与统计','图像与分类','注意力与视觉','训练与推理']
 const group=ch=>ch<=6?1:ch<21?2:ch===21?3:4
 const title=t=>t.replaceAll('\n',' · ')
 const text=v=>v===null?'None':typeof v==='boolean'?(v?'True':'False'):String(v)
 const shape=a=>a.ragged?'变长 · '+a.shape[0]+' 项':a.shape.length?'['+a.shape.join(' × ')+']':
   a.dtype==='NoneType'?'None':a.dtype==='str'?'文本':'标量 ()'
 function directory(){
   main.innerHTML=`<article class="atlaspage flows">
     <div class="crumb"><a href="#atlas">算法结构图</a>　/　算法演示</div>
     <section class="flow-hero">
       <div><div class="flow-kicker">26 张章节图　·　106 个独立示例</div><h1>跟着数据读算法</h1>
       <p>修改输入和模型参数，在本机浏览器重新计算。沿着箭头看数值和张量维度怎样变化。</p>
       <div class="buttons"><a href="#atlas/21/3/12" class="btn primary">${icon('play')}看两头如何拼接</a>
       <a href="flows.zip" download class="btn alt">${icon('download')}全部代码与笔记本</a></div></div>
       <a class="flow-illustration" href="#atlas/21/3/12" aria-label="多头注意力拼接示意图">
        <div><span>头 1</span><canvas></canvas><b>16 × 4</b></div><i>‖</i><div><span>头 2</span><canvas></canvas><b>16 × 4</b></div>
        <i>→</i><div><span>拼接</span><canvas></canvas><b>16 × 8</b></div>
       </a>
     </section>
     <section id="liveCatalog"></section><h2 class="live-subtitle">章节实验与 Python 回放</h2><div class="flow-filter">${labels.map((s,i)=>`<button aria-pressed="${i===0}" data-cat="${i}">${s}</button>`).join('')}
       <input type="search" placeholder="查找算法或观察题" aria-label="查找算法或观察题"></div>
     <section class="flow-list">${all.map(([key,g])=>{
       const [c,k]=key.split('/').map(Number),d=architecture[c][k-1],qs=Object.entries(g.questions)
       return `<div class="flow-card" data-group="${group(c)}">
         <a href="#atlas/${key}"><span class="flow-num">第 ${num(c)} 章　/　图 ${k}　·　${g.events.length} 步</span>
          <h2>${esc(g.title)} ${icon('play')}</h2></a>
         ${qs.length?`<details><summary>${qs.length} 个独立示例</summary>${qs.map(([n,[q]])=>`<a href="#atlas/${key}/${n}"><b>${num(n)} · ${esc(title(d.notes[n-1][1]))}</b>${esc(q)}</a>`).join('')}</details>`:
          '<a class="flow-original" href="#atlas/21/1/16">查看 6 层交叉注意力 →</a>'}
       </div>`
     }).join('')}</section>
     <p hidden class="no-flow">没有符合条件的算法，请调整搜索词或分类。</p>
     <p class="flow-foot">逐课图支持直接计算。章节图保留默认 Python 运行记录，也可选择网页计算。每个单题文件都包含该图的完整计算，只详细打印选定的节点。运行环境与简化条件见图下方的「本地运行」。</p>
   </article>`
   liveLab.catalog(main.querySelector('#liveCatalog'))
   const sample=flowData['21/3'].events.find(e=>e.n===12)
   const matrices=[...sample.inputs,...sample.outputs]
   main.querySelectorAll('.flow-illustration canvas').forEach((cv,i)=>paint(cv,matrices[i].grid,Math.max(...matrices[2].limits.map(Math.abs))))
   const tabs=main.querySelectorAll('.flow-filter button'),input=main.querySelector('.flow-filter input')
   let active=0
   const cards=[...main.querySelectorAll('.flow-card')]
   const norm=s=>s.toLowerCase().replace(/[\s\-·]/g,'')
   function filter(){
     const q=norm(input.value)
     for(const card of cards){
       card.hidden=!!(active&&+card.dataset.group!==active)||!norm(card.textContent).includes(q)
       const list=card.querySelector('details')
       if(list)list.open=!!q&&!norm(card.querySelector('h2').textContent).includes(q)
     }
     main.querySelector('.no-flow').hidden=cards.some(c=>!c.hidden)
   }
   tabs.forEach((b,i)=>b.onclick=()=>{
     active=i
     tabs.forEach((t,j)=>t.setAttribute('aria-pressed',i===j))
     filter()
   })
   input.oninput=filter
 }
 function paint(canvas,grid,limit){
   const w=grid[0].length,h=grid.length
   const max=limit||Math.max(...grid.flat().filter(Number.isFinite).map(Math.abs))||1
   canvas.width=w*10;canvas.height=h*10
   const ctx=canvas.getContext('2d')
   grid.forEach((row,i)=>row.forEach((v,j)=>{
     const t=Math.abs(v)/max
     ctx.fillStyle=!Number.isFinite(v)?'#b5bbcf':v<0?`hsl(23 88% ${94-46*t}%)`:`hsl(248 68% ${96-46*t}%)`
     ctx.fillRect(j*10,i*10,9,9)
   }))
 }
 function save(g,n){
   let src=g.src,name=g.name
   if(n){
     const [q,a]=g.questions[n]
     src=src.replace('FOCUS = 0','FOCUS = '+n).replace('QUESTION = ""',()=>'QUESTION = '+JSON.stringify(q)).replace('ANSWER = ""',()=>'ANSWER = '+JSON.stringify(a))
     name+='_'+num(n)
   }
   download(new Blob([src],{type:'text/plain;charset=utf-8'}),name+'.py')
 }
 function explore(body,d,start,full){
   const key=d.chapterKey,g=d.run||flowData[key],events=g.events,last=events.length-1
   const at=s=>body.querySelector(s)
   body.classList.add('flow-mode','mapped')
   body.innerHTML=`<div class="flow-controls">
     <button data-play>▶ 播放</button><button data-prev aria-label="上一步">←</button>
     <output></output><button data-next aria-label="下一步">→</button>
     <input type="range" min="0" max="${last}" aria-label="回放进度" value="0">
     <select aria-label="播放速度"><option value="4800">慢速</option><option selected value="2700">常速</option><option value="1200">快速</option></select>
     <button data-reset>重头看</button>
   </div>
   <div class="flow-diagram"><div class="archcanvas">${d.svg}</div>
    <div class="flow-caption"><span>${d.run?'网页计算':'实测回放'} · 紫线流入，绿线通向下一步</span>${key?`<button data-program>${icon('download')}整图 .py</button>`:''}</div>
    ${d.run?`<div class="flow-hint">${key?'原图上的示意网格和图注沿用教材。当前尺寸以本次计算为准。':'点节点查当前结果，灰色表示本次未执行。'}</div>`:`
    <details class="flow-local"><summary>本地运行 · ${esc(g.packages.join(' / ')||'纯 Python')}</summary>
    <p>${esc(g.intro.replace(/用课程环境执行.*?\n/,'').trim())}</p>
    <p>下载整图后，在相应环境运行 <code>python ${g.name}.py --step</code>，按回车逐步查看。网页保留默认输入的回放，不会读取你修改的代码。</p>
    <a href="flows.zip" download>下载全部单题、笔记本和依赖清单 ↓</a></details>`}
   </div>
   <div class="inspector"><div class="flow-result"></div><div class="archinfo"></div></div>`
   const pane=at('.archcanvas'),panel=at('.flow-result')
   const nodes=[...pane.querySelectorAll('[data-node]')],edges=[...pane.querySelectorAll('[data-edge]')]
   const play=at('[data-play]'),speed=at('.flow-controls select'),slider=at('.flow-controls input')
   const indices=d.notes.map((_,i)=>events.flatMap((e,j)=>e.n===i+1?[j]:[]))
   let pos=start,timer
   function pause(){
     clearTimeout(timer)
     timer=null
     play.textContent='▶ 播放'
     play.setAttribute('aria-pressed','false')
   }
   function jump(index){
     pause()
     display(index,true)
   }
   function pick(i){
     const hits=indices[i]
     if(!hits.length){
       pause()
       panel.innerHTML=`<div class="flow-current"><b>模块 ${num(i+1)} · 未执行</b></div><h3>${esc(title(d.notes[i][1]))}</h3><p>当前输入未经过这个模块。可以查看代码，或换一组输入再试。</p><button data-return>返回第 ${pos+1} 步</button>`
       at('[data-return]').onclick=()=>jump(pos)
       at('.archinfo').innerHTML=`<p>教材原例 · ${esc(d.notes[i][2])}</p>`
       nodes.forEach(node=>node.setAttribute('aria-pressed',node.dataset.node===d.notes[i][0]))
       edges.forEach(el=>el.classList.remove('flow-in','flow-out'))
       sync(i)
       return
     }
     jump((events[pos].n===i+1?hits.find(j=>j>pos):undefined)??hits[0])
   }
   const sync=codeReader.bind(body,d,pick)
   function display(index,follow){
     pos=index
     const e=events[pos],n=e.n,hit=indices[n-1],[id,name,detail]=d.notes[n-1],qa=g.questions[n]
     const selected=nodes.find(el=>el.dataset.node===id)
     for(const el of nodes)el.setAttribute('aria-pressed',el===selected)
     const past=new Set(events.slice(0,pos).map(x=>d.notes[x.n-1][0]))
     const before=d.notes[events[pos-1]?.n-1]?.[0],after=d.notes[events[pos+1]?.n-1]?.[0]
     edges.forEach((el,i)=>{
       const [a,b]=g.edges?g.edges[i]:el.dataset.edge.split(' ')
       const reached=key==='3/1'&&hit.length>1?before===a:past.has(a)
       el.classList.toggle('flow-in',b===id&&reached)
       el.classList.toggle('flow-out',!!a&&a===id&&b===after)
     })
     if(d.run&&selected)liveLab.stamp(selected,d,n-1,e)
     at('output').textContent=(index+1)+' / '+events.length
     slider.value=index
     slider.setAttribute('aria-valuetext',`第 ${index+1} 步，${title(name)}`)
     at('[data-prev]').disabled=index===0
     at('[data-next]').disabled=index===last
     function chips(data,offset){
       return data.map((v,i)=>`<button data-tensor="${offset+i}" title="${esc(v.dtype)}">${esc(v.name)} <b>${v.shape.length?esc(shape(v)):esc(text(v.values[0]))}</b></button>`).join('')
     }
     panel.innerHTML=`<div class="flow-current"><b>模块 ${num(n)}</b>
       ${hit.length>1?`<select aria-label="本模块执行次数">${hit.map((j,i)=>`<option value="${j}" ${pos===j?'selected':''}>第 ${i+1} / ${hit.length} 次</option>`).join('')}</select>`:''}
       ${qa?'<button data-one>下载本题 .py ↓</button>':''}</div>
       <h3 aria-live="polite">${esc(d.run?liveLab.caption(d,n-1):title(name))}</h3>
       <div class="flow-tensors">
         <div><span>输入</span>${chips(e.inputs,0)||'<em>从这里生成数据</em>'}</div>
         <div><span>输出</span>${chips(e.outputs,e.inputs.length)}</div>
       </div>
       <p class="flow-why">${esc(e.why||(d.run?transition(e):''))}</p>
       <div class="flow-sample"></div>
       ${qa?`<details class="flow-quiz"><summary>${esc(qa[0])}</summary><p>${esc(qa[1])}</p></details>`:''}`
     if(qa)at('[data-one]').onclick=()=>save(g,n)
     const visits=at('.flow-current select')
     if(visits)visits.onchange=()=>jump(+visits.value)
     values(panel,[...e.inputs,...e.outputs],e.inputs.length,pause)
     at('.archinfo').innerHTML=`<details class="flow-explain"><summary>${d.run?'教材原例与步骤解读':'图中这一步做了什么？'}</summary><p>${esc(detail)}</p></details>`
     sync(n-1)
     if(follow&&selected){
       const r=selected.getBoundingClientRect(),box=pane.getBoundingClientRect()
       if(r.left<box.left||r.right>box.right||r.top<box.top||r.bottom>box.bottom){
         pane.scrollBy({left:r.x+r.width/2-box.x-box.width/2,top:r.y+r.height/2-box.y-box.height/2})
       }
     }
   }

   function tick(){
     timer=setTimeout(()=>{
       if(!body.isConnected||document.hidden)return pause()
       display(pos+1,true)
       if(pos===last)pause()
       else tick()
     },+speed.value)
   }
   play.disabled=last===0
   play.onclick=()=>{
     if(timer)return pause()
     if(pos===last)display(0,true)
     play.textContent='Ⅱ 暂停'
     play.setAttribute('aria-pressed','true')
     tick()
   }
   speed.onchange=()=>{if(timer){clearTimeout(timer);tick()}}
   slider.oninput=()=>jump(+slider.value)
   at('[data-prev]').onclick=()=>jump(pos-1)
   at('[data-next]').onclick=()=>jump(pos+1)
   at('[data-reset]').onclick=()=>jump(0)
   if(key)at('[data-program]').onclick=()=>save(flowData[key])
   panel.addEventListener('toggle',e=>{if(e.target.open)pause()},true)
   nodes.forEach(el=>{
     const i=d.notes.findIndex(([id])=>id===el.dataset.node)
     if(d.run){
       const hit=indices[i].at(-1)
       el.classList.toggle('flow-skipped',hit===undefined)
       liveLab.stamp(el,d,i,events[hit])
     }
     el.setAttribute('role','button');el.setAttribute('tabindex','0')
     el.setAttribute('aria-label','模块 '+(i+1)+' · '+(d.run?liveLab.caption(d,i):title(d.notes[i][1])))
     el.onclick=()=>pick(i)
     el.onkeydown=ev=>{
       if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();pick(i)}
     }
   })
   const desired=d.run?undefined:location.hash.split('/')[3]
   jump(full?start:indices[Number(desired)-1]?.[0]??0)
   return {get:()=>pos,jump,pause}
 }
 function transition(e){
   const a=e.inputs.find(v=>v.shape.length),b=e.outputs[0]
   if(b.ragged)return '输出的各项长度不同。展开下方教材说明查看分组规则。'
   if(a&&!a.ragged&&b.shape.length&&a.shape.join()!==b.shape.join())
     return a.name+' '+shape(a)+' → '+b.name+' '+shape(b)
   return '点选输入或输出可对照具体值。下方可展开对应的教材说明。'
 }
 function values(panel,tensors,selected,pause){
   const box=panel.querySelector('.flow-sample')
   const buttons=panel.querySelectorAll('[data-tensor]')
   function show(k){
     const v=tensors[k],grid=v.grid,sz=v.shape
     const total=v.total??sz.reduce((a,b)=>a*b,1)
     const small=grid&&(sz.at(-2)>grid.length||sz.at(-1)>grid[0].length)
     const numbers=v.values.map(text).join(', ')+(total>v.values.length?' …':'')
     buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===k))
     box.innerHTML=`${grid?'<canvas></canvas>':''}<div><b>${esc(v.name)} · ${esc(v.dtype)} · ${esc(shape(v))}</b>
       <code>${esc(numbers||'空')}</code>
       ${v.limits&&total>1?`<span>范围 ${v.limits[0]} 到 ${v.limits[1]}</span>`:''}
       ${grid?`<span>${sz.length>2?'第一张二维切片 · ':''}${small?'分块均值 · ':''}紫正橙负，越深绝对值越大</span>`:''}</div>`
     if(grid){
       const c=box.querySelector('canvas')
       paint(c,grid)
       c.setAttribute('aria-label',v.name+' 的二维数值热图')
       c.onpointermove=ev=>{
         const r=c.getBoundingClientRect(),i=Math.floor((ev.clientY-r.y)*grid.length/r.height),j=Math.floor((ev.clientX-r.x)*grid[0].length/r.width)
         c.title=`${small?'块均值':'数值'} [${i}, ${j}] = ${grid[i]?.[j]}`
       }
     }
   }
   buttons.forEach((b,i)=>b.onclick=()=>{pause();show(i)})
   show(selected)
 }
 return {directory,explore}
})()

