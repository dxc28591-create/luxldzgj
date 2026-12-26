'use strict'
const atlasUI=(()=>{
 const all=Object.entries(architecture)
 const total=all.reduce((n,[,diagrams])=>n+diagrams.length,0)
 const link=(ch,k=0)=>'#atlas/'+ch+'/'+(k+1)
 function pick(ch,id){
   const diagrams=architecture[ch]
   const exact=diagrams.map((d,i)=>[i,d]).filter(([,d])=>d.lo<=id&&id<=d.hi)
   return exact.sort(([,a],[,b])=>(a.hi-a.lo)-(b.hi-b.lo))[0]?.[0]??0
 }
 function directory(){
   main.innerHTML=`<div class="atlas-intro"><div><h1>算法结构图</h1>
   <p class="lead">300 课 · ${codeReader.size} 张可编辑、可重算的逐课图 · ${total} 张章节总览。点模块读代码，点行号找模块。</p></div>
   <div class="buttons"><a class="btn primary" href="#flows">${icon("play")}章节演示 · 106 题</a><a href="architecture.zip" download class="btn alt">${icon('download')}章节图包</a><a href="algorithms.zip" download class="btn alt">${icon("download")}算法图与代码</a><a href="${link(21)}" class="btn primary">${icon('grid')}读懂 Transformer</a></div></div>
   <input type="search" id="atlasQuery" placeholder="输入章号、三位课号或算法名，如 21、220、U-Net" aria-label="按章号或算法名查图">
   <p id="atlasEmpty" hidden>没有匹配的结构图，请更换关键词。</p>
   <div class="atlasgrid">${all.map(([ch,diagrams])=>`<section>
   <a href="${link(ch)}"><div class="atlasposter">${diagrams[0].svg}</div>
   <h2><span>${num(ch)}</span>${esc(chapters[ch-1].title)}</h2></a>
   ${diagrams.map((d,k)=>`<a class="atlasitem" href="${link(ch,k)}">${esc(d.title)}<span>${flowData[ch+"/"+(k+1)]?"▶ 回放":"↗"}</span></a>`).join('')}</section>`).join('')}</div>`
   codeReader.addIndex(main)
 }
 function route(id){
   let ch=Number(id),k=Number(location.hash.split('/')[2]||1)-1
   if(!architecture[ch]?.[k])return directory()
   const c=chapters[ch-1]
   main.innerHTML=`<article class="atlaspage">
    <div class="crumb"><a href="#atlas">全部结构图</a>　/　第 ${num(ch)} 章　${esc(c.title)}</div>
    <h1>算法结构图</h1><div id="diagramHost"></div>
    <div class="pages"><a href="${ch>1?link(ch-1):'#atlas'}">${ch>1?'上一章':'结构图目录'}</a><a href="#atlas">全部 ${codeReader.size+total} 张图</a><a href="${ch<28?link(ch+1):'#atlas'}">${ch<28?'下一章':'结构图目录'}</a></div></article>`
   mount($('#diagramHost'),ch,k,true)
 }
 function intro(ch){
   const drawings=architecture[ch]
   return `<a class="chaptermap" href="${link(ch)}"><div class="miniposter">${drawings[0].svg}</div><div><strong>本章结构图 · ${drawings.length} 张</strong><span>${esc(drawings[0].title)}</span></div><b>查看 ↗</b></a>`
 }
 function mount(host,ch,k,solo=false){
   const ds=architecture[ch], d={...ds[k],chapterKey:ch+'/'+(k+1)}
   host.innerHTML=`<section class="archpanel">
     <div class="archbar"><a href="#atlas">${icon('grid')}第 ${num(ch)} 章 · 结构图</a>
      ${ds.length>1?`<select aria-label="切换本章结构图">${ds.map((f,n)=>`<option value="${n}" ${n===k?'selected':''}>${n+1} / ${ds.length}　${esc(f.title)}</option>`).join('')}</select>`:''}</div>
     <h2>${esc(d.title)}</h2><p class="archlead">${esc(d.lead)}</p>
     <div class="archtools"><button data-expand>放大阅读</button><button data-export>下载 SVG</button>
      ${solo?'':`<a href="${link(ch,k)}">单独打开 ↗</a>`}
      ${flowData[d.chapterKey]?'<a href="#flows">全部算法演示 ↗</a>':''}
      <a class="archlesson" href="#lesson/${d.lo}">关联课 ${num(d.lo)}${d.hi===d.lo?'':'–'+num(d.hi)}</a>
     </div>
     <div class="archbody"></div>
     <details class="archchallenge"><summary><b>读图自测</b>${esc(d.quiz[0])}</summary><p>${esc(d.quiz[1])}</p></details>
     ${d.sources.length?`<div class="archrefs">原文对照　${d.sources.map(([t,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(t)} ↗</a>`).join('　')}</div>`:''}
   </section>`
   const sel=host.querySelector('.archbar select')
   if(sel)sel.onchange=()=>{
     if(solo) location.hash=link(ch,+sel.value)
     else {mount(host,ch,+sel.value);host.querySelector('select').focus({preventScroll:true})}
   }
   codeReader.chapter(host,d)
   bind(host,d,'结构图-'+num(ch)+'-'+num(k+1)+'.svg')
 }
 function bind(host,d,filename){
   host.querySelector('[data-export]').onclick=()=>download(new Blob([d.svg],{type:'image/svg+xml;charset=utf-8'}),filename)
   const body=host.querySelector('.archbody')
   let reader=explore(body,d)
   if(d.id||flowData[d.chapterKey])liveLab.mount(body,d,()=>reader.pause?.(),(run,auto)=>{
     reader.pause?.()
     d.run=run
     body.querySelector('.codemap')?.remove()
     reader=explore(body,d)
     if(auto&&run?.events.length>1)body.querySelector('[data-play]').click()
   })
   host.querySelector('[data-expand]').onclick=()=>{
     reader.pause?.()
     const dlg=document.createElement('dialog')
     dlg.className='archdialog'
     dlg.setAttribute('aria-label',d.title)
     dlg.innerHTML=`<div class="archbar"><b>${esc(d.title)}</b><button class="btn alt">关闭</button></div><div class="archbody"></div>`
     document.body.appendChild(dlg)
     dlg.querySelector('button').onclick=()=>dlg.close()
     dlg.showModal()
     const full=explore(dlg.querySelector('.archbody'),d,reader.get(),true)
     const close=()=>dlg.close()
     dlg.onclose=()=>{reader.jump(full.get());window.removeEventListener('hashchange',close);dlg.remove()}
     window.addEventListener('hashchange',close)
   }
 }
 function explore(body,d,start=0,full=false){
   if(d.run||flowData[d.chapterKey])return flowPlayer.explore(body,d,start,full)
   body.classList.remove("flow-mode")
   body.innerHTML=`<div class="archcanvas">${d.svg}</div>
     <div class="inspector"><div class="stephint">点击图中模块，或按顺序读图</div>
     <div class="archsteps"><button aria-label="上一个模块">←</button><output></output><button aria-label="下一个模块">→</button></div>
     <div class="archinfo" aria-live="polite"></div></div>`
   const pane=body.querySelector('.archcanvas'),note=body.querySelector('.archinfo')
   const nodes=[...pane.querySelectorAll('[data-node]')],edges=[...pane.querySelectorAll('[data-edge]')]
   const [back,next]=body.querySelectorAll('.archsteps button')
   let current=start
   const sync=codeReader.bind(body,d,display)
   function display(n,follow=false){
     current=n
     const [key,name,detail]=d.notes[n]
     body.querySelector('output').textContent=num(n+1)+' / '+num(nodes.length)
     back.disabled=n===0
     next.disabled=n===nodes.length-1
     note.innerHTML=`<h3>${esc(name.replaceAll('\n',' · '))}</h3><p>${esc(detail)}</p>`
     sync(n)
     nodes.forEach((g,i)=>g.setAttribute('aria-pressed',i===n?'true':'false'))
     edges.forEach(e=>e.classList.toggle('lit',e.dataset.edge.split(' ').includes(key)))
     if(full&&follow){
       const r=nodes[n].getBoundingClientRect(),bounds=pane.getBoundingClientRect()
       if(r.x<bounds.left||r.right>bounds.right||r.y<bounds.top||r.bottom>bounds.bottom)
         pane.scrollBy({left:r.x+r.width/2-bounds.x-bounds.width/2,top:r.y+r.height/2-bounds.y-bounds.height/2})
     }
   }
   nodes.forEach((g,i)=>{
     g.setAttribute('role','button');g.setAttribute('tabindex','0')
     g.onclick=()=>display(i)
     g.onkeydown=e=>{
       if(e.key==='Enter'||e.key===' '){e.preventDefault();display(i)}
     }
   })
   back.onclick=()=>display(current-1,true)
   next.onclick=()=>display(current+1,true)
   display(start,true)
   return {get:()=>current,jump:display}
 }
 function attach(x){
   if(!x.after)return codeReader.mount(x)
   const id=x.after||x.id,ch=lessons[id-1].ch
   mount($('#diagramHost'),ch,pick(ch,id))
 }
 async function cell(x){
   const chosen=pick(x.ch,x.id)
   const d=architecture[x.ch][chosen]
   const image=new Image()
   const blob=URL.createObjectURL(new Blob([d.svg],{type:'image/svg+xml'}))
   const canvas=document.createElement('canvas')
   try{
     image.src=blob;await image.decode()
     canvas.width=image.naturalWidth*2;canvas.height=image.naturalHeight*2
     canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height)
   }finally{URL.revokeObjectURL(blob)}
   const text=['## 本章结构图 · '+d.title,d.lead,'[查看本章图的代码对照]('+location.origin+location.pathname+link(x.ch,chosen)+')','![算法结构图](attachment:architecture.png)',
     '<details><summary>逐模块解读</summary>\n\n'+d.notes.map(([,n,t],i)=>(i+1)+'. **'+esc(n.replaceAll('\n',' · '))+'**　'+esc(t)).join('\n\n')+'\n\n</details>',
     '**读图自测**　'+esc(d.quiz[0]),'<details><summary>核对答案</summary>\n\n'+esc(d.quiz[1])+'\n\n</details>',
     ...d.sources.map(([t,u])=>'['+t+']('+u+')')]
   return {cell_type:'markdown',metadata:{},source:text.join('\n\n'),attachments:{'architecture.png':{'image/png':canvas.toDataURL('image/png').split(',')[1]}}}
 }
 return {intro,route,attach,cell,bind}
})()
