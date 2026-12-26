// 228–300 课，小规模数组上的浏览器算法。每条记录紧跟其计算步骤。
;(()=>{
'use strict'
const check=(ok,msg='输入尺寸不匹配，请对照示例检查各轴。')=>{if(!ok)throw Error(msg)}
function arr(n,fn=i=>i){
  check(Number.isInteger(n)&&n>=0&&n<=16384,'需要 0 到 16384 之间的整数长度。')
  return Array.from({length:n},(_,i)=>fn(i))
}
const grid=(h,w,f)=>{check(h*w<=65536,'请缩小二维网格。');return arr(h,r=>arr(w,c=>f(r,c)))}
const sum=v=>v.reduce((a,b)=>a+b,0),avg=v=>sum(v)/v.length
const sq=x=>x*x,clip=(x,a,b)=>Math.max(a,Math.min(b,x))
const scale=(a,k)=>a.map(x=>x*k),add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i])
function dot(x,y){check(x.length===y.length);return sum(x.map((a,i)=>a*y[i]))}
const norm=v=>Math.sqrt(dot(v,v)),dist=(v,w)=>norm(sub(v,w))
const T=m=>m[0].map((_,i)=>m.map(row=>row[i]))
const mv=(m,v)=>m.map(r=>dot(r,v)),mm=(a,b)=>{const bt=T(b);return a.map(r=>mv(bt,r))}
const center=m=>T(m).map(avg)
const sorted=v=>v.slice().sort((x,y)=>x-y),minIdx=v=>v.indexOf(Math.min(...v)),maxIdx=v=>v.indexOf(Math.max(...v))
const each=(x,f)=>Array.isArray(x)?x.map(v=>each(v,f)):f(x)
function both(a,b,f){
  if(!Array.isArray(a))return f(a,b)
  check(a.length===b.length)
  return a.map((x,i)=>both(x,b[i],f))
}
const sigmoid=x=>1/(1+Math.exp(-x))
const square=x=>x.map(sq)
const rng=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)+.5)/4294967296
const gauss=random=>Math.sqrt(-2*Math.log(random()))*Math.cos(2*Math.PI*random())
const spec=(defaults,note)=>({defaults,note,compare:false})

live(228,1,({cell,stride,anchor,raw},e)=>{
  check(raw.length===6&&anchor.length===2&&cell.length===2&&stride>0)
  const [tx,ty,tw,th,obj,cat]=raw
  e(1,{raw},{偏移:[tx,ty],对数尺度:[tw,th],得分:[obj,cat]})
  const xy=scale(add(cell,[sigmoid(tx),sigmoid(ty)]),stride)
  e(2,{cell,stride,tx,ty},{xy},'先把相对位置限制在格子内，再乘以步长。')
  const wh=[anchor[0]*Math.exp(tw),anchor[1]*Math.exp(th)]
  e(3,{anchor,tw,th},{wh})
  const score=sigmoid(obj)*sigmoid(cat)
  e(4,{obj,cat},{score})
  const box=[...xy,...wh,score]
  e(5,{xy,wh,score},{box})
  return box
})

// 列不能重复。穷举与线性指派分别对应两张图。
function orders(n,m){
  check(m<=n&&m>0,'候选数量不能少于目标数。')
  let count=1
  for(let i=0;i<m;i++)check((count*=n-i)<=10000,'穷举不能超过一万种排列。请缩小矩阵或改用指派图。')
  const choices=[]
  function next(a){
    if(a.length===m)choices.push(a)
    else for(let i=0;i<n;i++)if(!a.includes(i))next([...a,i])
  }
  next([])
  return choices
}
function assignment(cost){
  const n=cost.length,m=cost[0].length
  check(n<=m&&m<=100&&cost.every(r=>r.length===m&&r.every(Number.isFinite)),'行数须不大于列数，请输入有限数值的代价矩阵。')
  const u=Array(n+1).fill(0),v=Array(m+1).fill(0),p=Array(m+1).fill(0),from=Array(m+1).fill(0)
  for(let i=1;i<=n;i++){
    p[0]=i
    const best=Array(m+1).fill(Infinity),used=new Set()
    let j=0
    do{
      used.add(j)
      const r=p[j]
      let delta=Infinity,k=0
      for(let b=1;b<=m;b++)if(!used.has(b)){
        const gap=cost[r-1][b-1]-u[r]-v[b]
        if(gap<best[b]){best[b]=gap;from[b]=j}
        if(best[b]<delta){delta=best[b];k=b}
      }
      check(Number.isFinite(delta))
      for(let b=0;b<=m;b++)if(used.has(b)){u[p[b]]+=delta;v[b]-=delta}else best[b]-=delta
      j=k
    }while(p[j])
    do{const k=from[j];p[j]=p[k];j=k}while(j)
  }
  return arr(n,i=>p.indexOf(i+1,1)-1)
}
live(229,1,({cost},e)=>{
  const q=cost.length,m=cost[0].length
  e(1,{cost},{查询数:q,目标数:m})
  const candidates=orders(q,m)
  e(2,{q,m},{候选:candidates})
  const totals=candidates.map(indices=>sum(indices.map((i,j)=>cost[i][j])))
  e(3,{cost,排列:candidates},{总代价:totals})
  const winner=minIdx(totals),chosen=candidates[winner]
  e(4,{总代价:totals},{标注到查询:chosen,最小代价:totals[winner]})
  return chosen
})
live(229,2,({cost},e)=>{
  const table=T(cost)
  e(1,{cost},{标注乘查询:table})
  const cols=assignment(table),rows=arr(table.length)
  e(2,{代价:table},{行:rows,列:cols},'利用增广路径完成一对一指派。')
  e(3,{rows,cols},{标注到查询:cols,总成本:sum(cols.map((c,r)=>table[r][c]))})
  return cols
})
live(230,1,({matrix,threshold},e)=>{
  const taken=arr(matrix[0]?.length||0,()=>false),flags=[]
  e(1,{matrix},{占用:taken})
  for(const row of matrix){
    const available=arr(row.length).filter(j=>!taken[j])
    const j=available.length?available[maxIdx(available.map(i=>row[i]))]:null
    e(2,{row,占用:taken},{可用:available,候选:j})
    const hit=j!==null&&row[j]>=threshold
    e(3,{IoU:j===null?null:row[j],threshold},{命中:hit})
    if(hit){taken[j]=true;e(4,{列:j},{占用:taken,标记:1})}
    else e(5,{可用:available},{标记:0})
    flags.push(+hit)
  }
  e(6,{matrix},{flags})
  return flags
})
function ap(flags,positives){
  check(positives>0&&sum(flags)<=positives,'真实目标数必须为正，且不少于命中数。')
  let tp=0
  const precision=flags.map((v,i)=>(tp+=v)/(i+1)),upper=precision.slice()
  for(let i=upper.length-2;i>=0;i--)upper[i]=Math.max(upper[i],upper[i+1])
  return {precision,upper,area:dot(flags,upper)/positives}
}
live(231,1,({flags,positives},e)=>{
  e(1,{flags,positives},{预测数:flags.length,命中数:sum(flags)})
  const {precision,upper,area}=ap(flags,positives)
  e(2,{flags},{precision});e(3,{precision},{包络:upper})
  e(4,{flags,包络:upper,positives},{AP:area})
  return area
})
live(231,2,({flagsA,flagsB,positivesA,positivesB},e)=>{
  const a=ap(flagsA,positivesA).area,b=ap(flagsB,positivesB).area
  e(1,{flagsA,positivesA},{APa:a});e(2,{flagsB,positivesB},{APb:b})
  e(3,{a,b},{mAP:(a+b)/2})
  return (a+b)/2
},spec({flagsA:[1,0,1],positivesA:2,flagsB:[0,1],positivesB:1},'各类分别输入按得分从高到低排列的命中标记。'))
live(232,1,({image,kernel,d},e)=>{
  check(kernel.length===3&&kernel.every(row=>row.length===3)&&Number.isInteger(d)&&d>0,'核为 3×3，膨胀率 d 为正整数。')
  const h=image.length,w=image[0].length
  e(1,{image,kernel,d},{高:h,宽:w,感受野:2*d+1})
  const padded=grid(h+2*d,w+2*d,(i,j)=>image[i-d]?.[j-d]??0)
  e(2,{image,d},{padded})
  check(h*w<=4096)
  const patches=grid(h,w,(i,j)=>grid(3,3,(r,c)=>padded[i+r*d][j+c*d]))
  e(3,{padded,d},{patches},'每个位置间隔 d 取样，末两轴始终为 3 × 3。')
  const out=patches.map(row=>row.map(p=>dot(p.flat(),kernel.flat())))
  e(4,{patches,kernel},{out})
  return out
})
live(233,1,({fine,coarse,coefficients},e)=>{
  check(fine.length===2&&coefficients.length===2)
  e(1,{fine},{通道一:fine[0],通道二:fine[1]})
  const lateral=both(fine[0],fine[1],(a,b)=>a*coefficients[0]+b*coefficients[1])
  e(2,{fine,coefficients},{lateral})
  const top=grid(coarse.length*2,coarse[0].length*2,(r,c)=>coarse[r>>1][c>>1])
  e(3,{coarse},{top})
  const out=both(lateral,top,(x,y)=>x+y)
  e(4,{lateral,top},{out});return out
})
live(234,1,({maps,threshold},e)=>{
  const h=maps[0].length,w=maps[0][0].length
  e(1,{maps},{实例数:maps.length,行:h,列:w})
  const winners=grid(h,w,(r,c)=>maxIdx(maps.map(m=>m[r][c])))
  const best=grid(h,w,(r,c)=>maps[winners[r][c]][r][c])
  e(2,{maps},{best,从零开始编号:winners})
  const mask=each(best,v=>v>=threshold&&v>-1)
  e(3,{best,threshold},{mask})
  const ids=both(mask,winners,(ok,i)=>ok?i+1:0)
  e(4,{mask,winners},{ids});return ids
})
live(235,1,({volume,kernel},e)=>{
  const z=arr(volume.length)
  check(kernel.length===3)
  e(1,{volume},{层号:z})
  const prev=z.map(i=>volume[Math.max(i-1,0)]),next=z.map(i=>volume[Math.min(i+1,z.length-1)])
  e(2,{volume},{上一层:prev});e(3,{volume},{下一层:next})
  const out=both(both(prev,volume,(x,y)=>kernel[0]*x+kernel[1]*y),next,(a,b)=>a+kernel[2]*b)
  e(4,{prev,volume,next,kernel},{逐层加权:out})
  e(5,{层号:z,各切片:out},{新体积:out});return out
})
live(236,1,({heatmap},e)=>{
  const rowSums=heatmap.map(sum),colSums=T(heatmap).map(sum)
  e(1,{heatmap},{行和:rowSums,列和:colSums})
  const total=sum(rowSums)
  check(total>0,'热图总响应必须大于 0。')
  e(2,{行和:rowSums},{total})
  const x=dot(colSums,arr(colSums.length)),y=dot(rowSums,arr(rowSums.length))
  e(3,{列和:colSums},{横向矩:x});e(4,{行和:rowSums},{纵向矩:y})
  const xy=[x/total,y/total]
  e(5,{x,y,total},{xy});return xy
})
live(236,2,({size,x,y,width},e)=>{
  check(width>0)
  const heat=grid(size,size,(r,c)=>Math.exp(-(sq(r-y)+sq(c-x))/width))
  e(1,{size,x,y,width},{heat})
  const i=maxIdx(heat.flat())
  e(2,{heat},{下标:i})
  const rc=[Math.floor(i/size),i%size]
  e(3,{i,size},{行列:rc});return rc
},spec({size:24,x:14.6,y:9.25,width:4},'改变连续峰的位置，观察离散峰在何处跳到另一格。'))
live(237,1,({path},e)=>{
  e(1,{path},{步数:path.length})
  const unique=path.filter((v,i)=>!i||path[i-1]!==v)
  e(2,{path},{合并:unique})
  const decoded=unique.filter(v=>v!==0)
  e(3,{合并:unique},{非空:decoded})
  const alphabet='_BOK'
  e(4,{decoded,alphabet},{字符串:decoded.map(i=>alphabet[i]??'?').join('')},'函数返回编号。字符表中没有的编号显示为问号。')
  return decoded
})
function distances(q,bank){check(q.length*bank.length<=65536);return q.map(v=>bank.map(w=>dist(v,w)))}
live(238,1,({queries,bank},e)=>{
  e(1,{queries},{查询数:queries.length})
  e(2,{bank},{参考数:bank.length})
  const pairs=distances(queries,bank),scores=pairs.map(row=>Math.min(...row))
  e(3,{queries,bank},{pairs});e(4,{pairs},{scores});return scores
})
live(239,1,({normal_scores},e)=>{
  const n=normal_scores.length
  check(n>0)
  e(1,{normal_scores},{n})
  const ordered=sorted(normal_scores)
  e(2,{normal_scores},{ordered})
  const rank=Math.ceil(.95*n)
  e(3,{n},{rank});e(4,{ordered,rank},{阈值:ordered[rank-1]});return ordered[rank-1]
})
live(239,2,({seed,reference,validation,test,delta,quantile},e)=>{
  check([reference,validation,test].every(n=>Number.isInteger(n)&&n>=1&&n<=40)&&quantile>0&&quantile<=1)
  const random=rng(seed)
  const features=defect=>grid(4,4,(r,c)=>{
    const samples=arr(16,()=>.3+.035*gauss(random)+(defect&&r===1&&c===2?delta:0))
    const mean=avg(samples)
    return [mean,Math.sqrt(avg(samples.map(x=>sq(x-mean))))]
  })
  const bank=arr(reference,()=>features(false)).flat(2)
  e(1,{reference,seed},{bank})
  const score=f=>f.map(row=>row.map(v=>Math.min(...bank.map(w=>dist(v,w)))))
  const maps=arr(validation,()=>score(features(false)))
  e(2,{bank,validation},{maps})
  const maxScore=m=>Math.max(...m.flat()),cal=sorted(maps.map(maxScore)),cut=cal[Math.ceil(quantile*cal.length)-1]
  e(3,{最高分:cal,quantile},{阈值:cut})
  const scores=arr(test*2,i=>maxScore(score(features(i>=test))))
  e(4,{test,delta},{scores})
  const out=[scores.slice(0,test).filter(x=>x>cut).length,scores.slice(test).filter(x=>x<=cut).length]
  e(5,{scores,cut},{误报:out[0],漏检:out[1]});return out
},spec({seed:11,reference:5,validation:20,test:8,delta:.3,quantile:.95},'浏览器使用 16×16 合成图像，每块 4×4。test 为两类各自的数量，delta 控制缺陷增亮。'))


