/* A device keeps its own note version. Per-field clocks and a conditional write merge offline changes. */
const deviceSync=(()=>{
 const site='https://dxc28591-create.github.io/luxldzgj/'
 const url='https://pixel-classroom-python.dxc28591.chatgpt.site/v1'
 const ready=location.origin===new URL(site).origin && location.pathname.startsWith('/luxldzgj/')
 const levels=['练习中','需要复习','能独立写 A','能独立写 A 并读懂、改写 B']
 const text=new TextEncoder(), dec=new TextDecoder()
 let paired,db,changing=false,busy=false,delay,again=false,msg='',code=''
 const encode=b=>{
   let s='',v=new Uint8Array(b)
   for(let i=0;i<v.length;i+=8192)s+=String.fromCharCode(...v.subarray(i,i+8192))
   return btoa(s).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
 }
 const decode=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),x=>x.charCodeAt())
 const random=n=>crypto.getRandomValues(new Uint8Array(n))
 const newid=()=>encode(random(9))
 const aes=b=>crypto.subtle.importKey('raw',b,{name:'AES-GCM'},false,['encrypt','decrypt'])
 const decrypt=(key,b,aad='pixel-classroom/1')=>{
   const data=decode(b)
   return crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12),additionalData:text.encode(aad)},key,data.slice(12))
 }
 async function seal(data){
   let iv=random(12)
   const body=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:text.encode('pixel-classroom/1')},paired.key,text.encode(JSON.stringify(data)))
   const sealed=new Uint8Array(12+body.byteLength)
   sealed.set(iv);sealed.set(new Uint8Array(body),12)
   return encode(sealed)
 }
 function keyStore(action,entry){
   return new Promise((resolve,reject)=>{
     const tx=db.transaction('pair','readwrite')
     const store=tx.objectStore('pair')
     let q=action==='set'?store.put(entry,'active'):action==='get'?store.get('active'):store.delete('active')
     tx.oncomplete=()=>resolve(q.result);tx.onabort=()=>reject(tx.error)
   })
 }
 function initDB(){
   return new Promise((resolve,reject)=>{
     const open=indexedDB.open('pixel-classroom.devices',1)
     open.onupgradeneeded=()=>open.result.createObjectStore('pair')
     open.onsuccess=()=>{db=open.result;resolve()}
     open.onerror=()=>reject(open.error)
   })
 }
 async function api(action,params={},token=paired.token){
    const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),16000)
    try{
      const r=await fetch(url,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({action,token,...params}),credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',signal:abort.signal})
      if(r.status===409)return null
      if(r.status===403)throw Error('denied')
      if(r.status===413)throw Error('size')
      if(!r.ok)throw Error('offline')
      return await r.json()
    }finally{clearTimeout(timer)}
 }
 function valid(id){return /^(?:[1-9]\d?|[12]\d\d|300|J(?:0[1-9]|10))$/.test(String(id))}
 const idVal=s=>String(s).startsWith('J')?s:Number(s)
 const newer=(a,b)=>!b||a[0]>b[0]||a[0]===b[0]&&a[1]>b[1]
 const getRows=id=>Object.entries(state.journal||{}).filter(([k,v])=>k.startsWith('note:'+id+':')&&v[2].trim()).sort((a,b)=>b[1][0]-a[1][0]||b[1][1].localeCompare(a[1][1]))
 function materialize(){
   const rows=state.journal||{},notes=new Set()
   state.done=[];state.saved=[];state.levels={}
   for(const [k,[,,v]] of Object.entries(rows)){
     let [type,num]=k.split(':')
     if(k==='last'&&valid(v))state.last=idVal(v)
     if(!valid(num))continue
     if((type==='done'||type==='saved')&&v)state[type].push(idVal(num))
     if(type==='level')state.levels[num]=v
     if(type==='note')notes.add(num)
   }
   for(const n of notes)state.notes[n]=getRows(n)[0]?.[1][2]||''
 }
 function put(k,v,stamp=Date.now()){
   state.journal??={}
   if(state.journal[k]?.[2]===v&&k!=='last')return
   state.journal[k]=[Math.max(stamp,(state.journal[k]?.[0]||0)+1),newid(),v]
 }
 function migrate(){
   state.device??='web'+newid()
   if(state.journal)return
   state.journal={}
   for(let key of ['saved','done'])for(const n of state[key])if(valid(n))put(key+':'+n,true,1)
   if(state.last&&valid(state.last))put('last',String(state.last),1)
   for(const [n,v] of Object.entries(state.notes))if(v.trim()&&valid(n))put('note:'+n+':'+state.device,v)
   for(const [n,v] of Object.entries(state.levels||{}))if(valid(n))put('level:'+n,v,1)
   save()
 }
 function combine(remote){
   let dirty=false
   for(const [k,v] of Object.entries(remote)){
     let [type,num,device]=k.split(':')
     if(!Array.isArray(v)||v.length!==3||typeof v[0]!=='number'||typeof v[1]!=='string'||!(
        (k==='last'&&typeof v[2]==='string'&&valid(v[2]))||(valid(num)&&(
        (['done','saved'].includes(type)&&typeof v[2]==='boolean')||
        (type==='level'&&levels.includes(v[2]))||
        (type==='note'&&/^[\w-]{2,40}$/.test(device)&&typeof v[2]==='string')))))throw Error('format')
     if(newer(v,state.journal[k])){state.journal[k]=v;dirty=true}
   }
   if(dirty){materialize();save()}
   return dirty
 }
 function status(value){
   msg=value
   document.querySelectorAll('[data-cloud]').forEach(el=>el.textContent=msg||'本机保存')
 }
 function refreshUI(){
   if(current){
     const note=$('#notes'),before=$('#variants')
     if(note&&document.activeElement!==note)note.value=state.notes[current.id]||''
     if(before)before.innerHTML=variants(current.id)
     if($('#level')&&document.activeElement!==$('#level'))$('#level').value=state.levels?.[current.id]||levels[0]
     if($('.note .buttons'))$('.note .buttons').innerHTML=controls(current.id)
   }else if(['','home','mine','courses'].includes(location.hash.slice(1).split('/')[0])){
     let y=window.scrollY
     if(location.hash.startsWith('#courses')){
       document.querySelectorAll('.lesson').forEach(a=>{
         const id=idVal(a.hash.split('/')[1])
         if(getItem(id))a.outerHTML=lessonRow(getItem(id))
       })
     }else{render();window.scrollTo(0,y)}
   }
   status(msg)
 }
 function schedule(wait=850){
    if(!paired)return
    clearTimeout(delay)
    delay=setTimeout(sync,wait)
 }
 function change(k,v){
   if(!ready)return
   migrate()
   if(k==='last')v=String(v)
   if(k.startsWith('note:'))k+=':'+state.device
   put(k,v);save()
   if(paired){
     if(k.startsWith('note:')&&$('#variants'))$('#variants').innerHTML=variants(k.split(':')[1])
     status('有更新，等待同步');schedule()
   }
 }
 function notifyPair(){
   try{localStorage.setItem('pixel.pair.event',newid())}catch{}
 }
 function unlink(){
   clearTimeout(delay)
   paired=undefined;again=false;code=''
   status('已解除配对')
   if(location.hash==='#mine')render()
   else if($('#variants'))$('#variants').replaceChildren()
 }
 async function sync(){
   if(!paired)return
   if(busy){again=true;return}
   busy=true
   status('正在同步…')
   try{
     const session=paired
     if((await keyStore('get'))?.token!==session.token){unlink();return}
     for(let tries=0;tries<4;tries++){
       const r=await api('get')
       const other=r.blob?JSON.parse(dec.decode(await decrypt(paired.key,r.blob))):{}
       if(paired!==session)return
       if(combine(other))refreshUI()
       const pending=Object.keys(state.journal).some(k=>newer(state.journal[k],other[k]))
       if(pending && !(await api('put',{rev:r.rev,blob:await seal(state.journal)})))continue
       if(paired!==session)return
       status('已加密同步 · '+new Date().toLocaleTimeString('zh-CN',{hour12:false}))
       return
     }
     throw Error('busy')
   }catch(e){
     if(!paired)return
     status(e.message==='size'?'笔记超过同步容量，请缩短长笔记':e.message==='denied'?'设备凭据失效，请重新配对':e.name==='OperationError'?'无法解密，已停止写入云端':'同步未完成 · 已留在本机，联网后重试')
   }finally{
     busy=false
     if(again){again=false;schedule(200)}
   }
 }
 async function link(){
   if(changing||paired)return
   changing=true
   try{
     let s=($('#paircode')?.value||code).trim()
     if(!/^[A-Za-z0-9_-]{22}$/.test(s)||encode(decode(s))!==s)throw Error('denied')
     status('正在确认配对…')
     if(!db)await initDB()
     const invite=decode(s),proof=encode(await crypto.subtle.digest('SHA-256',invite))
     const result=await api('redeem',{},proof)
     let secret=new Uint8Array(await decrypt(await aes(invite),result.blob,'pixel-link/1'))
     if(secret.length!==64)throw Error('denied')
     const credentials={token:encode(secret.slice(0,32)),key:await aes(secret.slice(32))}
     await keyStore('set',credentials)
     paired=credentials;code='';notifyPair()
     migrate()
     render();await sync()
   }catch(e){
     if(code){code='';render()}
     status(e.message==='denied'?'配对码有误、已过期或已使用，请在电脑上重新生成。':'配对未完成。请检查网络和浏览器存储权限，然后重新生成配对码。')
   }finally{changing=false}
 }
 function panel(){
   const intro=`<h2>设备同步</h2><p>这是站主的个人学习空间。请在自己的电脑上打开「编程学习」，选择「设备同步 → 新设备配对 → 生成配对码」。手机可直接扫码，也可以在此手动输入。其他访客的进度保存在本机。</p>`
   if(!ready)return `<section class="cloudpanel">${intro}<a class="btn primary" href="${site}#mine">前往在线版配对</a><p>离线副本保留独立记录。需要同步时使用在线版或桌面启动器。</p></section>`
   return `<section class="cloudpanel">${paired?'<h2>已配对设备</h2><p>课号、完成、收藏、自评和文字笔记已开启端到端加密同步。不同设备的笔记会分别保留。</p>':intro}
   <div class="buttons">${paired?`<button class="btn primary" data-sync="now">立即同步</button><button class="btn alt" data-sync="disconnect">在此设备解除配对</button>`:`${code?'<strong>已收到扫码邀请</strong>':'<input type="password" id="paircode" aria-label="一次性配对码" autocomplete="off" placeholder="一次性配对码" maxlength="22" spellcheck="false">'}<button class="btn primary" data-sync="link">确认配对</button>`}
   <span role="status" data-cloud>${esc(msg||'尚未配对')}</span></div>
   <small>配对码 5 分钟有效，只能使用一次。仅配对后合并本机已有进度与文字笔记。代码格和作答文件留在本地，请勿在笔记里填写密钥或工作资料。</small></section>`
 }
 function variants(id){
   if(!paired)return ''
   let all=getRows(id)
   if(!all.length)return ''
   return `<details class="versions"><summary>查看各设备的笔记 · ${all.length} 份</summary>${all.map(([k,[ts,,v]])=>`<div><b>${k.endsWith(':pc')?'桌面小结':k.endsWith(':'+state.device)?'本浏览器':'其他浏览器'} · ${new Date(ts).toLocaleString('zh-CN')}</b><p>${esc(v)}</p></div>`).join('')}</details>`
 }
 function noteFields(id){
    return `<div class="assessment"><label for="level">本课自评</label><select id="level">${levels.map(v=>`<option ${state.levels?.[id]===v?'selected':''}>${v}</option>`).join('')}</select><a href="#mine" data-cloud>${esc(msg||'保存在本机 · 配对设备')}</a></div><div id="variants">${variants(id)}</div>`
 }
 function checkURL(){
   if(!ready||!location.hash.startsWith('#pair='))return
   code=location.hash.slice(6)
   history.replaceState(null,'',location.pathname+'#mine')
 }
 checkURL()
 window.addEventListener('hashchange',checkURL)
 document.addEventListener('click',async e=>{
   let act=e.target.closest('[data-sync]')?.dataset.sync
   if(act==='now')await sync()
   if(act==='link')await link()
   if(act==='disconnect'){
     if(busy)return toast('请稍候，正在合并更新')
     if(!confirm('停止本浏览器的同步并移除配对凭据？已下载的笔记会继续保存在本机，云端档案和其他设备不受影响。'))return
     await keyStore('delete');unlink();notifyPair()
   }
 })
 async function init(){
   if(!ready)return
   try{migrate();await initDB();paired=await keyStore('get')
     if(paired){code='';if(location.hash==='#mine')render();await sync()}
   }catch{status('无法打开设备存储，请使用允许本地存储的浏览器。')}
 }
 if(ready){
   setInterval(()=>{if(!document.hidden&&!busy)sync()},45000)
   window.addEventListener('online',()=>schedule(100))
   document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule(100);else if(paired&&!busy&&msg.startsWith('有更新'))sync()})
   window.addEventListener('storage',async e=>{
     if(e.key==='pixel.pair.event'&&db){
       const creds=await keyStore('get')
       if(!creds){unlink();return}
       paired=creds;code=''
       if(location.hash==='#mine')render()
       await sync()
     }
     if(e.key==='pixel.study.1'&&e.newValue){
       try{const other=JSON.parse(e.newValue);if(other.journal&&combine(other.journal))refreshUI()}catch{}
     }
   })
 }
 return {change,panel,noteFields,init,levels}
})()

