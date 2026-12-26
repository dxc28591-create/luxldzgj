'use strict'
const $=s=>document.querySelector(s),main=$('main'), finder=$('#finder'),query=$('#query')
const icons={
  search:"M20 20l-5-5M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0",
  bookmark:"M6 4Q6 3 7 3H17Q18 3 18 4V21L12 17 6 21Z",
  book:"M12 6C10 4 6 4 2 4V18Q9 18 12 20Q15 18 22 18V4Q15 4 12 6V20",
  lab:"M9 3H15M10 3V10L4 19Q3 21 6 21H18Q21 21 20 19L14 10V3M8 14H16",
  grid:"M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z",
  box:"M12 2L3 7V17L12 22L21 17V7L12 2M3 7L12 12L21 7M12 12V22",
  play:"M6 4V20L20 12Z", check:"M4 12L9 17L20 6",
  copy:"M9 8H20V21H9ZM5 16H3V3H15V5",download:"M4 16V21H20V16M12 3V16M7 11L12 16L17 11",
  map:"M3 5L9 3L15 5L21 3V19L15 21L9 19L3 21ZM9 3V19M15 5V21",
  code:"M8 6L2 12L8 18M16 6L22 12L16 18M14 3L10 21",
  list:"M4 5H6M4 12H6M4 19H6M10 5H21M10 12H21M10 19H21"
}
function icon(n){return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${n==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[n]}"/></svg>`}
document.querySelectorAll('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i))
const stages=[
 [1,27,'编程与像素入门','变量、循环与第一张小图','#e9e3ff','#623bc6'],
 [28,99,'Python 核心与工程','函数、数据结构、SQL 与 API','#d2f4ed','#007969'],
 [100,165,'经典图像算法','图像数学、滤波、分割与配准','#ffedd0','#a55205'],
 [166,197,'机器学习基础','分类、神经网络与 PyTorch','#ffdfec','#bb3572'],
 [198,239,'深度学习与视觉','CNN、U-Net 与 Transformer','#dcecfe','#255bbe'],
 [240,275,'视频与三维视觉','光流、目标跟踪与三维重建','#e5f4cf','#426e12'],
 [276,299,'生成模型与推理','图像生成、扩散与模型优化','#ffe2d9','#b54025'],
 [300,300,'毕业设计','构建手写数字复核服务','#e6e4ff','#563fb8']
]
const num=n=>String(n).padStart(2,'0')
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const slug=id=>typeof id==='number'?'lesson/'+id:'project/'+id
const getItem=id=>lessons[id-1]||projects.find(p=>p.id===id)
let state={done:[],saved:[],notes:{},levels:{},last:0},temporary=false
try{Object.assign(state,JSON.parse(localStorage.getItem('pixel.study.1')||'{}'))}catch{temporary=true}
let toastTimer
function toast(t){$('#notice').textContent=t;$('#notice').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#notice').classList.remove('visible'),2600)}
function save(){try{localStorage.setItem('pixel.study.1',JSON.stringify(state))}catch{temporary=true}if(temporary)toast('浏览器未允许本地保存，记录仅在本次打开期间保留。')}
function badge(i){
const fill=stages[i][4],d='#302457',w='#fffef1'
const paths=[
`<path fill="#9871fc" d="M10 6h26v3h4v23h-4v3h-8v5h5v4H12v-4h6v-5H9v-3H6V9h4Z"/><path fill="#efeaff" d="M10 6h23v3h3v22h-3v4H10v-3H6V9h4Z"/><path fill="${d}" d="M11 11h20v16H11Z"/><path stroke="#77ffd4" d="M15 15l4 4-4 4m7-1h5"/>`,
`<path fill="#40c5b2" d="M14 6h18v4h3v13h-4v3H14v8H7v-3H4V18h4v-3h16v-2H14Z"/><path fill="#ffc44e" d="M34 42H16v-4h-3V26h4v-3h17v-9h7v3h3v13h-4v3H24v2h10Z"/><path stroke="white" stroke-width="3" d="M18 10h3m6 28h3"/>`,
`<path fill="#ff9762" d="M9 7h32v4h3v25h-3v4H9v-3H5V10h4Z"/><path fill="#fff2c6" d="M6 7h32v29H6Z"/><path fill="#89d7ff" d="M10 11h24v21H10Z"/><path fill="#22ac86" d="M10 26l7-7 7 7 4-4 6 6v4H10Z"/><path fill="#ffd555" stroke="none" d="M25 14h6v6h-6Z"/>`,
`<path fill="#f083ab" d="M12 10h23v3h5v6h3v11h-3v6h-7v4H15v-4H8v-6H5V18h4v-5h3Z"/><path fill="#fff8e8" d="M9 16h30v14H9Z"/><path fill="#292344" d="M14 20h4v6h-4Zm16 0h4v6h-4Z"/><path d="M24 10V6M19 35h10"/><path fill="#ffbc39" d="M21 2h6v5h-6Z"/>`,
`<path fill="#8fc5fa" d="M5 29l19-9 19 9-19 11Z"/><path fill="#fbc158" d="M5 22l19-9 19 9-19 11Z"/><path fill="#8f82f8" d="M5 15l19-9 19 9-19 11Z"/><path d="M15 11l18 9m0-9-18 9"/>`,
`<path fill="#fff5ca" d="M7 14L24 5l17 9v20l-17 9L7 34Z"/><path fill="#9ed572" d="M24 23l17-9v20l-17 9Z"/><path fill="#52b599" d="M7 14l17 9v20L7 34Z"/><path d="M15 10l18 9v19M7 24l17 9 17-9"/>`,
`<path fill="#fd965c" d="M4 25l15-5 5-16 5 16 14 5-14 5-5 15-5-15Z"/><path fill="#ffdd60" d="M31 11l6-2 2-6 2 6 6 2-6 2-2 6-2-6Z"/><path fill="#fff" d="M3 38l5-2 2-5 2 5 5 2-5 2-2 5-2-5Z"/>`,
`<path fill="#ffae3c" d="M8 6h32v5h5v11h-5v4h-7v4h-6v7h7v6H14v-6h7v-7h-6v-4H8v-4H3V11h5Z"/><path fill="#ffda70" d="M11 6h26v16h-4v5h-5v3h-8v-3h-5v-5h-4Z"/><path fill="white" d="M21 13h6v7h-6Z"/>`]
return `<svg viewBox="0 0 48 48" class="articon" aria-hidden="true" shape-rendering="crispEdges"><ellipse cx="24" cy="44" rx="18" ry="2" fill="${fill}" opacity=".16"/><g stroke="${d}" fill="${w}" stroke-width="1.65" stroke-linejoin="miter">${paths[i]}</g></svg>`
}
function heading(t,more='',href='courses'){return `<div class="sectiontitle"><h2>${t}</h2>${more?`<a href="#${href}">${more}${icon('list')}</a>`:''}</div>`}
function stage(i){
  let [a,b,t,s,bg,fg]=stages[i],k=state.done.filter(id=>id>=a&&id<=b).length
  return `<a class="stage" style="--tint:${bg};--tone:${fg}" href="#courses/${i+1}"><div class="stageart"><span>阶段 ${num(i+1)}</span>${badge(i)}</div>
  <h3>${t}</h3><p>${s}</p><div class="stagemeta">${icon('book')}${b-a+1} 节课<span>${a===b?'第 300 课':num(a)+' – '+num(b)}</span></div>${k?`<progress max="${b-a+1}" value="${k}"></progress>`:''}</a>`
}
const resumeText=id=>!id?'开始学习':typeof id==='number'?'继续第 '+num(id)+' 课':'继续项目 '+id
function home(){
 let id=state.last||1
 main.innerHTML=`<section class="hero"><canvas aria-hidden="true"></canvas><div class="copy">
 <h1>从零开始学 <em>Python</em><br>用代码读懂图像</h1>
 <div class="stats"><span>${icon('book')}300 节课程</span><span>${icon('grid')}28 个章节</span><span>${icon('box')}10 个实战项目</span></div>
 <div class="buttons"><a class="btn light" href="#${slug(id)}">${icon('play')}${resumeText(state.last)}</a><a class="btn glass" href="#lab">${icon('lab')}图像实验室</a><a class="btn glass" href="#flows">${icon("grid")}算法演示</a></div></div></section>
 ${heading('学习路线','浏览全部课程')}<div class="stages">${stages.map((s,i)=>stage(i)).join('')}</div>
 ${heading('项目实战','全部项目','projects')}<div class="projectgrid">${projects.slice(0,3).map(projectCard).join('')}</div>`
 paint($('.hero canvas'))
}
function lessonRow(x){
  return `<a href="#${slug(x.id)}" class="lesson"><span class="no">${num(x.id)}</span><span><b>${esc(x.title)}</b><small>${esc(x.aim||x.summary)}</small></span>${state.saved.includes(x.id)?icon('bookmark'):''}<span class="status ${state.done.includes(x.id)?'passed':''}">${state.done.includes(x.id)?icon('check')+'已完成':'学习'}</span></a>`
}
function courses(k){
  let pos=Number(k)||0,stage=stages[pos-1]
  let [lo,hi]=stage||[1,300]
  main.innerHTML=`<h1>全部课程</h1><p class="lead">按学习路线逐章练习，也可以按课号和算法名搜索。</p>
  <div class="catalog"><aside><a href="#courses" class="${!pos?'active':''}">全部章节</a>${stages.map((s,i)=>`<a class="${i+1===pos?'active':''}" href="#courses/${i+1}"><span style="color:${s[5]}">${num(i+1)}</span> ${s[2]}</a>`).join('')}<a href="#help">${icon('book')}学习指南</a></aside>
  <div>${chapters.map((c,i)=>c.start<lo||c.start>hi?'':`<details class="chapter" ${c.start===lo?'open':''}><summary>第 ${num(i+1)} 章　${c.title}<small>${num(c.start)} – ${num(c.end)}</small></summary><div class="intro"><b>先修</b>　${esc(c.pre)}<br><b>验收</b>　${esc(c.goal)}</div>${atlasUI.intro(i+1)}${lessons.slice(c.start-1,c.end).map(lessonRow).join('')}${projects.filter(x=>x.after>=c.start&&x.after<=c.end).map(x=>`<a class="linkrow" href="#project/${x.id}">${icon('box')}学完第 ${x.after} 课可做　${x.title}</a>`).join('')}</details>`).join('')}</div></div>`
}
function projectCard(p,i){
 const s=stages[(i+2)%8]
 return `<a href="#project/${p.id}" class="projectcard" style="--tone:${s[5]};--tint:${s[4]}"><div><b>${icon('box')} ${p.id}</b>学完第 ${p.after} 课后</div><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p></a>`
}
function projectList(){main.innerHTML=`<h1>项目实战</h1><p class="lead">按先修顺序完成十次委托。每个项目都能下载练习骨架和自动测试。</p><div class="projectgrid">${projects.map(projectCard).join('')}</div>`}

function highlight(code){
 return code.replace(/#[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b(?:def|yield|return|if|elif|raise|else|for|in|from|import|and|or|as|class|try|except|with|break|is|not|None|True|False|while|async|await|continue|lambda)\b|\b\d+(?:\.\d+)?\b|[&<>]/g,t=>{
 if(['&','<','>'].includes(t))return esc(t)
 return `<span class="${t[0]==='#'?'comment':/^\d/.test(t)?'number':/^['"]/.test(t)?'str':'keyword'}">${esc(t)}</span>`
 })
}
const code=(title,x)=>`<div class="code"><div><strong>${title}</strong><button data-action="copy">${icon('copy')}复制</button></div><pre><code>${highlight(x)}</code></pre></div>`
let current
function controls(id){
 return `<button class="btn alt" data-action="saved" aria-pressed="${state.saved.includes(id)}">${icon('bookmark')}${state.saved.includes(id)?'已收藏':'收藏'}</button>
 <button class="btn primary" data-action="done" aria-pressed="${state.done.includes(id)}">${icon('check')}${state.done.includes(id)?'已完成':'标记完成'}</button>`
}
const downloadLink=x=>x.after?`<a href="${x.id}.zip" download class="btn alt">${icon('download')}下载项目</a>`:`<button data-action="notebook" class="btn alt">${icon('download')}下载本课</button>`
function notepad(x){
 return `<div class="note"><label for="notes">我的笔记</label><span>输入时自动保存 · 只写课后小结</span><textarea id="notes" rows="4" placeholder="我会独立写什么？第一次出错在哪里？明天换什么输入再试一次？">${esc(state.notes[x.id]||'')}</textarea>${deviceSync.noteFields(x.id)}<div class="buttons">${controls(x.id)}</div></div>`
}
function show(x){
 if(!x)return home()
 current=x
 let project=!!x.after,ch=chapters[x.ch-1]
 state.last=x.id;save();deviceSync.change('last',String(x.id))
 let k=stages.findIndex(s=>s[1]>=x.id)+1
 const next=projects.find(p=>p.after===x.id)
 let content=project? guideView(x.id)+x.html : `<h2>先理解问题</h2>${x.text}
 ${guideView(x.id)}
 <h2>先猜结果，再看答案</h2><p>圆括号里按顺序列出函数的输入。一次算一组，展开核对。</p>
 ${x.tests.map(([a,b],j)=>`<details class="predict"><summary>第 ${j+1} 组　<code>${esc(a)}</code></summary><p>预期结果　<code>${esc(b)}</code></p></details>`).join('')}
 <h2>自己动手</h2><p>在本页可以写下思路。下载本课，在 JupyterLab 中替换 <code>return NotImplemented</code> 并运行自测。<a href="#help">首次使用指南</a></p>
 ${x.setup?code('准备数据和工具',x.setup):''}${code('独立练习',x.stub)}
 <h2>同一题的两种写法</h2><p>先用 A 版追踪中间值，再找出 B 版把哪几步放到了一起。</p>
 <details class="pair"><summary>A　逐步写法</summary>${code('Python',x.a)}</details>
 ${x.id<=99?'<div id="runtrace"></div>':''}
 <details class="pair"><summary>B　AI 实战写法</summary>${code('Python',x.b)}<h3>怎样从 B 读回 A</h3>${x.compare}</details>
 ${x.demo?`<details class="pair"><summary>实验代码 · 换一组输入</summary>${code('在两版实现之后运行',x.demo)}</details>`:''}
 <h2>换题练习</h2>${x.practice}<details class="pair"><summary>完成后再看参考分析</summary>${x.answer}</details>
 ${ch.end===x.id?`<h2>本章验收</h2><p>${esc(ch.goal)}</p>`:''}
 <p><a href="${ch.url}" target="_blank" rel="noopener noreferrer">本章延伸阅读</a></p>
 ${next?`<a class="linkrow" href="#project/${next.id}">${icon('box')}试试项目 ${next.id}　${next.title}</a>`:''}`
 main.innerHTML=`<article class="reading"><div class="crumb">${project?`<a href="#projects">项目实战</a> / ${x.id}　·　<a href="#lesson/${x.after}">先修第 ${x.after} 课</a>`:`<a href="#courses/${k}">第 ${num(x.ch)} 章　${ch.title}</a> / 第 ${num(x.id)} 课`}</div>
 <h1>${esc(x.title)}</h1><p class="lead">${esc(x.aim||x.summary)}</p><div class="buttons">${downloadLink(x)}<button class="btn alt" data-action="tutor">${icon('code')}复制开课语</button></div>
 <div id="diagramHost"></div>
 <section class="prose">${content}</section>
 ${notepad(x)}
 <div class="pages">${project?`<a href="#projects">项目列表</a><a href="#lesson/${x.after}">复习先修课</a>`:`<a href="${x.id>1?'#lesson/'+(x.id-1):'#home'}">${x.id===1?'学习首页':'上一课'}</a><a href="#courses/${k}">本阶段目录</a><a href="${x.id<300?'#lesson/'+(x.id+1):'#project/J10'}">${x.id===300?'毕业项目':'下一课'}</a>`}</div></article>`
 $('#notes').oninput=e=>{state.notes[x.id]=e.target.value;save();deviceSync.change('note:'+x.id,e.target.value)}
 $('#level').onchange=e=>{state.levels[x.id]=e.target.value;save();deviceSync.change('level:'+x.id,e.target.value)}
 atlasUI.attach(x)
 illustrate(x)
}
function mine(){
 let done=state.done.filter(x=>typeof x==='number').length
 main.innerHTML=`<h1>我的学习</h1><p class="lead">已完成 ${done} / 300 课，${state.done.length-done} / 10 个项目。</p>
 <div class="buttons"><a class="btn primary" href="#${slug(state.last||1)}">${icon('play')}${resumeText(state.last)}</a>
 <button class="btn alt" data-action="report">${icon('copy')}复制学习小结</button></div>
 ${deviceSync.panel()}
 ${[['我的收藏',state.saved],['记过笔记',Object.keys(state.notes).filter(id=>state.notes[id].trim())],['已完成',state.done]].map(([name,ids])=>heading(name)+`<div class="panel">${ids.length?ids.map(id=>lessonRow(getItem(id))).join(''):'<p class="empty">在课程或项目页添加记录后，就能在这里找到。</p>'}</div>`).join('')}`
}
function help(){
 main.innerHTML=`<article class="reading prose"><h1>学习指南</h1>
 <p>第一次写代码，先从<a href="#lesson/1">第 01 课</a>开始。已经能用循环和条件判断，可以先试<a href="#lesson/4">第 04 课</a>的六格小图。</p>
 <h2>逐步追踪数据</h2><p>在<a href="#flows">算法演示</a>选一个题目。先预测输出，再按播放或拖动进度条。点击图上的节点可以跳到这次运行对应的位置，重复执行的节点可逐次切换。点击输入或输出变量查看数值。每课的「改输入，重新运行」会在本机浏览器计算。编辑数值、列表或矩阵后点「重新运行」，可比较新旧形状。矩阵写成 [[1,2],[3,4]]，空值写 null。灰色模块是这次没有走到的分支。章节演示还可切回 Python 实测回放。完整 Python 环境可用桌面启动器的「算法演示」打开。</p>
 <h2>读懂算法结构</h2><p>从<a href="#atlas">算法结构图</a>里选一章，或在课程页切换本章的结构图。图上 A、B、D、S 分别标记逐步写法、AI 实战写法、演示和准备代码，每段行号从 1 开始。点模块定位代码，点行号反查模块，重复点同一行可轮换对应的步骤。紫色虚线表示回到前面的步骤，绿色折线表示跨层传递。点图中任一模块，或用左右按钮逐个看解读。手机可用「放大阅读」拖动大图。读图自测会让你试着改一条连接，想清楚它会影响什么。</p>
 <h2>怎样看图</h2><p>每课都有一组三步图解。用手遮住最后一格，算出答案再核对。展开“想一想”检查换了输入是否还会做。第 01～99 课还能逐行回放 A 版的第一组输入。遇到图表时先辨认坐标、图例或灰度，再把观察结果和图下的解读对照起来。小算例和实验图有时使用不同的输入。</p>
 <h2>换设备继续学</h2><p>公开课程可直接使用，默认进度存在当前浏览器。站主的个人同步空间只向配对设备开放。先在自己的「编程学习」桌面启动器中选「设备同步 → 新设备配对 → 生成配对码」。手机扫码后点「确认配对」，或在<a href="#mine">我的学习</a>里输入配对码。每台设备单独配对。其他访客请用本机保存功能。</p>
 <p>配对后，最近课次、收藏、完成、自评和文字笔记会加密同步。笔记按设备保留各自最新一版。切换前等到出现“已加密同步”，断网后会等联网再试。代码格、文件和聊天内容不会自动上传。解除配对后，本机仍保留已下载的记录。请勿在公用电脑上配对。</p>
 <h2>第一个月</h2><p>每天做一个小实验。先预测、再动手、最后对照两种写法。每周第五次合上讲义，用新输入复测。</p>
 <ol><li>第 01～07 课，去掉一幅小图的左右边框，标出达到阈值的亮点。</li><li>第 08～11 课，放大一条扫描线，解释亮点数量和占比各自怎样变化。</li><li>第 12～15 课，构造两个分开的亮点，验证计算出的中心能否落在暗处。</li><li>第 16～23 课，找出每行第一个达标值，保留合法的 0，跳过 None。</li></ol>
 <h2>运行 Python 练习</h2><p>在浏览器中可以阅读、预测、核对答案，或直接在<a href="#lab">图像实验室</a>里调节参数。Python 代码请下载本课 .ipynb 后在 JupyterLab 中运行。每课都带有自己的辅助函数。</p>
 <p>已经安装学习环境时，直接把下载的笔记本拖入 JupyterLab 左侧文件区，打开后从上到下用 Shift + Enter 运行。看到“还未作答”，先完成 mine 函数。重启内核后请从第一格重跑。</p>
 <p>从零安装可用 Windows 和 Python 3.13。下载并解压全套练习，在解压目录打开 PowerShell，逐行运行。完整依赖含 CPU 版 PyTorch，下载需要一些时间。</p>
 ${code('PowerShell','py -3.13 -m venv .venv\n.\\.venv\\Scripts\\python.exe -m pip install -r requirements.txt\n.\\.venv\\Scripts\\python.exe -m jupyterlab')}
 <a class="btn primary" href="lessons.zip" download>${icon('download')}下载 300 课与依赖清单</a>
 <h2>怎样算掌握</h2><p>合上示例，独立写出 A，读懂 B，再把它改写成清楚的步骤。用一组极端输入验证。隔天更换条件还能解释原因，再标记完成。</p>
 <p>学完 99 课后，做前三个项目。每次保留失败的例子，写出复现步骤，再完成一项需求变更。写出程序、解释取舍、独立排错和保持旧功能都要检查。</p>
 <h2>与 AI 一起复习</h2><p>点击“复制开课语”再粘贴到学习对话里，让老师每次只问一个问题。要同步给 Codex，就在<a href="#mine">我的学习</a>里复制学习小结，核对后自己发送。网页不会向聊天工具发送任何笔记。</p>
 <p>本课程以小型教学例子解释算法。高阶课使用合成数据及随库提供的样本，项目需要在自己的机器上运行验收。第 300 课使用 <a href="https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_digits.html">scikit-learn 手写数字数据</a>。</p></article>`
}
async function notebook(x){
 const md=source=>({cell_type:'markdown',metadata:{},source})
 const py=source=>({cell_type:'code',metadata:{},source,execution_count:null,outputs:[]})
 const plain=s=>{const el=document.createElement('div');el.innerHTML=s;el.querySelectorAll('td,th,p,tr,pre,li').forEach(n=>n.append(n.matches('td,th')?'  ':'\n'));return el.textContent}
 const tools=py(kit);tools.metadata.jupyter={source_hidden:true}
 let book={nbformat:4,nbformat_minor:4,metadata:{kernelspec:{name:'python3',display_name:'Python 3 (ipykernel)',language:'python'}},cells:[
 md('# '+x.title+'\n\n'+x.aim+'\n\n'+x.theory+'\n\n先运行工具和输入格，尝试独立作答。'),tools,py(x.setup+'\n'+x.examples),
 py(x.stub),py('check(mine, lab_cases)'),md('## A · 逐步写法'),py(x.a+'\n\ncheck(step, lab_cases)'),...(x.id<40?[py('trace_steps(step, lab_cases[0])')]:[]),md('## B · AI 实战写法'),py(x.b+'\n\ncheck(smart, lab_cases)'),md(plain(x.compare)),...(x.demo?[py(x.demo)]:[]),md('## 换题练习\n\n'+plain(x.practice)),py('# 在这里验证你的想法'),md('<details><summary>参考分析</summary>\n\n'+plain(x.answer)+'\n\n</details>')]}
 book.cells.splice(1,0,...await codeReader.cells(x),await atlasUI.cell(x),await visualCell(x.id))
 download(new Blob([JSON.stringify(book)],{type:'application/x-ipynb+json'}),num(x.id)+'-'+x.title+'.ipynb')
}
function download(blob,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function lab(){
 main.innerHTML=`<h1>图像实验室</h1><p class="lead">选择算法，拖动滑块，观察同一张像素画发生的变化。所有计算都在浏览器里完成。</p>
 <section class="lab"><div class="labopts"><div class="buttons" role="group" aria-label="算法">${['亮度','二值化','均值滤波','边缘检测'].map((s,i)=>`<button class="btn alt" data-mode="${i}">${s}</button>`).join('')}</div>
 <div class="buttons"><button class="btn alt" data-action="reset">重置</button><button class="btn primary" data-action="png">${icon('download')}保存结果</button></div></div>
 <div class="images"><figure><figcaption>原图</figcaption><canvas id="before"></canvas></figure><figure><figcaption>处理结果</figcaption><canvas id="after"></canvas></figure></div>
 <div class="slider"><label for="value" id="param"></label><input id="value" type="range"><output id="val" for="value"></output></div>
 <div class="explain"><h3 id="how"></h3><p id="try"></p><a id="read"></a></div></section>`
 const src=paint(document.createElement('canvas')),input=$('#before'),output=$('#after'),w=230,h=132
 input.width=output.width=w;input.height=output.height=h
 let first=input.getContext('2d');first.drawImage(src,-232,0)
 let last=output.getContext('2d'),data=first.getImageData(0,0,w,h).data
 let gray=Float32Array.from({length:w*h},(_,n)=>.299*data[4*n]+.587*data[4*n+1]+.114*data[4*n+2])
 let slider=$('#value'),m=1
 const modes=[
 ['亮度偏移',-255,255,38,'每个颜色通道都加上同一个数。超出 0～255 的部分截到边界。','先把天空调成一片白，想一想为什么已经截断的细节无法恢复。',5],
 ['灰度阈值',0,255,128,'先计算灰度。达到阈值的像素变白，其余变黑。','试试把阈值提高到 210。太阳和电脑屏幕还有多少部分是白色？',6],
 ['窗口半径',0,6,2,'每个通道分别对周围像素取平均，越界处沿用最近的像素。','半径为 1 时，窗口是 3 × 3。逐步放大窗口，看小星星什么时候消失。',12],
 ['差值阈值',0,255,32,'比较当前像素与右侧、下方的灰度差。取两者绝对值的较大者，高于阈值就标白。','调高阈值，观察哪些轮廓留到最后。试着解释在平坦区域里的结果。',14]]
 function run(){
   let t=Number(slider.value);$('#val').value=t
   let result=last.createImageData(w,h),dest=result.data
   for(let i=0;i<w*h;i++){
     const x=i%w,y=Math.floor(i/w),k=i*4
     if(m===0){for(let j=0;j<3;j++)dest[k+j]=data[k+j]+t}
     if(m===1||m===3){
       const white=m===1?gray[i]>=t:Math.max(x<w-1?Math.abs(gray[i+1]-gray[i]):0,y<h-1?Math.abs(gray[i+w]-gray[i]):0)>t
       dest[k]=dest[k+1]=dest[k+2]=white?255:0
     }
     if(m===2){
       const sum=[0,0,0]
       for(let v=y-t;v<=y+t;v++)for(let u=x-t;u<=x+t;u++){
         const o=(Math.min(h-1,Math.max(0,v))*w+Math.min(w-1,Math.max(0,u)))*4
         for(let j=0;j<3;j++)sum[j]+=data[o+j]
       }
       for(let j=0;j<3;j++)dest[k+j]=sum[j]/((t*2+1)**2)
     }
     dest[k+3]=255
   }
   last.putImageData(result,0,0)
 }
 function mode(i){
   m=i
   let [name,min,max,t,how,activity,n]=modes[i]
   document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.mode)===m))
   $('#param').textContent=name;slider.min=min;slider.max=max;slider.value=t;$('#how').textContent=how;$('#try').textContent=activity
   $('#read').href='#lesson/'+n;$('#read').textContent='学习第 '+num(n)+' 课　'+getItem(n).title;run()
 }
 slider.oninput=run
 document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>mode(Number(b.dataset.mode)))
 $('[data-action=reset]').onclick=()=>mode(m)
 $('[data-action=png]').onclick=()=>output.toBlob(blob=>download(blob,'pixel-'+m+'-'+slider.value+'.png'))
 mode(m)
}
function find(){
 const normalize=s=>s.toLowerCase().replace(/[\s._-]/g,'')
 let text=normalize(query.value),isId=/^j?\d+$/.test(text),key=isId?text.replace(/^j?0*/,t=>t.startsWith('j')?'j':''):text
 const matches=[...lessons,...projects].filter(x=>!text|| (isId?String(x.id).toLowerCase().replace('j0','j')===key:normalize([x.title,x.aim||x.summary,x.tags||''].join(' ')).includes(text)))
 $('#found').innerHTML=matches.length?matches.slice(0,text?310:6).map(lessonRow).join(''):'<p class="empty">没有匹配项。试试“像素”“分割”或“J01”。</p>'
}
function search(){finder.showModal();query.value='';find();query.focus()}
query.addEventListener('input',find)
query.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('#found a')?.click()}})
document.addEventListener('keydown',e=>{if(e.key==='/'&&!finder.open&&!e.target.matches('textarea,input')){e.preventDefault();search()}})
async function copy(t){
 try{await navigator.clipboard.writeText(t);toast('已复制')}
 catch{let box=document.createElement('textarea');box.value=t;main.append(box);box.select();if(document.execCommand('copy')){box.remove();toast('已复制')}else toast('请用 Ctrl + C 复制选中的文字')}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]')
 if(e.target===finder||e.target.closest('dialog a'))finder.close()
 if(!b)return
 let action=b.dataset.action
 if(action==='copy')copy(b.closest('.code').querySelector('code').textContent)
 if(action==='search')search()
 if(action==='close')finder.close()
 if(action==='report')copy('请按我的记录，用一道新题检查能否独立写 A，解释和改写 B。等我作答后再给提示。\n已完成课号或项目编号　'+(state.done.join('、')||'还未标记')+'\n'+Object.entries(state.notes).filter(([id,n])=>n.trim()).map(([id,n])=>getItem(id).title+'　'+n).join('\n'))
 if(!current)return
 let x=current
 if(action==='notebook')notebook(x).catch(()=>toast('实验图未能载入，请检查网络后重试。'))
 if(action==='tutor')copy('我在学习《'+x.title+'》。'+(x.aim||x.summary)+'\n请用中文，一次只问一题，等我思考和作答。先让我手算一个最小例子。等我尝试后，用两个版本讲解同一个问题。A 写出清晰的中间步骤，B 使用专业 Python 惯用写法。一一解释对应关系和边界条件。最后让我独立改写，换数据复测。')
 if(['done','saved'].includes(action)){
   let arr=state[action],yes=arr.includes(x.id)
   if(yes)arr.splice(arr.indexOf(x.id),1);else arr.push(x.id)
   save();deviceSync.change(action+':'+x.id,!yes);b.parentElement.innerHTML=controls(x.id)
 }
})
function render(){
 let [route='home',id]=location.hash.slice(1).split('/');route=route||'home'
 current=null
 document.querySelectorAll('header a').forEach(a=>a.classList.toggle('active',a.hash==='#'+({lesson:'courses',project:'projects',map:'atlas',flows:'atlas'}[route]||route)))
 ;({home,courses,atlas:atlasUI.route,flows:flowPlayer.directory,map:codeReader.page,projects:projectList,lab,mine,help,lesson:()=>show(lessons[+id-1]),project:()=>show(projects.find(x=>x.id===id))}[route]||home)(id)
 document.title=route==='home'?'像素教室 · Python 与计算机视觉':(main.querySelector('h1')?.textContent||'课程')+' · 像素教室'
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',render)
render()
deviceSync.init()