live(240,1,({frames,threshold},e)=>{
  e(1,{frames},{帧数:frames.length})
  const prev=frames.slice(0,-1),next=frames.slice(1)
  e(2,{frames},{prev,next})
  const diff=both(next,prev,(x,y)=>x-y)
  e(3,{next,prev},{diff})
  const mask=each(diff,x=>Number(Math.abs(x)>threshold))
  e(4,{diff,threshold},{mask});return mask
})
live(241,1,({frames,alpha},e)=>{
  let bg=frames[0]
  e(1,{首帧:bg},{背景:bg})
  for(const x of frames.slice(1)){
    const a=each(bg,v=>(1-alpha)*v),b=each(x,v=>alpha*v)
    e(2,{bg,alpha},{旧贡献:a});e(3,{x,alpha},{新贡献:b})
    bg=both(a,b,(u,v)=>u+v)
    e(4,{a,b},{bg})
  }
  e(5,{帧数:frames.length,alpha},{bg});return bg
})
live(242,1,({patch,search},e)=>{
  const h=patch.length,w=patch[0].length
  e(1,{patch},{h,w})
  const H=search.length-h+1,W=search[0].length-w+1
  check(H>0&&W>0&&H*W*h*w<=2e6,'请使用小于搜索区域的模板。')
  e(2,{search,h,w},{行号:arr(H),列号:arr(W)})
  const cost=grid(H,W,(i,j)=>sum(patch.map((row,r)=>sum(row.map((x,c)=>Math.abs(x-search[i+r][j+c]))))))
  e(3,{patch,search},{cost})
  const idx=minIdx(cost.flat()),rc=[Math.floor(idx/W),idx%W]
  e(4,{cost},{rc});return rc
})
live(243,1,({gx,gy,gt},e)=>{
  const energy=gx*gx+gy*gy
  e(1,{gx,gy},{energy})
  if(!energy){e(2,{energy},{速度:[0,0]});return [0,0]}
  const s=-gt/energy,v=scale([gx,gy],s)
  e(3,{gt,energy},{比例:s});e(4,{gx,gy,s},{速度:v});return v
})
// 小矩阵解线性方程，消元时按列选取最大主元。
function solve(a,b){
  const n=b.length
  check(n<=64&&a.length===n&&a.every(r=>r.length===n))
  const m=a.map((r,i)=>[...r,b[i]])
  for(let j=0;j<n;j++){
    const k=j+maxIdx(m.slice(j).map(r=>Math.abs(r[j])))
    ;[m[j],m[k]]=[m[k],m[j]]
    const p=m[j][j]
    check(p!==0&&Number.isFinite(p),'矩阵奇异，请使用独立的观测方向。')
    m[j]=scale(m[j],1/p)
    for(let i=0;i<n;i++)if(i!==j)m[i]=sub(m[i],scale(m[j],m[i][j]))
  }
  return m.map(r=>r[n])
}
function fit(a,b,ridge=0){
  const at=T(a),normal=mm(at,a)
  normal.forEach((r,i)=>r[i]+=ridge)
  return solve(normal,mv(at,b))
}
const det2=([[a,b],[c,d]])=>a*d-b*c
live(244,1,({gradients,dt},e)=>{
  const at=T(gradients)
  e(1,{gradients,dt},{转置:at})
  const normal=mm(at,gradients),ok=det2(normal)>Number.EPSILON*normal[0][0]*normal[1][1]
  e(2,{gradients},{可解:ok})
  if(!ok)return []
  e(3,{gradients},{normal})
  const rhs=scale(mv(at,dt),-1)
  e(4,{at,dt},{rhs})
  const v=solve(normal,rhs)
  e(5,{normal,rhs},{速度:v});return v
})
const sample=(im,x,y)=>{
  x=clip(x,0,im[0].length-1);y=clip(y,0,im.length-1)
  const u=Math.floor(x),v=Math.floor(y),s=x-u,t=y-v
  const line=row=>row[u]*(1-s)+(row[u+1]??row[u])*s
  return (1-t)*line(im[v])+t*line(im[v+1]||im[v])
}
function framesFor(n,u,v){
  check(Number.isInteger(n)&&n>=12&&n<=40,'边长请输入 12 至 40 的整数。')
  const im=grid(n,n,(r,c)=>.3+.1*Math.sin(.7*c+.35*r)+.1*Math.cos(.61*r-.22*c)+.55*Math.exp(-(sq(c-n*.45)+sq(r-n*.44))/13))
  return [im,grid(n,n,(r,c)=>sample(im,c-u,r-v))]
}
function lkWindow(a,b,x,y,offset){
  const rows=[],residual=[]
  for(let r=y-2;r<=y+2;r++)for(let c=x-2;c<=x+2;c++){
    const gx=(sample(a,c+1,r)-sample(a,c-1,r))/2,gy=(sample(a,c,r+1)-sample(a,c,r-1))/2
    rows.push([gx,gy]);residual.push(sample(a,c,r)-sample(b,c+offset[0],r+offset[1]))
  }
  const M=mm(T(rows),rows),tr=M[0][0]+M[1][1]
  return {quality:(tr-Math.sqrt(Math.max(0,tr*tr-4*det2(M))))/2,delta:fit(rows,residual,1e-6)}
}
live(244,2,({size,dx,dy,points},e)=>{
  const [a,b]=framesFor(size,dx,dy)
  e(1,{size,dx,dy},{之前:a,之后:b})
  const choices=grid(size-6,size-6,(y,x)=>({p:[x+3,y+3],q:lkWindow(a,a,x+3,y+3,[0,0]).quality})).flat().sort((a,b)=>b.q-a.q)
  check(Number.isInteger(points)&&points>=1&&points<=40)
  const starts=[]
  for(const obj of choices)if(starts.length<points&&starts.every(p=>dist(p,obj.p)>3))starts.push(obj.p)
  e(2,{a,points},{starts},'选择梯度矩阵最小特征值较大的窗口，排除过近的角点。')
  const half=m=>grid(size>>1,size>>1,(r,c)=>sample(m,2*c+.5,2*r+.5))
  const levels=[[half(a),half(b)],[a,b]]
  const ends=starts.map(p=>{
    let v=[0,0]
    levels.forEach(([im,to],i)=>{
      v=scale(v,2)
      const [x,y]=i?p:p.map(t=>(t-.5)/2)
      for(let j=0;j<5;j++)v=add(v,lkWindow(im,to,x,y,v).delta)
    })
    return add(p,v)
  })
  e(3,{a,b,starts},{ends})
  const vectors=ends.map((p,i)=>sub(p,starts[i])),valid=ends.map(p=>p.every(t=>t>=0&&t<size))
  e(4,{starts,ends},{vectors,valid})
  const arrows=starts.flatMap((p,i)=>valid[i]?[[...p,...vectors[i]]]:[])
  e(5,{starts,vectors,valid},{箭头:arrows},'每行依次是起点 x、y 和位移 u、v。');return arrows
},spec({size:24,dx:2,dy:1,points:6},'合成纹理平移，使用两层金字塔、5×5 窗口与每层五轮 LK 迭代。'))
live(245,1,({gradient,gt,mean_flow,alpha},e)=>{
  e(1,{gradient,gt},{亮度约束:[...gradient,gt]})
  e(2,{mean_flow},{u:mean_flow[0],v:mean_flow[1]})
  const residual=dot(gradient,mean_flow)+gt,fac=residual/(sq(alpha)+dot(gradient,gradient))
  e(3,{gradient,gt,mean_flow},{residual})
  const v=sub(mean_flow,scale(gradient,fac))
  e(4,{gradient,residual,alpha},{修正比例:fac,速度:v})
  e(5,{速度:v},{水平:v[0],垂直:v[1]},'单个位置的一轮更新。');return v
})
live(246,1,({forward,backward,tol},e)=>{
  const h=forward.length,w=forward[0].length
  const xy=grid(h,w,(r,c)=>add([c,r],forward[r][c].map(Math.trunc)))
  e(1,{forward},{xy})
  const valid=xy.map(row=>row.map(([x,y])=>x>=0&&x<w&&y>=0&&y<h))
  e(2,{xy,h,w},{valid})
  const back=xy.map((row,r)=>row.map(([x,y],c)=>valid[r][c]?backward[y][x]:[0,0]))
  e(3,{xy,valid,backward},{back},'越界位置暂存零，最后由掩膜排除。')
  const ok=grid(h,w,(r,c)=>Number(valid[r][c]&&norm(add(forward[r][c].map(Math.trunc),back[r][c]))<=tol))
  e(4,{forward,back,tol},{ok});return ok
})
// Farnebäck 的局部多项式展开。对相邻二次曲面求 A d = (b1-b2)/2。
function flowPoly(im){
  const n=im.length
  const offsets=grid(5,5,(r,c)=>[c-2,r-2]).flat()
  const X=offsets.map(([x,y])=>[x*x,2*x*y,y*y,x,y,1])
  const xt=T(X),pinv=mm(T(arr(6,i=>solve(mm(xt,X),arr(6,j=>+(j===i))))),xt)
  return grid(n,n,(r,c)=>mv(pinv,offsets.map(([x,y])=>sample(im,c+x,r+y))))
}
function dense(a,b){
  const n=a.length
  return grid(n,n,(i,j)=>{
    const rows=[],rhs=[]
    for(let r=Math.max(0,i-2);r<=Math.min(n-1,i+2);r++)for(let c=Math.max(0,j-2);c<=Math.min(n-1,j+2);c++){
      const p=a[r][c],q=b[r][c],[xx,xy,yy]=scale(add(p,q),.5)
      rows.push([xx,xy],[xy,yy]);rhs.push((p[3]-q[3])/2,(p[4]-q[4])/2)
    }
    return fit(rows,rhs,1e-6)
  })
}
live(246,2,({size,dx,dy,tol},e)=>{
  const [a,b]=framesFor(size,dx,dy),p=flowPoly(a),q=flowPoly(b)
  e(1,{size,dx,dy},{a,b})
  const f=dense(p,q),back=dense(q,p)
  e(2,{a,b},{正向场:f});e(3,{b,a},{反向场:back})
  const parts=[0,1].map(k=>back.map(row=>row.map(v=>v[k])))
  const xy=grid(size,size,(r,c)=>add([c,r],f[r][c]))
  const read=xy.map(row=>row.map(pos=>parts.map(ch=>sample(ch,...pos))))
  e(4,{xy,back},{回查:read})
  const valid=grid(size,size,(r,c)=>xy[r][c].every(x=>x>=0&&x<=size-1)&&norm(add(f[r][c],read[r][c]))<=tol)
  e(5,{f,read,tol},{valid});return valid
},spec({size:16,dx:.6,dy:.25,tol:.5},'小位移教学版，使用单尺度二次曲面、5×5 邻域和一次线性拟合。'))
live(247,1,({motion},e)=>{
  const path=[0]
  for(const x of motion)path.push(path.at(-1)+x)
  e(1,{motion},{path})
  const padded=[0,...path,path.at(-1)]
  e(2,{path},{padded})
  const goal=path.map((_,i)=>avg(padded.slice(i,i+3))),out=sub(goal,path)
  e(3,{padded},{goal});e(4,{goal,path},{补偿:out});return out
})
live(248,1,({x,speed,p,v,z,variance},e)=>{
  const pred=x+speed,error=z-pred,pvar=p+v,den=pvar+variance
  e(1,{x,speed},{预测:pred});e(2,{z,pred},{残差:error});e(3,{p,v,variance},{预测方差:pvar,创新方差:den})
  check(den>0,'创新方差应为正。')
  const gain=[pvar/den,v/den],out=add([pred,speed],scale(gain,error))
  e(4,{pvar,v,den},{gain});e(5,{pred,speed,gain,error},{新状态:out});return out
})
live(249,1,({cost},e)=>{
  const n=cost.length
  check(cost.every(row=>row.length===n),'输入方形代价表。')
  e(1,{cost},{n})
  const perms=orders(n,n)
  e(2,{n},{perms})
  const totals=perms.map(order=>sum(order.map((c,r)=>cost[r][c])))
  e(3,{cost,perms},{totals})
  const k=minIdx(totals)
  e(4,{totals},{最小值:totals[k],顺序:perms[k]});return totals[k]
})
live(249,2,({tracks,observations},e)=>{
  const cost=distances(tracks,observations)
  e(1,{tracks,observations},{cost})
  const cols=assignment(cost),rows=arr(cols.length)
  e(2,{cost},{rows,cols})
  const values=cols.map((j,i)=>cost[i][j])
  e(3,{cost,rows,cols},{values,总和:sum(values)});return sum(values)
},spec({tracks:[[1,2],[2,7],[5,5],[8,2]],observations:[[2,6],[1,3],[8,3],[5,6]]},'每行一个位置，观察改变观测点后最优连线如何改变。'))
live(250,1,({hits,max_gap},e)=>{
  let active=0,serial=0,misses=0
  e(1,{max_gap},{active,serial,misses})
  const ids=hits.map((hit,t)=>{
    e(2,{t,hit},{匹配:!!hit})
    if(hit){
      if(!active)active=++serial
      misses=0
      e(3,{hit,t},{active,serial,misses})
    }else{
      if(++misses>max_gap)active=0
      e(4,{max_gap,misses},{active})
    }
    return active
  })
  e(5,{hits,max_gap},{ids});return ids
})
live(251,1,({records},e)=>{
  const gt=records.map(r=>r[0]),counts=records.map(r=>r.slice(1))
  e(1,{records},{gt,各类错误:counts})
  const total=sum(gt),errors=sum(counts.flat())
  e(2,{gt},{total});e(3,{counts},{errors})
  const mota=total?1-errors/total:null
  e(4,{total,errors},{MOTA:mota});return mota
})


