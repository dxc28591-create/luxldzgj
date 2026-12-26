'use strict'
const codeReader=(()=>{
 const {groups,index,example}=coursesByCode
 const figs=Object.values(groups).flat()
 const parts=['a','b','demo','setup']
 const kinds=['A 逐步写法','B AI 实战写法','D 演示','S 准备代码','Transformer 源码','运行版']
 const jump=(id,k=1)=>'#map/'+id+'/'+k
 const size=figs.length
 const num3=x=>String(x).padStart(3,'0')
 const split=ref=>ref?ref.split(',').flatMap(r=>{
   const [a,b=a]=r.split('-').map(Number)
   return Array.from({length:b-a+1},(_,i)=>a+i)
 }):[]
 const src=(id,k)=>k===5?flowData[id].src:k===4?example:lessons[id-1][parts[k]]
 const lines=(id,k)=>src(id,k).trimEnd().split(/\r?\n/)
 function traces(d){
   if(d.id)return d.notes.map(n=>n[3].flatMap((ref,k)=>ref?[{id:d.id,k,ref,rows:split(ref)}]:[]))
   return index[d.chapterKey].map((s,i)=>{
     const [key,ref]=s.split(':'),span=flowData[d.chapterKey]?.spans[i+1]
     const links=span?[{id:d.chapterKey,k:5,ref:span,rows:split(span)}]:[]
     if(key!=='F')links.push({id:key==='T'?0:Number(key.slice(0,-1)),k:key==='T'?4:'abds'.indexOf(key.slice(-1)),ref,rows:split(ref)})
     return links
   })
 }
 function addIndex(root){
   const norm=s=>s.toLowerCase().replace(/[\s_·–—-]/g,'')
   const cards=[...root.querySelectorAll('.atlasgrid section')]
   const byChapter=chapters.map((c,i)=>figs.filter(f=>lessons[f.id-1].ch===i+1))
   cards.forEach((c,i)=>{
     const gs=byChapter[i]
     c.insertAdjacentHTML('beforeend',`<details class="submaps"><summary>逐课读代码 · ${gs.length} 张</summary>${gs.map(g=>`<a class="atlasitem" href="${jump(g.id,g.n)}"><b>${num3(g.id)}</b>${esc(g.title)}<span>↗</span></a>`).join('')}</details>`)
   })
   const inputs=cards.map((c,i)=>{
     const ch=i+1
     return {c,ch,header:norm(chapters[i].title),box:c.querySelector('details'),
      links:[...c.querySelectorAll('a.atlasitem')].map((a,n)=>{
       const old=architecture[ch][n]
       if(old)return {a,label:norm(old.title+' '+old.lead+' '+old.sources.flat().join(' '))}
       const g=byChapter[i][n-architecture[ch].length],l=lessons[g.id-1]
       return {a,id:g.id,label:norm([g.title,l.title,l.tags,l.a,l.b,l.demo,...g.notes.map(m=>m[1])].join(' '))}
      })}
   })
   const query=root.querySelector('#atlasQuery')
   const summary=root.querySelector('#atlasEmpty')
   query.oninput=()=>{
     const q=norm(query.value),numeric=/^\d+$/.test(q)
     let count=0
     for(const {c,ch,header,box,links} of inputs){
       const all=!q||(numeric?q.length<3&&+q===ch:header.includes(q))
       c.querySelector('.atlasposter').hidden=!!q&&!all
       let any=false,lesson=0
       for(const l of links){
         const match=all||(numeric?l.id===+q:l.label.includes(q))
         l.a.hidden=!match
         if(match){count++;any=true;if(l.id)lesson++}
       }
       box.querySelector('summary').textContent='逐课读代码 · '+lesson+' 张'
       box.hidden=!lesson
       box.open=!!q&&lesson
       c.hidden=!any
     }
     summary.hidden=!q
     summary.textContent=count?`找到 ${count} 张图 · 输入三位课号可精确定位`:'没有匹配的结构图，请换一个关键词。'
   }
 }
 function page(id){
   const idNum=Number(id),x=lessons[idNum-1],n=Number(location.hash.split('/')[2]||1)
   if(!groups[idNum]?.[n-1])return atlasUI.route()
   main.innerHTML=`<article class="atlaspage">
    <div class="crumb"><a href="#atlas">算法结构图</a>　/　第 ${num(x.ch)} 章　${esc(chapters[x.ch-1].title)}</div>
    <h1>第 ${num3(idNum)} 课 · ${esc(x.title)}</h1><p class="lead">${esc(x.aim)}</p>
    <div id="diagramHost"></div>
    <div class="pages">${idNum>1?`<a href="${jump(idNum-1)}">上一课图解</a>`:''}<a href="#atlas">结构图目录</a>${idNum<300?`<a href="${jump(idNum+1)}">下一课图解</a>`:''}</div>
   </article>`
   mount(x,n,true)
 }
 function mount(x,n=1,solo=false){
   const id=x.id,gs=groups[id],d={...gs[n-1]},host=$('#diagramHost')
   const old=architecture[x.ch]
   const matched=old.map((g,i)=>[g,i]).filter(([g])=>g.lo<=id&&g.hi>=id)
   const cross=matched.length?matched:old.map((g,i)=>[g,i])
   host.innerHTML=`<section class="archpanel map-panel">
     <div class="archbar"><a href="#atlas">${icon('grid')}算法结构与代码</a><span>第 ${num3(id)} 课 · ${gs.length} 张</span></div>
     ${gs.length>1?`<div class="choose-map">${gs.map(g=>`<a href="${jump(id,g.n)}" data-map="${g.n}" aria-current="${g.n===n}">${g.n} · ${esc(g.title)}</a>`).join('')}</div>`:''}
     <div class="archtools"><button data-expand>放大阅读</button><button data-export>下载 SVG</button>
       <a href="${solo?'#lesson/'+id:jump(id,n)}">${solo?'进入第 '+num3(id)+' 课':'单独打开'} ↗</a>
     </div>
     <h3 class="live-heading">${esc(d.title)}</h3><div class="archbody"></div>
     <div class="maplinks"><b>本章总览</b>${cross.map(([g,i])=>`<a href="#atlas/${x.ch}/${i+1}">${flowData[x.ch+"/"+(i+1)]?"▶ 演示 · ":""}${esc(g.title)} ↗</a>`).join('')}</div>
   </section>`
   if(!solo)host.querySelectorAll('[data-map]').forEach(btn=>btn.onclick=e=>{
     if(e.ctrlKey||e.metaKey||e.shiftKey)return
     e.preventDefault();mount(x,+btn.dataset.map,false)
     host.querySelector('[aria-current=true]').focus({preventScroll:true})
   })
   atlasUI.bind(host,d,`算法图-${num3(id)}-${n}.svg`)
 }
 function chapter(host,d){
   const gs=figs.filter(g=>g.id>=d.lo&&g.id<=d.hi)
   const list=gs.map(g=>`<a href="${jump(g.id,g.n)}">${num3(g.id)} · ${esc(g.title)}</a>`).join('')
   host.querySelector('.archbody').insertAdjacentHTML('afterend',`<details class="maplinks"><summary>按算法查看本图相关课程 · ${gs.length} 张</summary><div>${list}</div></details>`)
   if(d.chapterKey==='21/1')host.querySelector('.archtools').insertAdjacentHTML('beforeend','<a download href="transformer.py">原版训练程序 ↓</a>')
 }


 function bind(body,d,select){
   const refs=traces(d),note=body.querySelector('.archinfo'),chapter=!d.id
   let lastPart=-1,current=0
   const pane=document.createElement('div')
   pane.className='codemap'
   body.append(pane)
   if(!chapter)body.classList.add('mapped')
   function choose(k){
     lastPart=k
     const {id,ref,rows}=refs[current].find(m=>m.k===k)
     const text=lines(id,k)
     const ids=text.map((_,j)=>refs.flatMap((ms,i)=>ms.some(m=>m.k===k&&m.id===id&&m.rows.includes(j+1))?[i]:[]))
     const tab=refs[current].map(m=>`<button data-part="${m.k}" aria-pressed="${m.k===k}">${kinds[m.k]} <b>${m.ref}</b></button>`).join('')
     const location=k===5?flowData[id].name+'.py':k===4?'transformer.py':`第 ${num3(id)} 课`
     const rowsHTML=text.map((s,i)=>{
       const hit=rows.includes(i+1),active=ids[i].length>0
       const numbered=`<span class="ln">${i+1}</span><code>${highlight(s)||' '}</code>`
       if(!active)return `<div class="cm-line">${numbered}</div>`
       const names=ids[i].map(j=>d.notes[j][1].replaceAll('\n',' · ')).join('、')
       return `<button class="cm-line ${hit?'chosen':''}" data-row="${i}" title="定位 · ${esc(names)}" aria-label="第 ${i+1} 行 · ${esc(names)}">${numbered}</button>`
     }).join('')
     const related=[...new Set(rows.flatMap(n=>ids[n-1]))].filter(n=>n!==current)
     pane.innerHTML=`<div class="cm-tabs">${tab}</div>
      <div class="cm-top"><span>${location} · ${esc(d.notes[current][1].replaceAll('\n',' · '))} · 高亮第 ${ref} 行</span><button data-copy>复制整段</button></div>
      <div class="cm-source" tabindex="0">${rowsHTML}</div>
      <div class="cm-guide">点行号反查模块${related.length?'，同一行还涉及'+related.map(j=>`<button data-pick="${j}">${esc(d.notes[j][1].replaceAll('\n',' · '))}</button>`).join(''):''}</div>`
     pane.querySelector('[data-copy]').onclick=()=>copy(src(id,k))
     pane.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>{choose(Number(b.dataset.part));pane.querySelector('[aria-pressed=true]').focus({preventScroll:true})})
     pane.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>select(+b.dataset.pick,true))
     pane.querySelectorAll('[data-row]').forEach(b=>b.onclick=()=>{
       const list=ids[+b.dataset.row]
       const pos=list.indexOf(current)
       select(list[(pos+1)%list.length],true)
       pane.querySelector(`[data-row="${b.dataset.row}"]`)?.focus({preventScroll:true})
     })
     const target=pane.querySelector('.chosen'),view=pane.querySelector('.cm-source')
     if(target)view.scrollTop=target.offsetTop-26
   }
   return n=>{
     current=n
     const ms=refs[n]
     if(!chapter){
       const snippets=ms.map(({k,ref,id,rows})=>{
         const t=lines(id,k)
         const excerpt=rows.map(j=>t[j-1].trim()).filter(s=>s&&!s.startsWith('#'))
         const important=excerpt.length<=2?excerpt.join('\n'):excerpt.find(s=>s.includes(' = ')||s.startsWith('return '))||excerpt[0]
         return `<button data-jump="${k}"><span>${kinds[k]} · ${ref}</span><code>${esc(important||t[rows[0]-1].trim())}</code></button>`
       }).join('')
       note.insertAdjacentHTML('beforeend',`<div class="quick-cm">${snippets}</div>`)
       note.querySelectorAll('[data-jump]').forEach(el=>el.onclick=()=>{
         choose(+el.dataset.jump)
         pane.scrollIntoView({block:'nearest'})
       })
     }else{
       const {k,id,rows,ref}=ms[0]
       const t=lines(id,k)
       const excerpt=rows.map(j=>t[j-1])
       const left=Math.min(...excerpt.filter(s=>s.trim()).map(s=>s.length-s.trimStart().length))
       const label=k===5?flowData[id].name+'.py':k===4?'transformer.py':`第 ${num3(id)} 课 · ${kinds[k]}`
       note.insertAdjacentHTML('beforeend',`<div class="cm-sample"><b>${label} · ${ref}</b><pre>${esc(excerpt.map(l=>l.slice(left)).join('\n'))}</pre><button data-see>查看上下文 ↓</button></div>`)
       note.querySelector('[data-see]').onclick=()=>pane.scrollIntoView({block:'nearest'})
     }
     choose(ms.some(v=>v.k===lastPart)?lastPart:ms[0].k)
   }
 }
 async function cells(x){
   return Promise.all(groups[x.id].map(async g=>{
     const key='map-'+x.id+'-'+g.n+'.png'
     const uri=URL.createObjectURL(new Blob([g.svg],{type:'image/svg+xml'}))
     const im=new Image(),canvas=document.createElement('canvas')
     try{
       im.src=uri;await im.decode();canvas.width=2*im.naturalWidth;canvas.height=2*im.naturalHeight
       canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height)
     }finally{URL.revokeObjectURL(uri)}
     const text=g.notes.map(([j,name,why,m])=>{
       const readings=m.flatMap((ref,k)=>ref?[kinds[k]+'  '+ref+'\n'+split(ref).map(n=>String(n).padStart(2)+'  '+lines(x.id,k)[n-1]).join('\n')]:[])
       return '**'+j+' · '+esc(name)+'**　'+esc(why)+'\n\n```text\n'+readings.join('\n\n')+'\n```'
     })
     const source=['## 结构图 · '+g.title,'![算法结构图](attachment:'+key+')','[打开交互图]('+location.href.split('#')[0]+jump(x.id,g.n)+')','<details><summary>逐模块解读和源码行号</summary>',...text,'</details>'].join('\n\n')
     return {cell_type:'markdown',metadata:{},source,attachments:{[key]:{'image/png':canvas.toDataURL('image/png').split(',')[1]}}}
   }))
 }
 return {addIndex,page,mount,bind,chapter,cells,size}
})()
