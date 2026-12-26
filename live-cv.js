'use strict';
// 100–165. 小矩阵直接用行、列索引，所有输出都由当前输入在 Worker 内计算。
(()=>{
const ok=(c,m)=>{if(!c)throw Error(m)}
const size=(n,lo=1,hi=256)=>{ok(Number.isInteger(n)&&n>=lo&&n<=hi,'整数范围为 '+lo+' 到 '+hi);return n}
const seq=(n,f=i=>i)=>Array.from({length:size(n,0,65536)},(_,i)=>f(i))
const mat=(h,w,f=()=>0)=>seq(h,i=>seq(w,j=>f(i,j)))
const map=(a,f)=>a.map((row,i)=>row.map((v,j)=>f(v,i,j)))
const T=a=>mat(a[0].length,a.length,(i,j)=>a[j][i])
const sum=a=>a.reduce((x,y)=>x+y,0)
const mean=a=>sum(a)/a.length
const dot=(a,b)=>sum(a.map((x,i)=>x*b[i]))
const product=(a,b)=>{const bt=T(b);return a.map(row=>bt.map(col=>dot(row,col)))}
const sq=x=>x*x
const clip=(v,a=0,b=1)=>Math.max(a,Math.min(v,b))
const evenRound=x=>x-Math.floor(x)===.5?2*Math.round(x/2):Math.round(x)
const mod=(x,n)=>(x%n+n)%n
const pi=Math.PI
const norm=a=>Math.sqrt(dot(a,a))
const imageOK=(a,m=128)=>ok(a.length&&a.length<=m&&a[0].length&&a[0].length<=m&&a.every(r=>r.length===a[0].length),'图像应为非空矩形，长宽上限 '+m)
const same=(a,b)=>ok(a.length===b.length&&(!Array.isArray(a[0])||a[0].length===b[0].length),'输入尺寸需要一致')
const defaultImage=[[0,0,0,0,0,0,0,0],[0,0,0,1,1,0,0,0],[0,0,1,1,1,1,0,0],[0,0,1,1,1,1,0,0],[0,0,1,1,1,1,0,0],[0,0,0,1,1,0,0,0],[0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0]]
const demo=(defaults,note)=>({defaults,note,compare:false})
const finish=(emit,n,inputs,name,y,msg)=>{emit(n,inputs,{[name]:y},msg);return y}

live(100,1,({x,weights},e)=>{
 const a=x.flat(),b=weights.flat();same(a,b)
 e(1,{x},{a});e(2,{weights},{b})
 const terms=a.map((v,i)=>v*b[i]);e(3,{a,b},{逐项乘积:terms})
 return finish(e,4,{terms},'点积',sum(terms),'所有位置求和，长度轴消失。')
})
live(100,2,({x},e)=>{
 imageOK(x);ok(x[0].length>1,'差分至少需要两列')
 e(1,{x},{原图:x})
 const right=x.map(r=>r.slice(1)),left=x.map(r=>r.slice(0,-1))
 e(2,{x},{right});e(3,{x},{left})
 return finish(e,4,{right,left},'横向差',map(right,(v,i,j)=>v-left[i][j]),'每对相邻列产生一列差值，宽度减少 1。')
},demo({x:[[3,8,1],[6,7,3]]},'两列之间的差即图像局部亮度变化。'))
live(101,1,({points,matrix},e)=>{
 const [a,b]=matrix,[x,y]=T(points);e(1,{points},{x,y})
 const xx=points.map(p=>dot(a,p));e(2,{x,y,a},{新横坐标:xx})
 const yy=points.map(p=>dot(b,p));e(3,{x,y,b},{新纵坐标:yy})
 return finish(e,4,{xx,yy},'变换后',T([xx,yy]))
})
for(const n of [1,2])live(102,n,({a,b},e)=>{
 same(a,b)
 const dif=a.map((v,i)=>v-b[i]),s=dot(dif,dif),d=Math.sqrt(s)
 const m=norm(a),r=norm(b),q=dot(a,b),cos=m*r===0?null:q/(m*r)
 if(n===1){
  e(1,{a,b},{按维配对:T([a,b])});e(2,{a,b},{差值:dif})
  e(3,{dif},{平方和:s});e(4,{s},{距离:d})
 }else{
  e(1,{a,b},{长度甲:m,长度乙:r});e(2,{m,r},{含零向量:m*r===0})
  if(m*r){e(3,{a,b},{点积:q});e(4,{q,m,r},{余弦:cos})}
 }
 return [d,cos]
})
live(103,1,({counts},e)=>{
 const total=sum(counts);ok(total>0&&counts.every(v=>v>=0),'频数应非负，且总量大于零')
 e(1,{counts},{total});const levels=seq(counts.length);e(2,{档数:counts.length},{levels})
 const p=counts.map(x=>x/total);e(3,{counts,total},{p})
 return finish(e,4,{levels,p},'期望亮度',dot(levels,p))
})
live(104,1,({values},e)=>{
 const m=mean(values),a=values.map(x=>x-m),sd=Math.sqrt(mean(a.map(sq)))
 e(1,{values},{均值:m});e(2,{values,m},{中心化:a});e(3,{a},{总体标准差:sd})
 const z=a.map(x=>sd?x/sd:0);e(4,{sd},sd?{需要除法:true}:{标准化:z})
 if(sd)e(5,{a,sd},{标准化:z})
 return [sd,z]
})
live(105,1,({x,y},e)=>{
 same(x,y)
 const mx=mean(x),my=mean(y);e(1,{x,y},{mx,my})
 const dx=x.map(a=>a-mx),dy=y.map(b=>b-my),above=dot(dx,dy)
 e(2,{dx,dy},{above});const below=dot(dx,dx);e(3,{dx},{below});ok(below>0,'x 至少需要两个不同的数')
 const slope=above/below;e(4,{above,below},{slope});const intercept=my-slope*mx;e(5,{my,slope,mx},{intercept})
 return [slope,intercept]
})
// 使用对称 Jacobi 旋转求出 XᵀX 的特征向量。
function svd(x){
 imageOK(x,32)
 const a=product(T(x),x),n=a.length,v=mat(n,n,(i,j)=>+(i===j))
 for(let round=0;round<50;round++){
  let changed=false
  for(let p=0;p<n-1;p++)for(let q=p+1;q<n;q++){
   if(Math.abs(a[p][q])<=1e-14*Math.max(1,Math.abs(a[p][p]),Math.abs(a[q][q])))continue
   changed=true
   const t=Math.atan2(2*a[p][q],a[q][q]-a[p][p])/2,c=Math.cos(t),s=Math.sin(t)
   function rotate(row){const u=row[p],w=row[q];row[p]=c*u-s*w;row[q]=s*u+c*w}
   v.forEach(rotate);a.forEach(rotate)
   for(let j=0;j<n;j++){
    const u=a[p][j],w=a[q][j];a[p][j]=c*u-s*w;a[q][j]=s*u+c*w
   }
  }
  if(!changed)break
 }
 const vt=T(v).map(row=>({row,av:x.map(r=>dot(r,row))})).map(o=>({...o,s:norm(o.av)})).sort((a,b)=>b.s-a.s).slice(0,Math.min(x.length,n))
 const u=[]
 for(const {av,s} of vt){
  if(s>1e-13*vt[0].s){u.push(av.map(x=>x/s));continue}
  for(let h=0;h<x.length;h++){
   let col=seq(x.length,i=>+(i===h))
   for(const r of u){const p=dot(col,r);col=col.map((v,i)=>v-p*r[i])}
   const length=norm(col)
   if(length>1e-8){u.push(col.map(x=>x/length));break}
  }
 }
 return {U:T(u),s:vt.map(o=>o.s),Vt:vt.map(o=>o.row)}
}
live(106,1,({x,k},e)=>{
 const {U,s,Vt}=svd(x);size(k,0,s.length);e(1,{x},{U,s,Vt})
 const left=U.map(r=>r.slice(0,k)),right=Vt.slice(0,k),weights=s.slice(0,k)
 e(2,{U,k},{left});e(3,{Vt,k},{right})
 return finish(e,4,{left,weights,right},'重建图像',map(x,(_,i,j)=>sum(weights.map((w,l)=>w*left[i][l]*right[l][j]))),'保留 '+k+' 个奇异值，重建矩阵与原图同形。')
})
live(107,1,({w,x,y},e)=>{
 const h=1e-5,leftW=w-h,rightW=w+h;e(1,{w,h},{leftW,rightW})
 const left=sq(leftW*x-y),right=sq(rightW*x-y)
 e(2,{leftW,x,y},{left});e(3,{rightW,x,y},{right})
 return finish(e,4,{left,right,h},'数值梯度',(right-left)/(2*h))
})
live(107,2,({w,x,y},e)=>{
 const r=w*x-y;e(1,{w,x,y},{残差:r});e(2,{r},{外层导数:2*r})
 e(3,{w,x},{内层导数:x});return finish(e,4,{外层:2*r,内层:x},'解析梯度',2*r*x)
})
live(108,1,({w,target,lr,steps},e)=>{
 size(steps,0,100);e(1,{w,target,lr,steps},{起始误差:w-target,轮数:steps})
 for(let i=0;i<steps;i++){
  const gradient=2*(w-target),next=w-lr*gradient
  e(2,{w,target},{gradient});e(3,{w,lr,gradient},{新参数:next});w=next
 }
 return finish(e,4,{steps,w},'最终参数',w)
})
live(108,2,({w,target,lr,steps},e)=>{
 size(steps,0,100);const initial=w-target,factor=1-2*lr,v=initial*factor**steps
 e(1,{w,target},{initial});e(2,{lr},{factor});e(3,{initial,factor,steps},{剩余误差:v})
 return finish(e,4,{target,v},'最终参数',target+v)
})
live(109,1,({signal,templates},e)=>{
 same(signal,templates[0]);e(1,{templates},{模板数:templates.length,候选:templates});e(2,{signal},{观测:signal})
 const dif=map(templates,(v,i,j)=>signal[j]-v),errors=dif.map(r=>dot(r,r))
 e(3,{templates,signal},{dif});e(4,{dif},{errors})
 return finish(e,5,{errors},'最优编号',errors.indexOf(Math.min(...errors)))
})
live(110,1,({image,bits},e)=>{
 const maximum=2**size(bits,1,32)-1
 e(1,{image,bits},{原始读数:image,有效位深:bits});e(2,{bits},{maximum})
 const capped=map(image,x=>clip(x,0,maximum));e(3,{image,maximum},{capped})
 return finish(e,4,{capped,maximum},'八位显示值',map(capped,x=>evenRound(x*255/maximum)))
})

// 针对本例的单通道 PNG，零号滤波器和单个 DEFLATE 原样块。
function png(x){
 imageOK(x);const h=x.length,w=x[0].length
 const be=n=>[n>>>24,n>>>16&255,n>>>8&255,n&255]
 function chunk(type,bytes){
  const data=[...[...type].map(c=>c.charCodeAt(0)),...bytes]
  let crc=-1
  for(const v of data){
   crc^=v
   for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)
  }
  return [...be(bytes.length),...data,...be(~crc)]
 }
 const rows=x.flatMap(row=>[0,...row]),n=rows.length
 let a=1,b=0
 for(const c of rows){a=(a+c)%65521;b=(b+a)%65521}
 const bytes=[137,80,78,71,13,10,26,10,
  ...chunk('IHDR',[...be(w),...be(h),8,0,0,0,0]),
  ...chunk('IDAT',[120,1,1,n&255,n>>8,~n&255,(~n>>8)&255,...rows,...be(b*65536+a)]),
  ...chunk('IEND',[])]
 return bytes
}
function readPNG(bytes){
 const view=new DataView(Uint8Array.from(bytes).buffer),w=view.getUint32(16),h=view.getUint32(20)
 return mat(h,w,(i,j)=>view.getUint8(49+i*(w+1)+j))
}
live(111,1,({image},e)=>{
 const pixels=map(image,x=>x&255)
 e(1,{image},{pixels,模式:'L',宽高:[pixels[0].length,pixels.length]})
 const bytes=png(pixels);e(2,{pixels},{PNG字节:bytes,总长度:bytes.length})
 const y=readPNG(bytes);e(3,{PNG字节:bytes},{解码:y})
 e(4,{pixels,y},{恢复图:y,变化像素:map(y,(v,i,j)=>+(v!==pixels[i][j])).flat().filter(Boolean).length})
 return y
},{note:'浏览器端采用无压缩的 PNG 数据块，解码器只读取本例创建的格式。'})
live(112,1,({stack},e)=>{
 size(stack.length,1,16);imageOK(stack[0],64)
 const frames=stack.map(x=>{same(stack[0],x);return map(x,v=>v&65535)})
 const h=frames[0].length,w=frames[0][0].length,n=h*w*2,header=2+10*12+4
 e(1,{stack},{页数:frames.length,第一页:frames[0],位深:16})
 const data=new ArrayBuffer(8+frames.length*(n+header)),dv=new DataView(data)
 const put=(k,v)=>dv.setUint32(k,v,true),short=(k,v)=>dv.setUint16(k,v,true)
 short(0,0x4949);short(2,42);put(4,8)
 frames.forEach((x,z)=>{
  let pos=8+z*(n+header),start=pos+header
  short(pos,10);pos+=2
  for(const [tag,value,type] of [[256,w,4],[257,h,4],[258,16,3],[259,1,3],[262,1,3],[273,start,4],[277,1,3],[278,h,4],[279,n,4],[339,1,3]]){
   short(pos,tag);short(pos+2,type);put(pos+4,1);put(pos+8,value);pos+=12
  }
  put(pos,z+1<frames.length?start+n:0)
  x.flat().forEach((v,i)=>short(start+i*2,v))
 })
 const bytes=new Uint8Array(data)
 e(2,{页数:frames.length,每页像素:h*w},{文件头:Array.from(bytes.slice(0,32)),TIFF字节数:data.byteLength})
 const read=new DataView(data.slice(0)),u32=k=>read.getUint32(k,true),offsets=[]
 for(let p=u32(4);p!==0;p=u32(p+2+12*read.getUint16(p,true)))offsets.push(u32(p+2+5*12+8))
 e(3,{首目录:u32(4)},{像素偏移:offsets})
 const y=offsets.map((offset,z)=>{
  const plane=mat(h,w,(i,j)=>read.getUint16(offset+(i*w+j)*2,true))
  e(4,{页号:z,offset},{plane});return plane
 })
 return finish(e,5,{页数:offsets.length,页内尺寸:[h,w]},'恢复堆栈',y)
},{note:'写出小端、无压缩、16 位灰度多页 TIFF，再沿目录链读取各页的像素。'})
live(113,1,({image,orientation},e)=>{
 const x=map(image,v=>v&255);e(1,{image,orientation},{x,方向:orientation})
 const k=[1,3,6,8].indexOf(orientation);ok(k>=0,'方向请选择 1、3、6 或 8')
 return finish(e,k+2,{x},'正向像素',[()=>x,()=>x.slice().reverse().map(r=>r.slice().reverse()),()=>T(x).map(r=>r.reverse()),()=>T(x).reverse()][k]())
})
const channel=(x,k)=>map(x,p=>p[k])
live(114,1,({image},e)=>{
 const c=image[0][0].length;ok([3,4].includes(c),'需要 RGB 或 RGBA 像素')
 const swap=x=>map(x,([r,g,b,...a])=>[b,g,r,...a])
 e(1,{image},{通道数:c,红:channel(image,0),蓝:channel(image,2)})
 e(2,{image},c===3?{绿:channel(image,1)}:{绿:channel(image,1),透明度:channel(image,3)})
 const y=swap(image);e(3,{image},{交换结果:y});e(4,{交换结果:y},{再次交换:swap(y)})
 return y
})
const linear=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4
const encode=x=>x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055
const each=(x,f)=>Array.isArray(x)?x.map(v=>each(v,f)):f(x)
live(115,1,({encoded},e)=>{
 const arr=encoded.flat(Infinity),low=arr.filter(v=>v<=.04045),high=arr.filter(v=>v>.04045)
 e(1,{encoded},{暗部掩码:each(encoded,x=>+(x<=.04045))})
 e(2,{暗部:low},{解码:low.map(linear)});e(3,{亮部:high},{解码:high.map(linear)})
 return finish(e,4,{encoded},'线性强度',each(encoded,linear))
})
for(const n of [1,2])live(116,n,({rgba,background},e)=>{
 const colors=map(rgba,p=>p.slice(0,3)),alpha=channel(rgba,3)
 const fg=map(colors,(p,i,j)=>p.map(v=>v*alpha[i][j])),bg=map(alpha,a=>background.map(v=>(1-a)*v))
 const out=map(fg,(p,i,j)=>p.map((v,k)=>v+bg[i][j][k]))
 if(n===1){
  e(1,{rgba},{colors});e(2,{rgba},{alpha});e(3,{colors,alpha},{fg})
  e(4,{background,alpha},{bg});e(5,{fg,bg},{RGB:out})
 }else{
  const a=out.flat(2),low=a.filter(x=>x<=.0031308),high=a.filter(x=>x>.0031308)
  e(1,{rgba,background},{合成:out});e(2,{low},{编码:low.map(encode)});e(3,{high},{编码:high.map(encode)})
  e(4,{background,合成:out},{显示:each(out,encode),底色:background.map(encode)})
 }
 return out
})
live(117,1,({hsv,center,width,min_sat},e)=>{
 const hue=channel(hsv,0),sat=channel(hsv,1);e(1,{hsv},{hue,sat})
 const arc=map(hue,h=>Math.min(Math.abs(h-center),1-Math.abs(h-center)));e(2,{hue,center},{arc})
 const gate=map(sat,s=>+(s>=min_sat));e(3,{sat,min_sat},{gate})
 return finish(e,4,{arc,width,gate},'掩码',map(arc,(d,i,j)=>+(d<=width&&gate[i][j])))
})
live(117,2,({rows,cols,value},e)=>{
 size(rows,2,64);size(cols,2,128)
 const hsv=mat(rows,cols,(i,j)=>[j/(cols-1),i/(rows-1),value])
 e(1,{rows,cols,value},{hsv})
 const rgb=map(hsv,([h,s,v])=>[5,3,1].map(n=>{const k=(n+6*h)%6;return v*(1-s*Math.max(0,Math.min(k,4-k,1)))}))
 e(2,{hsv},{rgb})
 const y=map(rgb,p=>dot(p.map(linear),[.2126729,.7151522,.072175]))
 return finish(e,3,{rgb,相对亮度:y},'相对明度',map(y,v=>(v>216/24389?116*Math.cbrt(v)-16:v*24389/27)/100))
},demo({rows:6,cols:12,value:1},'色相沿列、饱和度沿行改变，使用 D65 白点计算 L*/100。'))
live(118,1,({rgb},e)=>{
 const means=seq(3,k=>mean(channel(rgb,k).flat())),target=mean(means)
 ok(means.every(Boolean),'三通道平均值均需非零')
 const gains=means.map(v=>target/v)
 e(1,{rgb},{偏色图:rgb});e(2,{rgb},{means});e(3,{means},{target});e(4,{target,means},{gains})
 return finish(e,5,{rgb,gains},'平衡后',map(rgb,p=>p.map((x,k)=>x*gains[k])))
})
live(119,1,({height,width,fx,fy},e)=>{
 size(height,2,96);size(width,2,96)
 const x=mat(height,width,(r,c)=>.5+.5*Math.cos(2*pi*(fx*c+fy*r)))
 e(1,{fx,fy,height,width},{条纹:x})
 const sub=mat(Math.ceil(height/2),Math.ceil(width/2),(i,j)=>x[i*2][j*2])
 e(2,{x},{抽样:sub})
 e(3,{抽样:sub},{抽样图:sub,折叠频率:[fx*2-Math.round(fx*2),fy*2-Math.round(fy*2)]})
 return sub
},demo({height:12,width:24,fx:.48,fy:.03},'频率表示原图每个像素内的周期数，隔行隔列采样会使高频折叠。'))
live(119,2,({image},e)=>{
 const h=image.length,w=image[0].length;ok(h%2===0&&w%2===0,'长和宽都需要为偶数')
 e(1,{image},{h,w});const blocks=mat(h/2,w/2,(i,j)=>mat(2,2,(r,c)=>image[2*i+r][2*j+c]))
 e(2,{image},{blocks});const out=map(blocks,b=>mean(b.flat()));e(3,{blocks},{块均值:out})
 return finish(e,4,{h,w,块均值:out},'缩小图',out)
})
const basis=n=>mat(n,n,(k,i)=>Math.cos(pi*(i+.5)*k/n))
const scale=n=>seq(n,k=>Math.sqrt((k?2:1)/n))
const dctMatrix=n=>{const s=scale(n);return map(basis(n),(v,k)=>s[k]*v)}
function dct2(a,inverse=false){
 imageOK(a,64)
 const l=dctMatrix(a.length),r=dctMatrix(a[0].length)
 return product(product(inverse?T(l):l,a),inverse?r:T(r))
}
live(120,1,({row},e)=>{
 const n=size(row.length,1,128),b=basis(n),s=scale(n)
 e(1,{row},{频率序号:seq(n)});const p=b.map(r=>dot(r,row));e(2,{row,余弦基:b},{原始投影:p})
 e(3,{n},{归一系数:s});return finish(e,4,{p,s},'系数',p.map((v,k)=>v*s[k]))
})
live(120,2,({image,keep},e)=>{
 const coeff=dct2(image);e(1,{image},{coeff});e(2,{coeff},{对数强度:map(coeff,v=>Math.log1p(Math.abs(v)))})
 const low=map(coeff,(v,i,j)=>i<keep&&j<keep?v:0);e(3,{coeff,keep},{low})
 return finish(e,4,{low},'重建图',dct2(low,true))
},demo({image:defaultImage,keep:3},'保留系数矩阵左上角的低频正方形。'))
live(121,1,({coefficients,q},e)=>{
 ok(q>0,'量化步长应为正数')
 const x=map(coefficients,v=>v/q);e(1,{coefficients,q},{以步长为单位:x})
 const levels=map(x,evenRound);e(2,{x},{levels})
 const y=map(levels,k=>q*k);e(3,{levels,q},{反量化:y})
 e(4,{coefficients,y},{重建:y,量化误差:map(y,(v,i,j)=>v-coefficients[i][j])})
 return y
})

live(121,2,async({image,quality1,quality2},e)=>{
 imageOK(image,64)
 const input=map(image,v=>clip(Math.round(v),0,255)),w=input[0].length,h=input.length
 const qualities=[quality1,quality2];ok(qualities.every(q=>q>=1&&q<=100),'质量取 1 到 100')
 e(1,{image},{原始像素:input,质量:qualities})
 const raw=png(input),decoded=readPNG(raw)
 let images
 if(typeof OffscreenCanvas!=='undefined'&&typeof createImageBitmap==='function'){
  const cv=new OffscreenCanvas(w,h),ctx=cv.getContext('2d'),source=ctx.createImageData(w,h)
  input.flat().forEach((v,i)=>source.data.set([v,v,v,255],4*i))
  ctx.putImageData(source,0,0)
  const blobs=await Promise.all(qualities.map(q=>cv.convertToBlob({type:'image/jpeg',quality:q/100})))
  ok(blobs.every(b=>b.type==='image/jpeg'),'本机浏览器缺少 JPEG 编码器')
  e(2,{质量:qualities},{PNG字节:raw.length,JPEG字节:blobs.map(b=>b.size)},'PNG 使用无压缩块，JPEG 大小由本机浏览器编码器决定。')
  images=[]
  for(const blob of blobs){
   const bmp=await createImageBitmap(blob)
   ctx.drawImage(bmp,0,0);bmp.close()
   const pixels=ctx.getImageData(0,0,w,h).data
   images.push(mat(h,w,(i,j)=>pixels[4*(i*w+j)]))
  }
 }else{
  const dct=dct2(input),steps=qualities.map(q=>Math.max(1,100-q))
  const levels=steps.map(q=>map(dct,v=>evenRound(v/q)))
  e(2,{质量:qualities},{PNG字节:raw.length,教学步长:steps,非零系数:levels.map(l=>l.flat().filter(Boolean).length)},'本机没有浏览器编码器。改为全图 DCT 量化实验，不报告 JPEG 字节数。')
  images=levels.map((l,i)=>map(dct2(map(l,x=>x*steps[i]),true),v=>clip(Math.round(v),0,255)))
 }
 e(3,{质量:qualities},{无损:decoded,有损:images})
 const differences=[decoded,...images].map(x=>map(x,(v,i,j)=>Math.abs(v-input[i][j])))
 const mae=differences.map(m=>mean(m.flat()))
 e(4,{绝对误差:differences},{平均误差:mae})
 e(5,{原图:input},{两种质量的绝对误差:differences.slice(1)})
 return mae
},demo({image:map(defaultImage,v=>v*255),quality1:90,quality2:25},'使用浏览器 JPEG 编码器。若不支持离屏画布，将显示 DCT 量化近似实验。'))
live(122,1,({rgb},e)=>{
 const red=channel(rgb,0),green=channel(rgb,1),blue=channel(rgb,2)
 e(1,{rgb},{像素数:rgb.length*rgb[0].length,通道数:rgb[0][0].length})
 e(2,{rgb},{red,green,blue});const w=[.299,.587,.114],gray=map(rgb,p=>dot(w,p))
 e(3,{red,green,blue,w},{加权和:gray})
 return finish(e,4,{加权和:gray},'灰度图',gray,'每个像素的三个通道合并成一个亮度值。')
})
function histogram(flat,n=256){
 const hist=seq(size(n,1,1024),()=>0)
 for(const v of flat){ok(Number.isInteger(v)&&v>=0&&v<n,'灰度或桶号超出整数范围');hist[v]++}
 return hist
}
function cumulative(a){let t=0;return a.map(v=>t+=v)}
live(123,1,({image,bins},e)=>{
 e(1,{bins},{分箱宽度:256/size(bins,1,256)})
 const indices=map(image,x=>Math.floor(x*bins/256));e(2,{image,bins},{indices})
 const counts=histogram(indices.flat(),bins);e(3,{indices},{counts})
 e(4,{counts},{直方图:counts,像素总数:sum(counts)});return counts
})
live(124,1,({image},e)=>{
 const flat=image.flat(),hist=histogram(flat),cdf=cumulative(hist)
 e(1,{image},{hist});e(2,{hist},{cdf})
 const low=cdf[Math.min(...flat)],count=flat.length;e(3,{cdf},{low})
 const constant=low===count
 e(4,{low,count},constant?{灰度:map(image,v=>v/255)}:{恒定图:false})
 if(constant)return map(image,v=>v/255)
 return finish(e,5,{image,cdf,low,count},'均衡图',map(image,v=>(cdf[v]-low)/(count-low)))
})
live(124,2,({image,tile,limit,bins},e)=>{
 imageOK(image,48);size(tile,2,32);size(limit,1,1024);size(bins,2,32)
 const h=image.length,w=image[0].length,idx=map(image,v=>Math.floor(v*bins/256))
 e(1,{image,bins},{灰度桶:idx})
 const allHist=mat(Math.ceil(h/tile),Math.ceil(w/tile),(i,j)=>histogram(idx.slice(i*tile,(i+1)*tile).flatMap(r=>r.slice(j*tile,(j+1)*tile)),bins))
 e(2,{idx,tile},{局部直方图:allHist})
 const tables=map(allHist,a=>{
  const n=sum(a),limited=a.map(x=>Math.min(x,limit)),excess=n-sum(limited)
  return cumulative(limited.map(x=>x+excess/bins)).map(v=>v/n)
 })
 e(3,{局部直方图:allHist,limit},{重分配后的映射:tables})
 const y=map(idx,(k,i,j)=>bilinear(tables,(i+.5)/tile-.5,(j+.5)/tile-.5,a=>a[k]))
 return finish(e,4,{idx,tables},'区域插值结果',y)
},demo({image:mat(8,8,(i,j)=>i*20+j*7),tile:4,limit:2,bins:8},'教学版 CLAHE。limit 为单桶上限，剪掉的像素数在所有桶上均分，再做双线性插值。'))
for(const n of [1,2])live(125,n,({image,black,white,gamma},e)=>{
 ok(white>black&&gamma>0,'白点须大于黑点，指数为正数')
 const scaled=map(image,v=>(v-black)/(white-black)),x=map(scaled,v=>clip(v)),y=map(x,v=>v**gamma)
 if(n===1){
  e(1,{image,black,white},{窗口跨度:white-black});e(2,{image,black,white},{scaled});e(3,{scaled},{截断:x})
 }else{
  e(1,{image,black,white},{x});const bright=map(x,Math.sqrt),dark=map(x,sq)
  e(2,{x},{提亮:bright});e(3,{x},{压暗:dark});e(4,{bright,dark,gamma},{当前指数结果:y})
 }
 return y
})

// 空间邻域。zero 为补零，nearest 为复制边缘，wrap 为周期延拓。
function at(x,i,j,mode='nearest'){
 const h=x.length,w=x[0].length
 if(mode==='wrap')return x[mod(i,h)][mod(j,w)]
 if(mode==='zero')return x[i]?.[j]??0
 if(mode==='reflect'){
  function reflect(k,n){const a=mod(k,2*n);return a<n?a:2*n-1-a}
  return x[reflect(i,h)][reflect(j,w)]
 }
 return x[clip(i,0,h-1)][clip(j,0,w-1)]
}
const windowAt=(x,r,c,h=3,w=3,mode)=>mat(h,w,(i,j)=>at(x,r+i-(h>>1),c+j-(w>>1),mode))
const pad=(x,mode)=>mat(x.length+2,x[0].length+2,(i,j)=>at(x,i-1,j-1,mode))
const flip=x=>x.slice().reverse().map(r=>r.slice().reverse())
function corr(x,k,mode){
 imageOK(x);imageOK(k,33)
 const h=k.length,w=k[0].length
 return map(x,(_,r,c)=>{
  let total=0
  for(let i=0;i<h;i++)for(let j=0;j<w;j++)total+=k[i][j]*at(x,r+i-(h>>1),c+j-(w>>1),mode)
  return total
 })
}
const binomial=[.25,.5,.25],outer=w=>w.map(x=>w.map(y=>x*y))
const sobel=map([[-1,0,1],[-2,0,2],[-1,0,1]],x=>x/8)
function gaussianKernel(sigma){
 ok(sigma>0&&sigma<=4,'高斯标准差范围为 (0, 4]')
 const r=Math.round(4*sigma),kernel=seq(2*r+1,i=>Math.exp(-.5*sq((i-r)/sigma))),total=sum(kernel)
 return kernel.map(x=>x/total)
}
const separable=(x,w,mode)=>corr(corr(x,[w],mode),T([w]),mode)
const gaussian=(x,s)=>separable(x,gaussianKernel(s),'reflect')
const gradients=x=>[corr(x,sobel),corr(x,T(sobel))]
const magnitude=(a,b)=>map(a,(v,i,j)=>Math.hypot(v,b[i][j]))
function bilinear(x,r,c,f=v=>v){
 const i=Math.floor(r),j=Math.floor(c),dy=r-i,dx=c-j
 const row=a=>(1-dx)*f(at(x,a,j))+dx*f(at(x,a,j+1))
 return (1-dy)*row(i)+dy*row(i+1)
}
function random(seed){
 let state=seed>>>0
 return ()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
}
const disc=(n,r)=>mat(n,n,(i,j)=>+(Math.hypot(i-(n-1)/2,j-(n-1)/2)<r))
const movement4=[[-1,0],[0,1],[1,0],[0,-1]],movement8=movement4.concat([[-1,1],[1,1],[1,-1],[-1,-1]])
function positions(x,p=Boolean){
 const all=[]
 x.forEach((row,i)=>row.forEach((v,j)=>{if(p(v))all.push([i,j])}))
 return all
}
const neighbors=(a,i,j,moves)=>moves.map(([r,c])=>[i+r,j+c]).filter(([r,c])=>a[r]?.[c]!==undefined)
function flood(seeds,mask,moves){
 const result=map(mask,()=>0),queue=seeds.slice()
 for(const [i,j] of seeds)result[i][j]=1
 for(let k=0;k<queue.length;k++){
  const [i,j]=queue[k]
  for(const [r,c] of neighbors(mask,i,j,moves)){
   if(mask[r][c]&&!result[r][c]){result[r][c]=1;queue.push([r,c])}
  }
 }
 return {result,queue}
}
function threshold(x,low,high){
 ok(low<=high,'低阈值不能高于高阈值')
 const seeds=positions(x,v=>v>=high),gate=map(x,v=>+(v>=low))
 return {seeds,gate,...flood(seeds,gate,movement8)}
}
function canny(image,sigma,low,high){
 const blurred=gaussian(image,sigma),[gx,gy]=gradients(blurred),mag=magnitude(gx,gy)
 const thin=map(mag,(v,i,j)=>{
  if(!v)return 0
  const dx=gx[i][j]/v,dy=gy[i][j]/v
  return v>=bilinear(mag,i+dy,j+dx)&&v>=bilinear(mag,i-dy,j-dx)?v:0
 })
 return {blurred,gx,gy,mag,thin,...threshold(thin,low,high)}
}
function otsu(image){
 const a=image.flat(),lo=Math.min(...a),hi=Math.max(...a),hist=histogram(a)
 const counts=cumulative(hist),totals=cumulative(hist.map((v,i)=>v*i)),thresholds=seq(hi-lo,i=>i+lo)
 const left=thresholds.map(t=>counts[t]),right=left.map(v=>a.length-v)
 const lm=thresholds.map((t,i)=>totals[t]/left[i]),rm=thresholds.map((t,i)=>(totals[255]-totals[t])/right[i])
 const scores=thresholds.map((t,i)=>left[i]*right[i]*sq(lm[i]-rm[i]))
 return {thresholds,left,right,lm,rm,scores,best:hi===lo?lo:thresholds[scores.indexOf(Math.max(...scores))]}
}
for(const n of [1,2])live(126,n,({image,kernel},e)=>{
 const k=n===1?flip(kernel):kernel
 e(1,{image},{图像:image});e(2,{kernel},{滑动核:k})
 if(n===1)e(3,{image,k},{左上角窗口:windowAt(image,0,0,k.length,k[0].length,'zero')})
 return finish(e,n===1?4:3,{image,k},'响应图',corr(image,k,'zero'))
},n===2?{note:'本图按原核顺序计算互相关，课堂 step 则会将核翻转后计算卷积。',compare:false}:undefined)
live(127,1,({image},e)=>{
 e(1,{image},{像素:image});e(2,{原权重:[1,2,1]},{归一权重:binomial})
 const k=outer(binomial);e(3,{行核:binomial,列核:binomial},{k})
 return finish(e,4,{image,k},'平滑图',corr(image,k))
})
live(127,2,({image},e)=>{
 const horizontal=[binomial],vertical=T(horizontal);e(1,{权重:binomial},{horizontal,vertical})
 const temp=corr(image,horizontal);e(2,{image,horizontal},{temp})
 return finish(e,3,{temp,vertical},'平滑图',corr(temp,vertical))
})
live(127,3,({image,sigma},e)=>{
 e(1,{image},{对照图:corr(image,outer(binomial))})
 const k=gaussianKernel(sigma);e(2,{sigma},{高斯一维核:k})
 return finish(e,3,{image,k},'高斯平滑',separable(image,k,'reflect'))
},demo({image:defaultImage,sigma:2},'高斯核按给定标准差生成，边缘镜像延拓。'))
live(128,1,({image,seed,probability},e)=>{
 ok(probability>=0&&probability<=.5,'单类噪声比例需在 0 到 0.5 之间')
 const rand=random(seed),u=map(image,rand),dark=map(u,v=>+(v<probability)),bright=map(u,v=>+(v>1-probability))
 e(1,{seed,尺寸:[image.length,image[0].length]},{u});e(2,{u,probability},{椒点:dark});e(3,{u,probability},{盐点:bright})
 return finish(e,4,{image,dark,bright},'受损图',map(image,(v,i,j)=>dark[i][j]?0:bright[i][j]?1:v))
},demo({image:map(defaultImage,v=>.2+.6*v),seed:7,probability:.08},'椒点与盐点各占 probability 的概率，固定种子可重复对照。'))
live(128,2,({image},e)=>{
 e(1,{image},{受损图:image});const totals=corr(image,mat(3,3,()=>1))
 e(2,{image},{邻域和:totals});return finish(e,3,{totals},'均值图',map(totals,v=>v/9))
},{compare:false,note:'本图演示算术平均，与中值滤波的输出可做对比。'})
live(128,3,({image},e)=>{
 imageOK(image,48);e(1,{image},{补边:pad(image)})
 const samples=map(image,(_,i,j)=>windowAt(image,i,j).flat())
 e(2,{image},{九点窗口:samples})
 const y=map(samples,r=>r.slice().sort((a,b)=>a-b)[4]);e(3,{samples},{中值:y})
 return finish(e,4,{中值:y},'滤波图',y)
})
live(129,1,({image,sigma},e)=>{
 imageOK(image,32);ok(sigma>0,'亮度标准差需要大于零')
 const patches=map(image,(_,i,j)=>windowAt(image,i,j)),spatial=outer([1,2,1])
 e(1,{image},{patches});e(2,{一维核:[1,2,1]},{spatial})
 const range=map(patches,(p,i,j)=>map(p,v=>Math.exp(-.5*sq((v-image[i][j])/sigma))))
 e(3,{image,patches,sigma},{亮度权重:range})
 const weights=map(range,p=>map(p,(v,i,j)=>v*spatial[i][j]))
 e(4,{spatial,range},{weights})
 return finish(e,5,{weights,patches},'双边结果',map(weights,(w,i,j)=>dot(w.flat(),patches[i][j].flat())/sum(w.flat())))
})
live(130,1,({image,amount},e)=>{
 e(1,{image},{补边:pad(image)})
 const nb=corr(image,[[0,1,0],[1,0,1],[0,1,0]]);e(2,{image},{四邻域和:nb})
 const lap=map(nb,(v,i,j)=>v-4*image[i][j]);e(3,{image,nb},{lap})
 const y=map(image,(v,i,j)=>v-amount*lap[i][j]);e(4,{image,lap,amount},{锐化图:y})
 e(5,{锐化图:y},{越界数:y.flat().filter(x=>x<0||x>1).length,显示图:map(y,v=>clip(v))})
 return y
})
live(130,2,({image,amount,sigma},e)=>{
 e(1,{image},{原图:image});const bg=gaussian(image,sigma);e(2,{image,sigma},{bg})
 const detail=map(image,(v,i,j)=>v-bg[i][j]);e(3,{image,bg},{detail})
 return finish(e,4,{image,detail,amount},'反遮罩锐化',map(image,(v,i,j)=>v+amount*detail[i][j]))
},demo({image:defaultImage,amount:1,sigma:1.5},'amount 控制叠加的细节量。'))
live(131,1,({image},e)=>{
 const [gx,gy]=gradients(image);e(1,{image},{横向核:sobel,纵向核:T(sobel)})
 e(2,{image,核:sobel},{gx});e(3,{image,核:T(sobel)},{gy})
 const m=magnitude(gx,gy);e(4,{gx,gy},{幅值:m,方向弧度:map(gx,(v,i,j)=>Math.atan2(gy[i][j],v))});return m
})
live(132,1,({response,low,high},e)=>{
 const {seeds,gate,queue,result}=threshold(response,low,high)
 e(1,{response,high},{起点:seeds});e(2,{seeds},{邻居偏移:movement8,首点邻居:seeds.length?neighbors(response,...seeds[0],movement8):[]})
 e(3,{response,low},{可通行:gate});e(4,{seeds,gate},{入队顺序:queue})
 return finish(e,5,{队列长度:queue.length},'连通边缘',result)
})
live(132,2,({image,sigma,low,high},e)=>{
 e(1,{image},{灰度图:image})
 const {blurred,gx,gy,mag,thin,result}=canny(image,sigma,low,high)
 e(2,{image,sigma},{平滑:blurred,gx,gy,幅值:mag})
 e(3,{gx,gy,mag},{抑制后:thin})
 return finish(e,4,{thin,low,high},'边缘',result)
},demo({image:defaultImage,sigma:1,low:.05,high:.18},'沿归一化梯度方向双线性采样，比较中心与两侧响应，再按八邻接追踪。'))
live(133,1,({image},e)=>{
 const {thresholds,left,right,lm,rm,scores,best}=otsu(image)
 e(1,{image},{候选阈值:thresholds});e(2,{image,thresholds},{暗侧计数:left,均值:lm});e(3,{image,thresholds},{亮侧计数:right,均值:rm})
 e(4,{left,right,lm,rm},{分离度:scores})
 return finish(e,5,{thresholds,scores},'最佳阈值',best,thresholds.length?'并列时保留最小阈值。':'恒定图没有可分割的阈值，返回唯一亮度。')
})
live(134,1,({image,size:n,offset},e)=>{
 size(n,1,31);ok(n%2===1,'窗口大小为奇数')
 e(1,{image},{输入图:image})
 const bg=separable(image,seq(n,()=>1/n));e(2,{image,窗口:n},{bg})
 const t=map(bg,v=>v+offset);e(3,{bg,offset},{阈值图:t})
 return finish(e,4,{image,t},'前景',map(image,(v,i,j)=>+(v>t[i][j])))
})

const square=[[0,0],...movement8],cross=[[0,0],...movement4]
const binary=x=>map(x,v=>+!!v)
const morph=(x,dilate,moves=square)=>map(x,(_,i,j)=>+(dilate?moves.some(([r,c])=>x[i+r]?.[j+c]):moves.every(([r,c])=>x[i+r]?.[j+c])))
const opening=(x,m)=>morph(morph(x,false,m),true,m)
const closing=(x,m)=>morph(morph(x,true,m),false,m)
function fill(mask){
 const space=map(pad(mask,'zero'),v=>+!v)
 const outside=flood([[0,0]],space,movement4).result
 return {space,outside,y:map(mask,(_,i,j)=>+!outside[i+1][j+1])}
}
function components(mask,connectivity=4){
 ok([4,8].includes(connectivity),'邻接方式只支持 4 或 8')
 const moves=connectivity===4?movement4:movement8,labels=map(mask,()=>0),groups=[]
 for(const [i,j] of positions(mask)){
  if(labels[i][j])continue
  const stack=[[i,j]],group=[]
  groups.push(group);labels[i][j]=groups.length
  while(stack.length){
   const p=stack.pop();group.push(p)
   for(const [r,c] of neighbors(mask,...p,moves))if(mask[r][c]&&!labels[r][c]){
    labels[r][c]=groups.length;stack.push([r,c])
   }
  }
 }
 return {moves,labels,groups,count:groups.length}
}
function distances(mask){
 imageOK(mask,100)
 const bg=positions(mask,v=>!v);ok(bg.length,'图像中需要至少一个背景点')
 // 每行先找最近背景列，再沿纵轴最小化两项平方和。
 const columns=mask.map(row=>row.flatMap((x,j)=>x?[]:[j]))
 const horizontal=map(mask,(_,r,c)=>Math.min(...columns[r].map(j=>sq(c-j))))
 const d2=map(mask,(v,r,c)=>v?Math.min(...horizontal.map((row,i)=>sq(r-i)+row[c])):0)
 return {bg,d2,d:map(d2,Math.sqrt)}
}
// Zhang–Suen 双子迭代。每轮先标记再统一删除，保留线段端点。
function skeleton(mask){
 let x=binary(mask),counts=[]
 for(let turn=0;turn<x.length+x[0].length;turn++){
  const before=sum(x.flat())
  for(let part=0;part<2;part++)x=map(x,(v,i,j)=>{
   if(!v)return 0
   const around=[[ -1,0],[-1,1],[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1]].map(([r,c])=>at(x,i+r,j+c,'zero'))
   const n=sum(around),jumps=around.filter((a,k)=>!a&&around[(k+1)%8]).length
   const [u,,r,,d,,l]=around
   const blocked=part?u*r*l||u*d*l:u*r*d||r*d*l
   return +(n<2||n>6||jumps!==1||!!blocked)
  })
  const left=sum(x.flat());counts.push(left);if(left===before)break
 }
 return {x,counts}
}
function overlap(pred,truth){
 same(pred,truth)
 const joint=map(pred,(v,i,j)=>+(!!v&&!!truth[i][j])),tp=sum(joint.flat())
 const fp=sum(binary(pred).flat())-tp,fn=sum(binary(truth).flat())-tp,total=tp+fp+fn
 return {joint,tp,fp,fn,total,dice:total?2*tp/(total+tp):1,iou:total?tp/total:1}
}
for(const n of [1,2])live(135,n,({mask,operation},e)=>{
 const dilate=operation==='dilate';ok(dilate||operation==='erode','operation 为 dilate 或 erode')
 const x=binary(mask),padded=pad(x,'zero');e(1,{mask},{补边:padded})
 const counts=map(x,(_,i,j)=>sum(cross.map(([r,c])=>at(x,i+r,j+c,'zero'))))
 e(2,{padded,偏移:cross},{命中数:counts})
 const any=map(counts,v=>+(v>0)),all=map(counts,v=>+(v===5))
 e(3,{命中数:counts},n===1?{任一为真:any}:{全部为真:all})
 const y=dilate?any:all
 e(4,{operation},{所选操作:y,本图示范:n===1?any:all},'operation 决定实际返回值，图中分支可和它对照。')
 return y
})
for(const n of [1,2])live(136,n,({mask,operation},e)=>{
 ok(['open','close'].includes(operation),'operation 为 open 或 close')
 const first=morph(mask,n===2),second=morph(first,n===1)
 e(1,{mask,operation},{结构元素:mat(3,3,()=>1),本图:n===1?'开运算':'闭运算'})
 e(2,{mask},n===1?{腐蚀:first}:{膨胀:first})
 const result=operation==='open'?opening(mask):closing(mask)
 e(3,{first},{本图示范:second,所选操作:result},'对照本图顺序与 operation 指定的运算。')
 return result
})
live(136,3,({image,width},e)=>{
 size(width,1,15);ok(width%2,'窗口边长须为奇数');imageOK(image,48)
 e(1,{image},{灰度:image})
 const filter=(x,f)=>map(x,(_,i,j)=>f(...windowAt(x,i,j,width,width,'reflect').flat()))
 const min=filter(image,Math.min),bg=filter(min,Math.max)
 e(2,{image,width},{腐蚀:min,开运算:bg})
 return finish(e,3,{image,bg},'白顶帽',map(image,(v,i,j)=>v-bg[i][j]))
},demo({image:[[1,1,1],[1,8,1],[1,1,1]],width:3},'以灰度最小值和最大值实现开运算，边缘镜像延拓。'))
live(137,1,({mask},e)=>{
 const {space,outside,y}=fill(mask)
 e(1,{mask},{外扩背景:space});e(2,{space},{种子:[0,0]});e(3,{space,邻接:movement4},{外界:outside})
 return finish(e,4,{outside},'填充图',y)
})
live(137,2,({width,inner,outer},e)=>{
 size(width,1,15);ok(width%2&&inner>0&&outer>inner&&outer<12,'窗口为奇数，内半径小于外半径且外半径小于 12')
 const ring=mat(25,25,(i,j)=>{const r=Math.hypot(i-12,j-12);return +(inner<r&&r<outer)})
 e(1,{inner,outer},{圆环:ring})
 const offsets=mat(width,width,(i,j)=>[i-(width>>1),j-(width>>1)]).flat(),close=closing(ring,offsets)
 e(2,{ring,width},{闭运算:close})
 const {y}=fill(ring);e(3,{close},{泛洪填充:y,中心值对照:[close[12][12],y[12][12]]})
 return close
},demo({width:5,inner:4,outer:9},'固定 25 × 25 的图，比较局部闭运算和全局填洞。'))
live(138,1,({mask,connectivity},e)=>{
 const {moves,groups,labels,count}=components(mask,connectivity)
 e(1,{mask},{初始访问图:map(mask,()=>0)});e(2,{connectivity},{moves})
 const seeds=groups.map(a=>a[0])
 e(3,{mask},{各区域起点:seeds});e(4,{moves,seeds},{首点的图内邻居:count?neighbors(mask,...seeds[0],moves):[]})
 e(5,{seeds,moves},{深搜访问顺序:groups.flat(),分量图:labels})
 return finish(e,6,{labels},'连通区域数',count)
})
for(const n of [1,2])live(139,n,({mask,dy,dx},e)=>{
 const p=positions(mask),count=p.length;e(1,{mask},{前景坐标:p})
 if(n===1)e(2,{前景坐标:p},{空集:!count})
 if(!count)return []
 const [r,c]=T(p),area=count*dy*dx,y=mean(r)*dy,x=mean(c)*dx
 if(n===1){e(3,{前景坐标:p},{count});e(4,{count,dy,dx},{实际面积:area})}
 else{e(2,{r,dy},{y});e(3,{c,dx},{x});e(4,{y,x},{质心:[y,x]})}
 return [area,y,x]
})
live(139,3,({image,threshold,connectivity},e)=>{
 const mask=opening(map(image,v=>+(v>threshold)),cross);e(1,{image,threshold},{mask})
 const {labels,groups}=components(mask,connectivity);e(2,{mask,connectivity},{labels})
 const centers=groups.map(p=>T(p).map(mean));e(3,{labels},{质心:centers,面积:groups.map(p=>p.length)})
 const marked=image.map(r=>r.slice());centers.forEach(([r,c])=>marked[Math.round(r)][Math.round(c)]=1)
 e(4,{image,centers},{点亮质心:marked});return centers
},demo({image:defaultImage.map(r=>r.concat(r)),threshold:.55,connectivity:4},'先通过十字开运算移除孤立点，质心坐标按像素计算。'))
live(140,1,({mask},e)=>{
 const {bg,d2,d}=distances(mask),fg=positions(mask)
 e(1,{mask},{背景:bg});e(2,{mask},{前景:fg})
 e(3,{bg,fg},{首点候选:fg.length?bg.map(([i,j])=>sq(i-fg[0][0])+sq(j-fg[0][1])):[],最小平方距离:d2})
 return finish(e,4,{d2},'距离图',d)
})
live(140,2,({rx,ry},e)=>{
 ok(rx>0&&rx<=18&&ry>0&&ry<=12,'横半径取 (0, 18]，纵半径取 (0, 12]')
 const mask=mat(27,39,(i,j)=>+(sq((j-19)/rx)+sq((i-13)/ry)<=1))
 e(1,{rx,ry},{mask})
 const {x,counts}=skeleton(mask);e(2,{mask},{骨架:x,逐轮剩余:counts})
 e(3,{mask},{距离:distances(mask).d,骨架:x});return x
},demo({rx:14,ry:5},'用 Zhang–Suen 细化比较骨架与距离场。'))
live(141,1,({mask,seeds},e)=>{
 e(1,{mask},{前景:binary(mask)})
 const terrain=map(distances(mask).d,v=>-v);e(2,{mask},{负距离:terrain})
 const markers=map(mask,()=>0)
 seeds.forEach(([r,c],i)=>{ok(mask[r]?.[c]&&!markers[r][c],'种子需为互异的前景坐标');markers[r][c]=i+1})
 e(3,{mask,seeds},{markers})
 const result=watershed(mask,markers,terrain)
 return finish(e,4,{terrain,markers},'区域标签',result,'先淹没较低的地形，同高度按入队先后传播。')
})
function watershed(mask,markers,terrain){
 const result=markers.map(r=>r.slice())
 let age=0
 const q=positions(markers).map(([r,c])=>({r,c,level:terrain[r][c],age:age++}))
 while(q.length){
  q.sort((a,b)=>b.level-a.level||b.age-a.age)
  const {r,c,level}=q.pop()
  for(const [i,j] of neighbors(mask,r,c,movement4)){
   if(!mask[i][j]||result[i][j])continue
   result[i][j]=result[r][c];q.push({r:i,c:j,level:Math.max(level,terrain[i][j]),age:age++})
  }
 }
 return result
}
live(142,1,({image,rounds},e)=>{
 size(rounds,0,50);const flat=image.flat();let a=Math.min(...flat),b=Math.max(...flat)
 e(1,{image},{a,b})
 function brighter(v){return Math.abs(v-b)<Math.abs(v-a)}
 for(let i=0;i<rounds;i++){
  const low=flat.filter(x=>!brighter(x)),high=flat.filter(brighter);e(2,{a,b,flat},{low,high})
  if(low.length)a=mean(low);if(high.length)b=mean(high)
  e(3,{low},{a});e(4,{high},{b});e(5,{a,b},{已完成轮数:i+1,剩余:rounds-i-1})
 }
 return finish(e,6,{a,b,image},'亮组掩膜',map(image,v=>+brighter(v)))
})
live(143,1,({width,radius,noise,seed},e)=>{
 size(width,5,64);ok(radius>0&&radius<width/2,'半径应小于图像半宽')
 const truth=disc(width,radius),rand=random(seed)
 const image=map(truth,v=>clip(Math.round(255*(.25+.4*v+noise*Math.sqrt(-2*Math.log(1-rand()))*Math.cos(2*pi*rand()))),0,255))
 e(1,{width,radius,noise,seed},{truth,image})
 const t=otsu(image).best,raw=map(image,v=>+(v>t));e(2,{image},{阈值:t,原始分割:raw})
 const opened=opening(raw,cross),clean=closing(opened,cross);e(3,{raw},{opened,clean})
 const scores=[raw,clean].map(x=>{const o=overlap(x,truth);return [o.dice,o.iou]})
 e(4,{raw,clean,truth},{清理前后:scores},'两行按清理前后排列，每行依次为 Dice 和 IoU。')
 return scores
},demo({width:20,radius:5,noise:.13,seed:23},'小图高斯加噪，用八位灰度做 Otsu 分割，再做十字开闭运算。'))
for(const n of [2,3])live(143,n,({pred,truth},e)=>{
 const {joint,tp,fp,fn,total,dice,iou}=overlap(pred,truth)
 e(1,{pred,truth},{交集:joint,tp});e(2,{pred,truth,tp},n===2?{fp,fn}:{并集大小:total})
 e(3,{total},total?{双空:false}:{双空:true,重叠分:1})
 if(total)e(4,{tp,fp,fn},n===2?{Dice:dice}:{IoU:iou})
 return [dice,iou]
})

// 局部特征与图像配准
function harris(image,sigma,k){
 const [gx,gy]=gradients(image),xx=gaussian(map(gx,sq),sigma),yy=gaussian(map(gy,sq),sigma)
 const xy=gaussian(map(gx,(v,i,j)=>v*gy[i][j]),sigma)
 return map(xx,(v,i,j)=>v*yy[i][j]-sq(xy[i][j])-k*sq(v+yy[i][j]))
}
function strongest(scores,distance,limit){
 const picked=[]
 for(const p of scores.sort((a,b)=>b[2]-a[2])){
  if(picked.every(([i,j])=>Math.max(Math.abs(i-p[0]),Math.abs(j-p[1]))>distance))picked.push(p)
  if(picked.length>=limit)break
 }
 return picked
}
const overlay=(x,pts)=>{const out=x.map(r=>r.slice());for(const [i,j] of pts)out[i][j]=1;return out}
live(144,1,({gradients},e)=>{
 const [gx,gy]=T(gradients);e(1,{gradients},{gx,gy})
 const xx=dot(gx,gx),xy=dot(gx,gy),yy=dot(gy,gy);e(2,{gx,gy},{结构张量:[[xx,xy],[xy,yy]]})
 const det=xx*yy-xy*xy,cost=.04*sq(xx+yy);e(3,{xx,xy,yy},{行列式:det});e(4,{xx,yy},{迹惩罚:cost})
 return finish(e,5,{det,cost},'响应',det-cost)
})
live(144,2,({image,sigma,k,distance,relative},e)=>{
 const score=harris(image,sigma,k);e(1,{image,sigma,k},{score})
 const t=Math.max(0,Math.max(...score.flat())*relative)
 const peaks=strongest(positions(score,v=>v>t).map(([i,j])=>[i,j,score[i][j]]),distance,64)
 e(2,{score,阈值:t,distance},{峰值行列与得分:peaks})
 e(3,{image,peaks},{角点亮标:overlay(image,peaks)});return peaks
},demo({image:defaultImage,sigma:.8,k:.04,distance:1,relative:.05},'以 Sobel 梯度和高斯平滑计算窗口结构张量，抑制邻近峰。'))
const segments=(ring,run)=>ring.map((_,i)=>seq(run,j=>ring[(i+j)%ring.length]))
live(145,1,({ring,center,t,run},e)=>{
 size(run,1,ring.length);size(ring.length,1,128)
 const lo=center-t,hi=center+t;e(1,{ring,center,t},{暗界:lo,亮界:hi})
 const rows=segments(ring,run);e(2,{ring,run},{候选连续段:rows})
 const bright=rows.map(r=>r.every(v=>v>hi)),dark=rows.map(r=>r.every(v=>v<lo))
 e(3,{rows,hi},{bright});e(4,{rows,lo},{dark})
 return finish(e,5,{bright,dark},'角点',bright.includes(true)||dark.includes(true))
})
function hamming(a,b){
 const xor=a.map((x,i)=>x^b[i]),bits=xor.map(v=>seq(8,k=>(v>>k)&1))
 return {xor,bits,d:sum(bits.flat())}
}
live(146,1,({a,b},e)=>{
 same(a,b);e(1,{a,b},{成对字节:T([a,b])})
 const {xor,bits,d}=hamming(a,b);e(2,{a,b},{xor});e(3,{xor},{bits})
 return finish(e,4,{bits},'汉明距离',d)
})
const featureImage=mat(24,24,(i,j)=>+(i>=5&&i<=10&&j>=4&&j<=9||sq(i-16)+sq(j-14)<=9||i>=4&&i<=7&&j>=16&&j<20))
live(146,2,({image,maxFeatures,threshold,seed},e)=>{
 imageOK(image,64);size(maxFeatures,1,32);ok(threshold>=0,'亮度差阈值必须非负')
 const offsets=[[-3,0],[-3,1],[-2,2],[-1,3],[0,3],[1,3],[2,2],[3,1],[3,0],[3,-1],[2,-2],[1,-3],[0,-3],[-1,-3],[-2,-2],[-3,-1]]
 e(1,{image,maxFeatures,threshold},{半径三圆环:offsets,预算:maxFeatures})
 const candidates=[]
 for(let i=3;i<image.length-3;i++)for(let j=3;j<image[0].length-3;j++){
  const ring=offsets.map(([r,c])=>image[i+r][j+c]-image[i][j])
  const score=Math.max(...segments(ring,9).map(run=>Math.max(Math.min(...run),-Math.max(...run))))
  if(score>threshold)candidates.push([i,j,score])
 }
 const points=strongest(candidates,2,maxFeatures).map(([i,j])=>{
  let mx=0,my=0
  for(let r=-3;r<=3;r++)for(let c=-3;c<=3;c++)if(r*r+c*c<=9){
   mx+=c*image[i+r][j+c];my+=r*image[i+r][j+c]
  }
  return [i,j,Math.atan2(my,mx)]
 })
 e(2,{候选数:candidates.length,threshold},{关键点与弧度:points})
 e(3,{image,points},{标记:overlay(image,points)})
 const rand=random(seed),pairs=seq(256,()=>seq(4,()=>rand()*4-2))
 const descriptors=points.map(([i,j,angle])=>{
  const c=Math.cos(angle),s=Math.sin(angle),read=(x,y)=>bilinear(image,i+y*c+x*s,j+x*c-y*s)
  const bits=pairs.map(([a,b,u,v])=>+(read(a,b)<read(u,v)))
  return seq(32,k=>sum(bits.slice(k*8,k*8+8).map((v,j)=>v<<j)))
 })
 const distance=points.length>=2?hamming(descriptors[0],descriptors[1]).d:null
 e(4,{points,seed},{描述子:descriptors,前两点汉明距离:distance})
 return descriptors
},demo({image:featureImage,maxFeatures:12,threshold:.1,seed:31},'单尺度 ORB 教学版。用 FAST-9、灰度质心方向和旋转后的 256 对随机采样生成 BRIEF，不使用 OpenCV 的金字塔和固定采样表。'))
function unit(a){const n=norm(a);return n?a.map(v=>v/n):a}
function siftFeatures(image,threshold,budget){
 const layers=[.65,.92,1.30,1.84,2.60,3.68].map(s=>gaussian(image,s))
 const dog=layers.slice(1).map((a,t)=>map(a,(v,i,j)=>v-layers[t][i][j]))
 const candidates=[]
 for(let t=1;t<dog.length-1;t++)for(let i=1;i<image.length-1;i++)for(let j=1;j<image[0].length-1;j++){
  const v=dog[t][i][j];if(Math.abs(v)<threshold)continue
  let peak=true
  for(let k=t-1;k<=t+1;k++)for(let r=i-1;r<=i+1;r++)for(let c=j-1;c<=j+1;c++){
   if(k===t&&r===i&&c===j)continue
   if((v>0?1:-1)*(dog[k][r][c]-v)>0)peak=false
  }
  if(peak)candidates.push([i,j,Math.abs(v),t])
 }
 const keys=strongest(candidates,1,budget)
 const gradientsByScale=layers.map(gradients)
 const descriptors=keys.map(([i,j,_,t])=>{
  const [gx,gy]=gradientsByScale[t]
  const bins=seq(36,()=>0),samples=[]
  for(let r=-8;r<8;r++)for(let c=-8;c<8;c++){
   const x=at(gx,i+r,j+c),y=at(gy,i+r,j+c)
   const a=mod(Math.atan2(y,x),2*pi),w=Math.hypot(x,y)*Math.exp(-(r*r+c*c)/32)
   bins[Math.round(a*18/pi)%36]+=w;samples.push([r,c,a,w])
  }
  const dir=bins.indexOf(Math.max(...bins))*pi/18,desc=seq(128,()=>0)
  for(const [r,c,a,w] of samples){
   const u=Math.floor((c*Math.cos(dir)+r*Math.sin(dir)+8)/4)
   const v=Math.floor((r*Math.cos(dir)-c*Math.sin(dir)+8)/4)
   if(u<0||u>3||v<0||v>3)continue
   desc[(v*4+u)*8+mod(Math.round((a-dir)*4/pi),8)]+=w
  }
  return unit(unit(desc).map(v=>Math.min(v,.2)))
 })
 return {keys,descriptors}
}
const nearestTwo=(query,candidates)=>candidates.map((v,i)=>[norm(v.map((x,j)=>x-query[j])),i]).sort((a,b)=>a[0]-b[0]).slice(0,2)
live(147,1,({image,shift,budget,threshold,ratio},e)=>{
 size(budget,1,24);imageOK(image,64);ok(Number.isInteger(shift),'平移量应为整数')
 const moved=map(image,(_,i,j)=>at(image,i,j-shift,'wrap'));e(1,{image,shift},{平移后:moved})
 e(2,{budget,threshold},{最多特征数:budget,对比度下限:threshold,描述子长度:128})
 const a=siftFeatures(image,threshold,budget);e(3,{image},a)
 const b=siftFeatures(moved,threshold,budget);e(4,{moved},b)
 const matches=[]
 if(b.keys.length>=2)a.descriptors.forEach((q,i)=>{
  const [first,second]=nearestTwo(q,b.descriptors)
  if(first[0]<ratio*second[0])matches.push([i,first[1],b.keys[first[1]][1]-a.keys[i][1]])
 })
 e(5,{ratio,参考点:a.keys,候选点:b.keys},{参考编号_候选编号_横向位移:matches})
 return matches
},demo({image:featureImage,shift:2,budget:16,threshold:.015,ratio:.75},'单组尺度的 SIFT 教学版。用高斯差分极值和主方向对齐的 4×4×8 梯度直方图，不含亚像素拟合与三线性分箱。'))
live(147,2,({query,candidates,ratio},e)=>{
 ok(candidates.length>=2&&candidates.every(p=>p.length===query.length),'至少需要两行与查询向量等长的候选')
 const dif=map(candidates,(v,i,j)=>query[j]-v);e(1,{query,candidates},{dif})
 const distances=dif.map(norm);e(2,{dif},{distances})
 const [first,second]=nearestTwo(query,candidates);e(3,{distances},{最近距离与下标:first,次近距离与下标:second})
 const pass=first[0]<ratio*second[0];e(4,{first,second,ratio},{通过:pass,下标:pass?first[1]:-1})
 if(!pass)e(5,{通过:pass},{拒绝:-1});return pass?first[1]:-1
})
live(148,1,({points,angle,limit},e)=>{
 size(limit,0,1024)
 e(1,{points},{横坐标:points.map(p=>p[0]),纵坐标:points.map(p=>p[1])})
 const t=angle*pi/180,normal=[Math.cos(t),Math.sin(t)];e(2,{angle},{normal})
 const rho=points.map(p=>evenRound(dot(p,normal)));e(3,{points,normal},{rho})
 const votes=seq(2*limit+1,()=>0);rho.forEach(r=>{if(Math.abs(r)<=limit)votes[r+limit]++})
 e(4,{rho,limit},{votes});const peak=Math.max(...votes);e(5,{votes},{最大票数:peak,峰值距离:peak?votes.indexOf(peak)-limit:null})
 return votes
})
function circleOffsets(radius){
 size(radius,1,64)
 const offsets=[]
 for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++)if(Math.round(Math.hypot(i,j))===radius)offsets.push([i,j])
 return offsets
}
function circleVotes(edge,offsets,e){
 const pts=positions(edge),votes=map(edge,()=>0)
 const centers=(r,c)=>offsets.map(([i,j])=>[r-i,c-j]),valid=([i,j])=>votes[i]?.[j]!==undefined
 if(e){
  e(1,{edge},{pts});e(2,{offsets},{候选方向数:offsets.length,offsets})
  const first=pts.length?centers(...pts[0]):[];e(3,{首点:pts[0]||[],offsets},{首点候选:first})
  e(4,{first},{首点图内候选:first.filter(valid)})
 }
 for(const p of pts)for(const [i,j] of centers(...p))if(valid([i,j]))votes[i][j]++
 if(e)e(5,{pts,offsets},{votes})
 return votes
}
live(149,1,({edge,offsets},e)=>circleVotes(edge,offsets,e))
function peakAt(x){const a=x.flat(),k=a.indexOf(Math.max(...a));return [Math.floor(k/x[0].length),k%x[0].length]}
live(149,2,({width,row,col,radius,radii},e)=>{
 size(width,3,64);size(radius,1,64);size(radii.length,1,10)
 const edge=mat(width,width,(i,j)=>+(Math.round(Math.hypot(i-row,j-col))===radius))
 e(1,{row,col,radius},{edge});const all=radii.map(circleOffsets)
 e(2,{radii},{圆周像素数:all.map(a=>a.length)})
 const fields=all.map(offsets=>map(circleVotes(edge,offsets),v=>v/offsets.length))
 e(3,{edge,radii},{fields})
 const peaks=fields.map((m,k)=>{const [r,c]=peakAt(m);return [radii[k],r,c,m[r][c]]})
 e(4,{fields},{半径_行_列_得票率:peaks});return peaks
},demo({width:19,row:8,col:9,radius:5,radii:[3,5,7]},'圆周用四舍五入后的半径栅格化，各半径票数按圆周像素数归一。'))
live(150,1,({points,matrix},e)=>{
 const p=points.map(([x,y])=>[x,y,1]);e(1,{points},{齐次坐标:p})
 const [a,b]=matrix;e(2,{matrix},{第一行:a,第二行:b})
 const x=p.map(r=>dot(r,a)),y=p.map(r=>dot(r,b));e(3,{p,a},{x});e(4,{p,b},{y})
 return finish(e,5,{x,y},'坐标',T([x,y]))
})
live(150,2,({image,angle,scale},e)=>{
 ok(scale>0,'缩放系数应为正数')
 const x=(image[0].length-1)/2,y=(image.length-1)/2
 e(1,{image},{中心坐标:[x,y]})
 const a=Math.cos(angle*pi/180)*scale,b=Math.sin(angle*pi/180)*scale
 const m=[[a,b,(1-a)*x-b*y],[-b,a,b*x+(1-a)*y]];e(2,{angle,scale},{仿射矩阵:m})
 const uv=map(image,(_,i,j)=>[x+(a*(j-x)-b*(i-y))/sq(scale),y+(b*(j-x)+a*(i-y))/sq(scale)])
 e(3,{仿射矩阵:m},{源坐标:uv})
 return finish(e,4,{image,uv},'旋转图',map(uv,([u,v])=>bilinear(image,v,u)),'采用双线性插值，超出范围的像素按最近边界延拓。')
},demo({image:defaultImage,angle:25,scale:.85},'绕中心旋转并缩放，边界采用复制延拓。'))
live(151,1,({image,row,col},e)=>{
 const h=image.length,w=image[0].length;e(1,{image},{h,w})
 const r=clip(row,0,h-1),c=clip(col,0,w-1),i=Math.floor(r),j=Math.floor(c),dr=r-i,dc=c-j
 const quad=mat(2,2,(u,v)=>at(image,i+u,j+v));e(2,{row,col,h,w},{四邻点:quad,dr,dc})
 const [top,bottom]=quad.map(p=>dot(p,[1-dc,dc]));e(3,{上边:quad[0],dc},{top});e(4,{下边:quad[1],dc},{bottom})
 return finish(e,5,{top,bottom,dr},'插值',(1-dr)*top+dr*bottom)
})
live(151,2,({image,stride,rows,cols},e)=>{
 size(stride);size(rows,2,96);size(cols,2,96)
 const x=image.filter((_,i)=>i%stride===0).map(r=>r.filter((_,j)=>j%stride===0));e(1,{image,stride},{稀疏图:x})
 const coords=mat(rows,cols,(i,j)=>[i*(x.length-1)/(rows-1),j*(x[0].length-1)/(cols-1)])
 e(2,{rows,cols},{查询网格:coords})
 const near=map(coords,([r,c])=>x[Math.round(r)][Math.round(c)]);e(3,{x,coords},{near})
 e(4,{near},{最近邻:near,双线性:map(coords,([r,c])=>bilinear(x,r,c))});return near
},demo({image:defaultImage,stride:2,rows:12,cols:12},'先按 stride 抽样，再在同一查询网格比较两种插值。'))
function solve(matrix,b){
 const rows=matrix.map((r,i)=>[...r,b[i]])
 for(let k=0;k<rows.length;k++){
  let p=k
  for(let j=k+1;j<rows.length;j++)if(Math.abs(rows[j][k])>Math.abs(rows[p][k]))p=j
  ;[rows[p],rows[k]]=[rows[k],rows[p]]
  const pivot=rows[k][k];ok(Math.abs(pivot)>1e-12,'点的排列导致单应矩阵无法唯一确定')
  rows[k]=rows[k].map(x=>x/pivot)
  for(let j=0;j<rows.length;j++)if(j!==k){
   const factor=rows[j][k];rows[j]=rows[j].map((x,l)=>x-factor*rows[k][l])
  }
 }
 return rows.map(r=>r.at(-1))
}
live(152,1,({src,dst,points},e)=>{
 ok(src.length===4&&dst.length===4,'请提供四对对应点')
 const pairs=src.map((p,i)=>[...p,...dst[i]]);e(1,{src,dst},{pairs})
 const rowsX=pairs.map(([x,y,u])=>[x,y,1,0,0,0,-u*x,-u*y]);e(2,{pairs},{rowsX})
 const rowsY=pairs.map(([x,y,u,v])=>[0,0,0,x,y,1,-v*x,-v*y]);e(3,{pairs},{rowsY})
 const targets=T(dst).flat(),h=solve([...rowsX,...rowsY],targets),matrix=[h.slice(0,3),h.slice(3,6),[...h.slice(6),1]]
 e(4,{rowsX,rowsY,targets},{matrix})
 const p=product(points.map(r=>[...r,1]),T(matrix));e(5,{points,matrix},{齐次输出:p})
 ok(p.every(r=>Math.abs(r[2])>1e-12),'所选点映射到无穷远')
 return finish(e,6,{p},'映射点',p.map(([u,v,w])=>[u/w,v/w]))
})
live(153,1,({offsets,tol},e)=>{
 size(offsets.length,1,128);ok(tol>=0,'容差不能为负')
 e(1,{offsets},{候选数:offsets.length})
 const distances=offsets.map(([x,y])=>offsets.map(([u,v])=>Math.hypot(x-u,y-v)));e(2,{offsets},{distances})
 const support=map(distances,v=>+(v<=tol)),counts=support.map(sum);e(3,{distances,tol},{support,counts})
 const best=counts.indexOf(Math.max(...counts)),inliers=offsets.filter((_,i)=>support[best][i])
 e(4,{support,counts},{最佳编号:best,inliers})
 return finish(e,5,{inliers},'稳健位移',T(inliers).map(mean))
})
live(154,1,({image,template},e)=>{
 imageOK(image,64);imageOK(template,32)
 const h=template.length,w=template[0].length,R=image.length-h+1,C=image[0].length-w+1
 ok(R>0&&C>0,'模板不得大于搜索图像')
 e(1,{image},{搜索图:image});const m=mean(template.flat()),t=map(template,v=>v-m).flat()
 e(2,{template},{模板均值:m,中心模板:map(template,v=>v-m)})
 const patches=mat(R,C,(i,j)=>image.slice(i,i+h).flatMap(r=>r.slice(j,j+w)))
 e(3,{尺寸:[h,w],image},{候选网格:[R,C],首个窗口:patches[0][0]})
 const scores=map(patches,p=>{const m=mean(p),a=p.map(v=>v-m),den=norm(a)*norm(t);return den?dot(a,t)/den:0})
 e(4,{中心模板:t,候选数:R*C},{scores})
 return finish(e,5,{scores},'峰值行列',peakAt(scores))
})