live(252,1,({points,fx,fy,cx,cy},e)=>{
  check(points.every(v=>v.length===3&&v[2]>0),'深度必须大于 0。')
  const [x,y,z]=T(points)
  e(1,{points},{x,y,z})
  const u=x.map((a,i)=>fx*a/z[i]+cx),v=y.map((a,i)=>fy*a/z[i]+cy)
  e(2,{x,z,fx,cx},{u});e(3,{y,z,fy,cy},{v})
  const pixels=T([u,v]);e(4,{u,v},{pixels});return pixels
})
live(253,1,({q,u},e)=>{
  const mq=avg(q),mu=avg(u),x=q.map(v=>v-mq),y=u.map(v=>v-mu)
  e(1,{q,u},{mq,mu});e(2,{q,u,mq,mu},{x,y})
  check(dot(x,x)>0,'归一化坐标至少有两个不同的取值。')
  const f=dot(x,y)/dot(x,x),c=mu-f*mq
  e(3,{x,y},{fx:f});e(4,{mu,mq,f},{cx:c});return [f,c]
})
live(253,2,({size,k,extent},e)=>{
  check(size>=2&&size<=64)
  const t=arr(size,i=>extent*(2*i/(size-1)-1))
  const coords=grid(size,size,(r,c)=>[t[c],t[r]])
  e(1,{size,extent},{coords})
  const factor=coords.map(row=>row.map(x=>1+k*dot(x,x)))
  e(2,{coords,k},{factor})
  const out=grid(size,size,(r,c)=>scale(coords[r][c],factor[r][c]))
  e(3,{coords,factor},{畸变坐标:out});return out
},spec({size:9,k:-.18,extent:.8},'k 为一阶径向畸变系数。设为零时，横纵坐标保持不变。'))
live(254,1,({matrix,left,right},e)=>{
  const p=[...left,1],line=mv(matrix,p),r=Math.abs(dot(line,[...right,1])),f=norm(line.slice(0,2))
  e(1,{left},{齐次坐标:p});e(2,{matrix,p},{极线:line});e(3,{line,right},{残差:r})
  check(f>0,'极线法向量不能为零。');e(4,{r,f},{距离:r/f});return r/f
})
live(255,1,({left,right,col,max_disp},e)=>{
  check(col>=1&&col+1<Math.min(left.length,right.length)&&max_disp>=0,'列号左右都应各留一个像素。')
  const patch=left.slice(col-1,col+2),columns=arr(Math.min(col,max_disp+1),i=>col-i)
  e(1,{left,col},{patch});e(2,{right,col,max_disp},{columns})
  const cost=columns.map(j=>sum(sub(patch,right.slice(j-1,j+2)).map(Math.abs)))
  const d=minIdx(cost)
  e(3,{columns,patch,right},{cost});e(4,{cost},{视差:d});return d
})
live(256,1,({disparity,focal,baseline},e)=>{
  const k=focal*baseline,mask=each(disparity,d=>d>0)
  e(1,{disparity,focal,baseline},{焦距乘基线:k})
  e(2,{disparity},{mask})
  const values=disparity.flat(Infinity).filter(d=>d>0).map(d=>k/d)
  e(3,{disparity,k},{有效深度:values})
  let i=0
  const out=each(mask,ok=>ok?values[i++]:0)
  e(4,{mask,values},{depth:out});return out
})
live(256,2,({focal,baseline,disparities,error},e)=>{
  check(error>=0&&disparities.every(v=>v>error),'视差须严格大于误差幅值。')
  const k=focal*baseline
  e(1,{focal,baseline},{k})
  const distances=disparities.map(v=>k/v)
  e(2,{k,disparities},{distances})
  const near=disparities.map(v=>k/(v+error)),far=disparities.map(v=>k/(v-error))
  e(3,{k,disparities,error},{near,far})
  const widths=sub(far,near)
  e(4,{near,far},{深度范围:widths});return widths
},spec({focal:500,baseline:.1,disparities:[2,4,10,20,40,60],error:1},'视差与误差单位为像素，基线与深度单位相同。'))
// Jacobi 旋转逐个消去实对称矩阵的非对角元。适合这里的 2×2 和 4×4 小问题。
const eye=n=>grid(n,n,(i,j)=>+(i===j))
function eigen(m){
  const n=m.length
  let V=eye(n)
  for(let iter=0;iter<100;iter++){
    let a=0,b=0,max=0
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(Math.abs(m[i][j])>max){max=Math.abs(m[i][j]);a=i;b=j}
    if(max<1e-13)break
    const angle=.5*Math.atan2(2*m[a][b],m[b][b]-m[a][a])
    const R=eye(n)
    R[a][a]=R[b][b]=Math.cos(angle)
    R[a][b]=Math.sin(angle);R[b][a]=-R[a][b]
    m=mm(T(R),mm(m,R));V=mm(V,R)
  }
  return {values:m.map((r,i)=>r[i]),vectors:T(V)}
}
live(257,1,({p1,p2,uv1,uv2},e)=>{
  const ps=[p1,p2],uv=[uv1,uv2]
  e(1,{p1,p2,uv1,uv2},{视图:ps,观测:uv})
  const rows=k=>ps.map((p,i)=>sub(scale(p[2],uv[i][k]),p[k]))
  const x=rows(0),y=rows(1)
  e(2,{ps,uv},{水平:x});e(3,{ps,uv},{垂直:y})
  const a=[x[0],y[0],x[1],y[1]],{values,vectors}=eigen(mm(T(a),a)),v=vectors[minIdx(values)]
  e(4,{约束:a},{齐次点:v},'取 AᵀA 最小特征值对应方向，等价于 A 最小奇异值的右奇异向量。')
  check(Math.abs(v[3])>1e-10,'齐次点位于无穷远，请检查视差。')
  const xyz=scale(v.slice(0,3),1/v[3])
  e(5,{v},{xyz});return xyz
})
const project=(pts,f)=>pts.map(([x,y,z])=>[f*x/z,f*y/z])
const camera=(world,R,t)=>world.map(p=>add(mv(R,p),t))
const rms=r=>Math.sqrt(avg(r.map(row=>dot(row,row))))
live(258,1,({world,rotation,translation,f,measured},e)=>{
  check(world.length===measured.length&&world.length>0)
  e(1,{world,measured},{点数:world.length})
  const xyz=camera(world,rotation,translation)
  e(2,{world,rotation,translation},{xyz})
  const uv=project(xyz,f),res=uv.map((p,i)=>sub(p,measured[i]))
  e(3,{xyz,f,measured},{uv,res});e(4,{res},{像素均方根:rms(res)});return rms(res)
})
function rodrigues(w){
  const angle=norm(w)
  if(!angle)return eye(3)
  const [x,y,z]=scale(w,1/angle),K=[[0,-z,y],[z,0,-x],[-y,x,0]],K2=mm(K,K)
  return grid(3,3,(i,j)=>+(i===j)+Math.sin(angle)*K[i][j]+(1-Math.cos(angle))*K2[i][j])
}
live(258,2,({world,measured,f,initial,iterations},e)=>{
  check(iterations>=1&&iterations<=50&&world.length===measured.length&&world.length>=4&&initial.length===6)
  e(1,{world,measured,f},{对应数:world.length,初值:initial})
  const estimate=p=>project(camera(world,rodrigues(p.slice(0,3)),p.slice(3)),f).flat()
  let params=initial.slice()
  for(let i=0;i<iterations;i++){
    const base=estimate(params),J=T(eye(6).map(v=>scale(sub(estimate(add(params,scale(v,1e-6))),base),1e6)))
    params=add(params,fit(J,sub(measured.flat(),base),1e-6))
  }
  const rot=params.slice(0,3),t=params.slice(3)
  e(2,{initial,iterations,measured},{旋转向量:rot,平移:t})
  const R=rodrigues(rot)
  e(3,{rot},{旋转矩阵:R})
  const uv=project(camera(world,R,t),f),err=rms(subRows(uv,measured))
  e(4,{world,R,t,measured},{重投影:uv,RMS:err});return params
},spec({world:[[-1,-1,-1],[-1,-1,1],[-1,1,-1],[-1,1,1],[1,-1,-1],[1,-1,1],[1,1,-1],[1,1,1]],measured:[[-20,-20],[-100/7,-100/7],[-20,20],[-100/7,100/7],[20,-20],[100/7,-100/7],[20,20],[100/7,100/7]],f:100,initial:[.1,.1,0,0,0,5],iterations:8},'用阻尼高斯牛顿迭代求无畸变相机的位姿。初值前三项是弧度旋转向量，后三项是平移。'))
function subRows(a,b){return a.map((r,i)=>sub(r,b[i]))}
live(259,1,({a,b},e)=>{
  const delta=sub(a,b),t=avg(delta),x=a.map((v,i)=>(v+b[i]+t)/2)
  e(1,{a,b},{delta});e(2,{delta},{t});e(3,{a,b,t},{x});e(4,{t,x},{参数:[t,...x]});return [t,...x]
})
live(259,2,({a,b},e)=>{
  const n=a.length
  check(n===b.length&&n>=1&&n<64)
  const initial=[0,...a]
  e(1,{a},{initial})
  const left=sub(initial.slice(1),a),right=sub(initial.slice(1),b)
  e(2,{a,initial},{左残差:left});e(3,{b,initial},{右残差:right})
  const A=grid(2*n,n+1,(i,j)=>j===0?-Number(i>=n):+(j-1===i%n))
  const result=add(initial,fit(A,scale([...left,...right],-1)))
  e(4,{A,left,right},{联合估计:result});return result
})
live(260,1,({points,size},e)=>{
  check(size>0)
  e(1,{points,size},{点数:points.length})
  const keys=points.map(p=>p.map(x=>Math.floor(x/size)))
  e(2,{points,size},{keys})
  const bins=new Map()
  keys.forEach((k,i)=>{const s=k.join(',');if(!bins.has(s))bins.set(s,{k,pts:[]});bins.get(s).pts.push(points[i])})
  const groups=[...bins.values()].sort((a,b)=>sub(a.k,b.k).find(x=>x)||0)
  const counts=groups.map(g=>g.pts.length)
  e(3,{keys},{体素:groups.map(g=>g.k),counts})
  const out=groups.map(g=>center(g.pts))
  e(4,{counts,points},{质心:out});return out
})
// Horn 四元数法等价求解最小二乘正旋转，天然排除反射。
function align(source,target,e){
  const s=center(source),t=center(target)
  const p=source.map(v=>sub(v,s)),q=target.map(v=>sub(v,t))
  e?.(1,{source},{质心:s,p});e?.(2,{target},{质心:t,q})
  const M=mm(T(p),q),[[a,b,c],[d,f,g],[h,i,j]]=M
  const H=[[a+f+j,g-i,h-c,b-d],[g-i,a-f-j,b+d,h+c],[h-c,b+d,-a+f-j,g+i],[b-d,h+c,g+i,-a-f+j]]
  const {values,vectors}=eigen(H),quat=vectors[maxIdx(values)]
  e?.(3,{p,q},{互协方差:M,单位四元数:quat},'这里用 Horn 四元数法代替 SVD，求同一刚体对齐目标。')
  const [w,x,y,z]=quat,R=[[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]
  e?.(4,{quat},{正旋转:R},'单位四元数生成的旋转行列式为 +1。')
  const result=camera(p,R,t)
  e?.(5,{p,R,t},{对齐:result});return result
}
live(261,1,({source,target},e)=>align(source,target,e))
live(261,2,({target,degrees,translation,iterations},e)=>{
  check(target.length<=128&&iterations>=1&&iterations<=30)
  let current=camera(target,rodrigues([0,0,degrees*Math.PI/180]),translation)
  e(1,{target,degrees,translation},{current})
  const errors=[]
  for(let i=0;i<iterations;i++){
    const cost=distances(current,target),idx=cost.map(minIdx),ds=idx.map((j,r)=>cost[r][j])
    e(2,{current,target},{最近邻:idx},'小点云直接比较距离，不另建索引。')
    errors.push(avg(ds));e(3,{距离:ds},{迭代:i+1,更新前误差:errors.at(-1)})
    const next=align(current,idx.map(j=>target[j]))
    e(4,{current,idx},{next});current=next
  }
  e(5,{iterations},{errors});return errors
},spec({target:[[0,0,0],[1,1,1],[.3,-.5,0],[-1,1,-.5],[.6,-.3,1],[.2,.2,.1]],degrees:8,translation:[.1,-.15,.05],iterations:8},'可修改目标点和初始偏移。每轮按欧氏距离重找邻点，误差记在位姿更新之前。'))
live(262,1,({depths,weights,z,trunc},e)=>{
  check(trunc>0&&depths.length===weights.length)
  const diff=depths.map(d=>d-z)
  e(1,{depths,z},{diff})
  const idx=arr(depths.length).filter(i=>depths[i]>0&&weights[i]>0&&diff[i]>=-trunc)
  e(2,{depths,diff,weights,trunc},{有效下标:idx})
  const signed=idx.map(i=>clip(diff[i]/trunc,-1,1)),w=idx.map(i=>weights[i])
  e(3,{diff,idx,trunc},{signed})
  const total=sum(w),value=total?dot(signed,w)/total:null
  e(4,{signed,w},{总权重:total,TSDF:value});return value
})


// 球面与立方体各面的交线没有鞍点歧义。沿相交边构建每个单元内的闭环。
live(262,2,({size,radius,trunc,level},e)=>{
  const c=(size-1)/2
  check(Number.isInteger(size)&&size>=5&&size<=17&&trunc>0&&Math.abs(level)<1&&radius+trunc*level>1&&radius+trunc*level<c,'边长 5 至 17，等值面半径须介于 1 与半边长之间。')
  const field=arr(size,z=>grid(size,size,(y,x)=>clip((Math.hypot(z-c,y-c,x-c)-radius)/trunc,-1,1)))
  e(1,{size,radius,trunc},{field})
  const points=[],faces=[],lookup=new Map(),polygons=[]
  const sides=[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]]
  for(let z=0;z<size-1;z++)for(let y=0;y<size-1;y++)for(let x=0;x<size-1;x++){
    const p=arr(8,i=>[z+(i>>2),y+((i>>1)&1),x+(i&1)])
    const values=p.map(([a,b,d])=>field[a][b][d]-level)
    if(Math.min(...values)>=0||Math.max(...values)<0)continue
    const edges=[]
    for(const side of sides){
      const cut=[]
      for(let i=0;i<4;i++){
        const a=side[i],b=side[(i+1)%4]
        if((values[a]<0)===(values[b]<0))continue
        const t=values[a]/(values[a]-values[b]),q=add(p[a],scale(sub(p[b],p[a]),t))
        const key=q.map(v=>v.toFixed(8)).join(',')
        if(!lookup.has(key)){lookup.set(key,points.length);points.push(q)}
        cut.push(lookup.get(key))
      }
      if(cut.length===2&&cut[0]!==cut[1])edges.push(cut)
    }
    while(edges.length){
      const path=edges.pop()
      while(path[0]!==path.at(-1)){
        const k=edges.findIndex(edge=>edge.includes(path.at(-1)))
        if(k<0)break
        const edge=edges.splice(k,1)[0]
        path.push(edge[0]===path.at(-1)?edge[1]:edge[0])
      }
      if(path.length>=4&&path[0]===path.at(-1))polygons.push(path.slice(0,-1))
    }
  }
  e(2,{field,level},{相交单元数:polygons.length,插值顶点:points})
  for(const poly of polygons)for(let i=1;i<poly.length-1;i++)faces.push([poly[0],poly[i],poly[i+1]])
  e(3,{顶点:points},{三角面:faces,面数:faces.length})
  const xyz=points.map(([z,y,x])=>[x,y,z])
  e(4,{zyx:points},{xyz});return [xyz,faces]
},spec({size:13,radius:4.3,trunc:2,level:0},'球面特例。逐立方体插值，再按各面上的交线连接顶点并三角化。顶点编号与库实现不同。'))
live(263,1,({density,color,delta,background},e)=>{
  check(density.length===color.length&&delta>0)
  let t=1
  e(1,{density,delta},{初始透射率:t})
  const alpha=density.map(v=>1-Math.exp(-v*delta))
  e(2,{density,delta},{alpha})
  const before=alpha.map(a=>{const old=t;t*=1-a;return old})
  e(3,{alpha},{到达前:before,剩余:t})
  const parts=alpha.map((a,i)=>a*before[i]*color[i])
  e(4,{alpha,before,color},{贡献:parts})
  const pixel=sum(parts)+t*background
  e(5,{parts,t,background},{pixel});return pixel
})
live(264,1,({data,axes},e)=>{
  const target='CZYX'
  check(axes.length===4&&Array.from(target).every(k=>axes.includes(k)),'输入轴名应恰好包含 C、Z、Y、X 各一次。')
  const dims=[data.length,data[0].length,data[0][0].length,data[0][0][0].length]
  e(1,{data,axes},{dims});e(2,{axes},{目标轴:target})
  const order=Array.from(target,k=>axes.indexOf(k)),shape=order.map(i=>dims[i])
  e(3,{axes,target},{order,shape})
  check(shape.reduce((a,b)=>a*b,1)<=65536)
  const read=(k,pos)=>k===4?pos.reduce((x,i)=>x[i],data):arr(shape[k],j=>{pos[order[k]]=j;return read(k+1,pos)})
  const out=read(0,[])
  e(4,{data,order},{CZYX:out});return out
})
live(265,1,({raw,dark,flat,eps},e)=>{
  const corrected=both(raw,dark,(a,b)=>a-b),gain=both(flat,dark,(a,b)=>a-b)
  e(1,{raw,dark},{扣暗场:corrected});e(2,{flat,dark},{gain})
  const valid=each(gain,g=>+(g>eps))
  e(3,{gain,eps},{valid})
  const out=both(corrected,gain,(x,g)=>g>eps?x/g:0)
  e(4,{corrected,gain,valid},{out})
  e(5,{out,valid},{校正及有效性:[out,valid]});return [out,valid]
})
function median(v){
  check(v.length>0,'需要至少一个有效采样点。')
  const a=sorted(v)
  return (a[Math.floor((a.length-1)/2)]+a[a.length>>1])/2
}
live(266,1,({image,center,r,outer},e)=>{
  const d2=image.map((row,i)=>row.map((_,j)=>sq(i-center[0])+sq(j-center[1])))
  e(1,{image,center},{d2})
  const target=[],ring=[]
  image.forEach((row,i)=>row.forEach((x,j)=>{
    if(d2[i][j]<=r*r)target.push(x)
    else if(d2[i][j]<=outer*outer)ring.push(x)
  }))
  e(2,{d2,r},{target})
  const bg=median(ring)
  e(3,{d2,r,outer},{ring,bg})
  const result=sum(target)-target.length*bg
  e(4,{target,bg},{积分:result});return result
})
live(267,1,({reference,moving,spacing},e)=>{
  check(reference.length===moving.length&&spacing.every(x=>x>0))
  e(1,{reference,moving},{配对数:reference.length})
  const diffs=subRows(reference,moving)
  e(2,{reference,moving},{diffs})
  const pixels=T(diffs).map(median),delta=pixels.map((v,i)=>v*spacing[i])
  e(3,{diffs,spacing},{pixels,delta})
  const corrected=moving.map(p=>add(p,pixels))
  e(4,{moving,delta,spacing},{对齐坐标:corrected,标记残差:subRows(reference,corrected)},'按估计平移补偿标记点，查看配对坐标残差。')
  return delta
})
function nnls(matrix,signal,e){
  const cols=T(matrix),candidates=[[0,0]]
  check(cols.length===2&&matrix.length===signal.length)
  e?.(1,{matrix,signal},{原点:candidates[0]})
  const gram=mm(cols,matrix),b=mv(cols,signal)
  const {values,vectors}=eigen(gram)
  const x=vectors.reduce((s,v,i)=>values[i]>1e-12*Math.max(...values)?add(s,scale(v,dot(v,b)/values[i])):s,[0,0])
  if(x.every(v=>v>=0))candidates.push(x)
  e?.(2,{matrix,signal},{x,可行:x.every(v=>v>=0)})
  cols.forEach((v,i)=>{const p=[0,0];p[i]=dot(v,v)?Math.max(0,dot(v,signal)/dot(v,v)):0;candidates.push(p)})
  e?.(3,{matrix,signal},{边界:candidates.slice(-2)})
  const errors=candidates.map(p=>dist(mv(matrix,p),signal)),best=candidates[minIdx(errors)]
  e?.(4,{candidates,errors},{best});return best
}
live(268,1,({matrix,signal},e)=>nnls(matrix,signal,e))
live(268,2,({matrix,signal},e)=>{
  e(1,{matrix,signal},{方程数:matrix.length,未知数:matrix[0].length})
  const x=nnls(matrix,signal)
  e(2,{matrix,signal},{非负解:x},'二分量情况下枚举活跃约束，可求得 NNLS 最优解。')
  const fit=mv(matrix,x)
  e(3,{signal,fit},{系数:x,残差范数:dist(fit,signal)});return x
})
live(268,3,({matrix,a,b},e)=>{
  const observed=mm(matrix,[a.flat(),b.flat()])
  e(1,{matrix,a,b},{observed})
  const out=T(T(observed).map(v=>solve(matrix,v)))
  e(2,{matrix,observed},{out})
  const errors=subRows(out,[a.flat(),b.flat()])
  e(3,{a,b,out},{errors})
  const {values}=eigen(mm(T(matrix),matrix))
  e(4,{matrix},{条件数:Math.sqrt(Math.max(...values)/Math.min(...values))});return out
},spec({matrix:[[1,.4],[.2,1]],a:[[1,.5],[.1,.3]],b:[[.5,.3],[1,.1]]},'修改混合矩阵，观察两列接近平行时条件数的变化。'))
live(269,1,({a,b,ta,tb},e)=>{
  const x=a.flat(Infinity),y=b.flat(Infinity)
  check(x.length===y.length)
  e(1,{a,b},{配对:T([x,y])})
  const sa=sum(x.filter(v=>v>ta)),sb=sum(y.filter(v=>v>tb))
  e(2,{x,ta},{sa});e(3,{y,tb},{sb})
  const ids=arr(x.length).filter(i=>x[i]>ta&&y[i]>tb),ax=sum(ids.map(i=>x[i])),by=sum(ids.map(i=>y[i]))
  e(4,{x,y,ta,tb},{交集:ids,ax,by})
  const result=[sa?ax/sa:null,sb?by/sb:null]
  e(5,{ax,by,sa,sb},{方向比例:result});return result
})
live(270,1,({volume,spacing},e)=>{
  const labels=each(volume,()=>0),counts=[]
  volume.forEach((plane,z)=>plane.forEach((row,r)=>row.forEach((val,c)=>{
    if(!val||labels[z][r][c])return
    const q=[[z,r,c]],id=counts.length+1
    labels[z][r][c]=id
    for(let i=0;i<q.length;i++)for(let d=0;d<3;d++)for(const sign of [-1,1]){
      const p=q[i].slice()
      p[d]+=sign
      const [a,b,j]=p
      if(volume[a]?.[b]?.[j]&&!labels[a][b][j]){labels[a][b][j]=id;q.push(p)}
    }
    counts.push(q.length)
  })))
  e(1,{volume},{labels});e(2,{labels},{counts})
  const unit=spacing.reduce((a,b)=>a*b,1)
  e(3,{spacing},{unit})
  const sizes=sorted(scale(counts,unit)).reverse()
  e(4,{counts,unit},{sizes});return sizes
})
live(271,1,({volume},e)=>{
  const n=volume.length
  e(1,{volume},{层数:n})
  const h=volume[0].length,w=volume[0][0].length
  e(2,{首层:volume[0]},{初始峰值:volume[0],初始深度:grid(h,w,()=>0)})
  const depth=grid(h,w,(r,c)=>maxIdx(volume.map(plane=>plane[r][c])))
  const peak=grid(h,w,(r,c)=>volume[depth[r][c]][r][c])
  e(3,{volume},{peak});e(4,{volume,peak},{depth})
  e(5,{peak,depth},{最大值与索引:[peak,depth]});return [peak,depth]
})
live(272,1,({image},e)=>{
  check(image.every(row=>row.length===image.length),'请输入方阵。')
  e(1,{image},{边长:image.length})
  const vertical=T(image).map(sum),horizontal=image.map(sum)
  e(2,{image},{vertical});e(3,{image},{horizontal});e(4,{vertical,horizontal},{投影:[vertical,horizontal]});return [vertical,horizontal]
})
// 平行束。每像素按探测器坐标线性分摊，再用同一插值权重回投。
for(const mode of [2,3,4])live(272,mode,({size,views,radius,contrast},e)=>{
  check(size>=8&&size<=48&&views>=1&&views<=100)
  const c=(size-1)/2,object=grid(size,size,(r,j)=>+(Math.hypot(r-.45*size,j-.4*size)<radius)+contrast*(Math.hypot(r-.62*size,j-.72*size)<size*.09))
  const angles=arr(views,k=>k*180/views)
  const coords=angles.map(a=>[Math.cos(a*Math.PI/180),Math.sin(a*Math.PI/180)])
  function walk(fn){
    coords.forEach(([u,v],k)=>{
      for(let r=0;r<size;r++)for(let j=0;j<size;j++){
        const p=c+(j-c)*u-(r-c)*v,i=Math.floor(p),w=p-i
        if(i>=0&&i<size)fn(r,j,k,i,1-w)
        if(i+1>=0&&i+1<size)fn(r,j,k,i+1,w)
      }
    })
  }
  const sino=grid(size,views,()=>0)
  walk((r,j,k,i,w)=>{sino[i][k]+=object[r][j]*w})
  if(mode===2){
    e(1,{size,radius,contrast},{object});e(2,{views},{angles});e(3,{object,angles},{sino});return sino
  }
  e(1,{object,angles},{sino})
  const ramp=k=>k===0?.25:k%2?-1/sq(Math.PI*k):0
  const projection=mode===3?sino:mm(grid(size,size,(i,j)=>ramp(i-j)),sino)
  e(2,{sino},{projection},mode===3?'直接保留每个角度的探测器读数。':'在探测器轴卷积离散斜坡滤波核。')
  const result=grid(size,size,()=>0)
  walk((r,j,k,i,w)=>{result[r][j]+=projection[i][k]*w*Math.PI/views})
  e(3,{projection,angles},{重建:result,绝对误差:both(object,result,(x,y)=>Math.abs(x-y))});return result
},spec({size:24,views:32,radius:5,contrast:.6},'平行束像素投影教学版，图像尺寸 8 至 48，角度数 1 至 100。'))
live(273,1,({frames},e)=>{
  check(frames.length===4,'需要 4 帧同尺寸图像。')
  const h=frames[0].length,w=frames[0][0].length
  e(1,{frames},{h,w})
  const phase=arr(4,k=>[k>>1,k%2])
  e(2,{帧号:arr(4)},{phase})
  const indices=grid(2*h,2*w,(r,c)=>2*(r%2)+c%2)
  e(3,{phase,h,w},{来源帧:indices})
  const out=grid(2*h,2*w,(r,c)=>frames[indices[r][c]][r>>1][c>>1])
  e(4,{frames,indices},{out});return out
})
live(274,1,({a,b},e)=>{
  const pair=x=>Array.isArray(x)?x:[x,0],p=a.map(pair),q=b.map(pair)
  check(p.length===q.length)
  e(1,{a,b},{实虚部一:p,实虚部二:q},'复数用 [实部, 虚部] 表示。')
  const cross=dot(p.flat(),q.flat())
  e(2,{p,q},{互乘实部和:cross})
  const energy=[dot(p.flat(),p.flat()),dot(q.flat(),q.flat())],den=Math.sqrt(energy[0]*energy[1])
  e(3,{p,q},{energy,den})
  const frc=den?cross/den:null
  e(4,{cross,den},{FRC:frc})
  e(5,{FRC:frc},{当前环的曲线纵值:[frc]},'本题输入一个频环的系数，只产生一个曲线点。');return frc
})
live(275,1,({sample_ids,values},e)=>{
  const groups=new Map()
  sample_ids.forEach((key,i)=>{if(!groups.has(key))groups.set(key,[]);groups.get(key).push(values[i])})
  const members=[...groups.values()]
  e(1,{sample_ids,values},{样本:[...groups.keys()],分组:members})
  const means=members.map(avg),n=means.length,m=avg(means)
  e(2,{members},{means});e(3,{means},{n,平均:m})
  const variance=n>1?sum(means.map(x=>sq(x-m)))/(n-1):null
  e(4,{means,m},{方差:variance})
  const out=[n,m,n>1?Math.sqrt(variance/n):null]
  e(5,{variance,n},{样本数均值标准误:out});return out
})


