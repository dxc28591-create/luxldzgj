'use strict'
;(()=>{
 const sum=a=>a.reduce((x,y)=>x+y,0), avg=a=>sum(a)/a.length
 const asc=(a,b)=>a-b, range=n=>Array.from({length:n},(_,i)=>i)
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
 const valid=(ok,msg)=>{if(!ok)throw Error(msg)}
 const integer=(n,max=4096)=>valid(Number.isInteger(n)&&n>0&&n<=max,'请输入 1 到 '+max+' 之间的整数。')
 const matrix=a=>valid(a.length&&a[0]?.length&&a.every(r=>Array.isArray(r)&&r.length===a[0].length),'请使用非空矩阵，每行长度应相同。')
 const at=(row,i)=>{valid(Array.isArray(row)&&Number.isInteger(i)&&i<row.length&&i>=-row.length,'下标越界，请核对行、列和数组长度。');return row.at(i)}
 const diff=row=>row.slice(1).map((v,i)=>v-row[i])
 const sort=a=>a.slice().sort(asc)
 const unique=a=>[...new Set(a)]
 function lesson(id,fn,extra,n=1){
   live(id,n,(p,emit)=>{
     let prev=p
     function s(i,out,from=prev,why){
       emit(i,from,out,why)
       prev=out
       return Object.values(out)[0]
     }
     return fn(p,s)
   },extra)
 }
 lesson(1,({bright,total},s)=>{
   valid(total>0&&bright>=0&&bright<=total,'亮点数应在 0 到总数之间，总数必须为正。')
   s(1,{bright,total});let fraction=s(2,{fraction:bright/total})
   let percent=s(3,{percent:fraction*100});return s(4,{百分数:percent})
 })
 lesson(2,({row},s)=>{
   integer(row.length)
   s(1,{row});let total=s(2,{total:sum(row)}),count=s(3,{count:row.length},{row})
   return s(4,{mean:total/count},{total,count})
 })
 lesson(3,({row},s)=>{
   s(1,{row});const keep=s(2,{有效位置:row.map(v=>v!==null)})
   const values=s(3,{valid:row.filter((v,i)=>keep[i])},{row,keep},'零是有效观测，只有 null 被排除。')
   return values.length?s(5,{均值:avg(values)}):s(4,{均值:null})
 })
 lesson(4,({image,r,c},s)=>{
   s(1,{image,r,c});let row=s(2,{row:at(image,r)})
   return s(4,{标量:s(3,{pixel:at(row,c)},{row,c})})
 })
 lesson(5,({pixel,offset},s)=>{
   s(1,{pixel,offset});let v=s(2,{加法结果:Math.trunc(pixel)+offset})
   return v>255?s(3,{截断:255}):v<0?s(4,{截断:0}):s(5,{保留:v})
 })
 lesson(6,({image,threshold},s)=>{
   matrix(image);s(1,{image,threshold})
   const mask=s(2,{达标:image.map(r=>r.map(v=>v>=threshold))})
   const flat=mask.flat()
   if(flat.includes(true))s(3,{前景数:flat.filter(Boolean).length},{mask})
   if(flat.includes(false))s(4,{背景数:flat.filter(v=>!v).length},{mask})
   return s(5,{掩膜:mask.map(r=>r.map(Number))},{mask})
 })
 lesson(7,({image,r0,r1,c0,c1},s)=>{
   s(1,{行范围:[r0,r1],列范围:[c0,c1]})
   const rows=s(2,{rows:image.slice(r0,r1)},{image,r0,r1})
   const block=s(3,{block:rows.map(r=>r.slice(c0,c1))},{rows,c0,c1})
   return s(4,{裁剪结果:block})
 })
 lesson(8,({values},s)=>{
   integer(values.length);s(1,{values})
   const low=Math.min(...values),span=s(2,{span:Math.max(...values)-low,low})
   const result=span?s(4,{归一化:values.map(v=>(v-low)/span)},{values,low,span}):s(3,{常数图:values.map(()=>0)},{values})
   return s(5,{result})
 })
 lesson(9,({mask},s)=>{
   matrix(mask);s(1,{mask});const flat=mask.flat()
   let total=s(2,{前景:sum(flat)}),n=s(3,{像素数:flat.length},{mask})
   return s(4,{比例:total/n},{total,n})
 })
 lesson(10,({row,background},s)=>{
   s(1,{row,background});const x=s(2,{有符号值:row.map(Math.trunc)})
   const y=s(3,{差值:x.map(v=>v-background)},{x,background})
   return s(4,{结果:y.map(v=>Math.max(0,v))})
 })
 lesson(11,({labels,k},s)=>{
   integer(k,32);matrix(labels)
   valid(labels.length*labels[0].length*k*k<=32768,'放大后超过 32768 个像素，请减小 k。')
   s(1,{labels,k});let rows=s(2,{rows:labels.flatMap(r=>Array(k).fill(r))})
   let out=s(3,{放大:rows.map(r=>r.flatMap(v=>Array(k).fill(v)))},{rows,k})
   return s(4,{标签图:out})
 })
 lesson(12,({row},s)=>{
   integer(row.length);s(1,{row})
   const left=s(2,{left:row.map((_,i)=>row[Math.max(i-1,0)])})
   s(3,{center:row},{row});const right=s(4,{right:row.map((_,i)=>row[Math.min(row.length-1,i+1)])},{row})
   return s(5,{均值:row.map((v,i)=>(v+left[i]+right[i])/3)},{left,row,right})
 })
 lesson(13,({row},s)=>{
   integer(row.length);s(1,{row});const p=s(2,{补边:[row[0],...row,row.at(-1)]})
   const windows=s(3,{有序窗口:row.map((v,i)=>sort(p.slice(i,i+3)))})
   return s(4,{中位数:windows.map(w=>w[1])})
 })
 lesson(14,({row},s)=>{
   const pairs=s(1,{相邻对:row.slice(1).map((v,i)=>[row[i],v])})
   const a=s(2,{浮点:pairs.map(r=>r.map(Number))})
   const y=s(3,{差值:a.map(([x,y])=>y-x)})
   return s(4,{幅度:y.map(Math.abs)})
 })
 const smallImage=range(9).map((_,i)=>range(10).map((_,j)=>Number((.1+j/30+(Math.hypot(i-4,j-4)<3?.5:0)).toFixed(2))))
 function localFilter(img,k,median=false){
   const offsets=range(k).map(i=>i-Math.floor(k/2))
   return img.map((r,i)=>r.map((_,j)=>{
     const vals=offsets.flatMap(y=>offsets.map(x=>img[clamp(i+y,0,img.length-1)][clamp(j+x,0,r.length-1)]))
     return median?sort(vals)[Math.floor(vals.length/2)]:avg(vals)
   }))
 }
 lesson(12,({image,small,large},s)=>{
   matrix(image);integer(small,15);integer(large,15)
   valid(small%2&&large%2,'窗口边长需为奇数。')
   s(1,{image});const a=s(2,{小窗口:localFilter(image,small)},{image,small})
   const b=s(3,{大窗口:localFilter(image,large)},{image,large})
   return s(4,{小尺度:a,大尺度:b},{image,a,b})
 },{defaults:{image:smallImage,small:3,large:9},note:'用小图比较两个奇数窗口，越界时沿用最近的像素。'},2)
 lesson(13,({image,period},s)=>{
   matrix(image);integer(period)
   const noisy=s(1,{尖峰图:image.map((r,i)=>r.map((v,j)=>i%period||j%period?v:1))})
   const a=s(2,{均值:localFilter(noisy,3)}),b=s(3,{中位数:localFilter(noisy,3,true)},{noisy})
   return s(4,{均值:a,中位数:b},{noisy,a,b})
 },{defaults:{image:smallImage,period:4},note:'每隔 period 行、列写入一个亮点，用两个 3×3 窗口对照。'},2)
 lesson(14,({image},s)=>{
   matrix(image);s(1,{image})
   const dx=s(2,{dx:image.map(r=>diff(r).map(Math.abs))})
   const dy=s(3,{dy:image.slice(1).map((r,i)=>r.map((v,j)=>Math.abs(v-image[i][j])))},{image})
   return s(4,{横向:dx,纵向:dy},{dx,dy})
 },{defaults:{image:smallImage},note:'横向差分减少一列，纵向差分减少一行。'},2)
 lesson(15,({image,threshold},s)=>{
   const xy=s(1,{坐标:image.flatMap((r,i)=>r.flatMap((v,j)=>v>=threshold?[[i,j]]:[]))})
   const n=s(2,{面积:xy.length})
   const [r,c]=s(3,{坐标和:[0,1].map(j=>sum(xy.map(q=>q[j])))},{xy})
   return n?s(5,{面积和质心:[n,r/n,c/n]},{r,c,n}):s(4,{空掩膜:[0,null,null]},{n})
 })
 lesson(16,({pixel},s)=>{
   let v=s(1,{v:pixel+10});if(s(2,{越界:v>255}))v=s(3,{截断:255},{v})
   return s(4,{像素:v},{v})
 })
 lesson(17,({start,delta},s)=>{
   let x=s(1,{当前:start});x=s(2,{更新:x+delta},{x,delta})
   const before=s(3,{快照:x});x=s(4,{当前:x*2},{x})
   return s(5,{结果:[before,x]},{before,x})
 })
 lesson(18,({value,low,high},s)=>{
   valid(low!==high,'上下界相同会导致除零。');s(1,{value,low,high})
   const d=s(2,{偏移:value-low}),w=s(3,{全宽:high-low},{high,low})
   return s(4,{相对位置:d/w},{d,w})
 })
 lesson(19,({clear,left,right,threshold},s)=>{
   s(1,{clear,left,right,threshold});const l=s(2,{左侧:left>=threshold})
   const r=s(3,{右侧:right>=threshold},{right,threshold})
   const ok=s(4,{任意一侧:l||r},{l,r})
   return s(5,{结果:clear&&ok},{clear,ok})
 })
 lesson(20,({channel,value},s)=>{
   s(1,{channel,value});const name=s(2,{name:channel.trim().toUpperCase()})
   const v=s(3,{文本:value.toFixed(1)},{value})
   return s(4,{文本:name+' = '+v},{name,v})
 })
 lesson(21,({row},s)=>{
   s(1,{row});const rest=s(2,{rest:row.slice(1)}),a=s(3,{中间:rest.slice(0,-1)})
   return s(4,{结果:a})
 })
 lesson(22,({value},s)=>{
   s(1,{value});if(value===null)return s(2,{判断:'缺失'})
   if(value===-1||value===999)return s(3,{判断:'无效'})
   return s(4,{判断:'有效'})
 })
 lesson(23,({readings},s)=>{
   const kept=s(1,{kept:[]})
   for(const [i,value] of readings.entries()){
     s(2,{value,下一位置:i+1},{i,readings})
     if(value===null){s(3,{停止:true});break}
     if(value<0){s(4,{跳过:value});continue}
     s(5,{保留:[...kept,value]},{kept,value});kept.push(value)
   }
   return s(6,{收集结果:kept},{kept})
 })
 lesson(24,({image,threshold},s)=>{
   if(!image.length)return s(1,{结果:[]})
   const out=[]
   image.forEach((row,i)=>{
     s(1,{row},{image,i});s(2,{count:0});const count=s(3,{count:row.filter(p=>p>=threshold).length},{row,threshold})
     out.push(count);s(4,{每行计数:out},{i,count})
   });return out
 })
 lesson(25,({image,points},s)=>{
   s(1,{points});const xs=s(2,{x:points.map(p=>p[0])})
   const rows=s(3,{行:points.map(p=>at(image,p[1]))},{points,image})
   return s(4,{像素:rows.map((r,i)=>at(r,xs[i]))},{rows,xs})
 })
 lesson(26,({side_pixels,spacing},s)=>{
   s(1,{side_pixels,spacing});const side=s(2,{微米:side_pixels*spacing})
   const area=s(3,{平方微米:side**2});return s(4,{area})
 })
 lesson(27,({row,threshold},s)=>{
   s(1,{row});const a=s(2,{有效值:row.filter(v=>v!==null)})
   const valid=s(3,{有效数:a.length}),pass=s(4,{达标数:a.filter(v=>v>=threshold).length},{a,threshold})
   return s(5,{计数:[valid,pass]},{valid,pass})
 })
 lesson(28,({seconds_text},s)=>{
   valid(/^[+-]?\d+$/.test(seconds_text.trim()),'请输入整数秒数。')
   const t=s(1,{秒数:Number(seconds_text)}),m=s(2,{完整分钟:Math.floor(t/60)}),r=s(3,{剩余秒:t-60*m},{t,m})
   return s(4,{分秒:[m,r]},{m,r})
 })
 lesson(29,({frame,channel},s)=>{
   s(1,{frame,channel});const str=s(2,{数字:String(Math.abs(frame))})
   const z=s(3,{补零:(frame<0?'-':'')+str.padStart(frame<0?3:4,'0')})
   return s(4,{文件名:'T'+z+'_'+channel+'.tif'},{z,channel})
 })
 lesson(30,({value,low,high},s)=>{
   const exists=s(1,{有读数:value!==null})
   const left=exists&&s(2,{左端:value>=low},{value,low}),ok=left&&s(3,{右端:value<high},{value,high})
   return s(4,{结果:ok},{exists,left,ok})
 })
 lesson(31,({image,column},s)=>{
   s(1,{image});const a=s(2,{独立副本:image.map(r=>r.slice())})
   const out=s(3,{清零:a.map(r=>{at(r,column);r.splice(column,1,0);return r})},{image,column})
   return s(4,{结果:out,原图:image},{out,image})
 })
 lesson(32,({reds,greens},s)=>{
   valid(s(1,{对齐:reds.length===greens.length}),'两个通道帧数不同。')
   const pairs=s(2,{帧:reds.map((r,i)=>[r,greens[i]])},{reds,greens})
   const red=s(3,{红色较高:pairs.map(([r,g])=>r>g)})
   return s(4,{帧号:red.flatMap((v,i)=>v?[i+1]:[])})
 })
 const countBy=a=>{const obj=Object.create(null);for(const v of a)obj[v]=(obj[v]||0)+1;return obj}
 lesson(33,({pixels},s)=>{
   s(1,{pixels});s(2,{初值:Object.fromEntries(unique(pixels).map(v=>[v,0]))})
   const counts=s(3,{counts:countBy(pixels)},{pixels})
   return s(4,{频数表:counts,总计:sum(Object.values(counts))})
 })
 lesson(34,({left,right},s)=>{
   const a=unique(left.map(v=>JSON.stringify(v))),b=unique(right.map(v=>JSON.stringify(v)))
   s(1,{左集合:a.map(JSON.parse),右集合:b.map(JSON.parse)})
   const inter=s(2,{交集:a.filter(v=>b.includes(v)).length},{left,right})
   const union=s(3,{并集:unique([...a,...b]).length},{left,right})
   return union?s(5,{IoU:inter/union},{inter,union}):s(4,{IoU:1})
 })
 lesson(35,({records,k},s)=>{
   s(1,{records,k});s(2,{分数:records.map(r=>r[1])})
   const a=s(3,{降序:records.slice().sort((a,b)=>b[1]-a[1])},{records})
   const top=s(4,{前列:a.slice(0,k)},{a,k})
   return s(5,{区域:top.map(r=>r[0])})
 })
 lesson(36,({pixels,background},s)=>{
   s(1,{background});const d=s(2,{扣背景:pixels.map(x=>x-background)},{pixels,background})
   const result=s(3,{截断:d.map(v=>Math.max(0,v))});return s(4,{result})
 })
 lesson(37,({levels,threshold},s)=>{
   valid(levels.every((x,i)=>!i||levels[i-1]<=x),'二分查找要求输入已按升序排列。')
   let lo=0,hi=levels.length;s(1,{lo,hi})
   while(lo<hi){
     let mid=Math.floor((lo+hi)/2),v=levels[mid]
     s(2,{mid,v},{lo,hi,levels})
     if(v<threshold)lo=s(3,{左端:mid+1},{v,threshold,mid})
     else hi=s(4,{右端:mid},{v,threshold,mid})
   }
   return s(5,{插入点:lo},{lo,hi})
 })
 lesson(38,({text},s)=>{
   const a=s(1,{清理:text.trim()})
   const ok=/^[+-]?(?:(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|inf(?:inity)?|nan)$/i.test(a)
   s(2,{可解析:ok});if(!ok)return s(3,{结果:null})
   const v=Number(a);if(!s(4,{有限:Number.isFinite(v)},{文本:a}))return null
   return s(5,{结果:v},{文本:a})
 })
 lesson(39,({frames},s)=>{
   if(!frames.length)s(1,{frames})
   const tags=frames.map((row,i)=>{
     s(1,{帧:row},{i,row});const full=row.includes(255)
     s(2,{饱和:full});if(full)return '饱和'
     const mean=avg(row);return s(mean<20?3:4,{标签:mean<20?'偏暗':'通过'},{mean})
   })
   return s(5,{汇总:countBy(tags)},{tags})
 })
 lesson(40,({values},s)=>{
   s(1,{个数:values.length});if(!values.length)return s(2,{结果:null})
   const a=sort(values),mid=Math.floor(a.length/2);s(3,{a,mid},{values})
   return a.length%2?s(4,{中位数:a[mid]}):s(5,{中位数:(a[mid]+a[mid-1])/2})
 })
 lesson(41,({frame_ids,size},s)=>{
   integer(size);const out=[];s(1,{frame_ids,size})
   for(let i=0;i<frame_ids.length;i+=size){
     const batch=s(2,{批次:frame_ids.slice(i,i+size)},{frame_ids,i,size})
     out.push(s(batch.length===size?3:4,{本批:batch}))
   }
   return s(5,{批次:out},{frame_ids,size})
 })
 lesson(42,({length,scale},s)=>{
   s(1,{length,scale});if(scale<=0)return s(2,{结果:null})
   if(!s(3,{长度有效:length>=0}))return null
   return s(4,{微米:length*scale},{length,scale})
 })
 lesson(43,({tree},s)=>{
   function visit(node){
     s(1,{叶子:!Array.isArray(node)},{node})
     if(!Array.isArray(node))return s(2,{叶子数组:[node]},{node})
     s(3,{子节点:node},{node});const out=[]
     for(const child of node){
       const vals=visit(child);out.push(...vals);s(4,{当前结果:out},{child,vals})
     }
     return s(5,{展开:out},{node})
   }
   return visit(tree)
 })
 lesson(43,({tree},s)=>{
   const stack=[tree],out=[];s(1,{stack})
   while(stack.length){
     const node=stack.pop();s(2,{node,剩余:stack},{取出前:[...stack,node]})
     if(Array.isArray(node)){stack.push(...node.slice().reverse());s(3,{stack},{node})}
     else {out.push(node);s(4,{已收集:out},{node})}
   }
   return s(5,{结果:out},{stack,out})
 },undefined,2)
 lesson(44,({left,top,right,bottom},s)=>{
   s(1,{left,top,right,bottom});const w=s(2,{宽度:Math.max(0,right-left)})
   const h=s(3,{高度:Math.max(0,bottom-top)},{top,bottom})
   return s(4,{面积:w*h},{w,h})
 })
 lesson(45,({value,operations},s)=>{
   s(1,{value,operations})
   for(const [name,amount] of operations){
     if(name==='shift')value=s(2,{平移:value+amount},{value,amount})
     else if(name==='gain')value=s(3,{增益:value*amount},{value,amount})
     else {s(4,{未知操作:name},{name});throw Error('仅支持 shift 或 gain。')}
   }
   return s(5,{结果:value},{value})
 })
 lesson(46,({names},s)=>{
   s(1,{成员名:names})
   const list=s(2,{成员:names.map(name=>[name,name.endsWith('/')])})
   const paths=s(3,{文件:list.filter(p=>!p[1]).map(p=>p[0])})
   const ok=s(4,{匹配:paths.map(v=>/[^/]\.tiff?$/i.test(v))})
   return s(5,{图像:paths.filter((_,i)=>ok[i]).sort()},{paths,ok})
 },{note:'浏览器直接处理压缩包中的路径列表，省略 ZIP 的写入与解压。'})
 function parseCSV(text){
   const rows=[];let row=[],v='',quoted=false
   for(let i=0;i<text.length;i++){
     const c=text[i]
     if(c==='"'){
       if(quoted&&text[i+1]==='"'){v+='"';i++}else quoted=!quoted
     }else if(!quoted&&c===','){row.push(v);v=''}
     else if(!quoted&&(c==='\n'||c==='\r')){
       if(row.length||v)rows.push([...row,v]);row=[];v=''
     }else v+=c
   }
   valid(!quoted,'CSV 引号没有闭合。');if(row.length||v)rows.push([...row,v])
   return rows
 }
 lesson(47,({text},s)=>{
   const [head,...rows]=s(1,{表格:parseCSV(text)})
   const i=head.indexOf('sample'),j=head.indexOf('area');s(2,{样本列:i,面积列:j})
   valid(i>=0&&j>=0,'表头必须包含 sample 和 area。')
   const nonempty=s(3,{有效行:rows.filter(r=>r[j]?.trim())},{rows,j})
   valid(nonempty.every(r=>/^[+-]?\d+$/.test(r[j].trim())),'面积应为整数。')
   return s(4,{记录:nonempty.map(r=>[r[i],Number(r[j])])})
 })
 lesson(48,({text},s)=>{
   const obj=s(1,{配置:JSON.parse(text)}),v=s(2,{版本:obj?.version??null})
   if(![1,2].includes(v))return s(5,{结果:null})
   const value=s(v===1?3:4,{阈值:(v===1?obj.threshold:obj.segment?.threshold)??null},{obj})
   return s(6,{结果:Number.isInteger(value)&&value>=0&&value<=255?value:null})
 })
 lesson(49,({start,width,size},s)=>{
   const stop=start+width;s(1,{start,stop})
   const lo=s(2,{左端:clamp(start,0,size)},{start,size}),hi=s(3,{右端:clamp(stop,0,size)},{stop,size})
   const a=s(4,{半开区间:[lo,hi]},{lo,hi});s(5,{界内:lo>=0&&hi<=size});return a
 })
 lesson(50,({graph,start,target},s)=>{
   const queue=[[start,0]],seen=new Set([start]);s(1,{queue})
   while(queue.length){
     const [node,d]=queue.shift();s(2,{node,d},{target,队列头:[node,d]})
     if(node===target)return s(3,{距离:d},{node,target,d})
     const next=s(4,{新邻居:unique((Object.hasOwn(graph,node)?graph[node]:[]).filter(x=>!seen.has(x)))},{node,已见:[...seen]})
     for(const v of next){seen.add(v);queue.push([v,d+1])}
     s(5,{queue},{next,d})
   }
   return s(6,{距离:-1},{queue})
 })
 lesson(51,({mask},s)=>{
   matrix(mask);s(1,{mask})
   const adj=s(2,{邻接:[[0,1],[0,-1],[1,0],[-1,0]]}),map=mask.map(row=>row.map(()=>0)),areas=[]
   for(const [r,row] of mask.entries())for(let c=0;c<row.length;c++){
     if(!row[c]||map[r][c])continue
     const q=[[r,c]],label=areas.length+1;map[r][c]=label
     s(3,{种子:[r,c],label},{mask})
     for(const [y,x] of q)for(const [dy,dx] of adj){
       const i=y+dy,j=x+dx
       if(mask[i]?.[j]&&!map[i][j]){map[i][j]=label;q.push([i,j])}
     }
     s(4,{标记图:map},{label,adj});areas.push(q.length);s(5,{areas},{label,像素:q})
   }
   return s(6,{降序:sort(areas).reverse(),总数:sum(areas)},{areas})
 })
 lesson(52,({image,shift},s)=>{
   s(1,{image});const x=s(2,{有符号:image.map(r=>r.map(Math.trunc))})
   const y=s(3,{平移:x.map(r=>r.map(v=>v+shift))},{x,shift})
   const clipped=s(4,{截断:y.map(r=>r.map(v=>clamp(v,0,255)))})
   return s(5,{像素:clipped.map(r=>r.map(Math.trunc))})
 })
 lesson(53,({image,offsets},s)=>{
   matrix(image);const c=s(1,{通道:image[0][0].length})
   s(2,{offsets},{offsets});valid(s(3,{一致:image.every(r=>r.every(v=>v.length===offsets.length))},{c,offsets}),'背景数量与通道数不同。')
   const data=s(4,{扣除背景:image.map(r=>r.map(px=>px.map((v,i)=>v-offsets[i])))},{image,offsets})
   return s(5,{结果:data})
 })
 lesson(54,({image,mask},s)=>{
   s(1,{image});valid(image.length===mask.length&&image.every((r,i)=>r.length===mask[i].length),'掩膜应与图像同形。')
   const b=s(2,{mask:mask.map(r=>r.map(Boolean))},{mask})
   const parts=s(3,{每行保留:image.map((r,i)=>r.filter((_,j)=>b[i][j]))},{image,b})
   return s(4,{像素:parts.flat()})
 })
 lesson(55,({image},s)=>{
   matrix(image);s(1,{image})
   const cols=s(2,{列向量:image[0].map((_,j)=>image.map(r=>r[j]))})
   const totals=s(3,{列和:cols.map(sum)})
   const means=s(4,{均值:totals.map(v=>v/image.length)},{totals,行数:image.length})
   return s(5,{曲线:means},{image,means})
 })
 function grouped(rows){
   const result=Object.create(null)
   for(const [k,v] of rows)(result[k]??=[]).push(v)
   return result
 }
 const averages=groups=>Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,avg(v)]))
 lesson(56,({rows},s)=>{
   s(1,{rows});const good=s(2,{有效:rows.filter(r=>r[1]!==null)}),groups=s(3,{分组:grouped(good)})
   const report=s(4,{均值:averages(groups)});return s(5,{report})
 })
 lesson(57,({frames,groups},s)=>{
   s(1,{groups});const map=new Map(groups)
   valid(s(2,{唯一:map.size===groups.length}),'同一样本不能有多个分组。');s(3,{frames},{frames})
   const pairs=s(4,{左连接:frames.map(([id,k])=>[id,map.get(k)??null])},{frames,groups})
   return s(5,{结果:pairs.map(([id,g])=>[id,g??'未匹配'])})
 })
 lesson(58,({frames,valid_samples},s)=>{
   s(1,{样本:unique(frames.map(r=>r[1]))})
   const hold=s(2,{留出:unique(valid_samples)},{valid_samples})
   const pick=ok=>frames.filter(r=>hold.includes(r[1])===ok).map(r=>r[0])
   const train=s(3,{训练:pick(false)},{frames,hold}),val=s(4,{验证:pick(true)},{frames,hold})
   return s(5,{两组:[train,val]},{train,val})
 })
 lesson(59,({values,windows},s)=>{
   s(1,{values,windows});const out=[]
   for(const [start,stop] of windows){
     s(2,{累计:0},{start,stop});const segment=values.slice(start,stop)
     out.push(s(3,{小计:sum(segment)},{segment}))
   }
   return s(4,{区间和:out},{values,windows})
 })
 lesson(59,({values,windows},s)=>{
   const t=performance.now(),p=[0];for(const v of values)p.push(p.at(-1)+v)
   const right=windows.map(w=>at(p,w[1])),left=windows.map(w=>at(p,w[0])),ans=right.map((v,i)=>v-left[i])
   const dt=performance.now()-t
   s(1,{前缀表:p},{values});s(2,{right},{p,windows});s(3,{left},{p,windows});s(4,{ans},{right,left})
   s(5,{核对:windows.every(([a,b],i)=>Math.abs(sum(values.slice(a,b))-ans[i])<1e-8),毫秒:dt},{ans})
   return ans
 },{note:'测量浏览器一次建表和查询的耗时。很小的样例可能低于计时精度。'},2)
 lesson(60,({sizes},s)=>{
   s(1,{sizes});const bytes=sizes.map(([w,h])=>{integer(w);integer(h);return w*h})
   valid(sum(bytes)<=1048576,'请减小图片尺寸。')
   const buffers=sizes.map(([w,h],i)=>{const a=new Uint8Array(4+bytes[i]);new Uint16Array(a.buffer,0,2).set([w,h]);return a})
   s(2,{字节数:buffers.map(b=>b.length)})
   const decoded=s(3,{还原尺寸:buffers.map(b=>Array.from(new Uint16Array(b.buffer,0,2)))},{字节数:buffers.map(b=>b.length)})
   const results=s(4,{像素数:decoded.map(([w,h])=>w*h)})
   return s(5,{结果:results})
 },{note:'用尺寸头和灰度字节在内存中往返，按输入顺序汇总。线程池与 PNG 编解码见 Python 版。'})
 lesson(61,({argv},s)=>{
   s(1,{argv});let radius=2,invert=false
   for(let i=0;i<argv.length;i++){
     const a=argv[i]
     if(a==='--invert')invert=true
     else if(a==='--radius'||a.startsWith('--radius=')){radius=Number(a==='--radius'?argv[++i]:a.slice(9));valid(Number.isInteger(radius),'半径需为整数。')}
     else throw Error('未知选项，请检查参数。')
   }
   s(2,{radius});s(3,{invert},{argv});return s(4,{设置:[radius,invert]},{radius,invert})
 })
 lesson(62,({revision,packages},s)=>{
   s(1,{revision});const names=s(2,{包名:Object.keys(packages).sort()},{packages})
   const lines=s(3,{版本:names.map(n=>n+'=='+packages[n])},{names,packages})
   return s(4,{清单:['git='+revision,...lines].join('\n')},{revision,lines})
 })
 lesson(63,({records,threshold},s)=>{
   const rows=records.map(([sample,image])=>{
     matrix(image);s(1,{sample,image},{sample,image})
     const mask=s(2,{mask:image.map(r=>r.map(v=>Number(v>=threshold)))},{image,threshold})
     return [sample,s(3,{前景比例:avg(mask.flat())})]
   })
   const groups=s(4,{分组:grouped(rows)},{rows}),report=s(5,{均值:averages(groups)})
   return s(6,{报告:report})
 })
 lesson(64,({config,threshold},s)=>{
   s(1,{名称:config.name});const params=s(2,{副本:{...config.params}},{原参数:config.params})
   const next=s(3,{更新:{...params,threshold}},{params,threshold})
   return s(4,{新配置:{...config,params:next}},{config,更新:next})
 })
 lesson(65,({raw_names},s)=>{
   const names=s(1,{解码:raw_names.map(x=>new TextDecoder().decode(new TextEncoder().encode(x)))})
   const trimmed=s(2,{去空白:names.map(v=>v.trim())})
   const keys=s(3,{统一:trimmed.map(v=>v.normalize('NFC').toLowerCase().replaceAll('ß','ss').replaceAll('ς','σ'))})
   return s(4,{去重:unique(keys)})
 },{note:'网页用字符串模拟 UTF-8 往返。大小写折叠覆盖本课字符，完整 Unicode casefold 请用 Python。'})
 lesson(66,({text},s)=>{
   const m=/^([+-]?)(\d*)\.?(\d*)$/.exec(text.trim())
   valid(m&&(m[2]||m[3]),'请填写普通十进制小数。')
   s(1,{整数:m[2],小数:m[3]});const units=s(2,{百分位整数:Number(m[2]+m[3].padEnd(2,'0').slice(0,2))})
   const up=s(3,{进位:Number(m[3][2]||0)>=5},{小数:m[3]})
   valid(Number.isSafeInteger(units+1),'请缩短整数部分。')
   return s(4,{单位数:(units+Number(up))*(m[1]==='-'?-1:1)},{units,up,符号:m[1]})
 })
 lesson(67,({pixel,options},s)=>{
   s(1,{pixel,options});const {threshold=128,invert=false}=options
   s(2,{threshold,invert});const yes=s(3,{达标:pixel>=threshold},{pixel,threshold})
   return s(4,{选中:invert?!yes:yes},{yes,invert})
 })
 lesson(68,({value,gains},s)=>{
   s(1,{gains});const f=gains.map(g=>v=>v*g)
   s(2,{固定增益:gains});s(3,{操作数:f.length})
   return s(4,{结果:f.map(fn=>fn(value))},{value,gains})
 })
 lesson(69,({readings},s)=>{
   s(1,{readings});s(2,{首项:readings[0]??null})
   const pairs=s(3,{相邻对:readings.slice(1).map((v,i)=>[readings[i],v])},{readings})
   const d=s(4,{差值:pairs.map(([a,b])=>b-a)})
   return s(5,{结果:d})
 })
 lesson(70,({values,target},s)=>{
   for(let j=0;j<values.length;j++){
     s(1,{右端:j,右值:values[j]},{values,j})
     for(let i=0;i<j;i++)if(s(2,{配对和:values[i]+values[j]},{i,j,target})===target)return s(3,{下标:[i,j]})
   }
   return s(4,{无解:[]},{values,target})
 })
 lesson(70,({values,target},s)=>{
   const seen=new Map()
   for(const [i,v] of values.entries()){
     s(1,{i,v},{values,i});const need=s(2,{互补:target-v},{target,v})
     if(seen.has(need))return s(3,{配对:[seen.get(need),i]},{need,i})
     if(!seen.has(v))seen.set(v,i)
     s(4,{首次出现:Object.fromEntries(seen)},{i,v})
   }
   return s(5,{无解:[]},{values,target})
 },undefined,2)
 const order=([x,y],[u,v])=>x-u||y-v
 lesson(71,({intervals},s)=>{
   const sorted=s(1,{排序:intervals.slice().sort(order)}),out=[]
   for(const [a,b] of sorted){
     const prev=out.at(-1)
     const join=s(2,{重叠:!!prev&&a<=prev[1]},{前段:prev??null,当前:[a,b]})
     if(join){prev[1]=Math.max(prev[1],b);s(3,{扩展:out},{a,b})}
     else {out.push([a,b]);s(4,{新区间:out},{a,b})}
   }
   return s(5,{结果:out},{sorted})
 })
 lesson(72,({flags,k},s)=>{
   let best=0
   for(let start=0;start<flags.length;start++){
     let bad=0;s(1,{start,bad},{flags,k})
     for(let j=start;j<flags.length;j++){
       bad+=+(flags[j]===0);s(2,{bad},{start,j,帧:flags[j]})
       if(bad>k){s(3,{终止:j},{bad,k});break}
       best=Math.max(best,j-start+1);s(4,{best},{start,j})
     }
   }
   return s(5,{最长:best},{flags,k})
 })
 lesson(72,({flags,k},s)=>{
   valid(k>=0,'允许的缺失数不能为负。')
   let left=0,bad=0,best=0;s(1,{left,bad,best})
   flags.forEach((v,right)=>{
     bad+=+(v===0);s(2,{bad},{v,right})
     while(bad>k){bad-=+(flags[left++]===0);s(3,{left,bad},{k,right})}
     best=Math.max(best,right-left+1);s(4,{best},{left,right})
   });return s(5,{最长:best},{flags,k})
 },undefined,2)
 lesson(73,({records,k},s)=>{
   s(1,{records});const keys=s(2,{键:records.map(([v,i])=>[-v,i])})
   const a=s(3,{排序:keys.slice().sort(order)})
   return s(4,{帧号:a.slice(0,k).map(r=>r[1])},{a,k})
 })
 lesson(73,({records,k},s)=>{
   valid(Number.isInteger(k)&&k>=0,'k 应为非负整数。');s(1,{k})
   const keys=s(2,{键:records.map(([v,i])=>[-v,i])},{records})
   const heap=[]
   for(const key of keys){
     let i=heap.length;heap.push(key)
     while(i>0&&order(heap[i],heap[(i-1)>>1])>0){
       const j=(i-1)>>1;[heap[i],heap[j]]=[heap[j],heap[i]];i=j
     }
     if(heap.length>k){
       const tail=heap.pop();if(!k)continue
       heap[0]=tail;i=0
       while(2*i+1<k){
         let j=2*i+1
         if(j+1<k&&order(heap[j+1],heap[j])>0)j++
         if(order(heap[i],heap[j])>=0)break
         ;[heap[i],heap[j]]=[heap[j],heap[i]];i=j
       }
     }
   }
   s(3,{入选:heap.slice().sort(order)},{k,keys})
   return s(4,{帧号:heap.sort(order).map(r=>r[1])})
 },undefined,2)
 lesson(74,({scores},s)=>{
   let a=0,b=0;s(1,{a,b})
   for(const score of scores){
     const take=s(2,{选:a+score},{a,score});s(3,{跳过:b},{b})
     ;[a,b]=[b,Math.max(take,b)];s(4,{a,b},{take,跳过:a})
   }
   return s(5,{最优:b},{scores})
 })
 lesson(75,({keys,capacity},s)=>{
   let hits=0;const cache=new Set();s(1,{缓存:[],hits})
   for(const key of keys){
     const hit=cache.delete(key);if(hit)hits++
     cache.add(key);s(hit?2:3,{顺序:[...cache],hits},{key})
     if(cache.size>capacity){const old=cache.values().next().value;cache.delete(old);s(4,{顺序:[...cache]},{old})}
   }
   return s(5,{结果:[hits,[...cache]]},{keys,capacity})
 })
 lesson(76,({rows},s)=>{
   s(1,{rows});const ids=s(2,{身份:rows.map(r=>r.slice(0,2))})
   const seen=new Map();ids.forEach((id,i)=>{const k=JSON.stringify(id);if(!seen.has(k))seen.set(k,rows[i])})
   s(3,{首条:[...seen.values()]});return s(4,{记录:[...seen.values()]})
 })
 lesson(77,({pixels,mode,amount},s)=>{
   s(1,{mode,amount})
   if(!['offset','gain'].includes(mode)){s(4,{未知:mode});throw Error('mode 只能是 offset 或 gain。')}
   const a=s(mode==='offset'?2:3,{调整:pixels.map(x=>mode==='offset'?x+amount:x*amount)},{pixels,amount})
   return s(5,{限幅:a.map(x=>clamp(x,0,255))})
 })
 lesson(78,({frame_ids,requested},s)=>{
   const name=v=>'frame_'+String(v).padStart(4,'0')+'.tif'
   s(1,{frame_ids,requested});s(2,{全部:frame_ids.map(name)})
   s(3,{编号:frame_ids},{frame_ids});return s(4,{请求:requested.map(i=>name(at(frame_ids,i)))},{requested,frame_ids})
 })
 const read=(dict,k)=>{valid(Object.hasOwn(dict,k),'找不到编号 '+k);return dict[k]}
 lesson(79,({ids,store},s)=>{
   s(1,{ids,store});const rows=s(2,{像素:ids.map(k=>read(store,k))})
   const full=s(3,{饱和:rows.map(r=>r.includes(255))})
   return s(4,{编号:ids.filter((_,i)=>full[i])},{ids,full})
 })
 lesson(80,({line},s)=>{
   const fields=s(1,{字段:line.split(',')})
   if(!s(2,{列数正确:fields.length===3}))return s(6,{原因:'列数错误'})
   const ok=fields.every(x=>/^[+-]?\d+$/.test(x.trim()))
   const pixels=s(3,{转换:ok?fields.map(Number):null},{fields})
   if(!ok)return s(6,{原因:'格式错误'})
   if(!s(4,{范围正确:pixels.every(isPixel)}))return s(6,{原因:'超出范围'})
   return s(5,{pixels},{fields})
 })
 lesson(81,({rows,warn_only},s)=>{
   s(1,{级别:warn_only?'WARNING':'INFO'});let out=[];s(2,{日志:out})
   rows.forEach(([i,pass])=>{
     const msg=(pass?'INFO':'WARNING')+' frame='+i
     const keep=!pass||!warn_only;s(pass?4:3,{msg,保留:keep},{i,pass,warn_only})
     if(keep)out.push(msg)
   });return s(5,{日志:out},{rows,warn_only})
 })
 lesson(82,({ids,values},s)=>{
   const cache=new Map();s(1,{缓存:{}})
   const out=ids.map(k=>{
     if(!s(2,{命中:cache.has(k)},{k,缓存:Object.fromEntries(cache)}))cache.set(k,s(3,{读取:read(values,k)},{k}))
     return cache.get(k)
   })
   return s(4,{结果:out},{ids,缓存:Object.fromEntries(cache)})
 })
 lesson(83,({values,low,high},s)=>{
   valid(low<=high,'下界不能高于上界。');s(1,{low,high})
   const out=values.map(v=>s(v<low?2:v>high?3:4,{限幅:clamp(v,low,high)},{v,low,high}))
   return s(5,{结果:out},{values})
 })
 lesson(84,({text,include_tests},s)=>{
   const cfg={};let group=''
   for(let row of text.split(/\r?\n/)){
     row=row.trim();if(!row||row.startsWith('#'))continue
     if(row.startsWith('['))group=row.slice(1,-1)
     else {let i=row.indexOf('=');if(i>0)cfg[group+'.'+row.slice(0,i).trim()]=JSON.parse(row.slice(i+1).trim())}
   }
   const name=read(cfg,'project.name');s(1,{项目:name})
   const main=s(2,{运行:cfg['project.dependencies']??[]},{项目表:cfg})
   const extra=s(3,{测试:include_tests?cfg['project.optional-dependencies.test']??[]:[]},{include_tests,项目表:cfg})
   const deps=s(4,{依赖:unique(main.concat(extra))},{main,extra})
   return s(5,{清单:[name,deps]},{name,deps})
 },{note:'支持本课 TOML 的分节、双引号字符串与单行数组。'})
 lesson(85,({results},s)=>{
   const required=s(1,{检查:['format','lint','types','tests']})
   const todo=required.filter(k=>{
     if(!Object.hasOwn(results,k)){s(2,{缺失:k},{results});return true}
     if(results[k]!==true){s(3,{失败:k},{results});return true}
     return false
   })
   return s(4,{待修复:todo},{results})
 })
 const pattern=/^T([0-9]+)_C([0-9]+)\.tif$/
 lesson(86,({name},s)=>{
   s(1,{首尾:name.startsWith('T')&&name.endsWith('.tif')});s(2,{分隔符:name.indexOf('_C')},{name})
   const m=pattern.exec(name);s(3,{匹配:!!m},{name})
   return m?s(5,{编号:m.slice(1).map(Number)},{name}):s(4,{拒绝:null})
 })
 lesson(87,({rows},s)=>{
   const seen=new Set();s(1,{接收:[]})
   const out=rows.map(([name,w,h])=>{
     const m=pattern.exec(name);if(!s(2,{命名:!!m},{name}))return '命名错误'
     if(!s(3,{尺寸:w>0&&h>0},{w,h}))return '尺寸错误'
     const key=m.slice(1).map(Number).join(',')
     if(s(4,{重复:seen.has(key)},{key}))return '重复'
     seen.add(key);s(5,{接收:[...seen]},{key});return '接收'
   })
   return s(6,{状态:out},{rows})
 })
 const sql={note:'在浏览器内存中按相同的筛选、排序或事务规则计算。SQL 语句可在配套 Python 练习中运行。'}
 lesson(88,({rows,sample,threshold},s)=>{
   s(1,{rows});const a=s(2,{同样本:rows.map(r=>r[1]===sample)},{rows,sample})
   const b=s(3,{达标:rows.map(r=>r[2]>=threshold)},{rows,threshold})
   const both=s(4,{交集:rows.filter((r,i)=>a[i]&&b[i])},{a,b})
   return s(5,{编号:sort(both.map(r=>r[0]))})
 },sql)
 lesson(89,({samples,rows},s)=>{
   s(1,{samples});s(2,{rows},{rows});const g=grouped(rows)
   const counts=s(3,{总数:samples.map(k=>(g[k]??[]).length)},{samples,rows})
   const valid=s(4,{有效:samples.map(k=>(g[k]??[]).filter(x=>x!==null))},{rows,samples})
   return s(5,{汇总:samples.map((k,i)=>[k,counts[i],valid[i].length,valid[i].length?avg(valid[i]):null]).sort(([a],[b])=>a<b?-1:a>b?1:0)},{samples,valid,counts})
 },sql)
 lesson(90,({existing,incoming},s)=>{
   s(1,{existing});const a=s(2,{拟写入:existing.concat(incoming)},{existing,incoming})
   return unique(a).length===a.length?s(4,{提交:sort(a)}):s(3,{回滚:sort(existing)})
 },sql)
 lesson(91,({rows,cursor,limit},s)=>{
   s(1,{cursor});const a=s(2,{顺序:rows.slice().sort(order)},{rows})
   const b=s(3,{游标后:a.filter(r=>order(r,cursor)>0)},{a,cursor})
   return s(4,{本页:b.slice(0,limit).map(r=>r[1])},{b,limit})
 },sql)
 const api={note:'在本页直接按接口规则处理请求和状态码，不会向服务器发出请求。'}
 lesson(92,({records,frame_id},s)=>{
   s(1,{records});s(2,{路径:'/frames/'+frame_id},{frame_id})
   return Object.hasOwn(records,frame_id)?s(4,{响应:[200,records[frame_id]]},{frame_id,records}):s(3,{响应:[404,'']})
 },api)
 const isPixel=v=>Number.isInteger(v)&&v>=0&&v<=255
 lesson(93,({payload},s)=>{
   const ok=s(1,{键正确:Object.keys(payload).sort().join(',')==='height,width'})
   const {width,height}=payload
   const good=ok&&s(2,{尺寸有效:[width,height].every(x=>Number.isInteger(x)&&x>=1&&x<=4096)},{payload})
   return good?s(4,{面积:width*height},{width,height}):s(3,{拒绝:null},{payload})
 })
 lesson(94,({payload},s)=>{
   s(1,{payload});const threshold=s(2,{阈值:Object.hasOwn(payload,'threshold')?payload.threshold:128})
   const {pixels}=payload
   const valid=s(3,{合法:Object.keys(payload).every(k=>['pixels','threshold'].includes(k))&&isPixel(threshold)&&Array.isArray(pixels)&&pixels.every(isPixel)},{payload,threshold})
   return valid?s(5,{响应:[200,pixels.filter(v=>v>=threshold).length]},{pixels,threshold}):s(4,{响应:[422,null]})
 },api)
 lesson(95,async({sizes},s)=>{
   const out=[];s(1,{sizes})
   for(const [w,h] of sizes){
     s(2,{w,h},{尺寸:[w,h]});const a=await Promise.resolve(w*h)
     s(3,{面积:a});out.push(a);s(4,{已完成:out},{a})
   }
   return out
 })
 lesson(95,async({sizes},s)=>{
   s(1,{任务数:sizes.length});s(2,{sizes},{sizes})
   const out=await Promise.all(sizes.map(async([w,h],i)=>{
     await Promise.resolve();return s(3,{面积:w*h},{i,w,h})
   }))
   return s(4,{结果:out},{sizes})
 },undefined,2)
 lesson(96,async({count,limit},s)=>{
   integer(limit);valid(Number.isInteger(count)&&count>=0&&count<=1024,'任务数范围为 0 到 1024。')
   let peak=0,active=0;s(1,{peak,active})
   for(let i=0;i<count;i+=limit){
     const jobs=s(2,{任务:range(Math.min(limit,count-i)).map(j=>j+i)},{count,limit,i})
     await Promise.all(jobs.map(async()=>{peak=Math.max(peak,++active);await Promise.resolve();active--}))
     s(3,{active,peak},{jobs})
   }
   return s(4,{峰值:peak},{count,limit})
 })
 lesson(96,async({count,limit},s)=>{
   integer(limit);valid(Number.isInteger(count)&&count>=0&&count<=1024,'任务数范围为 0 到 1024。')
   let peak=0,active=0,next=0;s(1,{limit,count})
   async function lane(){
     while(next<count){
       const id=next++;s(2,{任务:id},{空位:limit-active})
       peak=Math.max(peak,++active);s(3,{占用:active,peak},{id})
       await Promise.resolve();active--;s(4,{可用:limit-active},{id})
     }
   }
   await Promise.all(range(Math.min(limit,count)).map(lane))
   return s(5,{峰值:peak},{count,limit})
 },{note:'用固定数量的异步任务槽模拟信号量许可，计数器记录实际峰值。'},2)
 lesson(97,async({records},s)=>{
   const out=records.map(()=>null);s(1,{槽位:out})
   for(let i=0;i<records.length;i+=2){
     const batch=s(2,{当前批:records.slice(i,i+2)},{i,records});s(3,{消费者:batch.length})
     await Promise.all(batch.map(async([id,row],j)=>{
       await Promise.resolve();out[i+j]=[id,row.filter(x=>x!==0).length];s(4,{槽位:out},{id,row})
     }))
   }
   s(5,{终止数:2},{完成:out.length});return s(6,{结果:out},{records})
 },{note:'每轮并发消费至多两条任务。Python 版使用有界异步队列和结束标记。'})
 lesson(98,({text},s)=>{
   const [head,...rows]=s(1,{记录:parseCSV(text)})
   const id=head.indexOf('id'),a=head.indexOf('area')
   valid(id>=0&&a>=0,'表头需要 id 和 area。')
   const pairs=s(2,{有效行:rows.filter(r=>r[a].trim()).map(r=>[Number(r[id]),Number(r[a])])},{rows})
   const map=new Map();s(3,{索引:[]})
   for(const [k,v] of pairs){map.set(k,v);s(4,{索引:[...map]},{k,v})}
   const first=[...map].sort(order)
   for(const [k,v] of pairs)map.set(k,v)
   return s(5,{结果:[...map].sort(order),再次一致:JSON.stringify(first)===JSON.stringify([...map].sort(order))},{pairs})
 },sql)
 lesson(99,({frames},s)=>{
   s(1,{frames});const good=s(2,{逐帧合法:frames.map(r=>Array.isArray(r)&&r.length>0&&r.every(isPixel))})
   if(good.includes(false))return s(3,{响应:[422,{}]})
   const flags=s(4,{饱和:frames.map(r=>r.includes(255))},{frames})
   return s(5,{响应:[200,{frames:frames.length,saturated:flags.filter(Boolean).length}]})
 },api)
})()