// 傅里叶变换。复数末轴按 [实部, 虚部] 排列。
const cis=t=>[Math.cos(t),Math.sin(t)]
const cmul=([a,b],[c,d])=>[a*c-b*d,a*d+b*c]
const cscale=([a,b],s)=>[a*s,b*s]
const conj=([a,b])=>[a,-b]
function dft(row,inverse=false){
 const n=row.length
 const waves=seq(n,k=>cis((inverse?1:-1)*2*pi*k/n))
 return seq(n,k=>{
  let a=0,b=0
  for(let j=0;j<n;j++){
   const [c,d]=cmul(row[j],waves[(j*k)%n]);a+=c;b+=d
  }
  return inverse?[a/n,b/n]:[a,b]
 })
}
function transform(x,inverse=false){
 imageOK(x,64)
 const apply=a=>a.map(row=>dft(row,inverse))
 return T(apply(T(apply(x))))
}
const spectrum=x=>transform(map(x,v=>[v,0]))
const spatial=f=>map(transform(f,true),z=>z[0])
const freq=n=>seq(n,i=>(i*2>=n?i-n:i)/n)
function lowpass(image,cutoff){
 const f=spectrum(image),fy=freq(f.length),fx=freq(f[0].length)
 const mask=map(image,(_,r,c)=>+(Math.hypot(fy[r],fx[c])<=cutoff))
 const hard=map(f,(v,r,c)=>cscale(v,mask[r][c]))
 return {f,fy,fx,mask,hard,y:spatial(hard)}
}
function phase(reference,moving){
 same(reference,moving)
 const a=spectrum(reference),b=spectrum(moving)
 const cross=map(a,(v,i,j)=>cmul(v,conj(b[i][j])))
 const normalized=map(cross,v=>norm(v)>1e-12?unit(v):[0,0])
 const correlation=map(transform(normalized,true),norm)
 const peak=peakAt(correlation),shape=[a.length,a[0].length]
 const shift=peak.map((v,i)=>v*2>=shape[i]?v-shape[i]:v)
 return {a,b,cross,normalized,correlation,peak,shape,shift}
}
live(155,1,({row},e)=>{
 const n=size(row.length,1,96);e(1,{row},{n});const k=seq(n);e(2,{n},{k})
 const waves=mat(n,n,(i,j)=>cis(-2*pi*i*j/n));e(3,{k,n},{旋转因子:waves},'每对数依次表示实部与虚部。')
 const z=waves.map(w=>T(w).map(col=>dot(row,col)));e(4,{row,waves},{复系数:z})
 return finish(e,5,{z},'幅度',z.map(norm))
})
live(156,1,({donor,layout},e)=>{
 same(donor,layout);e(1,{donor,layout},{图像尺寸:[donor.length,donor[0].length]})
 const amp=map(spectrum(donor),norm);e(2,{donor},{amp})
 const phase=map(spectrum(layout),v=>norm(v)>1e-12?unit(v):[1,0]);e(3,{layout},{phase})
 const mixed=map(phase,(z,i,j)=>cscale(z,amp[i][j]));e(4,{amp,phase},{mixed})
 return finish(e,5,{mixed},'合成图',spatial(mixed))
})
live(157,1,({image,cutoff},e)=>{
 const {f,fy,fx,mask,hard,y}=lowpass(image,cutoff)
 e(1,{image},{频谱:f});e(2,{高度:fy.length},{fy});e(3,{宽度:fx.length},{fx})
 e(4,{fy,fx,cutoff},{mask,hard});return finish(e,5,{hard},'低通图',y)
})
live(157,2,({width,cutoff},e)=>{
 size(width,5,48);ok(cutoff>0,'截止频率须为正数')
 const step=mat(width,width,(i,j)=>+(i>=width/4&&j>=width/4&&i<width*.75&&j<width*.75))
 e(1,{width},{step})
 const {f,fy,fx,y}=lowpass(step,cutoff),soft=map(step,(_,i,j)=>Math.exp(-.5*(sq(fy[i])+sq(fx[j]))/sq(cutoff)))
 e(2,{fy,fx,cutoff},{soft});const out=spatial(map(f,(z,i,j)=>cscale(z,soft[i][j])));e(3,{f,soft},{out})
 const r=width>>1;e(4,{中间行:r},{原图:step[r],硬截止:y[r],软截止:out[r]})
 return out
},demo({width:24,cutoff:.12},'比较高斯和理想低通的阶跃响应。'))
live(158,1,({image,offset},e)=>{
 const f=spectrum(image),[ky,kx]=offset
 ok(Number.isInteger(ky)&&Number.isInteger(kx),'频率偏移需为整数')
 e(1,{image},{频谱:f})
 const peaks=[1,-1].map(s=>[mod(s*ky,f.length),mod(s*kx,f[0].length)]);e(2,{offset},{peaks})
 const reject=peaks.filter(([i,j])=>i||j);e(3,{peaks},{需删除:reject,直流:f[0][0]})
 const out=f.map(r=>r.slice());reject.forEach(([i,j])=>out[i][j]=[0,0]);e(4,{f,reject},{out})
 return finish(e,5,{out},'还原图',spatial(out))
})
live(159,1,({reference,moving},e)=>{
 const {a,b,cross,normalized,correlation,peak,shape,shift}=phase(reference,moving)
 e(1,{reference},{a});e(2,{moving},{b});e(3,{a,b},{cross,normalized})
 e(4,{normalized},{correlation,peak})
 return finish(e,5,{peak,shape},'补偿位移',shift)
})
live(159,2,({image,dy,dx,factor},e)=>{
 size(factor,1,20);imageOK(image,24)
 const fy=freq(image.length),fx=freq(image[0].length)
 const shifted=(x,r,c)=>spatial(map(spectrum(x),(z,i,j)=>cmul(z,cis(-2*pi*(r*fy[i]+c*fx[j])))))
 const moved=shifted(image,dy,dx);e(1,{image,dy,dx},{moved})
 const {normalized,shift}=phase(image,moved)
 const span=Math.ceil(factor*.75)
 const fine=mat(2*span+1,2*span+1,(r,c)=>{
  const y=shift[0]+(r-span)/factor,x=shift[1]+(c-span)/factor
  let re=0,im=0
  for(let i=0;i<fy.length;i++)for(let j=0;j<fx.length;j++){
   const [a,b]=cmul(normalized[i][j],cis(2*pi*(y*fy[i]+x*fx[j])));re+=a;im+=b
  }
  return Math.hypot(re,im)/(fy.length*fx.length)
 })
 const peak=peakAt(fine),sub=shift.map((v,k)=>v+(peak[k]-span)/factor)
 e(2,{normalized,factor},{局部相关:fine,细化补偿:sub})
 e(3,{moved,image},{整数补偿:shift,细化补偿:sub})
 const aligned=shifted(moved,...sub);e(4,{moved,sub},{aligned});return sub
},demo({image:[[0,1,2,1,0],[1,3,2,1,0],[0,2,1,0,0],[0,1,0,0,0],[0,0,1,1,0]],dy:1.25,dx:-.5,factor:8},'用傅里叶相移生成周期平移，在整数峰邻域细采样。建议使用奇数尺寸，避免奈奎斯特频率歧义。'))
function convolveWrap(x,k){
 const h=k.length>>1,w=k[0].length>>1
 return map(x,(_,i,j)=>sum(map(k,(v,r,c)=>v*at(x,i+h-r,j+w-c,'wrap')).flat()))
}
live(160,1,({image,psf},e)=>{
 imageOK(psf,25)
 e(1,{image},{总亮度:sum(image.flat())});e(2,{psf},{核权重和:sum(psf.flat())})
 const offsets=map(psf,(_,r,c)=>[r-(psf.length>>1),c-(psf[0].length>>1)]);e(3,{psf},{offsets})
 const y=convolveWrap(image,psf);e(4,{image,psf,offsets},{成像:y})
 e(5,{image,y},{原图总和:sum(image.flat()),成像总和:sum(y.flat())});return y
})
live(161,1,({blurred,transfer,lam},e)=>{
 same(blurred,transfer);ok(lam>0,'正则化系数应为正数')
 const y=spectrum(blurred),h=map(transfer,x=>Array.isArray(x)?x:[x,0])
 e(1,{blurred},{y});e(2,{transfer},{复数响应:h})
 const gain=map(h,z=>cscale(conj(z),1/(dot(z,z)+lam)))
 e(3,{h,lam},{gain});const recovered=map(y,(v,i,j)=>cmul(v,gain[i][j]));e(4,{y,gain},{recovered})
 return finish(e,5,{recovered},'恢复图',spatial(recovered))
})
live(162,1,({observed,estimate,psf},e)=>{
 same(observed,estimate);imageOK(psf,25);e(1,{estimate,psf},{初值:estimate,核总和:sum(psf.flat())})
 const predicted=convolveWrap(estimate,psf);e(2,{estimate,psf},{predicted})
 const ratio=map(observed,(v,i,j)=>v/Math.max(predicted[i][j],1e-12));e(3,{observed,predicted},{ratio})
 const correction=convolveWrap(ratio,flip(psf));e(4,{ratio,反向核:flip(psf)},{correction})
 return finish(e,5,{estimate,correction},'更新结果',map(estimate,(v,i,j)=>v*correction[i][j]))
})
const shrink=(a,t)=>each(a,v=>Math.sign(v)*Math.max(Math.abs(v)-t,0))
live(163,1,({coeffs,threshold},e)=>{
 ok(threshold>=0,'阈值不能为负数')
 e(1,{coeffs,threshold},{绝对值:each(coeffs,Math.abs)})
 const pos=each(coeffs,v=>Math.max(0,v-threshold)),neg=each(coeffs,v=>Math.min(0,v+threshold))
 e(2,{coeffs,threshold},{正侧:pos});e(3,{coeffs,threshold},{负侧:neg})
 e(4,{coeffs,threshold},{清零位置:each(coeffs,v=>+(Math.abs(v)<=threshold))})
 return finish(e,5,{pos,neg},'软阈值结果',shrink(coeffs,threshold))
})
live(163,2,({image,threshold},e)=>{
 const h=image.length,w=image[0].length;ok(!(w%2||h%2),'示例的行列数都应为偶数')
 const haar=[ [1,1,1,1],[1,1,-1,-1],[1,-1,1,-1],[1,-1,-1,1] ]
 const bands=haar.map(k=>mat(h/2,w/2,(i,j)=>dot(k,[image[2*i][2*j],image[2*i][2*j+1],image[2*i+1][2*j],image[2*i+1][2*j+1]])/2))
 e(1,{image},{bands});const ll=bands[0],detail=shrink(bands.slice(1),threshold)
 e(2,{bands},{ll});e(3,{原细节:bands.slice(1),threshold},{detail})
 const out=mat(h,w,(i,j)=>dot(T(haar)[2*(i%2)+j%2],[ll,...detail].map(a=>a[i>>1][j>>1]))/2)
 return finish(e,4,{ll,detail},'小波重建',out)
},demo({image:defaultImage,threshold:.15},'每个 2×2 块用正交 Haar 基投影，仅收缩三个细节子带。'))
function tv(image){
 const a=image.slice(1).map((row,i)=>row.map((v,j)=>v-image[i][j]))
 const b=image.map(row=>row.slice(1).map((v,j)=>v-row[j]))
 const vertical=sum(a.flat().map(Math.abs)),horizontal=sum(b.flat().map(Math.abs))
 return {a,b,vertical,horizontal,total:vertical+horizontal}
}
function chambolle(image,weight,iterations){
 ok(weight>0,'正则权重需要为正数');size(iterations,1,100)
 let py=map(image,()=>0),px=map(image,()=>0),out
 for(let k=0;k<=iterations;k++){
  out=map(image,(v,i,j)=>v-py[i][j]-px[i][j]+(py[i-1]?.[j]??0)+(px[i][j-1]??0))
  if(k===iterations)break
  const dy=map(out,(v,i,j)=>at(out,i+1,j)-v),dx=map(out,(v,i,j)=>at(out,i,j+1)-v)
  const mag=magnitude(dy,dx)
  const update=(p,g)=>map(p,(v,i,j)=>(v-.125*g[i][j])/(1+.125*mag[i][j]/weight))
  py=update(py,dy);px=update(px,dx)
 }
 return out
}
live(164,1,({image},e)=>{
 const {a,b,vertical,horizontal,total}=tv(image)
 e(1,{image},{浮点图:image});e(2,{image},{行差:a,绝对和:vertical});e(3,{image},{列差:b,绝对和:horizontal})
 return finish(e,4,{vertical,horizontal},'全变分',total)
})
live(164,2,({image,weak,strong,iterations},e)=>{
 imageOK(image,48);e(1,{image},{初始全变分:tv(image).total})
 const mild=chambolle(image,weak,iterations);e(2,{image,weak,iterations},{mild})
 const smooth=chambolle(image,strong,iterations);e(3,{image,strong,iterations},{smooth})
 return finish(e,4,{image,mild,smooth},'原始及两组全变分',[image,mild,smooth].map(x=>tv(x).total))
},demo({image:defaultImage,weak:.03,strong:.3,iterations:24},'固定次数做 Chambolle 对偶迭代，使用同一种各向异性全变分指标评价三个结果。'))
function psnr(reference,result,peak){
 const d=map(reference,(v,i,j)=>v-result[i][j]),mse=mean(d.flat().map(sq))
 return {d,mse,db:mse?10*Math.log10(sq(peak)/mse):Infinity}
}
function ssim(a,b,width){
 const h=width>>1,n=width*width
 return mat(a.length-width+1,a[0].length-width+1,(i,j)=>{
  const win=x=>windowAt(x,i+h,j+h,width,width).flat()
  const u=win(a),v=win(b),x=mean(u),y=mean(v),r=u.map(z=>z-x),s=v.map(z=>z-y)
  return ((2*x*y+.0001)*(2*dot(r,s)/(n-1)+.0009))/((x*x+y*y+.0001)*((dot(r,r)+dot(s,s))/(n-1)+.0009))
 })
}
live(165,1,({reference,result,peak},e)=>{
 same(reference,result);ok(peak>0,'峰值需大于零')
 const {d,mse,db}=psnr(reference,result,peak)
 e(1,{reference,result},{误差:d});e(2,{d},{mse});e(3,{mse},mse?{误差为零:false}:{无误差分贝:db})
 if(mse)e(4,{peak,mse},{信噪比分贝:db});return db
})
live(165,2,({image,noise,seed,mild,strong,width},e)=>{
 imageOK(image,48);size(width,3,Math.min(15,image.length,image[0].length));ok(width%2,'窗口需为奇数')
 const r=random(seed),observed=map(image,v=>clip(v+noise*Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*pi*r())))
 e(1,{image,seed,noise},{observed})
 const a=gaussian(observed,mild);e(2,{observed,mild},{轻度:a})
 const b=gaussian(observed,strong);e(3,{observed,strong},{重度:b})
 const group=[observed,a,b],scores=group.map(x=>ssim(image,x,width)),s=scores.map(x=>mean(x.flat()))
 e(4,{image,width},{局部SSIM:scores,均值:s})
 const p=group.map(x=>psnr(image,x,1).db)
 e(5,{峰值:1},{PSNR:p,SSIM:s},'各列依次为原始含噪、轻度平滑和重度平滑。')
 return [p,s]
},demo({image:defaultImage,noise:.08,seed:5,mild:.9,strong:3,width:3},'输入范围为 0 到 1。使用完整滑窗内的样本方差与协方差，窗口边长可调。'))