const relu=x=>Math.max(x,0)
const mse=(a,b)=>avg(square(sub(a.flat(Infinity),b.flat(Infinity))))
const softplus=v=>relu(v)+Math.log1p(Math.exp(-Math.abs(v)))
const plus=(a,b)=>both(a,b,(x,y)=>x+y),minus=(a,b)=>both(a,b,(x,y)=>x-y)
const times=(a,k)=>each(a,x=>x*k)
live(276,1,({pixels},e)=>{
  check(pixels.length%2===0,'需要偶数个像素。')
  const pairs=arr(pixels.length/2,i=>pixels.slice(i*2,i*2+2)),latent=pairs.map(avg)
  e(1,{pixels},{pairs});e(2,{pairs},{latent})
  const decoded=latent.map(x=>[x,x])
  e(3,{latent},{decoded});e(4,{decoded},{restored:decoded.flat()});return decoded.flat()
})
live(277,1,({restored,clean},e)=>{
  const error=minus(restored,clean),squared=each(error,sq),loss=avg(squared.flat(Infinity))
  e(1,{restored,clean},{error});e(2,{error},{squared});e(3,{squared},{MSE:loss});return loss
})
function adam(weights,lr){
  const m=weights.map(()=>0),v=weights.map(()=>0)
  return (gradient,t)=>weights.forEach((w,i)=>{
    m[i]=.9*m[i]+.1*gradient[i]
    v[i]=.999*v[i]+.001*sq(gradient[i])
    weights[i]-=lr*(m[i]/(1-.9**t))/(Math.sqrt(v[i]/(1-.999**t))+1e-8)
  })
}
live(277,2,({seed,noise,channels,batch,lr,epochs},e)=>{
  check([channels,batch,epochs].every(x=>x>0&&Number.isInteger(x))&&channels<=8&&batch<=16&&epochs<=80&&batch*channels*epochs<=3500,'通道数 1–8，批量 1–16，训练轮数 1–80，三者之积不超过 3500。')
  const random=rng(seed),n=8,N=n*n,K=channels
  function samples(count){
    const clean=arr(count,i=>arr(N,j=>+((i%2?j%n:j>>3)>>1&1)))
    return {clean,noisy:each(clean,x=>clip(x+noise*gauss(random),0,1))}
  }
  const image=x=>x.map(v=>[arr(n,r=>v.slice(r*n,r*n+n))])
  const {clean,noisy}=samples(batch),test=samples(4)
  e(1,{noise,seed},{干净图:image(clean),含噪图:image(noisy)})
  const weights=arr(18*K+1,()=>.16*gauss(random)),update=adam(weights,lr)
  const patches=arr(N,i=>arr(9,k=>{
    const r=(i>>3)+Math.floor(k/3)-1,c=i%8+k%3-1
    return r<0||c<0||r>=8||c>=8?-1:r*8+c
  }))
  const down=arr(N,i=>(i>>4)*4+((i%8)>>1))
  function pass(x,target,grad){
    const h=grid(K,16,()=>0),mask=grid(K,N,()=>false)
    for(let c=0;c<K;c++)for(let i=0;i<N;i++){
      let s=0
      for(let k=0;k<9;k++)s+=(x[patches[i][k]]??0)*weights[c*9+k]
      mask[c][i]=s>0;h[c][down[i]]+=relu(s)*.25
    }
    const out=arr(N,i=>{
      let s=weights.at(-1)
      for(let c=0;c<K;c++)for(let k=0;k<9;k++){
        const j=patches[i][k]
        if(j>=0)s+=weights[(K+c)*9+k]*h[c][down[j]]
      }
      return sigmoid(s)
    })
    if(grad){
      const dh=grid(K,16,()=>0)
      for(let i=0;i<N;i++){
        const ds=2*(out[i]-target[i])*out[i]*(1-out[i])/(N*batch)
        grad[18*K]+=ds
        for(let c=0;c<K;c++)for(let k=0;k<9;k++){
          const j=patches[i][k],t=(K+c)*9+k
          if(j<0)continue
          grad[t]+=ds*h[c][down[j]]
          dh[c][down[j]]+=ds*weights[t]
        }
      }
      for(let c=0;c<K;c++)for(let i=0;i<N;i++)if(mask[c][i])for(let k=0;k<9;k++)
        grad[c*9+k]+=dh[c][down[i]]*.25*(x[patches[i][k]]??0)
    }
    return {out,h}
  }
  const first=noisy.map(x=>pass(x)),latent=first.map(t=>t.h.map(v=>arr(4,r=>v.slice(4*r,4*r+4))))
  e(2,{输入:image(noisy),channels},{池化:latent})
  e(3,{latent},{重建:image(first.map(t=>t.out))})
  const loss=[]
  for(let t=1;t<=epochs;t++){
    const grad=weights.map(()=>0)
    const out=noisy.map((x,i)=>pass(x,clean[i],grad).out)
    loss.push(mse(out,clean));update(grad,t)
  }
  e(4,{lr,epochs,监督:image(clean)},{训练损失:loss,卷积权重:weights})
  const result=test.noisy.map(x=>pass(x).out)
  const metrics=[mse(test.noisy,test.clean),mse(result,test.clean)]
  e(5,{验证:image(test.noisy)},{重建:image(result),输入及重建误差:metrics})
  return metrics
},spec({seed:31,noise:.28,channels:3,batch:6,lr:.035,epochs:30},'8×8 条纹。两层 3×3 卷积经 ReLU、平均池化和最近邻上采样连接，使用 Adam 训练小批量数据。'))
live(278,1,({mean,logvar,noise},e)=>{
  const variance=each(logvar,Math.exp),std=each(variance,Math.sqrt),offset=both(std,noise,(a,b)=>a*b),z=plus(mean,offset)
  e(1,{mean,logvar},{variance});e(2,{variance},{std});e(3,{std,noise},{offset});e(4,{mean,offset},{z});return z
})
live(279,1,({mean,logvar},e)=>{
  const a=each(mean,sq),b=each(logvar,v=>Math.expm1(v)-v)
  e(1,{mean,logvar},{参考均值:0,参考方差:1})
  e(2,{mean},{均值代价:a});e(3,{logvar},{方差代价:b})
  const kl=sum(plus(a,b).flat(Infinity))/2
  e(4,{a,b},{KL:kl});return kl
})
for(const mode of [1,2])live(280,mode,({real_logit,fake_logit},e)=>{
  const r=softplus(-real_logit),f=softplus(fake_logit),d=(r+f)/2,g=softplus(-fake_logit)
  if(mode===1){
    e(1,{real_logit,fake_logit},{真假分数:[real_logit,fake_logit]})
    e(2,{real_logit},{真图损失:r});e(3,{fake_logit},{假图损失:f});e(4,{r,f},{判别损失:d})
  }else{
    e(1,{fake_logit},{生成目标:1});e(2,{fake_logit},{非饱和损失:g});e(3,{损失:g},{生成损失:g,对假图分数的导数:sigmoid(fake_logit)-1})
  }
  return [d,g]
})
live(281,1,({point,weights},e)=>{
  const score=dot(point,weights),length=norm(weights)
  e(1,{point,weights},{线性分数:score});e(2,{weights},{对输入的梯度:weights})
  e(3,{梯度:weights},{length});e(4,{length},{惩罚:sq(length-1)});return sq(length-1)
})
live(282,1,({clean,noise,betas,t},e)=>{
  check(Number.isInteger(t)&&t>=0&&t<=betas.length&&betas.every(x=>x>=0&&x<=1),'t 是不超过时间表长度的非负整数，各 beta 在 0 与 1 之间。')
  const keep=betas.slice(0,t).reduce((p,b)=>p*(1-b),1)
  const signal=times(clean,Math.sqrt(keep)),part=times(noise,Math.sqrt(1-keep)),xt=plus(signal,part)
  e(1,{betas,t},{keep});e(2,{clean,keep},{signal});e(3,{noise,keep},{噪声项:part});e(4,{signal,part},{xt});return xt
})
live(283,1,({noisy,noise_hat,alpha_bar},e)=>{
  check(alpha_bar>0&&alpha_bar<=1)
  const s=Math.sqrt(alpha_bar),n=Math.sqrt(1-alpha_bar),part=times(noise_hat,n),signal=minus(noisy,part),x0=times(signal,1/s)
  e(1,{alpha_bar},{信号系数:s,噪声系数:n});e(2,{noise_hat,n},{噪声项:part})
  e(3,{noisy,part},{signal});e(4,{signal,s},{x0});return x0
})
live(284,1,({xt,eps,current,earlier},e)=>{
  check(current>0&&current<=earlier&&earlier<=1,'要求 0 < current ≤ earlier ≤ 1。')
  e(1,{eps},{固定预测:eps})
  const x0=times(minus(xt,times(eps,Math.sqrt(1-current))),1/Math.sqrt(current))
  e(2,{xt,eps,current},{x0})
  const a=times(x0,Math.sqrt(earlier)),b=times(eps,Math.sqrt(1-earlier)),prev=plus(a,b)
  e(3,{x0,earlier},{信号:a});e(4,{eps,earlier},{噪声:b});e(5,{a,b},{prev});return prev
})
live(285,1,({unconditional,conditional,scale:k},e)=>{
  const d=minus(conditional,unconditional),out=plus(unconditional,times(d,k))
  e(1,{unconditional},{基线:unconditional});e(2,{unconditional,conditional},{差分:d})
  e(3,{基线:unconditional,d,scale:k},{引导后:out});return out
})
live(286,1,({real,fake},e)=>{
  const a=avg(real),b=avg(fake),s=Math.sqrt(avg(real.map(x=>sq(x-a)))),t=Math.sqrt(avg(fake.map(x=>sq(x-b))))
  e(1,{real,fake},{样本数:[real.length,fake.length]});e(2,{real,fake},{均值:[a,b]});e(3,{real,fake,a,b},{标准差:[s,t]})
  const value=sq(a-b)+sq(s-t)
  e(4,{a,b,s,t},{距离:value});return value
})
live(287,1,({pred,noise},e)=>{
  const err=minus(pred,noise),squared=each(err,sq),loss=squared.map(x=>avg([x].flat(Infinity)))
  e(1,{pred,noise},{err});e(2,{err},{squared});e(3,{squared},{逐图误差:loss});return loss
})
for(const mode of [2,3])live(287,mode,({seed,steps,epochs,lr,width,batch,side},e)=>{
  check([steps,epochs,width,batch,side].every(n=>Number.isInteger(n)&&n>0)&&side>=4&&side<=8&&width<=32&&batch<=32&&steps<=30&&epochs<=300&&side*side*width*epochs*batch<4e6,'图边长 4–8，宽度 1–32，批量 1–32，时间步 1–30，训练轮数 1–300。请使用小规模组合。')
  const random=rng(seed),N=side*side,W=width,D=N+2,offset=W*D
  const template=grid(side,side,r=>Math.abs(r-(side-1)/2)<1.1?1:-1)
  const templates=[template.flat(),T(template).flat()]
  const keep=[1]
  for(let i=1;i<=steps;i++)keep.push(keep.at(-1)*(1-.4*i/steps))
  const p=arr(offset+N*(W+1),()=>gauss(random)*.1),update=adam(p,lr)
  function predict(x,t,truth,grad){
    const input=[...x,t/steps,1]
    const hidden=arr(W,k=>dot(input,p.slice(k*D,(k+1)*D)))
    const h=[...hidden.map(v=>v*sigmoid(v)),1]
    const eps=x.map((v,i)=>v+dot(h,p.slice(offset+i*(W+1),offset+(i+1)*(W+1))))
    if(grad){
      const dh=arr(W,()=>0)
      eps.forEach((v,i)=>{
        const g=2*(v-truth[i])/(N*batch)
        for(let k=0;k<=W;k++){
          const idx=offset+i*(W+1)+k
          grad[idx]+=g*h[k]
          if(k<W)dh[k]+=g*p[idx]
        }
      })
      hidden.forEach((z,k)=>{
        const s=sigmoid(z),g=dh[k]*s*(1+z*(1-s))
        input.forEach((v,j)=>grad[k*D+j]+=g*v)
      })
    }
    return {eps,h:h.slice(0,-1)}
  }
  const loss=[]
  for(let epoch=1;epoch<=epochs;epoch++){
    const grad=p.map(()=>0),clean=arr(batch,()=>templates[+(random()>.5)])
    const t=arr(batch,()=>1+Math.floor(random()*steps)),noise=grid(batch,N,()=>gauss(random))
    const xt=clean.map((x,i)=>add(scale(x,Math.sqrt(keep[t[i]])),scale(noise[i],Math.sqrt(1-keep[t[i]]))))
    const results=xt.map((x,i)=>predict(x,t[i],noise[i],grad)),eps=results.map(o=>o.eps)
    if(mode===2&&epoch===1){
      e(1,{templates,batch},{clean})
      e(2,{clean,t,noise,keep},{xt})
      e(3,{xt,t,width},{隐藏:results.map(o=>o.h),网络输出:minus(eps,xt)})
      e(4,{xt,残差:minus(eps,xt)},{预测:eps})
    }
    loss.push(mse(eps,noise));update(grad,epoch)
  }
  if(mode===2){e(5,{lr,epochs,batch},{训练损失:loss,参数量:p.length});return loss}
  let x=grid(2,N,()=>gauss(random))
  e(1,{seed,steps,epochs},{初始噪声:x})
  for(let t=steps;t>0;t--){
    const eps=x.map(row=>predict(row,t).eps),a=keep[t],b=keep[t-1]
    e(2,{x,t},{eps})
    const x0=both(x,eps,(v,r)=>clip((v-Math.sqrt(1-a)*r)/Math.sqrt(a),-1,1))
    e(3,{x,eps,a},{x0})
    x=plus(times(x0,Math.sqrt(b)),times(eps,Math.sqrt(1-b)))
    e(4,{x0,eps,b},{回到:t-1,x})
  }
  const errors=x.map(v=>templates.map(u=>mse(u,v)))
  e(5,{templates,x},{误差:errors,最近模板:errors.map(minIdx),生成图:x.map(row=>arr(side,i=>row.slice(i*side,(i+1)*side)))})
  return x
},spec({seed:73,steps:12,epochs:80,lr:.009,width:16,batch:12,side:6},'缩小为单隐藏层 SiLU 残差网络。每次重新用 Adam 拟合时间条件噪声，训练与采样两图共用算法和默认种子。'))