;(()=>{
 live('C3',1,({readings,threshold},e)=>{
   const kept=[]
   e(1,{},{readings,threshold},'两个循环都读取这个列表，null 对应 Python 里的 None。')
   for(let i=0;i<=readings.length;i++){
     const v=readings[i]??null
     e(2,{readings,i},{停止:v===null},i===readings.length?'已到末尾。':'判断当前读数是否为缺测。')
     if(v===null)break
     e(3,{读数:v},{跳过:v<0},'负数不写入列表。')
     if(v<0)continue
     e(4,{原列表:kept,读数:v},{追加后:[...kept,v]},'每加入一个值，长度加一。');kept.push(v)
   }
   e(5,{readings},{kept},'收集过程在第一个停止标记处结束。')
   let valid=0,passed=0
   for(let i=0;i<=readings.length;i++){
     e(6,{i,总长:readings.length},{继续:i<readings.length},'第二条分支读取整行。')
     if(i===readings.length)break
     const v=readings[i];e(7,{读数:v},{缺失:v===null},'本分支只跳过缺测项。')
     if(v===null)continue
     valid++;if(v>=threshold)passed++
     e(8,{读数:v,threshold},{valid,passed},'有效数加一，达标数按条件更新。')
   }
   e(9,{valid,passed},{计数:[valid,passed]},'第一个值是有效数，第二个是达标数。')
   return {kept,valid,passed}
 },{defaults:{readings:[2,-1,0,null,7],threshold:2},presets:[{readings:[null,-1,0,null,7],threshold:2}]})
 live('C5',2,({calls},e)=>{
   function microns(length,scale){
     e(8,{length},{有效:length>=0},'长度为零也是合法测量。')
     if(length<0){e(9,{length},{结果:null},'原函数拒绝负长度。');return null}
     e(10,{length,scale},{微米:length*scale},'长度乘以每像素对应的微米数。');return length*scale
   }
   function check(fn){
     e(2,{原函数:fn.name},{包装:'wrapper'},'闭包保留原函数。')
     return function wrapper(length,scale){
       e(5,{scale},{拦截:scale<=0},'先判断标尺是否有效。')
       if(scale<=0){e(6,{scale},{结果:null},'标尺错误，原函数不会运行。');return null}
       e(7,{length,scale},{转交:[length,scale]},'把两个参数转发给闭包保存的原函数。')
       return fn(length,scale)
     }
   }
   e(1,{},{原函数:microns.name},'先创建函数。');const smart=check(microns)
   e(3,{原函数:microns.name},{smart:smart.name},'smart 现在调用包装函数。')
   return calls.map(([length,scale])=>{
     e(4,{},{length,scale},'从实参列表依次读取一组长度和标尺。');return smart(length,scale)
   })
 },{defaults:{calls:[[8,.25],[8,0],[-3,2]]},note:'calls 每行是 [像素长度, 每像素微米数]。'})
 live('C6',1,({A1,A2,B,threshold},e)=>{
   const ratios=[A1,A2,B].map((img,i)=>{
     if(!Array.isArray(img[0])||!img.flat().length)throw Error('每张图应为非空二维数组。')
     e(3*i+1,{},{图像:img},'行和列表示图像的两个空间轴。')
     const mask=img.map(row=>row.map(v=>+(v>=threshold)))
     e(3*i+2,{图像:img,threshold},{mask},'阈值判断不改变空间轴。')
     const count=mask.flat().reduce((a,b)=>a+b,0),ratio=count/mask.flat().length
     e(3*i+3,{mask},{比例:ratio,前景数:count},'先在单图内部求比例。');return ratio
   })
   const a=(ratios[0]+ratios[1])/2,b=ratios[2]
   e(10,{A:ratios.slice(0,2)},{均值:a},'按两幅图等权平均。')
   e(11,{B:[b]},{均值:b},'单图组的比例不变。')
   e(12,{分组比例:[a,b]},{A:a,B:b},'每个样本对应一个值。');return {A:a,B:b}
 },{defaults:{A1:[[8]],A2:[[0,0,0]],B:[[5,2],[3,7]],threshold:5}})
 live('C6',2,({values,windows},e)=>{
   if(values.length!==4||windows.length!==3)throw Error('本图展开四个读数和三次查询。任意长度请看第 59 课。')
   const prefix=[0]
   e(1,{},{prefix},'没有读取元素时的前缀和是零。')
   values.forEach((v,i)=>{
     e(3*i+2,{values,i},{读数:v},'读取下标 '+i+' 的元素。')
     const total=prefix[i]+v
     e(3*i+3,{旧值:prefix[i],v},{total},'复用上次的总和，只多算一次加法。')
     prefix.push(total);e(3*i+4,{total},{prefix},'写到第 '+(i+1)+' 个边界。')
   })
   e(14,{values},{prefix},'三个查询都读取同一张表。')
   return windows.map(([l,r],i)=>{
     if(!Number.isInteger(l)||!Number.isInteger(r)||l<0||r<l||r>4)throw Error('区间需满足 0 ≤ 左端 ≤ 右端 ≤ 4。')
     e(15+2*i,{prefix,l,r},{左边界:prefix[l],右边界:prefix[r]},'查找半开区间的两个前缀和。')
     const v=prefix[r]-prefix[l];e(16+2*i,{左:prefix[l],右:prefix[r]},{区间和:v},'右边界减去左边界。');return v
   })
 },{defaults:{values:[3,7,1,9],windows:[[1,3],[0,4],[2,2]]},note:'本图按四个读数、三个区间展开。任意长度的前缀和可到第 59 课运行。'})

 // Transformer 的每个层和头都有独立投影。张量统一按 [批次, 位置, 通道] 排列。
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
 const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
 const add=(a,b)=>a.map((v,i)=>v+b[i])
 const sum=a=>a.reduce((x,y)=>x+y,0)
 function softmax(v){
   const m=Math.max(...v),p=v.map(x=>Math.exp(x-m)),den=sum(p)
   return p.map(x=>x/den)
 }
 const mapRows=(x,f)=>x.map(batch=>batch.map((v,i)=>f(v,i)))
 function residual(x,y){
   return x.map((row,b)=>row.map((v,t)=>{
     const z=add(v,y[b][t]),avg=sum(z)/z.length
     const sd=Math.sqrt(sum(z.map(q=>(q-avg)**2))/z.length+1e-5)
     return z.map(q=>(q-avg)/sd)
   }))
 }
 live('C21',1,({source,target,vocab,width,heads,layers,seed},e)=>{
   if(![vocab,width,heads,layers,seed].every(Number.isInteger)||width<2||width>64||width%2||heads<1||width%heads||vocab<2||vocab>128||layers<1||layers>8)
     throw Error('width 需为 2–64 的偶数并能被正整数 heads 整除。词表大小 2–128，层数 1–8。')
   if(!source.length||source.length>4||source.length!==target.length||![source,target].every(x=>x.every(row=>Array.isArray(row)&&row.length===x[0].length&&row.length>0&&row.length<=16&&row.every(v=>Number.isInteger(v)&&v>=0&&v<vocab))))
     throw Error('两侧批量应相同且为 1–4。每侧各行等长，每行 1–16 个整数词号，范围是 0 至 vocab−1。')
   let state=seed>>>0
   const rnd=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296-.5)*2
   const weight=(out,dim)=>seq(out,()=>seq(dim,()=>rnd()*Math.sqrt(3/dim)))
   const linear=(x,w)=>mapRows(x,v=>w.map(u=>dot(v,u)))
   const emb=weight(vocab,width),embed=x=>mapRows(x,id=>emb[id].map(t=>t*Math.sqrt(width)))
   const h=width/heads,S=source[0].length,T=target[0].length
   function attend(x,mem,mask){
     const q=linear(x,weight(width,width)),k=linear(mem,weight(width,width)),v=linear(mem,weight(width,width))
     const att=q.map((row,b)=>seq(heads,j=>row.map((vec,t)=>{
       const scores=k[b].map((key,p)=>{
         if(mask?.[t][p])return -Infinity
         let z=0;for(let i=j*h;i<(j+1)*h;i++)z+=vec[i]*key[i]
         return z/Math.sqrt(h)
       })
       return softmax(scores)
     })))
     const joined=q.map((row,b)=>row.map((_,t)=>seq(width,i=>att[b][Math.floor(i/h)][t].reduce((a,w,p)=>a+w*v[b][p][i],0))))
     return [linear(joined,weight(width,width)),att]
   }
   function ffn(x){
     const hidden=mapRows(linear(x,weight(4*width,width)),v=>v.map(t=>Math.max(0,t)))
     return {hidden,update:linear(hidden,weight(width,4*width))}
   }
   e(1,{},{source,target},'源句与目标句各自等长，两个序列的长度可以不同。')
   const src=embed(source);e(2,{source},{src},'将每个词号映射为 '+width+' 个通道。')
   const pe=seq(Math.max(S,T),pos=>seq(width,i=>Math[i%2?'cos':'sin'](pos/10000**(2*Math.floor(i/2)/width))))
   e(3,{S,T,width},{pe},'相邻两个通道共用频率，分别取正弦和余弦。')
   let x=mapRows(src,(v,t)=>add(v,pe[t]))
   e(4,{src,pe},{x},'同一张位置表沿批次广播。')
   for(let i=1;i<=layers;i++){
     const label='编码器第 '+i+' 层。'
     const [context,attention]=attend(x,x)
     e(5,{x,heads},{context,attention},label+'各头宽度 '+h+'，权重最后两轴是源位置之间的关系。')
     const norm=residual(x,context);e(6,{x,context},{norm},label+'残差相加，沿最后一轴标准化。')
     const {hidden,update}=ffn(norm);e(7,{norm},{hidden,update},label+'通道先扩为 '+4*width+'，再投影回 '+width+'。')
     x=residual(norm,update);e(8,{norm,update},{x},label+'残差两侧的通道宽度相同。')
   }
   const memory=x;e(9,{x},{memory},'保留所有源位置供交叉注意力读取。')
   const ids=target.map(row=>[0,...row.slice(0,-1)])
   e(10,{target},{右移:ids},'真实答案右移，用 0 作为起始词。')
   const tgt=embed(ids);e(11,{ids},{tgt},'与源端共享词表。')
   const positions=pe.slice(0,T);e(12,{pe,T},{positions},'取目标序列所需的位置。')
   let y=mapRows(tgt,(v,t)=>add(v,positions[t]))
   e(13,{tgt,positions},{y},'通道与位置相加。')
   const mask=seq(T,i=>seq(T,j=>j>i))
   for(let i=1;i<=layers;i++){
     const label='解码器第 '+i+' 层。'
     const [prefix,attention]=attend(y,y,mask)
     e(14,{y,mask},{prefix,attention},label+'禁止读取未来，注意力权重的严格上三角为零。')
     const q=residual(y,prefix);e(15,{y,prefix},{q},label+'残差和归一化保留形状。')
     const [read,cross]=attend(q,memory)
     e(16,{q,memory},{cross,read},label+'权重轴依次为批次、头、目标位置、源位置。每行 '+S+' 个权重和为 1。')
     const norm=residual(q,read);e(17,{q,read},{norm},label+'返回向量数由查询长度决定。')
     const {hidden,update}=ffn(norm);e(18,{norm},{hidden,update},label+'每个词元使用同一组前馈参数。')
     y=residual(norm,update);e(19,{norm,update},{y},label+'混合前馈输出与残差。')
   }
   const logits=linear(y,emb);e(20,{y,词表:emb},{logits},'投影回词表，最后一轴现在有 '+vocab+' 项。')
   const probs=mapRows(logits,softmax),top=mapRows(probs,row=>row.indexOf(Math.max(...row)))
   e(21,{logits},{概率:probs,最大概率词号:top},'按词表归一化，每个位置的概率和为 1。')
   return {最大概率词号:top,各行概率和:mapRows(probs,sum)}
 },{defaults:{source:[[1,2,3,4,5],[5,4,3,2,1]],target:[[6,7,8],[9,10,11]],width:32,heads:4,layers:6,vocab:16,seed:21},
   presets:[{source:[[1,2,3]],target:[[4,5]],width:8,heads:2,layers:1,vocab:12,seed:21}],
   note:'完整前向计算，0 为起始词。可调层数、头数、宽度、词表和随机种子。用独立初始化的无偏置投影演示形状，未训练，数值与 PyTorch 版不同。'})
})()