// 已有章节图。这里重算的是编辑后的例子，静态图中的数字仍描述原始课堂案例。
live('C10',1,({signal,centers,profile},e)=>{
 ok(centers.length===3&&profile.length===3&&centers.every(c=>Number.isInteger(c)&&c>=0&&c<signal.length),'请输入三个合法中心列，模板由中心、相邻列及背景三个数确定')
 e(1,{signal},{实测亮度:signal})
 const scores=centers.map((c,j)=>{
  const n=2+3*j,template=signal.map((_,i)=>profile[Math.min(2,Math.abs(c-i))])
  e(n,{中心列:c,profile},{template})
  const residual=signal.map((v,i)=>v-template[i]);e(n+1,{signal,template},{residual})
  const cost=dot(residual,residual);e(n+2,{residual},{平方和:cost});return cost
 })
 const k=scores.indexOf(Math.min(...scores))
 e(11,{scores,centers},{下标:k,中心列:centers[k]},'平方残差最小的位置对应同方差高斯模型的最大似然解。')
 return centers[k]
},demo({signal:[1,3,6,2,1],centers:[1,2,3],profile:[6,2,1]},'中心坐标从零开始。profile 中三个数依次是峰值、紧邻列和其他位置的亮度。'))
live('C10',2,({w,x,y,h,lr},e)=>{
 ok(h>0,'差分步长 h 需大于零')
 const loss=t=>sq(t*x-y),left=loss(w-h),right=loss(w+h)
 e(1,{w,x,y},{起点损失:loss(w)});e(2,{w,h},{左参数:w-h,左损失:left});e(3,{w,h},{右参数:w+h,右损失:right})
 const numeric=(right-left)/(2*h),analytic=2*(w*x-y)*x
 e(4,{left,right,h},{差分梯度:numeric});e(5,{w,x,y},{残差:w*x-y,解析梯度:analytic})
 e(6,{numeric,analytic},{绝对误差:Math.abs(numeric-analytic)})
 const next=w-lr*analytic;e(7,{w,lr,analytic},{新参数:next,新损失:loss(next)})
 return next
},demo({w:1,x:2,y:5,h:.1,lr:.1},'损失为 (w × x − y)²。h 决定数值差分尺度，lr 控制参数更新幅度。'))
live('C12',1,({height,width,top,bottom,weak,sigma,low,high},e)=>{
 size(height,12,64);size(width,16,96);ok(high>=low&&low>0,'需满足 0 < 低阈值 ≤ 高阈值')
 const index=(r,c)=>[Math.round(height*r/40),Math.round(width*c/56)]
 const [i0,j0]=index(6,6),[i1,j1]=index(34,24),[i2,j2]=index(14,38),[i3,j3]=index(26,48)
 const x=mat(height,width,(i,j)=>{
  if(i>=i0&&i<i1&&j>=j0&&j<j1)return top+(bottom-top)*(i-i0)/(i1-i0-1)
  if(i>=i2&&i<i3&&j>=j2&&j<j3)return weak
  return 0
 })
 const smooth=gaussian(x,sigma);e(1,{灰度图:x,sigma},{平滑图:smooth})
 const [gx,gy]=gradients(smooth).map(a=>map(a,v=>v*2));e(2,{smooth},{gx});e(3,{smooth},{gy})
 const m=magnitude(gx,gy),angle=map(gx,(v,i,j)=>Math.atan2(gy[i][j],v))
 e(4,{gx,gy},{幅值:m,方向弧度:angle})
 const thin=map(m,(v,i,j)=>{
  const dr=Math.sin(angle[i][j]),dc=Math.cos(angle[i][j])
  return v>=bilinear(m,i+dr,j+dc)&&v>=bilinear(m,i-dr,j-dc)?evenRound(v):0
 })
 e(5,{m,angle},{峰值图:thin})
 const {gate,seeds,queue,result}=threshold(thin,low,high)
 e(6,{thin,high},{强点:map(thin,v=>+(v>=high)),强点数:seeds.length})
 e(7,{thin,low},{可通行:gate,候选数:sum(gate.flat())})
 e(8,{seeds,gate},{可达:result,保留弱点数:queue.length-seeds.length})
 e(9,{可达:result},{二值边缘:result,边缘像素数:queue.length})
 return result
},demo({height:40,width:56,top:16,bottom:6,weak:7,sigma:1,low:4,high:8},'左侧矩形从 top 过渡到 bottom，右侧亮度固定为 weak。按梯度方向插值后取整，浮点并列峰在不同实现中可能有一格偏差。'))
live('C12',2,({image,row,col,sigma},e)=>{
 imageOK(image,32);size(row,0,image.length-1);size(col,0,image[0].length-1);ok(sigma>0,'sigma 须为正')
 const windows=map(image,(_,r,c)=>windowAt(image,r,c)),patch=windows[row][col]
 e(1,{image,row,col},{全部窗口:windows,选中窗口:patch})
 e(2,{窗口:patch,行列偏移:[0,1]},{右邻亮度:patch[1][2]})
 const center=patch[1][1],delta=map(patch,v=>v-center)
 e(3,{patch,center},{delta})
 const spatial=outer([1,2,1]);e(4,{行列权重:[1,2,1]},{spatial})
 const range=map(delta,v=>Math.exp(-.5*sq(v/sigma)));e(5,{delta,sigma},{range})
 const weights=map(range,(v,i,j)=>v*spatial[i][j]);e(6,{range,spatial},{weights})
 const contributions=map(weights,(v,i,j)=>v*patch[i][j]),num=sum(contributions.flat()),den=sum(weights.flat())
 e(7,{weights,patch},{各格贡献:contributions,分子:num});e(8,{weights},{分母:den})
 e(9,{num,den},{中心新值:num/den,仅空间平滑:dot(patch.flat(),spatial.flat())/sum(spatial.flat())})
 const y=map(windows,(p,r,c)=>{
  const w=map(p,(v,i,j)=>spatial[i][j]*Math.exp(-.5*sq((v-image[r][c])/sigma))).flat()
  return dot(w,p.flat())/sum(w)
 })
 return finish(e,10,{image,sigma},'滤波结果',y)
},demo({image:[[9,11,10,31,29],[9,10,10,30,31],[11,10,10,30,29],[9,10,10,30,32],[11,9,11,30,29]],row:2,col:2,sigma:10},'row 和 col 指定要追踪的中心，索引从 0 开始。'))
live('C13',1,({width,left,right,radius},e)=>{
 size(width,8,96);size(left,0,width-1);size(right,0,width-1);ok(left<right&&radius>0,'左中心列须小于右中心列，半径为正')
 const mid=width>>1,draw=c=>mat(width,width,(i,j)=>+(sq(i-mid)+sq(j-c)<sq(radius)))
 const a=draw(left),b=draw(right),mask=map(a,(v,i,j)=>+(v||b[i][j]))
 e(1,{左圆:a,右圆:b},{并集:mask,连通域数:components(mask).count})
 const seeds=[[mid,left],[mid,right]];e(2,{mask},{seeds})
 const d=distances(mask).d,depths=[left,(left+right)>>1,right].map(j=>d[mid][j])
 e(3,{mask},{距离:d,左中右:depths});const terrain=map(d,v=>-v)
 e(4,{距离:d},{地形:terrain});e(5,{mask},{允许扩张:mask})
 const labels=map(mask,()=>0);seeds.forEach(([r,c],i)=>labels[r][c]=i+1)
 e(6,{seeds},{标记图:labels});const y=watershed(mask,labels,terrain)
 e(7,{mask,terrain,labels},{分水岭:y})
 const groups=[1,2].map(k=>positions(y,v=>v===k))
 e(8,{分水岭:y},{面积:groups.map(a=>a.length),各区质心:groups.map(a=>T(a).map(mean))})
 return y
},demo({width:96,left:32,right:64,radius:24},'中心行位于图像中部。调整两圆间距，观察连通性和分水岭面积。'))
live('C16',2,({x,cuts,counts,threshold,stricter},e)=>{
 ok(cuts.length===3&&counts.length===3,'请提供三棵树的切点与两叶计数')
 e(1,{x},{平均亮度:x})
 const probs=cuts.map((cut,j)=>{
  const right=x>cut
  e(2*j+2,{x,cut},{走右叶:right})
  const leaf=counts[j][+right];ok(leaf.length===2&&leaf.every(v=>v>=0)&&sum(leaf)>0,'每片叶子要有负类、正类两个非负计数，总和为正')
  const p=leaf[1]/sum(leaf)
  e(2*j+3,{计数:counts[j],right},{选中叶:leaf,正类概率:p});return p
 })
 const average=mean(probs);e(8,{各树概率:probs},{平均概率:average})
 e(9,{average,threshold,stricter},{判正:average>=threshold,对照阈值判正:average>=stricter,正票数:probs.filter(v=>v>=threshold).length})
 return average>=threshold
},demo({x:.6,cuts:[.45,.6,.7],counts:[[[8,2],[1,9]],[[6,4],[2,8]],[[9,6],[1,4]]],threshold:.5,stricter:.6},'每棵树只有左右两个叶子，每片叶子按负类、正类的顺序提供计数。'))