live(288,1,({teacher,student,momentum},e)=>{
  check(teacher.length===student.length&&momentum>=0&&momentum<=1)
  e(1,{teacher,student},{个数:teacher.length})
  const kept=scale(teacher,momentum),inc=scale(student,1-momentum)
  e(2,{teacher,momentum},{kept});e(3,{student,momentum},{inc})
  const out=add(kept,inc)
  e(4,{kept,inc},{教师更新:out});return out
})
const unit=v=>scale(v,1/Math.max(norm(v),1e-12))
function logsoft(v){
  const m=Math.max(...v),u=v.map(x=>x-m),k=Math.log(sum(u.map(Math.exp)))
  return u.map(x=>x-k)
}
const softmax=v=>logsoft(v).map(Math.exp)
live(289,1,({images,texts,scale:k},e)=>{
  check(images.length===texts.length,'成对的图像和文本数量应相等。')
  const a=images.map(unit),b=texts.map(unit),scores=times(mm(a,T(b)),k)
  e(1,{images},{图像向量:a});e(2,{texts},{文本向量:b})
  e(3,{a,b,scale:k},{scores})
  const loss=m=>m.map((row,i)=>-logsoft(row)[i]),left=loss(scores),right=loss(T(scores))
  e(4,{scores},{图找文损失:left});e(5,{scores},{文找图损失:right})
  const total=avg([...left,...right])
  e(6,{left,right},{双向均值:total});return total
})
live(290,1,({image,prompts},e)=>{
  const q=unit(image),groups=prompts.map(g=>g.map(unit)),prototypes=groups.map(g=>unit(center(g)))
  e(1,{image},{q});e(2,{prompts},{groups});e(3,{groups},{prototypes})
  const scores=mv(prototypes,q),label=maxIdx(scores)
  e(4,{q,prototypes},{scores,label});return label
})
live(291,1,({scores,relevant,k},e)=>{
  check(scores.length===relevant.length&&Number.isInteger(k)&&k>0)
  e(1,{scores,relevant},{查询数:scores.length})
  const orders=scores.map(row=>arr(row.length).sort((i,j)=>row[j]-row[i]))
  e(2,{scores},{orders})
  const targets=relevant.map(row=>[...new Set(row)])
  e(3,{relevant},{targets})
  const hits=orders.map((row,i)=>+row.slice(0,k).some(j=>targets[i].includes(j)))
  e(4,{orders,k,targets},{hits})
  e(5,{hits},{召回率:avg(hits)});return avg(hits)
})
live(292,1,({features,positive,negative},e)=>{
  e(1,{features},{大小:[features.length,features[0].length]})
  const read=([r,c])=>features[r]?.[c],p=read(positive),n=read(negative)
  check(Number.isFinite(p)&&Number.isFinite(n),'请使用图像范围内的 [行,列] 坐标。')
  e(2,{positive,features},{正原型:p});e(3,{negative,features},{负原型:n})
  const dp=each(features,x=>Math.abs(x-p)),dn=each(features,x=>Math.abs(x-n))
  e(4,{features,p,n},{dp,dn})
  const mask=both(dp,dn,(x,y)=>+(x<y))
  e(5,{dp,dn},{mask});return mask
})
live(293,1,({x,weight,a,b,alpha},e)=>{
  e(1,{x},{维数:x.length})
  const base=mv(weight,x),low=mv(a,x),high=mv(b,low)
  e(2,{x,weight},{base});e(3,{x,a},{low});e(4,{low,b},{high})
  const out=plus(base,scale(high,alpha/a.length))
  e(5,{base,high,alpha,秩:a.length},{out});return out
})
live(293,2,({x,weight,a,b,alpha},e)=>{
  const ba=mm(b,a),merged=plus(weight,times(ba,alpha/a.length)),out=mv(merged,x)
  e(1,{a,b},{ba});e(2,{weight,ba,alpha},{merged});e(3,{merged,x},{out});return out
})
live(294,1,({teacher,student,temperature:t},e)=>{
  check(t>0,'温度必须为正。')
  const a=scale(teacher,1/t),b=scale(student,1/t),lp=logsoft(a),p=lp.map(Math.exp),lq=logsoft(b)
  e(1,{teacher,student,温度:t},{a,b})
  e(2,{a},{p});e(3,{b},{lq})
  const kl=dot(p,sub(lp,lq)),loss=t*t*kl
  e(4,{p,lp,lq},{KL:kl})
  e(5,{kl,t},{loss,学生梯度:scale(sub(lq.map(Math.exp),p),t)});return loss
})
live(295,1,({values,scale:k},e)=>{
  check(k>0,'量化刻度必须为正。')
  const round=x=>x%1!==0&&Math.abs(x-Math.trunc(x))===.5?2*Math.round(x/2):Math.round(x)
  const code=values.map(v=>round(v/k)),limited=code.map(x=>clip(x,-127,127)),out=scale(limited,k)
  e(1,{values,scale:k},{code},'刚好落在两个整数之间时，选择偶数。')
  e(2,{code},{limited});e(3,{limited,scale:k},{out});return out
})
for(const mode of [1,2])live(296,mode,({x,w1,w2,keep},e)=>{
  check(new Set(keep).size===keep.length&&keep.every(j=>Number.isInteger(j)&&j>=0&&j<w1.length),'请给出互不重复的有效通道下标。')
  if(mode===1){
    const h=mv(w1,x).map(relu),masked=h.map((v,i)=>keep.includes(i)?v:0),out=mv(w2,masked)
    e(1,{w1,x},{h});e(2,{h,keep},{masked});e(3,{w2,masked},{out});return out
  }
  const a=keep.map(i=>w1[i]),b=w2.map(row=>keep.map(i=>row[i]))
  e(1,{w1,keep},{保留行:a});e(2,{w2,keep},{保留列:b})
  const hidden=mv(a,x).map(relu),out=mv(b,hidden)
  e(3,{x,a,b},{hidden,out});return out
})
live(297,1,({pixels,w,bias,mean,variance,gamma,beta},e)=>{
  const conv=each(pixels,v=>v*w+bias),s=gamma/Math.sqrt(variance+1e-5),weight=s*w,b=s*(bias-mean)+beta
  e(1,{pixels,w,bias},{conv});e(2,{variance,gamma},{缩放:s})
  e(3,{w,s},{等效权重:weight});e(4,{bias,mean,s,beta},{等效偏置:b})
  const out=each(pixels,v=>weight*v+b),ref=each(conv,v=>s*(v-mean)+beta)
  e(5,{pixels,weight,b},{out,最大差:Math.max(...each(minus(out,ref),Math.abs).flat(Infinity))});return out
})
live(298,1,({tiles,stride},e)=>{
  check(Number.isInteger(stride)&&stride>=0&&stride<=tiles[0].length&&tiles.every(x=>x.length===tiles[0].length),'请使用等宽图块，并保证步长不大于块宽。')
  const starts=arr(tiles.length,i=>stride*i),indices=tiles.map((row,i)=>row.map((_,j)=>starts[i]+j))
  e(1,{tiles,stride},{starts});e(2,{starts,块宽:tiles[0].length},{indices})
  const total=arr(starts.at(-1)+tiles[0].length,()=>0),count=total.slice()
  indices.forEach((row,i)=>row.forEach((x,j)=>{total[x]+=tiles[i][j];count[x]++}))
  e(3,{indices,tiles},{total});e(4,{indices},{count})
  const out=total.map((x,i)=>x/count[i]);e(5,{total,count},{out});return out
})
function latency(ms,b){
  const a=sorted(ms),n=ms.length
  return [a[Math.ceil(.5*n)-1],a[Math.ceil(.95*n)-1],1000*n*b/sum(ms)]
}
live(299,1,({milliseconds,batch_size},e)=>{
  const n=milliseconds.length
  check(n>0&&sum(milliseconds)>0)
  e(1,{milliseconds},{n,排序:sorted(milliseconds)})
  const out=latency(milliseconds,batch_size)
  e(2,{milliseconds,n},{P50:out[0],P95:out[1]});e(3,{n,batch_size,milliseconds},{吞吐:out[2]})
  e(4,{P50:out[0],P95:out[1],吞吐:out[2]},{统计:out});return out
})
live(299,2,({seed,batches,side,repeats,gamma,variance},e)=>{
  check(batches.length<=4&&batches.every(b=>b>0&&b<=16)&&side>=4&&side<=32&&repeats>0&&repeats<=16&&Number.isInteger(repeats)&&variance>=0)
  const random=rng(seed),w=arr(9,()=>gauss(random)*.25),bias=.3,mean=.2,beta=.15
  const s=gamma/Math.sqrt(variance+1e-5),folded=scale(w,s),b=s*(bias-mean)+beta
  e(1,{w,bias,gamma,variance},{折叠权重:folded,折叠偏置:b})
  const results=[]
  for(const batch of batches){
    const inputs=arr(batch,()=>grid(side,side,random))
    function model(fuse){
      const kernel=fuse?folded:w
      return inputs.map(x=>grid(side,side,(r,c)=>{
        let value=fuse?b:bias
        for(let k=0;k<9;k++)value+=(x[r+Math.floor(k/3)-1]?.[c+k%3-1]??0)*kernel[k]
        return relu(fuse?value:s*(value-mean)+beta)
      }))
    }
    const before=model(false),after=model(true)
    e(2,{batch,inputs},{折叠前:before,折叠后:after,最大差:Math.max(...each(minus(before,after),Math.abs).flat(Infinity))})
    for(let k=0;k<3;k++){model(false);model(true)}
    e(3,{batch},{预热轮数:3})
    const measure=fuse=>arr(repeats,()=>{
      const t=performance.now()
      let n=0,dt
      do{model(fuse);n++;dt=performance.now()-t}while(dt<2&&n<200)
      check(dt>0,'浏览器计时精度不足，请增大输入。')
      return dt/n
    })
    const left=measure(false),right=measure(true)
    e(4,{batch,repeats},{分步毫秒:left,折叠毫秒:right})
    results.push([latency(left,batch),latency(right,batch)])
  }
  e(5,{batches},{统计:results},'每批依次给出分步和折叠版本的 P50、P95 和每秒图片数。');return results
},spec({seed:5,batches:[1,4],side:16,repeats:5,gamma:.9,variance:.75},'实测当前浏览器单通道 3×3 卷积。计时易受浏览器调度影响，不能用于推断 PyTorch 部署性能。'))
function decisions(probabilities,truth,threshold){
  check(probabilities.length===truth.length&&probabilities.every(v=>v.length>0&&v.every(x=>x>=0&&x<=1)))
  const labels=probabilities.map(maxIdx),accepted=labels.map((j,i)=>probabilities[i][j]>=threshold)
  const wrong=labels.map((j,i)=>j!==truth[i]),pass=accepted.filter(Boolean).length
  const errors=accepted.filter((v,i)=>v&&wrong[i]).length
  return {labels,accepted,wrong,errors,out:[pass,errors,truth.length-pass]}
}
live(300,1,({probabilities,truth,threshold},e)=>{
  const {labels,accepted,wrong,errors,out}=decisions(probabilities,truth,threshold)
  e(1,{probabilities,truth},{labels});e(2,{probabilities,threshold},{accepted})
  e(3,{labels,truth},{wrong});e(4,{accepted,wrong},{errors})
  e(5,{accepted,errors},{通过错判复核:out});return out
})
live(300,2,({seed,train,validation,noise,epochs,lr,errorCost,reviewCost},e)=>{
  check([train,validation,epochs].every(x=>Number.isInteger(x)&&x>0&&x<=100)&&train*epochs<=6000)
  const random=rng(seed)
  const digits=['111101101101111','010110010010111','111001111100111','111001111001111']
  function samples(n){
    const y=arr(n*digits.length,i=>i%digits.length)
    const x=y.map(label=>[...Array.from(digits[label],b=>clip(Number(b)+noise*gauss(random),0,1)),1])
    return {x,y}
  }
  const a=samples(train),v=samples(validation)
  e(1,{seed,train,validation,noise},{训练类别:a.y,验证类别:v.y,训练特征:a.x})
  const w=grid(4,16,()=>0)
  for(let t=0;t<epochs;t++){
    const grad=grid(4,16,()=>0)
    a.x.forEach((p,i)=>{
      softmax(mv(w,p)).forEach((s,j)=>p.forEach((val,k)=>grad[j][k]+=(s-(a.y[i]===j))*val))
    })
    w.forEach((row,j)=>row.forEach((_,k)=>row[k]-=lr*grad[j][k]/a.x.length))
  }
  const scores=v.x.map(p=>softmax(mv(w,p)))
  e(2,{验证特征:v.x,lr,epochs},{权重:w,scores})
  const thresholds=arr(50,i=>(50+i)/100),counts=thresholds.map(t=>decisions(scores,v.y,t).out)
  e(3,{scores,truth:v.y,thresholds},{逐档计数:counts})
  const costs=counts.map(([,errors,review])=>errors*errorCost+review*reviewCost)
  e(4,{counts,errorCost,reviewCost},{costs})
  const k=minIdx(costs)
  e(5,{thresholds,costs},{最优阈值:thresholds[k],代价:costs[k],通过错判复核:counts[k]});return thresholds[k]
},spec({seed:22,train:20,validation:12,noise:.5,epochs:45,lr:.7,errorCost:10,reviewCost:1},'浏览器使用 0–3 的 5×3 合成数字训练多类逻辑回归。train 和 validation 均按类别计数，只用验证集选阈值。'))


