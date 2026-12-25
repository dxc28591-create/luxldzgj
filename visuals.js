'use strict'
const pixelFrames={}, bundles=new Map()
function getFrames(id){
 const n=guides[id].bundle
 if(!bundles.has(n)){
   bundles.set(n,new Promise((resolve,reject)=>{
     const script=document.createElement('script')
     script.src='frames-'+n+'.js'
     script.onload=resolve
     script.onerror=()=>{bundles.delete(n);script.remove();reject(new Error('frames'))}
     document.head.append(script)
   }))
 }
 return bundles.get(n).then(()=>pixelFrames[id])
}
function guideView(id){
 const g=guides[id],s=g.steps
 return `<section class="walk"><div class="walktitle"><b>${icon('grid')}三步图解</b><h2>${esc(s[0])}</h2></div>
 <div class="flow">${[1,3,5].map((k,i)=>`<div class="part"><div><b>0${i+1}</b>${esc(s[k])}</div><pre>${esc(s[k+1])}</pre></div>`).join('')}</div>
 <p class="reason"><strong>读图</strong>${esc(s[7])}</p>
 <details class="think"><summary><span>想一想</span> ${esc(s[8])}</summary><p>${esc(s[9])}</p></details>
 </section>${g.bundle?'<div id="figures"></div>':''}`
}
function zoomImage(image,caption){
 const panel=document.createElement('dialog')
 panel.className='imageviewer'
 panel.setAttribute('aria-label','查看实验原图')
 panel.innerHTML=`<div><span>可左右滑动查看细节</span><button class="btn alt">关闭大图</button></div><section><img src="${image.src}" alt="${esc(image.alt)}"></section><p>${esc(caption)}</p>`
 document.body.append(panel)
 panel.onclose=()=>panel.remove()
 panel.querySelector('button').onclick=()=>panel.close()
 panel.onclick=e=>{if(e.target===panel)panel.close()}
 panel.showModal()
}
async function illustrate(x){
 if(x.after)return
 const figures=$('#figures'),caption=guides[x.id].caption,traceBox=$('#runtrace')
 if(caption)figures.textContent='正在载入实验图…'
 try{
   const data=await getFrames(x.id)
   if(!figures.isConnected)return
   if(data.images.length){
     figures.innerHTML=`<figure class="plot"><div><strong>实验结果</strong><span>点图放大</span></div>${data.images.map((img,i)=>`<button type="button" aria-label="放大第 ${i+1} 张实验图"><img src="data:image/webp;base64,${img}" alt="${esc(x.title)} · 实验结果 ${i+1}"></button>`).join('')}<figcaption>${esc(caption)}</figcaption></figure>`
     figures.querySelectorAll('button').forEach(b=>b.onclick=()=>zoomImage(b.firstChild,caption))
   }
   if(data.trace.length)stepViewer(x,data.trace,traceBox)
 }catch{
   figures.innerHTML='<button class="btn alt">实验数据未加载，点击重试</button>'
   figures.firstChild.onclick=()=>{figures.innerHTML='';illustrate(x)}
 }
}
function stepViewer(x,frames,box){
 const last=frames.length-1
 box.innerHTML=`<h3>跟着 A 版走一遍</h3><p>用第一组输入逐步执行。紫色行是下一步要执行的代码，绿色标出刚改变的值。先猜一猜，再点下一步。</p>
 <div class="debugger"><div class="stepbar"><button class="btn alt" data-first>重来</button><button class="btn alt" data-prev>上一步</button><button class="btn primary" data-next>下一步</button><output aria-live="polite"></output></div>
 <input aria-label="执行进度" type="range" value="0" min="0" max="${last}" step="1">
 <div class="tracebody"><pre aria-label="逐行执行">${x.a.split('\n').map((line,i)=>`<span class="tline"><i>${i+1}</i>${highlight(line)}</span>`).join('')}</pre>
 <div class="variables"></div></div></div>`
 const slider=box.querySelector('input'),out=box.querySelector('output'),rows=box.querySelectorAll('.tline'),values=box.querySelector('.variables')
 const first=box.querySelector('[data-first]'),prev=box.querySelector('[data-prev]'),next=box.querySelector('[data-next]')
 let pos=0
 function display(n){
   pos=n
   slider.value=n
   first.disabled=prev.disabled=n===0;next.disabled=n===last
   const [line,vars]=frames[n],old=frames[n-1]?.[1]||{}
   out.value=`${n} / ${last} · ${line?'待执行第 '+line+' 行':'执行结束'}`
   rows.forEach((r,i)=>r.classList.toggle('active',line===i+1))
   const here=rows[line-1],pane=rows[0].parentNode
   if(here && (here.offsetTop<pane.scrollTop||here.offsetTop+here.offsetHeight>pane.scrollTop+pane.clientHeight))
     pane.scrollTop=here.offsetTop-60
   const pairs=Object.entries(vars).sort(([k],[j])=>Number(j==='返回值')-Number(k==='返回值'))
   values.innerHTML=pairs.map(([k,v])=>{
     const changed=n>0 && v!==old[k]
     return `<div class="${changed?'changed':''}"><b>${esc(k)}</b>${changed && k in old?`<small>${esc(old[k])} → </small>`:''}<samp>${esc(v??'未展开')}</samp></div>`
   }).join('')||'<p>目前还没有可显示的变量。</p>'
   values.scrollTop=Math.max(0,(values.querySelector('.changed')?.offsetTop||0)-15)
 }
 first.onclick=()=>display(0)
 prev.onclick=()=>display(pos-1)
 next.onclick=()=>display(pos+1)
 slider.oninput=()=>display(Number(slider.value))
 display(0)
}
async function visualCell(id){
 const g=guides[id],s=g.steps,cell={cell_type:'markdown',metadata:{},source:''}
 let notes=['## 三步图解 · '+s[0]]
 for(const k of [1,3,5])notes.push('**'+(k+1)/2+'　'+s[k]+'**\n\n'+s[k+1].split('\n').map(row=>'    '+row).join('\n'))
 notes.push('**读图**　'+s[7],'<details><summary>想一想　'+esc(s[8])+'</summary>\n\n'+s[9]+'\n\n</details>')
 if(g.caption){
   const {images}=await getFrames(id)
   cell.attachments={}
   for(const [n,img] of images.entries()){
     const el=new Image()
     el.src='data:image/webp;base64,'+img
     await el.decode()
     const canvas=document.createElement('canvas')
     canvas.width=el.naturalWidth;canvas.height=el.naturalHeight
     canvas.getContext('2d').drawImage(el,0,0)
     const name='experiment-'+n+'.png'
     cell.attachments[name]={'image/png':canvas.toDataURL('image/png').split(',')[1]}
     notes.push('![实验结果](attachment:'+name+')')
   }
   notes.push(g.caption)
 }
 cell.source=notes.join('\n\n')
 return cell
}