// 小字模用于产生可修改、无需下载的配准图和数字分类数据。
const digits=[
 ['111','101','101','101','111'],['010','110','010','010','111'],
 ['111','001','111','100','111'],['111','001','111','001','111'],
 ['101','101','111','001','001'],['111','100','111','001','111'],
 ['111','100','111','101','111'],['111','001','010','010','010'],
 ['111','101','111','101','111'],['111','101','111','001','111']
]
function digit(label,r,c){return +(digits[label][r]?.[c]||0)}
live('C14',1,({tiles,dy,dx,budget,contrast,ratio,tolerance},e)=>{
 imageOK(tiles,8);size(budget,2,64);ok(tiles.flat().every(v=>Number.isInteger(v)&&v>=0&&v<=9),'每格填入 0 到 9 的数字')
 ok(Number.isInteger(dy)&&Number.isInteger(dx)&&tolerance>=0,'给定平移须为整数，容差须非负')
 const ref=mat(tiles.length*8,tiles[0].length*8,(i,j)=>digit(tiles[i>>3][j>>3],i%8-1,j%8-2))
 e(1,{tiles},{参考图:ref})
 const xy=k=>k.map(([i,j])=>[j,i])
 const a=siftFeatures(ref,contrast,budget),ka=xy(a.keys)
 e(2,{ref,contrast,budget},{参考坐标:ka,参考描述子:a.descriptors})
 const moved=map(ref,(_,i,j)=>at(ref,i-dy,j-dx,'zero'))
 e(3,{ref,dy,dx},{移动图:moved})
 const b=siftFeatures(moved,contrast,budget),kb=xy(b.keys)
 e(4,{moved,contrast,budget},{移动坐标:kb,移动描述子:b.descriptors})
 const pairs=a.descriptors.map(q=>nearestTwo(q,b.descriptors)),d=pairs.map(p=>p.map(r=>r[0]))
 const keep=d.map(p=>p.length===2&&p[0]<ratio*p[1])
 e(5,{参考描述子:a.descriptors,候选描述子:b.descriptors,ratio},{最近两项距离:d,通过:keep})
 const matchedA=ka.filter((_,i)=>keep[i]),matchedB=pairs.filter((_,i)=>keep[i]).map(pair=>kb[pair[0][1]])
 e(8,{d,keep},{拒绝距离:d.filter((_,i)=>!keep[i]),保留参考点:matchedA,保留移动点:matchedB})
 const deltas=map(matchedB,(v,i,j)=>v-matchedA[i][j])
 e(6,{matchedA,matchedB},{候选位移:deltas,匹配数:deltas.length},'横向位移在前，纵向位移在后。')
 if(!deltas.length){
  e(7,{deltas,tolerance},{估计位移:null},'没有可靠匹配。增大特征数或放宽近邻比率后再尝试。')
  return null
 }
 const supports=deltas.map(([x,y])=>deltas.map(([u,v])=>+(Math.hypot(x-u,y-v)<=tolerance)))
 const counts=supports.map(sum),best=supports[counts.indexOf(Math.max(...counts))]
 const estimate=T(deltas.filter((_,i)=>best[i])).map(mean)
 e(7,{deltas,tolerance},{支持数:counts,内点:best,估计位移:estimate})
 const [sx,sy]=estimate.map(evenRound)
 const aligned=map(ref,(_,i,j)=>at(moved,i+sy,j+sx,'zero'))
 const valid=map(ref,(_,i,j)=>+(moved[i+sy]?.[j+sx]!==undefined))
 const mse=x=>mean(map(x,(v,i,j)=>valid[i][j]?sq(v-ref[i][j]):null).flat().filter(v=>v!==null))
 e(9,{moved,estimate},{对齐图:aligned,重叠区:valid,校正前后均方误差:[mse(moved),mse(aligned)]})
 return estimate
},demo({tiles:[[1,2,4,2,6,6,3],[2,0,7,2,4,6,2],[4,4,3,1,2,7,6],[1,0,7,5,6,1,0]],dy:2,dx:5,budget:36,contrast:.015,ratio:.75,tolerance:1},'每格渲染为 8 × 8 像素，使用单组尺度的高斯差分极值和 128 维梯度描述子。匹配数与原 OpenCV SIFT 不同。'))
live('C28',1,({classes,trainPerClass,validPerClass,testPerClass,seed,noise,epochs,lr,errorCost,thresholds},e)=>{
 size(classes,2,10);size(trainPerClass,1,24);size(validPerClass,1,12);size(testPerClass,1,12);size(epochs,1,100)
 ok(lr>0&&errorCost>0&&noise>=0,'学习率、误判成本为正，噪声非负')
 size(thresholds.length,1,100);ok(thresholds.every(x=>x>=0&&x<=1),'概率阈值取 0 到 1')
 const rand=random(seed)
 function dataset(n){
  const y=seq(n*classes,i=>i%classes)
  const x=y.map(label=>{
   const y0=1+Math.floor(3*rand()),x0=1+Math.floor(4*rand())
   return seq(64,k=>Math.round(16*clip(digit(label,(k>>3)-y0,(k%8)-x0)+noise*(rand()-.5)))/16)
  })
  return {x,y}
 }
 const train=dataset(trainPerClass),valid=dataset(validPerClass),test=dataset(testPerClass)
 e(1,{classes,noise,seed},{训练特征:train.x,验证特征:valid.x,测试特征:test.x},'每张合成数字图都展平为 64 维向量，像素量化到 0 到 16 后再除以 16。')
 const weights=mat(classes,64),bias=seq(classes,()=>0)
 function predict(x){
  const scores=weights.map((w,i)=>dot(x,w)+bias[i]),m=Math.max(...scores)
  const exp=scores.map(v=>Math.exp(v-m)),total=sum(exp)
  return exp.map(v=>v/total)
 }
 const history=[]
 for(let t=0;t<epochs;t++){
  const dw=mat(classes,64),db=seq(classes,()=>0)
  let loss=0
  for(let i=0;i<train.x.length;i++){
   const x=train.x[i],target=train.y[i],p=predict(x)
   loss-=Math.log(Math.max(1e-12,p[target]))
   for(let j=0;j<classes;j++){
    const d=p[j]-+(j===target);db[j]+=d
    for(let k=0;k<64;k++)dw[j][k]+=x[k]*d
   }
  }
  const rate=lr/train.x.length
  for(let j=0;j<classes;j++){
   bias[j]-=rate*db[j]
   for(let k=0;k<64;k++)weights[j][k]-=rate*dw[j][k]
  }
  history.push(loss/train.x.length)
 }
 e(2,{训练标签:train.y,epochs,lr},{权重:weights,截距:bias,交叉熵:history})
 const probs=valid.x.map(predict);e(3,{验证特征:valid.x},{验证概率:probs,真值:valid.y})
 e(4,{测试样本数:test.x.length},{封存张数:test.x.length})
 const conf=probs.map(p=>Math.max(...p)),pred=probs.map((p,i)=>p.indexOf(conf[i]))
 const cuts=thresholds.slice().sort((a,b)=>a-b)
 e(5,{probs},{最高概率:conf,预测:pred,候选阈值:cuts})
 const accepted=cuts.map(t=>conf.map(c=>+(c>=t)))
 const errors=accepted.map(row=>row.filter((v,i)=>v&&pred[i]!==valid.y[i]).length)
 e(6,{conf,cuts,pred,真值:valid.y},{自动通过:accepted,误判数:errors})
 const reviews=accepted.map(a=>a.length-sum(a));e(7,{accepted},{复核数:reviews})
 const costs=errors.map((err,i)=>err*errorCost+reviews[i]),best=costs.indexOf(Math.min(...costs)),cut=cuts[best]
 e(8,{errorCost,errors,reviews},{成本:costs,最佳下标:best,最佳阈值:cut})
 e(9,{weights,bias,cut},{固定系数:weights,固定阈值:cut})
 const testProbs=test.x.map(predict),pass=testProbs.map(p=>Math.max(...p)>=cut)
 const A=pass.filter(Boolean).length,R=pass.length-A,E=testProbs.filter((p,i)=>pass[i]&&p.indexOf(Math.max(...p))!==test.y[i]).length
 const report={通过数:A,误判数:E,复核数:R,覆盖率:A/pass.length,通过后误判率:A?E/A:null,成本:R+errorCost*E}
 e(10,{测试样本:test.x,cut},{测试概率:testProbs,...report})
 return report
},demo({classes:4,trainPerClass:24,validPerClass:12,testPerClass:8,seed:28,noise:.45,epochs:80,lr:.8,errorCost:10,thresholds:[.4,.5,.6,.7,.8,.9,.95,.99]},'实时版用带随机偏移、噪声的合成 8×8 数字图和全批量 Softmax 回归。classes 选择从 0 开始的类别数，三个 PerClass 表示每类样本数。原回放使用 sklearn 手写数字库，两组结果不能直接比较。'))
})();