// 章节图可编辑版。参数均在本次运行中重新生成或读取。
const randomMatrix=(rows,cols,random)=>grid(rows,cols,()=>gauss(random)/Math.sqrt(cols))
live('C22',2,({queries,labels,boxes,table,seed,classWeight,boxWeight},e)=>{
  const random=rng(seed),width=queries[0].length
  check(queries.length>=labels.length&&labels.length===boxes.length&&labels.every(i=>i===0||i===1)&&boxes.every(v=>v.length===4),'模型含两类目标和无目标，标注框应为四列，查询数须不少于标注数。')
  check(table.length===2&&table.every(v=>v.length===2),'手算表需保持两行两列。')
  const logits=mm(queries,randomMatrix(width,3,random)),pred=each(mm(queries,randomMatrix(width,4,random)),sigmoid)
  e(1,{queries,seed},{类别分数:logits,预测框:pred},'每个查询分别投影到两类目标和无目标，以及四个归一化坐标。')
  e(2,{labels,boxes},{目标数:labels.length,标注框:boxes},'标注框依次为中心 x、中心 y、宽与高。')
  const cls=logits.map(v=>{const p=softmax(v);return labels.map(j=>-p[j])})
  const box=pred.map(p=>boxes.map(b=>sum(sub(p,b).map(Math.abs))))
  const model=plus(times(cls,classWeight),times(box,boxWeight))
  e(3,{logits,pred,labels,boxes,classWeight,boxWeight},{负概率:cls,L1:box,模型代价:model},'模型代价由类别和几何两部分加权组成。')
  e(4,{table},{手算代价:table},'接下来的两个方案使用独立的 2×2 手算表。')
  const [[a,b],[c,d]]=table
  e(5,{table},{甲选择查询零:a});e(6,{table},{甲选择查询一:c})
  e(7,{甲:a,乙:d},{方案A:a+d});e(8,{甲:c,乙:b},{方案B:c+b})
  const manual=assignment(T(table)),opt=assignment(T(model))
  const terms=opt.map((i,j)=>-logsoft(logits[i])[labels[j]]+box[i][j])
  e(9,{方案A:a+d,方案B:c+b,model},{手算匹配:manual,手算最优:Math.min(a+d,c+b),模型匹配:opt,匹配对上的分类加框损失:avg(terms)},'两张代价表各自独立求解。结果均按标注顺序列出对应的查询下标。')
  return {manual,model:opt}
},spec({queries:[[.1,-.4,.5,1,.7,.6,-.1,.3],[.4,.8,-.3,.5,.7,.1,.8,-.7]],labels:[1,0],boxes:[[.3,.4,.2,.4],[.7,.6,.3,.2]],table:[[1,2],[2,100]],seed:229,classWeight:1,boxWeight:1},'查询经无偏置线性层产生预测。第 4–8 步只操作课堂手算表，最后与模型指派对照。'))

const volume3=(d,h,w,f)=>arr(d,z=>grid(h,w,(r,c)=>f(z,r,c)))
live('C22',3,({volume,channels,seed,kernel,row,col},e)=>{
  const d=volume.length,h=volume[0].length,w=volume[0][0].length,K=channels,random=rng(seed)
  check(d>=3&&h>=2&&w>=2&&K>0&&K<=12&&h*w*d*K<50000&&kernel.length===3&&Number.isFinite(volume[0]?.[row]?.[col])&&volume.every(m=>m.length===h&&m.every(r=>r.length===w)),'至少 3×2×2 的体数据，检查行列位置、三项卷积核和通道数。')
  const weights=randomMatrix(K,27,random)
  const fine=weights.map(coeff=>volume3(d,h,w,(z,r,c)=>{
    let v=0
    for(let j=0;j<27;j++)v+=coeff[j]*(volume[z+Math.floor(j/9)-1]?.[r+Math.floor(j%9/3)-1]?.[c+j%3-1]??0)
    return relu(v)
  }))
  e(1,{输入:[[volume]],channels,seed},{浅层:[fine]},'3×3×3 体卷积保留空间尺寸，输出轴为批次、通道、深度、高、宽。')
  const D=d>>1,H=h>>1,W=w>>1
  const coarse=fine.map(v=>volume3(D,H,W,(z,r,c)=>Math.max(...arr(8,k=>v[2*z+(k>>2)][2*r+((k>>1)&1)][2*c+(k&1)]))))
  e(2,{浅层:[fine]},{池化:[coarse]},'沿三个空间轴各取两格，窗口不完整的尾部不参与池化。')
  const up=coarse.map(v=>volume3(d,h,w,(z,r,c)=>{
    const zz=clip((z+.5)*D/d-.5,0,D-1),k=Math.floor(zz),u=zz-k,y=(r+.5)*H/h-.5,x=(c+.5)*W/w-.5
    return (1-u)*sample(v[k],x,y)+u*sample(v[k+1]??v[k],x,y)
  }))
  e(3,{输入:[coarse],目标:[d,h,w]},{上采样:[up]},'三线性插值以浅层尺寸为准，奇数深度也能对齐。')
  const joined=[...fine,...up],decoder=randomMatrix(2,2*K,random)
  const logits=decoder.map(v=>volume3(d,h,w,(z,r,c)=>dot(v,joined.map(x=>x[z][r][c]))))
  const loss=avg(volume3(d,h,w,(z,r,c)=>-logsoft(logits.map(x=>x[z][r][c]))[+(volume[z][r][c]>0)]).flat(2))
  e(4,{浅层:[fine],深层:[up],decoder},{按通道拼接:[joined],前景背景分数:[logits],交叉熵:loss},'两个类别逐体素打分，正值体素作为前景标签。')
  const mid=d>>1
  for(let i=0;i<3;i++){
    const z=mid+i-1
    e(5+i,{层:z,row,col},{切片:volume[z],观察值:volume[z][row][col]},'回到原始体数据，在同一个行列位置观察相邻切片。')
  }
  const q=volume.map(v=>v[row][col]),padded=[q[0],...q,q.at(-1)]
  e(8,{邻居:q.slice(mid-1,mid+2),kernel},{卷积核:[[[...kernel.map(v=>[[v]])]]],中间层:dot(q.slice(mid-1,mid+2),kernel)})
  const result=volume3(d,h,w,(z,r,c)=>dot(kernel,arr(3,i=>volume[clip(z+i-1,0,d-1)][r][c])))
  const line=result.map(m=>m[row][col])
  e(9,{输入:[[volume]],kernel},{复制边界:padded,层间结果:[[result]],观察位置:line},'深度轴两端复制边界切片，卷积前后层数相同。')
  return line
},spec({volume:volume3(3,4,4,(z,r,c)=>z===1&&r>0&&r<3&&c>0&&c<3?4:0),channels:4,seed:235,kernel:[.25,.5,.25],row:1,col:1},'演示一次带跳连的三维编码、解码与损失，再用独立的三项核观察深度方向。浏览器版只计算前向。'))

// 两层全连接模型。梯度由当前样本与参数反向逐层计算。
function mlp(input,width,output,random,bounded){
  let a=randomMatrix(width,input,random),b=randomMatrix(output,width,random)
  const forward=x=>{
    const h=each(mm(x,T(a)),Math.tanh),raw=mm(h,T(b))
    return {x,h,y:bounded?each(raw,sigmoid):raw}
  }
  function back({x,h,y},dy,lr){
    const d=bounded?both(dy,y,(g,v)=>g*v*(1-v)):dy
    const dh=both(mm(d,b),h,(g,v)=>g*(1-v*v))
    const dx=mm(dh,a)
    const da=times(mm(T(dh),x),lr),db=times(mm(T(d),h),lr)
    a=minus(a,da);b=minus(b,db)
    return {dx,delta:norm([...da.flat(),...db.flat()])}
  }
  return {forward,back}
}
const stripes=[grid(4,4,(_,c)=>c%2),grid(4,4,r=>r%2)]
function batchShape(images,width,latent){
  const batch=images.length,H=images[0].length,W=images[0][0].length,N=H*W
  check(Number.isInteger(width)&&Number.isInteger(latent)&&width>0&&latent>0&&batch<=24&&width<=64&&latent<=32&&N<=256&&images.every(im=>im.length===H&&im.every(row=>row.length===W)),'各图尺寸应相同，单图不超过 256 像素，批量不超过 24，隐藏宽度 1–64，潜维度 1–32。')
  return {N,batch,x:images.map(im=>im.flat()),restore:rows=>rows.map(row=>[arr(H,i=>row.slice(i*W,(i+1)*W))])}
}
live('C26',2,({images,latent,width,seed,noiseScale,beta,lr},e)=>{
  const {batch,N,x,restore}=batchShape(images,width,latent),random=rng(seed)
  e(1,{images},{批次图像:restore(x),展平:x})
  const encoder=mlp(N,width,2*latent,random,false),enc=encoder.forward(x)
  const mu=enc.y.map(r=>r.slice(0,latent)),lv=enc.y.map(r=>r.slice(latent))
  e(2,{x,latent,width},{分布参数:enc.y,均值:mu,对数方差:lv},'将编码器末轴等分为均值和对数方差。')
  e(3,{mu},{首图均值:mu[0]})
  const std=each(lv,l=>Math.exp(l/2))
  e(4,{lv},{std})
  const eps=grid(batch,latent,()=>gauss(random)*noiseScale)
  e(5,{seed,batch,latent,noiseScale},{噪声:eps},'noiseScale 为 1 时使用标准正态噪声，为 0 时直接取分布中心。')
  const offset=both(std,eps,(a,b)=>a*b),z=plus(mu,offset),local=times(offset,.5)
  e(6,{mu,std,eps},{潜向量:z,均值局部导数:each(mu,()=>1),对数方差局部导数:local})
  const decoder=mlp(latent,width,N,random,true),dec=decoder.forward(z)
  e(7,{z,width},{重建:restore(dec.y)},'先恢复像素个数，再还原为输入的空间尺寸。')
  const errors=dec.y.map((v,i)=>mse(v,x[i])),recon=avg(errors)
  e(8,{预测:restore(dec.y),目标:restore(x)},{逐图误差:errors,重建损失:recon})
  const costs=both(mu,lv,(v,l)=>(v*v+Math.expm1(l)-l)/2),kl=avg(costs.map(sum))
  e(9,{mu,lv},{每维KL:costs,KL均值:kl})
  const total=recon+beta*kl
  const dz=decoder.back(dec,times(minus(dec.y,x),2/(batch*N)),lr).dx
  const dm=plus(dz,times(mu,beta/batch)),dl=plus(both(dz,local,(g,u)=>g*u),each(lv,v=>beta*Math.expm1(v)/(2*batch)))
  const shift=encoder.back(enc,dm.map((r,i)=>[...r,...dl[i]]),lr)
  e(10,{recon,kl,beta,lr},{总损失:total,均值梯度:dm,对数方差梯度:dl,编码器权重变化:shift.delta},'重建梯度经过重参数化路径，叠加 β 倍的 KL 梯度后更新编码器。')
  return total
},spec({images:stripes,latent:2,width:8,seed:278,noiseScale:1,beta:1,lr:.05},'无偏置两层编码器与解码器，手动反传一次 SGD。images 按批次、高、宽输入，潜变量宽度可改。'))
live('C26',3,({images,latent,width,seed,lrD,lrG},e)=>{
  const {batch,N,x,restore}=batchShape(images,width,latent),random=rng(seed)
  const G=mlp(latent,width,N,random,true),D=mlp(N,width,1,random,false)
  const noise=()=>grid(batch,latent,()=>gauss(random))
  const z=noise(),fake=G.forward(z).y
  e(1,{z,width},{生成图:restore(fake)})
  e(2,{images},{真图:restore(x)})
  const detached=fake.map(r=>r.slice())
  e(3,{生成图:restore(fake)},{断开后:restore(detached),可回传到生成器:false},'判别阶段只传入生成图的数值副本，不向生成器求导。')
  const judged=D.forward([...x,...detached]),real=judged.y.slice(0,batch),synthetic=judged.y.slice(batch)
  e(4,{真图:restore(x),假图:restore(detached)},{真图分数:real,假图分数:synthetic})
  const r=avg(real.map(([v])=>softplus(-v))),f=avg(synthetic.map(([v])=>softplus(v))),dLoss=(r+f)/2
  e(5,{real,synthetic},{真图损失:r,假图损失:f,判别损失:dLoss})
  const Dgrad=judged.y.map(([v],i)=>[(sigmoid(v)-Number(i<batch))/(2*batch)])
  const dr=D.back(judged,Dgrad,lrD)
  e(6,{Dgrad,lrD},{判别器变化:dr.delta,生成器变化:0})
  const z2=noise()
  e(7,{batch,latent},{新噪声:z2})
  const generated=G.forward(z2)
  e(8,{z2},{新生成图:restore(generated.y),可反传:true})
  const judgedAgain=D.forward(generated.y)
  e(9,{生成图:restore(generated.y)},{新分数:judgedAgain.y,输入可求导:true},'判别器参数冻结，但仍需要它对输入图像的导数。')
  const gLoss=avg(judgedAgain.y.map(([v])=>softplus(-v)))
  e(10,{分数:judgedAgain.y,目标:1},{生成损失:gLoss})
  const dx=D.back(judgedAgain,judgedAgain.y.map(([v])=>[(sigmoid(v)-1)/batch]),0).dx
  const gr=G.back(generated,dx,lrG)
  e(11,{gLoss,lrG},{像素梯度:restore(dx),生成器变化:gr.delta,判别器变化:0})
  return [dLoss,gLoss]
},spec({images:stripes,latent:3,width:8,seed:280,lrD:.1,lrG:.1},'两层全连接模型与 Tanh 隐层。分别修改 D 和 G 的学习率，观察两次反传的参数变化。'))
live('C27',2,({x,weight,a,b,alpha,target,lr},e)=>{
  check(target.length===weight.length&&b.length===weight.length&&a.length>0&&b.every(row=>row.length===a.length),'A 的行数应等于 B 的列数，目标长度应等于 W 和 B 的行数。')
  const rank=a.length,s=alpha/rank
  e(1,{x},{输入:x,维数:x.length})
  const base=mv(weight,x),low=mv(a,x),high=mv(b,low),delta=scale(high,s),out=add(base,delta)
  e(2,{weight,x},{主干:base});e(3,{a,x},{秩上限:rank,低维表示:low})
  e(4,{b,low},{升维:high});e(5,{high,alpha,rank},{比例:s,增量:delta})
  e(6,{base,delta},{双路结果:out})
  const ba=mm(b,a),merged=plus(weight,times(ba,s))
  e(7,{weight,a,b,s},{低秩矩阵:ba,合并权重:merged})
  const direct=mv(merged,x)
  e(8,{merged,x},{单路结果:direct})
  const grad=scale(sub(out,target),2*s/target.length)
  const nextA=minus(a,mv(T(b),grad).map(g=>scale(x,lr*g)))
  const nextB=minus(b,grad.map(g=>scale(low,lr*g)))
  const updated=add(base,scale(mv(nextB,mv(nextA,x)),s))
  e(9,{out,direct,target,lr},{最大差:Math.max(...sub(out,direct).map(Math.abs)),原损失:mse(out,target),更新后损失:mse(updated,target),更新后输出:updated},'先比较同一组参数的两种计算，再仅更新 A 和 B。主干矩阵不变。')
  return updated
},spec({x:[1,2],weight:[[1,0],[0,1]],a:[[1,1]],b:[[1],[-1]],alpha:2,target:[6,-3],lr:.001},'A 为 r×d，B 为 m×r，W 为 m×d。可以调秩与缩放系数，比较合并结果并完成一次微调。'))

})()
