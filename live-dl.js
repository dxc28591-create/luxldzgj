// 第 166–227 课。数组按课程约定排列，矩阵最外层为行。各课共用的运算只在此文件可见。
;(()=>{
'use strict'
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const count=(n,cap=4096)=>check(Number.isInteger(n)&&n>=1&&n<=cap,'请使用 1 到 '+cap+' 之间的整数。')
const each=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const sum=a=>a.reduce((x,y)=>x+y,0), mean=a=>sum(a)/a.length
const vector=a=>check(Array.isArray(a)&&a.length>0&&a.every(Number.isFinite),'需要一个非空数字列表。')
const matrix=a=>{
  check(Array.isArray(a)&&a.length>0&&a.every(r=>Array.isArray(r)&&r.length===a[0].length&&r.length&&r.every(Number.isFinite)),'需要等宽的非空二维数字矩阵。')
  return a[0].length
}
const same=(a,b)=>check(a.length===b.length,'配对的样本数或特征数不同，请检查长度。')
const binary=a=>check(a.every(y=>y===0||y===1),'类别请用 0 和 1。')
const pair=(a,b,f)=>{same(a,b);return a.map((v,i)=>f(v,b[i]))}
const add=(a,b)=>pair(a,b,(x,y)=>x+y)
const dot=(a,b)=>sum(pair(a,b,(x,y)=>x*y))
const sq=x=>x*x
const distance=(a,b)=>sum(pair(a,b,(x,y)=>sq(x-y)))
const range=(lo,hi,n)=>each(n,i=>lo+(hi-lo)*i/(n-1))
const transpose=a=>a[0].map((_,j)=>a.map(r=>r[j]))
const mm=(a,b)=>{const t=transpose(b);return a.map(row=>t.map(col=>dot(row,col)))}
const grid=(h,w,f)=>each(h,i=>each(w,j=>f(i,j)))
const pixels=(a,f)=>a.map((r,i)=>r.map((v,j)=>f(v,i,j)))
const zeros=n=>each(n,()=>0)
const norm=a=>Math.sqrt(dot(a,a))
const sigmoid=x=>x>=0?1/(1+Math.exp(-x)):Math.exp(x)/(1+Math.exp(x))
const softmax=a=>{const max=Math.max(...a),exps=a.map(v=>Math.exp(v-max)),s=sum(exps);return exps.map(v=>v/s)}
const order=(a,b)=>a<b?-1:a>b?1:0
const rank=a=>a.map((_,i)=>i).sort((i,j)=>a[j]-a[i])
const divide=(x,y)=>y?x/y:0
function random(seed){
  let s=seed>>>0
  return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}
}
function shuffle(a,rng){
  const v=a.slice()
  for(let i=v.length-1;i>0;i--){let j=Math.floor((i+1)*rng());[v[i],v[j]]=[v[j],v[i]]}
  return v
}
function centers(x,y){
  matrix(x);same(x,y);binary(y)
  const groups=[0,1].map(k=>x.filter((_,i)=>y[i]===k))
  check(groups.every(g=>g.length),'两个类别都要有训练样本。')
  return [groups,groups.map(g=>transpose(g).map(mean))]
}

live(166,1,({train,test},emit)=>{
  const uniqueTest=[...new Set(test)]
  emit(1,{train,test},{测试来源:uniqueTest,训练来源:train})
  const both=train.filter(x=>uniqueTest.includes(x))
  emit(2,{train,uniqueTest},{重叠来源:both})
  const distinct=[...new Set(both)]
  emit(3,{both},{去重:distinct})
  const leaks=distinct.slice().sort(order)
  emit(4,{distinct},{泄漏清单:leaks},'共 '+leaks.length+' 个来源同时出现在训练和测试数据中。')
  return leaks
})
live(167,1,({image},emit)=>{
  matrix(image)
  const values=image.flat()
  emit(1,{image},{values},'全局均值使用全部像素，计算相邻差时仍要保留行边界。')
  const brightness=mean(values)
  emit(2,{values},{brightness})
  const changes=image.map(r=>r.slice(1).map((x,j)=>Math.abs(x-r[j])))
  emit(3,{image},{changes},'每行相邻差比原来的像素数少 1。')
  const features=[brightness,changes[0].length?mean(changes.flat()):0]
  emit(4,{brightness,changes},{features})
  return features
})
live(168,1,({values,labels,query,k},emit)=>{
  vector(values);same(values,labels);count(k,values.length)
  const distances=values.map((x,i)=>[Math.abs(x-query),i])
  emit(1,{values,query},{距离和下标:distances})
  const nearest=distances.slice().sort((a,b)=>a[0]-b[0]).slice(0,k)
  emit(2,{distances,k},{nearest})
  const candidates=nearest.map(([,i])=>labels[i]),votes=new Map()
  for(const y of candidates)votes.set(y,(votes.get(y)||0)+1)
  const byLabel=[...votes]
  emit(3,{nearest,labels},{邻居标签:candidates,类别与票数:byLabel})
  const result=byLabel.slice().sort(([a,n],[b,m])=>m-n||order(a,b))[0][0]
  emit(4,{类别与票数:byLabel},{预测类别:result})
  return result
})
live(169,1,({z},emit)=>{
  check(Number.isFinite(z),'z 必须为一个有限数。')
  emit(1,{z},{非负:z>=0})
  const small=Math.exp(-Math.abs(z)),p=sigmoid(z)
  emit(z>=0?2:3,{z},{小指数:small,概率:p},z>=0?'计算 1 / (1 + exp(−z))。':'计算 exp(z) / (1 + exp(z))。')
  emit(4,{p},{正类概率:p})
  return p
})
live(170,1,({x,y,t},emit)=>{
  vector(x);same(x,y);binary(y)
  const left=y.filter((_,i)=>x[i]<=t),right=y.filter((_,i)=>x[i]>t)
  emit(1,{x,y,t},{左标签:left,右标签:right})
  const sizes=[left.length,right.length]
  emit(2,{left,right},{sizes})
  const ones=[sum(left),sum(right)]
  emit(3,{left,right},{ones})
  const probabilities=pair(ones,sizes,divide)
  const weighted=pair(probabilities,sizes,(p,n)=>n*2*p*(1-p))
  emit(4,{sizes,ones},{probabilities,weighted},'空侧的贡献记为 0。')
  const score=sum(weighted)/y.length
  emit(5,{weighted,样本数:y.length},{score})
  return score
})
live(171,1,({probabilities,threshold},emit)=>{
  const n=matrix(probabilities)
  emit(1,{probabilities},{树数:probabilities.length,样本数:n})
  const columns=transpose(probabilities)
  emit(2,{probabilities},{每行一个样本:columns})
  const scores=columns.map(mean)
  emit(3,{columns},{scores})
  const prediction=scores.map(p=>+(p>=threshold))
  emit(4,{scores,threshold},{prediction})
  return prediction
})
// 一维 CART。在相邻不同特征的中点比较两侧基尼值，纯叶和常量特征停止细分。
function tree(rows){
  const p=mean(rows.map(r=>r[1]))
  if(p===0||p===1||rows[0][0]===rows.at(-1)[0])return x=>p
  let best=Infinity,cut=0,ones=0
  for(let i=1;i<rows.length;i++){
    ones+=rows[i-1][1]
    if(rows[i-1][0]===rows[i][0])continue
    const left=ones/i,right=(p*rows.length-ones)/(rows.length-i)
    const loss=i*left*(1-left)+(rows.length-i)*right*(1-right)
    if(loss<best){best=loss;cut=i}
  }
  const mid=(rows[cut-1][0]+rows[cut][0])/2
  const a=tree(rows.slice(0,cut)),b=tree(rows.slice(cut))
  return x=>x<=mid?a(x):b(x)
}
live(171,2,({brightness,labels,trees,seed,points},emit)=>{
  vector(brightness);same(brightness,labels);binary(labels);count(brightness.length,300);count(trees,100);count(points,300);check(points>1,'至少需要两个查询点。')
  const rng=random(seed)
  const indices=each(trees,()=>brightness.map(()=>Math.floor(rng()*brightness.length)))
  emit(1,{trees,seed},{各树自助采样下标:indices})
  const forest=indices.map(ids=>tree(ids.map(i=>[brightness[i],labels[i]]).sort((a,b)=>a[0]-b[0])))
  emit(2,{brightness,labels,indices},{各树正例数:indices.map(ids=>sum(ids.map(i=>labels[i]))),训练树数:forest.length})
  const queries=range(0,1,points).map(x=>[x])
  emit(3,{points},{queries})
  const votes=forest.map(f=>queries.map(([x])=>f(x))),p=transpose(votes).map(mean)
  emit(4,{queries,各树预测:votes},{正类概率:p},'每一列汇总同一亮度的叶节点概率。')
  return p
},{defaults:{brightness:[0,.1,.3,.7,.8,1],labels:[0,0,0,1,1,1],trees:20,seed:8,points:100},note:'在 [0, 1] 上查询亮度。网页用一维基尼决策树和自助采样建林，伪随机序列与 sklearn 不同。'})
live(172,1,({x,w,b},emit)=>{
  vector(x);vector(w);same(x,w)
  emit(1,{x,w,b},{法向量:w,偏移:b})
  const score=dot(x,w)+b
  emit(2,{x,w,b},{score})
  const length=norm(w)
  check(length>0,'法向量不能为零向量。')
  emit(3,{w},{length})
  const result=score/length
  emit(4,{score,length},{带符号距离:result})
  return result
})
// 顺序更新 SVM 对偶变量对，保持 sum(alpha_i * y_i)=0。
function svm(x,t,C){
  const y=t.map(v=>2*v-1),w=[0,0],a=zeros(x.length)
  for(let it=0;it<100;it++){
    let change=0
    for(let i=0;i<a.length;i++)for(let j=0;j<i;j++){
      const d=x[i].map((v,k)=>v-x[j][k]),s=y[i]*y[j]
      const lo=Math.max(-a[i],s===1?a[j]-C:-a[j]),hi=Math.min(C-a[i],s===1?a[j]:C-a[j])
      const delta=Math.max(lo,Math.min(hi,(1-s-y[i]*dot(w,d))/Math.max(1e-12,dot(d,d))))
      a[i]+=delta;a[j]-=s*delta
      w[0]+=delta*y[i]*d[0];w[1]+=delta*y[i]*d[1]
      change=Math.max(change,Math.abs(delta))
    }
    if(change<1e-8)break
  }
  const intercept=y.map((v,i)=>v-dot(w,x[i])),free=intercept.filter((_,i)=>a[i]>1e-7&&a[i]<C-1e-7)
  const lower=intercept.filter((_,i)=>y[i]>0?a[i]<1e-7:a[i]>C-1e-7)
  const upper=intercept.filter((_,i)=>y[i]<0?a[i]<1e-7:a[i]>C-1e-7)
  const b=free.length?mean(free):(Math.max(...lower)+Math.min(...upper))/2
  return {w,b,alpha:a}
}
live(172,2,({X,y,C,points},emit)=>{
  check(matrix(X)===2,'X 每行需要两个坐标。');same(X,y);binary(y);count(X.length,100);count(points,100)
  check(points>=2&&C>=1e-5&&new Set(y).size===2,'至少两个网格点，C ≥ 0.00001，两类样本都必须存在。')
  emit(1,{X,y},{负类:X.filter((_,i)=>!y[i]),正类:X.filter((_,i)=>y[i])})
  const {w,b,alpha}=svm(X,y,C)
  emit(2,{X,y,C},{w,b,alpha})
  const xs=range(-1,5,points),ys=range(-1,3,points)
  emit(3,{points},{横坐标:xs,纵坐标:ys,查询点数:points*points})
  const f=ys.map(y=>xs.map(x=>dot([x,y],w)+b))
  emit(4,{xs,ys,w,b},{判别分数:f,等值线:[-1,0,1]},'0 是决策边界，分数的正负决定类别。')
  return f
},{defaults:{X:[[0,0],[0,1],[1,0],[3,1],[3,2],[4,2]],y:[0,0,0,1,1,1],C:5,points:60},note:'线性 SVM 用成对坐标上升拟合，至多扫描 100 遍。points 是网格每边的点数。'})

// 实对称矩阵的 Jacobi 旋转，逐次消去非对角元。
function eigenvalues(A){
  const a=A.map(r=>r.slice())
  for(let pass=0;pass<50;pass++){
    let max=0
    for(let j=1;j<a.length;j++)for(let i=0;i<j;i++){
      const x=a[i][i],y=a[j][j],z=a[i][j]
      if(Math.abs(z)<1e-14*(Math.abs(x)+Math.abs(y))||z===0)continue
      max=Math.max(max,Math.abs(z))
      const angle=.5*Math.atan2(2*z,y-x),c=Math.cos(angle),s=Math.sin(angle)
      a[i][i]=x*c*c+y*s*s-2*z*c*s;a[j][j]=x*s*s+y*c*c+2*z*c*s
      a[i][j]=a[j][i]=0
      for(let k=0;k<a.length;k++)if(k!==i&&k!==j){
        const u=a[i][k],v=a[j][k]
        a[i][k]=a[k][i]=c*u-s*v
        a[j][k]=a[k][j]=s*u+c*v
      }
    }
    if(!max)break
  }
  return a.map((r,i)=>Math.max(0,r[i])).sort(order)
}
live(173,1,({samples},emit)=>{
  count(matrix(samples),64)
  const mu=transpose(samples).map(mean),centered=pixels(samples,(v,i,j)=>v-mu[j])
  emit(1,{samples},{列均值:mu,centered})
  const scatter=mm(transpose(centered),centered),energy=eigenvalues(scatter)
  emit(2,{centered},{scatter,特征值:energy})
  const total=sum(energy)
  emit(3,{energy},{total})
  const ratio=divide(energy.at(-1),total)
  emit(4,{energy,total},{ratio})
  return ratio
})
live(174,1,({truth,scores,t},emit)=>{
  vector(scores);same(truth,scores);binary(truth)
  const pred=scores.map(s=>+(s>=t))
  emit(1,{scores,t},{pred})
  const tp=dot(pred,truth),fp=sum(pred)-tp
  emit(2,{pred,truth},{tp,fp})
  const fn=sum(truth)-tp
  emit(3,{pred,truth},{fn})
  const p=divide(tp,tp+fp),r=divide(tp,tp+fn)
  emit(4,{tp,fp},{精确率:p})
  emit(5,{tp,fn},{召回率:r})
  const f1=divide(2*p*r,p+r)
  emit(6,{p,r},{f1})
  return [p,r,f1]
})
live(175,1,({x,labels,query},emit)=>{
  const [groups,mu]=centers(x,labels)
  emit(1,{x,labels},{类别0:groups[0],类别1:groups[1]})
  emit(2,{类别0:groups[0],类别1:groups[1]},{中心:mu})
  const d=mu.map(v=>distance(v,query))
  emit(3,{中心:mu,query},{平方距离:d})
  const y=+(d[1]<d[0])
  emit(4,{平方距离:d},{类别:y})
  return y
})
function confusion(truth,pred){
  const counts=[[0,0],[0,0]]
  truth.forEach((label,i)=>counts[label][pred[i]]++)
  return counts
}
live(175,2,({perClass,noise,seed,lr,epochs},emit)=>{
  count(perClass,100);count(epochs,500)
  check(perClass>=8&&noise>=0&&lr>0,'每类至少 8 张，噪声非负，学习率为正。')
  const rng=random(seed),train=[],yt=[],test=[],yv=[]
  for(let y of [0,1])for(let i=0;i<perClass;i++){
    const shift=Math.floor(3*rng())-1
    const sample=grid(8,8,(r,c)=>{
      const d=sq((r-3.5)/3)+sq((c-3.5-shift)/2)
      const on=y===0?Math.abs(d-1)<.5:Math.abs(c-3.5-shift)<1
      return Number(on)+noise*(2*rng()-1)
    }).flat()
    if(i<Math.ceil(perClass/4)){test.push(sample);yv.push(y)}else{train.push(sample);yt.push(y)}
  }
  emit(1,{perClass,noise,seed},{train,yt,test,yv})
  const mu=centers(train,yt)[1],base=test.map(q=>+(distance(q,mu[1])<distance(q,mu[0])))
  emit(2,{train,yt,test},{类别中心:mu,base})
  const cols=transpose(train),avg=cols.map(mean),std=cols.map((col,j)=>Math.sqrt(mean(col.map(v=>sq(v-avg[j]))))||1)
  const scale=x=>x.map((v,j)=>(v-avg[j])/std[j])
  const X=train.map(scale),xt=transpose(X)
  let w=zeros(64),b=0
  for(let i=0;i<epochs;i++){
    const err=X.map((row,k)=>sigmoid(dot(row,w)+b)-yt[k])
    b-=lr*mean(err)
    w=w.map((v,k)=>v-lr*dot(xt[k],err)/X.length)
  }
  const p=test.map(q=>sigmoid(dot(w,scale(q))+b)),pred=p.map(v=>+(v>=.5))
  emit(3,{train,yt,lr,epochs},{训练均值:avg,标准差:std,w,b,正类概率:p})
  const baseline=confusion(yv,base),logistic=confusion(yv,pred)
  emit(4,{yv,base,pred},{baseline,logistic})
  const ids=rank(p.map(v=>-Math.abs(v-.5))).slice(0,3)
  emit(5,{p,test},{测试下标:ids,边界样本:ids.map(i=>each(8,j=>test[i].slice(j*8,j*8+8)))})
  return logistic
},{defaults:{perClass:24,noise:.95,seed:16,lr:.1,epochs:60},note:'本页用合成的 8×8 数字 0 和 1 代替手写数据集。每类前四分之一留出，训练集标准化，逻辑回归采用全批梯度下降。'})


function tensor3(a){
  check(Array.isArray(a)&&a.length,'请输入一个三维数字数组。')
  const w=matrix(a[0]),h=a[0].length
  check(a.every(layer=>matrix(layer)===w&&layer.length===h),'各切片必须具有相同的行列数。')
  return [a.length,h,w]
}
function validIndex(i,n){check(Number.isInteger(i)&&i>=0&&i<n,'下标应为 0 到 '+(n-1)+' 之间的整数。')}
function normal(rng){return Math.sqrt(-2*Math.log(1-rng()))*Math.cos(2*Math.PI*rng())}
const relu=x=>Math.max(0,x)
live(176,1,({image},emit)=>{
  const [h,w,c]=tensor3(image)
  emit(1,{image},{高度:h,宽度:w,通道数:c})
  const chw=each(c,k=>grid(h,w,(i,j)=>image[i][j][k]))
  emit(2,{image},{CHW:chw},'最后一轴移到最前，通道内仍按行、列取像素。')
  const batch=[chw]
  emit(3,{chw},{NCHW:batch})
  const out=[chw.map(m=>pixels(m,v=>v/255))]
  emit(4,{batch},{out},'除以 255 只改变数值。')
  return out
})
live(177,1,({image,mean,std},emit)=>{
  tensor3(image);same(image,mean);same(image,std);vector(mean);vector(std)
  check(std.every(v=>v>0),'每个通道的标准差需要大于 0。')
  emit(1,{image},{通道数:image.length,按通道均值:mean.map(x=>[[x]])})
  const centered=image.map((a,c)=>pixels(a,v=>v-mean[c]))
  emit(2,{image,mean},{centered})
  const scale=std.map(x=>[[x]])
  emit(3,{std},{scale},'每个通道只用一个标准差，两个单元素维度会广播到该通道的所有行列。')
  const out=centered.map((a,c)=>pixels(a,v=>v/scale[c][0][0]))
  emit(4,{centered,scale},{out})
  return out
})
live(178,1,({image,weights,bias},emit)=>{
  matrix(image);matrix(weights);same(weights,bias)
  const flat=image.flat()
  emit(1,{image},{flat})
  check(weights[0].length===flat.length,'每行权重个数要与图像像素数相同。')
  emit(2,{weights,bias},{类别数:weights.length,每类权重数:flat.length})
  const products=pixels(weights,(w,i,j)=>w*flat[j]),scores=add(products.map(sum),bias)
  emit(3,{flat,weights,bias},{products,偏置后:scores})
  emit(4,{各类响应:scores},{scores},'原始打分尚未做 Softmax。')
  return scores
})
live(179,1,({logits,target},emit)=>{
  vector(logits);validIndex(target,logits.length)
  const max=Math.max(...logits)
  emit(1,{logits,target},{最大分数:max,目标分数:logits[target]})
  const shifted=logits.map(v=>v-max)
  emit(2,{logits,max},{shifted})
  const exps=shifted.map(Math.exp),logTotal=Math.log(sum(exps))
  emit(3,{shifted},{exps,logTotal})
  const loss=logTotal-shifted[target]
  emit(4,{logTotal,目标平移分数:shifted[target]},{loss})
  return loss
})
live(180,1,({x,w,y},emit)=>{
  const z=x*w,pred=relu(z),dLoss=2*(pred-y),gate=+(z>0),dw=dLoss*gate*x
  emit(1,{x,w},{z});emit(2,{z},{pred});emit(3,{pred,y},{dLoss});emit(4,{z},{gate})
  emit(5,{dLoss,gate,x},{dw})
  return dw
})
live(181,1,({observed,target,w,lr},emit)=>{
  vector(observed);same(observed,target)
  emit(1,{w,observed},{当前增益:w,样本数:observed.length})
  const error=pair(observed,target,(x,y)=>w*x-y)
  emit(2,{observed,target,w},{error})
  const grad=2*dot(observed,error)/observed.length
  emit(3,{observed,error},{grad})
  const after=w-lr*grad
  emit(4,{grad,w,lr},{after})
  return after
})
live(182,1,({pixels,labels,size},emit)=>{
  same(pixels,labels);count(size)
  const starts=each(Math.ceil(pixels.length/size),i=>size*i)
  emit(1,{样本总数:pixels.length,size},{批次起点:starts})
  const images=starts.map(i=>pixels.slice(i,i+size)),targets=starts.map(i=>labels.slice(i,i+size))
  emit(2,{pixels,starts,size},{各批图像:images})
  emit(3,{labels,starts,size},{各批标签:targets})
  const batches=images.map((batch,i)=>[batch.length,sum(targets[i])])
  emit(4,{images,targets},{批量及标签和:batches},'不足一批的尾部样本也保留。')
  return batches
})
live(183,1,({logit,label,weight},emit)=>{
  binary([label])
  emit(1,{logit,label},{正类:label===1,原分数:logit})
  const margin=label?-logit:logit
  emit(2,{logit,label},{margin})
  const cost=relu(margin)+Math.log1p(Math.exp(-Math.abs(margin)))
  emit(3,{margin},{cost})
  const weighted=label?cost*weight:cost
  emit(4,{cost,weight,label},{weighted})
  return weighted
})
live(184,1,({scores,labels,threshold},emit)=>{
  same(scores,labels);binary(labels)
  const pred=scores.map(s=>+(s>=threshold))
  emit(1,{scores,labels,threshold},{pred})
  const [[tn,fp],[fn,tp]]=confusion(labels,pred)
  emit(2,{pred,labels},{tp,fp});emit(3,{pred,labels},{fn,tn})
  const counts=[tp,fp,fn,tn]
  emit(4,{tp,fp,fn,tn},{counts})
  return counts
})
live(185,1,({levels,lr=2,epochs=30,seed=4,noise=.06},emit)=>{
  vector(levels);count(epochs,100)
  const rng=random(seed),labels=each(32,i=>i%2)
  const images=labels.map(y=>[grid(4,4,()=>Math.min(1,relu(.2+.6*y+noise*normal(rng))))])
  const features=images.map(img=>mean(img.flat(2))-.5)
  emit(1,{images,labels},{features},'对通道和空间轴取平均，每张图留下一个特征。')
  let w=0
  for(let t=1;t<=epochs;t++){
    const p=features.map(x=>sigmoid(w*x))
    emit(2,{w,features},{概率:p},'第 '+t+' 轮。')
    const grad=mean(features.map((x,i)=>x*(p[i]-labels[i])))
    const next=w-lr*grad
    emit(3,{p,features,labels,lr},{grad,更新后权重:next})
    w=next
  }
  const test=levels.map(x=>[grid(4,4,()=>x)])
  emit(4,{levels},{test})
  const scores=levels.map(x=>(x-.5)*w),pred=scores.map(z=>+(z>=0))
  emit(5,{test,w},{scores,pred})
  return pred
},{defaults:{levels:[.2,.7,.1],lr:2,epochs:30,seed:4,noise:.06},presets:[{levels:[.5,1,0],lr:2,epochs:30,seed:4,noise:.06}],note:'训练 32 幅合成图，网页的随机噪声和 PyTorch 使用不同的生成器。epochs 最多 100 轮。'})
live(186,1,({x},emit)=>{
  vector(x)
  emit(1,{x},{长度:x.length})
  const mask=x.map(v=>v>0)
  emit(2,{x},{正值:x.filter(v=>v>0),正值掩码:mask})
  const z=x.filter(v=>v<=0)
  emit(3,{非正值:z},{归零:zeros(z.length)})
  const out=x.map(relu)
  emit(4,{mask,x},{out})
  return out
})
// Abramowitz–Stegun 正态累积分布近似。
function cdf(x){
  const a=Math.abs(x),t=1/(1+.2316419*a)
  const tail=.3989422804014327*Math.exp(-.5*a*a)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))))
  return x<0?tail:1-tail
}
for(let k of [2,3])live(186,k,({low,high,points,slope},emit)=>{
  count(points,1000);check(low<high&&points>1,'终点应大于起点，至少取 2 个点。')
  const x=range(low,high,points)
  emit(1,{low,high,points},{x})
  const leaky=x.map(v=>v>0?v:slope*v)
  if(k===2){
    emit(2,{x,slope},{LeakyReLU:leaky})
    const standard=x.map(relu)
    emit(3,{x,leaky},{ReLU:standard,差值:pair(leaky,standard,(a,b)=>a-b)})
    return leaky
  }
  const gate=x.map(cdf),gelu=x.map((v,j)=>v*gate[j])
  emit(2,{x},{累积概率:gate,GELU:gelu})
  emit(3,{x,slope},{LeakyReLU:leaky,GELU:gelu,差值:pair(gelu,leaky,(a,b)=>a-b)})
  return gelu
},{defaults:{low:-3,high:3,points:100,slope:.15},note:'修改采样区间、点数和 Leaky ReLU 负半轴斜率。'+(k===3?'GELU 采用标准正态累积分布的数值近似。':'')})
live(187,1,({x},emit)=>{
  check(x.length===2,'需要两个像素。')
  const [left,right]=x,h1=relu(left-right),h2=relu(right-left),result=h1+h2
  emit(1,{x},{left,right});emit(2,{left,right},{h1});emit(3,{left,right},{h2});emit(4,{h1,h2},{result})
  return result
})
live(188,1,({x,w,v,target},emit)=>{
  const z=x*w,h=relu(z),dy=2*(v*h-target),dv=dy*h,dw=z>0?dy*v*x:0
  emit(1,{x,w},{z,h});emit(2,{v,h,target},{dy});emit(3,{dy,h},{dv})
  emit(4,{dy,v,x,z},{dw});emit(5,{dw,dv},{梯度:[dw,dv]})
  return [dw,dv]
})
live(189,1,({fan_in,slope},emit)=>{
  check(fan_in>0,'扇入数应大于 0。')
  const root=Math.sqrt(fan_in),gain=Math.sqrt(2/(1+slope*slope)),std=gain/root
  emit(1,{fan_in},{扇入平方根:root});emit(2,{slope},{gain});emit(3,{gain,root},{标准差:std})
  return std
})
live(190,1,({w,gradient,lr,penalty},emit)=>{
  emit(1,{w},{原权重:w});emit(2,{gradient,lr},{仅数据项更新量:-lr*gradient})
  const regularizer=penalty*w,next=w-lr*(gradient+regularizer)
  emit(3,{w,penalty},{regularizer});emit(4,{w,lr,gradient,regularizer},{next})
  return next
})
live(191,1,({x,mask,q,training},emit)=>{
  check(typeof training==='boolean','training 需要 true 或 false。')
  emit(1,{training,x},{状态:training?'训练':'评估'})
  if(!training){emit(2,{x},{输出:x},'评估直接通过，掩膜不参与计算。');return x.slice()}
  check(q>0&&q<=1,'保留概率 q 应大于 0 且不超过 1。')
  const kept=pair(x,mask,(v,m)=>m?v:0),out=kept.map(v=>v/q)
  emit(3,{x,mask},{kept});emit(4,{kept,q},{out})
  return out
})
live(192,1,({w,grads,lr,momentum},emit)=>{
  count(grads.length,80)
  let velocity=0
  emit(1,{w,momentum},{velocity})
  grads.forEach((g,i)=>{
    emit(2,{轮次:i+1},{g})
    const prev=velocity
    velocity=momentum*prev+g
    emit(3,{prev,momentum,g},{velocity})
    const old=w
    w-=lr*velocity
    emit(4,{old,lr,velocity},{w})
  })
  emit(5,{velocity,w},{最终权重:w})
  return w
})
live(193,1,({w,grads,lr},emit)=>{
  count(grads.length,60)
  let m=0,v=0
  emit(1,{grads,w,lr},{m,v,步数:grads.length})
  grads.forEach((g,i)=>{
    const t=i+1,oldM=m,oldV=v
    m=.9*m+.1*g;v=.999*v+.001*g*g
    emit(2,{t,g,oldM},{m});emit(3,{t,g,oldV},{v})
    const mh=m/(1-.9**t),vh=v/(1-.999**t)
    emit(4,{m,v,t},{mh,vh})
    const old=w
    w-=lr*mh/(Math.sqrt(vh)+1e-8)
    emit(5,{old,mh,vh,lr},{w})
  })
  emit(6,{w},{最终权重:w})
  return w
})
live(194,1,({grad,limit},emit)=>{
  vector(grad);check(limit>=0,'裁剪上限不能为负数。')
  const squares=grad.map(sq),length=norm(grad),scale=Math.min(1,limit/(length+1e-6)),out=grad.map(v=>v*scale)
  emit(1,{grad},{各分量平方:squares});emit(2,{squares},{length})
  emit(3,{length,limit},{scale});emit(4,{grad,scale},{out})
  return out
})
live(195,1,({initial,t,total},emit)=>{
  check(total>0,'总步数必须为正。')
  const fraction=t/total,weight=(1+Math.cos(Math.PI*fraction))/2,lr=initial*weight
  emit(1,{initial},{初始学习率:initial});emit(2,{t,total},{fraction});emit(3,{fraction},{weight});emit(4,{initial,weight},{lr})
  return lr
})
live(196,1,({losses,patience},emit)=>{
  vector(losses);count(losses.length,100);count(patience)
  let best=null,bestEpoch=0,wait=0
  for(const [i,loss] of losses.entries()){
    const epoch=i+1
    emit(1,{epoch},{loss})
    if(!bestEpoch||loss<best){
      best=loss;bestEpoch=epoch;wait=0
      emit(2,{loss,epoch},{best,bestEpoch,wait})
    }else{
      wait++
      emit(3,{best,loss},{wait})
      if(wait>=patience){
        emit(4,{wait,patience},{停止轮次:epoch})
        break
      }
    }
  }
  emit(5,{bestEpoch,best},{历史最好:[bestEpoch,best]})
  return [bestEpoch,best]
})
const brier=(prob,truth)=>distance(prob,truth)/truth.length
live(197,1,({prob,truth},emit)=>{
  vector(prob);binary(truth)
  const pairs=pair(prob,truth,(p,t)=>[p,t])
  emit(1,{prob,truth},{pairs})
  const errors=pairs.map(([p,t])=>sq(p-t))
  emit(2,{pairs},{errors})
  const score=mean(errors)
  emit(3,{errors},{Brier:score})
  return score
})

// 训练实验使用数值向量记录参数、梯度、一阶和二阶矩。
function adam(lr,decay=0){
  check(lr>0&&lr<=10,'学习率应大于 0 且最多为 10。')
  const params=[]
  let t=0
  function create(n,init=()=>0){
    const param={w:each(n,init),g:zeros(n),m:zeros(n),v:zeros(n)}
    params.push(param)
    return param
  }
  function step(divisor=1){
    t++
    const u=1-.9**t,s=1-.999**t
    for(const {w,g,m,v} of params)for(let j=0;j<w.length;j++){
      const grad=g[j]/divisor
      m[j]=.9*m[j]+.1*grad
      v[j]=.999*v[j]+.001*grad*grad
      w[j]-=lr*(m[j]/u/(Math.sqrt(v[j]/s)+1e-8)+decay*w[j])
      g[j]=0
    }
  }
  const snapshot=()=>params.map(p=>p.w.slice())
  function restore(values){params.forEach((p,i)=>p.w=values[i].slice())}
  return {create,step,snapshot,restore}
}
const bce=(z,t)=>relu(z)-z*t+Math.log1p(Math.exp(-Math.abs(z)))
live(197,2,({seed,hidden,epochs,lr,samples},emit)=>{
  count(samples,1200);count(epochs,250);count(hidden,64)
  check(samples%6===0,'总样本数请设为 6 的倍数，以便按 4:1:1 分组。')
  const rng=random(seed),x=grid(samples,2,rng),y=x.map(([a,b])=>+((a>.5)!==(b>.5)))
  const m=samples*4/6,n=samples*5/6
  emit(1,{seed,samples},{x,y,训练验证测试数:[m,n-m,samples-n]})
  const params=[]
  for(const width of [0,hidden]){
    const opt=adam(lr)
    const {w,g}=opt.create(width?4*width+1:3,()=>rng()-.5)
    const h=zeros(width)
    function forward([a,b]){
      if(!width)return a*w[0]+b*w[1]+w[2]
      let z=w[4*width]
      for(let k=0;k<width;k++){
        const j=4*k
        h[k]=relu(a*w[j]+b*w[j+1]+w[j+2])
        z+=h[k]*w[j+3]
      }
      return z
    }
    function backward([a,b],d){
      if(!width){g[0]+=d*a;g[1]+=d*b;g[2]+=d;return}
      g[4*width]+=d
      for(let k=0;k<width;k++)if(h[k]>0){
        const j=4*k
        const dh=d*w[j+3]
        g[j]+=dh*a;g[j+1]+=dh*b;g[j+2]+=dh
        g[j+3]+=d*h[k]
      }
    }
    const initial=forward(x[0])
    if(width)emit(3,{第一对像素:x[0],hidden},{ReLU:h.slice(),初始分数:initial})
    else emit(2,{第一对像素:x[0]},{线性参数:w.slice(),初始分数:initial})
    params.push({opt,forward,backward})
  }
  const results=params.map(({opt,forward,backward})=>{
    const training=[],validation=[]
    let best=Infinity,epoch,state
    for(let t=0;t<epochs;t++){
      let loss=0
      for(let i=0;i<m;i++){
        const z=forward(x[i])
        loss+=bce(z,y[i])
        backward(x[i],sigmoid(z)-y[i])
      }
      opt.step(m)
      training.push(loss/m)
      const score=brier(x.slice(m,n).map(row=>sigmoid(forward(row))),y.slice(m,n))
      validation.push(score)
      if(score<best){best=score;state=opt.snapshot();epoch=t+1}
    }
    opt.restore(state)
    return {training,validation,epoch}
  })
  emit(4,{lr,epochs},{线性训练损失:results[0].training,感知机训练损失:results[1].training})
  emit(5,{线性验证评分:results[0].validation,感知机验证评分:results[1].validation},{各自最佳轮次:results.map(r=>r.epoch)})
  const p=params.map(({forward})=>x.slice(n).map(row=>sigmoid(forward(row))))
  const test=p.map(probs=>brier(probs,y.slice(n)))
  emit(6,{测试真值:y.slice(n),线性概率:p[0],感知机概率:p[1]},{测试Brier:test},'依次为线性模型与感知机的分数，越低越好。')
  return test
},{defaults:{seed:73,hidden:24,epochs:150,lr:.035,samples:600},note:'网页生成异或数据，分别训练两模型并按验证集评分选择权重。随机序列和初始化与 PyTorch 不同。'})
function patches(image,h,w,step){
  const cols=matrix(image)
  count(step)
  check(h<=image.length&&w<=cols,'窗口不能比输入图像大。')
  const nh=1+Math.floor((image.length-h)/step),nw=1+Math.floor((cols-w)/step)
  check(nh*nw*h*w<=200000,'展开窗口太多，请缩小图像或调整窗口。')
  return grid(nh,nw,(i,j)=>grid(h,w,(r,c)=>image[i*step+r][j*step+c]))
}
const correlate=(tiles,kernel)=>pixels(tiles,patch=>dot(patch.flat(),kernel.flat()))
const neighborhood=(image,f)=>pixels(image,(_,i,j)=>f(image.slice(Math.max(0,i-1),i+2).flatMap(r=>r.slice(Math.max(0,j-1),j+2))))
live(198,1,({image,kernel},emit)=>{
  const width=matrix(image),kw=matrix(kernel),kh=kernel.length
  emit(1,{image,kernel},{图像高宽:[image.length,width],核高宽:[kh,kw]})
  const tiles=patches(image,kh,kw,1)
  emit(2,{图像高宽:[image.length,width],核高宽:[kh,kw]},{输出高宽:[tiles.length,tiles[0].length]})
  emit(3,{image,kh,kw},{滑动窗口:tiles},'外侧两轴定位窗口，内侧两轴读取像素。')
  const out=correlate(tiles,kernel)
  emit(4,{tiles,kernel},{out})
  return out
})
live(199,1,({image},emit)=>{
  const tiles=patches(image,2,2,2)
  emit(1,{image},{NCHW:[[image]]})
  emit(2,{image,步长:2},{tiles})
  const maxima=pixels(tiles,t=>Math.max(...t.flat()))
  emit(3,{tiles},{池化张量:[[maxima]]})
  emit(4,{池化张量:[[maxima]]},{maxima})
  return maxima
})
live(199,2,({image,size},emit)=>{
  const tiles=patches(image,size,size,size)
  emit(1,{image,size},{tiles})
  const averages=pixels(tiles,t=>mean(t.flat()))
  emit(2,{tiles},{averages})
  const maxima=pixels(tiles,t=>Math.max(...t.flat()))
  emit(3,{tiles},{maxima,averages},'在同一组窗口上比较最大值与均值。')
  return averages
},{defaults:{image:grid(8,8,(r,c)=>+(r===1&&c===1||r>4&&c>4)),size:4},note:'将大图替换成可编辑的亮点和亮块。size 控制窗口边长和步长。'})
live(200,1,({values,mean,variance,scale,bias},emit)=>{
  vector(values);check(variance>=0,'运行方差不能为负。')
  emit(1,{values},{单通道批次:values.map(v=>[v])})
  const centered=values.map(v=>v-mean)
  emit(2,{values,mean},{centered})
  const deviation=Math.sqrt(variance+1e-5)
  emit(3,{variance},{deviation})
  const out=centered.map(v=>v/deviation*scale+bias)
  emit(4,{centered,deviation,scale,bias},{out})
  return out
})
live(200,2,({values,momentum},emit)=>{
  vector(values);check(values.length>1&&momentum>=0&&momentum<=1,'至少需要两个输入，动量范围为 0 到 1。')
  const batch=values.map(v=>[v])
  emit(1,{values},{batch,初始运行均值:0,初始运行方差:1})
  const avg=mean(values),variance=mean(values.map(v=>sq(v-avg)))
  const runMean=avg*momentum,runVar=1-momentum+momentum*variance*values.length/(values.length-1)
  const train=values.map(v=>(v-avg)/Math.sqrt(variance+1e-5))
  emit(2,{batch,momentum},{avg,variance,runMean,runVar,训练输出:train},'训练归一化使用批内方差，更新运行方差时使用无偏估计。')
  const inference=values.map(v=>(v-runMean)/Math.sqrt(runVar+1e-5))
  emit(3,{batch,runMean,runVar},{评估输出:inference})
  return inference
},{defaults:{values:[1,3],momentum:.1},note:'单通道批归一化。momentum 表示本批统计量在更新时的权重。'})
live(201,1,({image,kernel},emit)=>{
  const w=matrix(image)
  check(matrix(kernel)===3&&kernel.length===3,'此处核尺寸为 3×3，补零一圈后才能保留原有尺寸。')
  emit(1,{image},{x:[[image]]})
  const padded=grid(image.length+2,w+2,(i,j)=>image[i-1]?.[j-1]??0)
  emit(2,{x:[[image]]},{补零结果:[[padded]]})
  const update=correlate(patches(padded,3,3,1),kernel)
  emit(3,{补零结果:[[padded]],kernel},{残差:[[update]]})
  const combined=pair(image,update,add)
  emit(4,{原图:[[image]],残差:[[update]]},{相加结果:[[combined]]})
  const out=pixels(combined,relu)
  emit(5,{相加结果:[[combined]]},{out})
  return out
})
live(202,1,({image,kernels,mix},emit)=>{
  const [c,h,w]=tensor3(image)
  check(matrix(kernels)===2&&w>=2,'每组核包含 2 个权重，图像宽度至少为 2。');same(image,kernels);same(image,mix)
  emit(1,{image,kernels},{通道数:c,每通道卷积核:kernels})
  const terms=k=>each(c,t=>grid(h,w-1,(i,j)=>image[t][i][j+k]*kernels[t][k]))
  const left=terms(0),right=terms(1)
  emit(2,{image,kernels},{left});emit(3,{image,kernels},{right})
  const maps=left.map((m,i)=>pair(m,right[i],add))
  emit(4,{left,right},{maps})
  const out=grid(h,w-1,(i,j)=>dot(mix,maps.map(m=>m[i][j])))
  emit(5,{mix,maps},{out})
  return out
})
live(203,1,({image},emit)=>{
  matrix(image)
  emit(1,{image},{细节:image})
  const windows=neighborhood(image,a=>a)
  emit(2,{image},{各窗口像素数:pixels(windows,a=>a.length),左上窗口:windows[0][0]})
  const avg=pixels(windows,mean)
  emit(3,{各窗口总和:pixels(windows,sum),各窗口像素数:pixels(windows,a=>a.length)},{avg})
  emit(4,{image,avg},{拼接:[image,avg]})
  return [image,avg]
})
function validBox(b){
  vector(b);check(b.length===4&&b[2]>b[0]&&b[3]>b[1],'框按 [左, 上, 右, 下] 提供，宽高必须为正。')
}
live(204,1,({image,box},emit)=>{
  validBox(box)
  const width=matrix(image),[x1,y1,x2,y2]=box
  emit(1,{image,box},{width,横坐标:[x1,x2],纵坐标:[y1,y2]})
  const result=image.map(r=>r.slice().reverse())
  emit(2,{image},{result})
  const flipped=[width-x2,y1,width-x1,y2]
  emit(3,{width,box},{flipped})
  const bundle=result.flat().concat(flipped)
  emit(4,{result,flipped},{bundle})
  return bundle
})
live(205,1,({x,target,head,lr},emit)=>{
  const feature=2*x
  emit(1,{x},{固定权重:2,feature});emit(2,{head,lr},{可训练权重:head})
  const pred=feature*head,error=pred-target
  emit(3,{feature,head,target},{pred,error})
  const gradient=2*error*feature
  emit(4,{error,feature},{gradient})
  const out=[2,head-lr*gradient]
  emit(5,{head,gradient,lr},{骨干与头部:out})
  return out
})
live(206,1,({logits,labels,k},emit)=>{
  const n=matrix(logits);same(logits,labels);count(k,n);labels.forEach(y=>validIndex(y,n))
  emit(1,{logits,labels},{样本数:labels.length,类别数:n})
  const top=logits.map(row=>rank(row).slice(0,k))
  emit(2,{logits,k},{top})
  const hit=top.map((r,i)=>+r.includes(labels[i]))
  emit(3,{top,labels},{hit})
  const rate=mean(hit)
  emit(4,{hit},{rate})
  return rate
})


// 单样本卷积层。权重和梯度按 [输出通道, 输入通道, 行, 列] 展平存储。
function convLayer(opt,rng,cin,cout,k=3,activate=true){
  const n=cin*k*k,pad=(k-1)/2
  const kernel=opt.create(n*cout,()=>(2*rng()-1)/Math.sqrt(n)),bias=opt.create(cout)
  function forward(x){
    const h=x[0].length,w=x[0][0].length
    const y=each(cout,oc=>grid(h,w,(i,j)=>{
      let z=bias.w[oc],s=n*oc
      for(let c=0;c<cin;c++)for(let r=0;r<k;r++){
        const row=x[c][i+r-pad]
        if(!row){s+=k;continue}
        for(let q=0;q<k;q++)z+=kernel.w[s++]*(row[j+q-pad]??0)
      }
      return activate?relu(z):z
    }))
    function backward(d,need=true){
      const dx=need?each(cin,()=>each(h,()=>zeros(w))):null
      for(let o=0;o<cout;o++)for(let i=0;i<h;i++)for(let j=0;j<w;j++){
        const g=d[o][i][j]
        if(!g||activate&&y[o][i][j]===0)continue
        bias.g[o]+=g
        let s=n*o
        for(let c=0;c<cin;c++)for(let r=0;r<k;r++){
          const a=i+r-pad,row=x[c][a]
          if(!row){s+=k;continue}
          for(let q=0;q<k;q++,s++){
            const b=j+q-pad
            if(b<0||b>=w)continue
            kernel.g[s]+=g*row[b]
            if(need)dx[c][a][b]+=g*kernel.w[s]
          }
        }
      }
      return dx
    }
    return {y,backward}
  }
  return forward
}
function dense(opt,rng,input,output){
  const bias=opt.create(output),weight=opt.create(input*output,()=>(2*rng()-1)/Math.sqrt(input))
  function forward(x){
    const y=bias.w.slice()
    for(let j=0;j<output;j++)for(let k=0;k<input;k++)y[j]+=weight.w[j*input+k]*x[k]
    return y
  }
  function backward(x,d){
    const dx=zeros(input)
    for(let j=0;j<output;j++){
      bias.g[j]+=d[j]
      for(let k=0;k<input;k++){
        weight.g[j*input+k]+=d[j]*x[k]
        dx[k]+=weight.w[j*input+k]*d[j]
      }
    }
    return dx
  }
  return {forward,backward,weight,bias}
}
const bar=(y,p)=>grid(8,8,(i,j)=>+((y?j:i)===p))
live(207,1,({images,channels=8,epochs=50,seed=17,lr=.04},emit)=>{
  tensor3(images);count(channels,16);count(epochs,120)
  const opt=adam(lr),rng=random(seed)
  const train=each(12,i=>pixels(bar(+(i>=6),i%6+1),v=>v+.04*normal(rng)))
  const conv=convLayer(opt,rng,1,channels),fc=dense(opt,rng,channels,2)
  function forward(image){
    const layer=conv([image])
    const pooled=layer.y.map(m=>Math.max(...m.flat()))
    const logits=fc.forward(pooled)
    function backward(d){
      const grad=fc.backward(pooled,d)
      const routed=layer.y.map((m,i)=>{
        let used=false
        return pixels(m,v=>{
          if(used||v!==pooled[i])return 0
          used=true
          return grad[i]
        })
      })
      layer.backward(routed,false)
    }
    return {pooled,logits,backward}
  }
  const losses=[]
  for(let t=0;t<epochs;t++){
    let cost=0
    train.forEach((img,i)=>{
      const {logits,backward}=forward(img)
      const probs=softmax(logits),label=+(i>=6)
      cost-=Math.log(Math.max(1e-30,probs[label]))
      probs[label]-=1
      backward(probs)
    })
    opt.step(train.length)
    losses.push(cost/train.length)
  }
  const kernels=opt.snapshot()[0]
  emit(1,{seed,channels,epochs,lr,训练条纹:train},{交叉熵:losses,卷积核:each(channels,i=>each(3,j=>kernels.slice(9*i+3*j,9*i+3*j+3)))})
  const batch=images.map(m=>[m])
  emit(2,{images},{batch})
  const features=images.map(forward),logits=features.map(f=>f.logits)
  emit(3,{batch},{池化特征:features.map(f=>f.pooled),logits})
  const pred=logits.map(row=>rank(row)[0])
  emit(4,{logits},{pred},'类别 0 表示水平，1 表示垂直。')
  const probes=[bar(0,0),bar(0,7),bar(1,0),bar(1,7)]
  emit(5,{边缘条纹:probes},{边缘预测概率:probes.map(a=>softmax(forward(a).logits)),输入图像预测:pred})
  return pred
},{defaults:{images:[bar(0,3),bar(1,4)],channels:8,epochs:50,seed:17,lr:.04},presets:[{images:[bar(1,0),bar(0,7)],channels:8,epochs:50,seed:17,lr:.04}],note:'实时训练 3×3 卷积、ReLU、全局最大池化与两类全连接头。随机序列与 PyTorch 不同，初始权重和训练轮数可能影响预测。'})
function area(b){return (b[2]-b[0])*(b[3]-b[1])}
function intersection(a,b){return [0,1].map(k=>relu(Math.min(a[k+2],b[k+2])-Math.max(a[k],b[k])))}
function iou(a,b){
  const [w,h]=intersection(a,b),s=w*h
  return s/(area(a)+area(b)-s)
}
live(208,1,({a,b},emit)=>{
  validBox(a);validBox(b)
  emit(1,{a,b},{左上角:[a.slice(0,2),b.slice(0,2)],右下角:[a.slice(2),b.slice(2)]})
  const [width,height]=intersection(a,b),shared=width*height
  emit(2,{a,b},{width,height});emit(3,{width,height},{shared})
  const areaA=area(a),areaB=area(b)
  emit(4,{a,b},{areaA,areaB})
  const union=areaA+areaB-shared,ratio=shared/union
  emit(5,{shared,areaA,areaB},{union,IoU:ratio})
  return ratio
})
live(209,1,({anchor,delta},emit)=>{
  vector(anchor);vector(delta)
  const [cx,cy,w,h]=anchor,[dx,dy,dw,dh]=delta
  check(anchor.length===4&&delta.length===4&&w>0&&h>0,'锚框为 [中心横坐标, 中心纵坐标, 宽, 高]，偏移也需要 4 项。')
  emit(1,{anchor,delta},{中心:[cx,cy],宽高:[w,h],中心偏移:[dx,dy],尺度偏移:[dw,dh]})
  const x=cx+w*dx,y=cy+h*dy,hw=w*Math.exp(dw)/2,hh=h*Math.exp(dh)/2
  emit(2,{cx,cy,w,h,dx,dy},{x,y});emit(3,{w,h,dw,dh},{半宽:hw,半高:hh})
  const box=[x-hw,y-hh,x+hw,y+hh]
  emit(4,{x,y,hw,hh},{box})
  return box
})
live(210,1,({boxes,scores,limit},emit)=>{
  boxes.forEach(validBox);same(boxes,scores);check(boxes.length<=80,'本演示最多比较 80 个框。')
  let pending=rank(scores)
  const keep=[]
  emit(1,{scores},{pending})
  while(pending.length){
    const best=pending[0],rest=pending.slice(1)
    keep.push(best)
    emit(2,{pending},{best,选中框:boxes[best]})
    const overlaps=rest.map(i=>iou(boxes[best],boxes[i]))
    emit(3,{选中框:boxes[best],剩余框:rest.map(i=>boxes[i])},{overlaps})
    pending=rest.filter((_,i)=>overlaps[i]<=limit)
    emit(4,{rest,overlaps,limit},{pending},'只去掉重叠度严格高于阈值的候选。')
  }
  emit(5,{scores},{keep})
  return keep
})
live(211,1,({heatmap,threshold},emit)=>{
  const w=matrix(heatmap)
  emit(1,{heatmap},{高:heatmap.length,宽:w})
  const maxima=neighborhood(heatmap,a=>Math.max(...a)),local=pixels(heatmap,(v,i,j)=>+(v===maxima[i][j]))
  emit(2,{heatmap},{maxima,局部极大:local})
  const strong=pixels(heatmap,v=>+(v>=threshold))
  emit(3,{heatmap,threshold},{strong})
  const peaks=pixels(local,(v,i,j)=>v*strong[i][j])
  emit(4,{local,strong},{peaks})
  return peaks
})
live(212,1,({image,box},emit)=>{
  validBox(box)
  const width=matrix(image),[x1,y1,x2,y2]=box,w=Math.floor((x2-x1)/2),h=Math.floor((y2-y1)/2)
  check(box.every(Number.isInteger)&&x1>=0&&y1>=0&&x2<=width&&y2<=image.length&&w&&h,'框应为图像内的整数边界，宽和高至少为 2。')
  emit(1,{image,box},{框高:y2-y1,框宽:x2-x1})
  const roi=image.slice(y1,y1+h*2).map(r=>r.slice(x1,x1+w*2))
  emit(2,{image,box},{roi,分区高:h,分区宽:w},'宽高向下整除 2，不能均分的边缘会被去掉。')
  const bins=grid(2,2,(i,j)=>grid(h,w,(r,c)=>roi[i*h+r][j*w+c]))
  emit(3,{roi,h,w},{bins})
  const out=pixels(bins,a=>Math.max(...a.flat()))
  emit(4,{bins},{out})
  return out
})
live(213,1,({prob,label,gamma},emit)=>{
  binary([label])
  const pt=label?prob:1-prob
  check(pt>0&&pt<=1&&gamma>=0,'真实类概率应大于 0 且不超过 1，gamma 应非负。')
  const ce=-Math.log(pt),factor=(1-pt)**gamma,loss=factor*ce
  emit(1,{prob,label},{pt});emit(2,{pt},{ce});emit(3,{pt,gamma},{factor});emit(4,{factor,ce},{loss})
  return loss
})
live(214,1,({pred,truth},emit)=>{
  same(pred,truth);check(matrix(pred)===matrix(truth),'两幅掩膜形状须一致。')
  const p=pred.flat(),t=truth.flat();binary(p);binary(t)
  emit(1,{pred,truth},{p,t})
  const both=dot(p,t),total=sum(p)+sum(t)
  emit(2,{p,t},{both});emit(3,{p,t},{预测前景:sum(p),真实前景:sum(t),total})
  if(!total){emit(4,{total},{Dice:1});return 1}
  const result=2*both/total
  emit(5,{both,total},{Dice:result})
  return result
})
const upsample=(a,s=2)=>grid(s*a.length,s*a[0].length,(i,j)=>a[Math.floor(i/s)][Math.floor(j/s)])
live(215,1,({mask},emit)=>{
  const w=matrix(mask),h=mask.length
  check(mask.flat().every(Number.isInteger),'标签应为整数。')
  emit(1,{mask},{单通道输入:[[mask]]})
  emit(2,{h,w},{输出高:2*h,输出宽:2*w})
  const rows=each(h*2,i=>Math.floor(i/2)),cols=each(w*2,i=>Math.floor(i/2))
  emit(3,{mask},{源行:rows,源列:cols})
  const out=upsample(mask)
  emit(4,{mask,rows,cols},{out})
  return out
})
live(215,2,({patch,scale},emit)=>{
  const w=matrix(patch),h=patch.length
  count(scale,8);check(scale*scale*w*h<=65536,'请缩小输入或放大倍数。')
  emit(1,{patch},{原始值:[...new Set(patch.flat())]})
  const index=(i,n)=>Math.min(n-1,relu((i+.5)/scale-.5))
  const blended=grid(h*scale,w*scale,(i,j)=>{
    const x=index(j,w),y=index(i,h),a=Math.floor(y),b=Math.floor(x),fx=x-b,fy=y-a
    const row=r=>patch[r][b]*(1-fx)+patch[r][Math.ceil(x)]*fx
    return row(a)*(1-fy)+row(Math.ceil(y))*fy
  })
  emit(2,{patch,scale},{blended},'以像素中心映射坐标，对边界外的位置使用边界值。')
  const nearest=upsample(patch,scale),original=new Set(patch.flat())
  emit(3,{patch,blended},{nearest,双线性新增值:[...new Set(blended.flat())].filter(v=>!original.has(v))})
  return blended
},{defaults:{patch:[[0,2],[2,0]],scale:2},note:'使用 align_corners=False 的中心坐标约定，scale 为整数放大倍数。'})
live(216,1,({coarse,detail,weights},emit)=>{
  check(matrix(detail)===2*matrix(coarse)&&detail.length===2*coarse.length&&weights.length===2,'细节图的高宽应各为粗图的两倍，权重需要 2 个。')
  const up=upsample(coarse)
  emit(1,{coarse},{up})
  const semantic=pixels(up,x=>x*weights[0]),boundary=pixels(detail,x=>x*weights[1])
  emit(2,{up,语义权重:weights[0]},{semantic});emit(3,{detail,细节权重:weights[1]},{boundary})
  const out=pair(semantic,boundary,add)
  emit(4,{semantic,boundary},{out})
  return out
})
live(217,1,({probs,labels},emit)=>{
  const p=probs.flat(Infinity),t=labels.flat(Infinity)
  same(p,t);binary(t);check(p.every(v=>v>=0&&v<=1),'概率应在 0 和 1 之间。')
  emit(1,{probs,labels},{p,t})
  const shared=dot(p,t),total=sum(p)+sum(t),score=(2*shared+1)/(total+1)
  emit(2,{p,t},{shared});emit(3,{p,t},{total});emit(4,{shared,total},{score})
  emit(5,{score},{损失:1-score})
  return 1-score
})


// U-Net：细节旁路、池化后卷积、最近邻上采样和拼接。梯度经两条路径汇合。
function tinyUNet(opt,rng,c){
  const shallow=convLayer(opt,rng,1,c),deep=convLayer(opt,rng,c,2*c)
  const fuse=convLayer(opt,rng,3*c,c),head=convLayer(opt,rng,c,1,1,false)
  return image=>{
    const fine=shallow([image])
    const pooled=fine.y.map(m=>grid(8,8,(i,j)=>{
      const a=m[2*i],b=m[2*i+1]
      return Math.max(a[2*j],a[2*j+1],b[2*j],b[2*j+1])
    }))
    const coarse=deep(pooled),joined=fine.y.concat(coarse.y.map(m=>upsample(m)))
    const decoded=fuse(joined),output=head(decoded.y)
    function backward(grad){
      const dj=decoded.backward(output.backward([grad]))
      const dc=dj.slice(c).map(m=>grid(8,8,(i,j)=>m[2*i][2*j]+m[2*i][2*j+1]+m[2*i+1][2*j]+m[2*i+1][2*j+1]))
      const dp=coarse.backward(dc)
      for(let k=0;k<c;k++)for(let i=0;i<8;i++)for(let j=0;j<8;j++){
        for(let t=0;t<4;t++){
          const r=2*i+(t>>1),s=2*j+(t%2)
          if(fine.y[k][r][s]===pooled[k][i][j]){dj[k][r][s]+=dp[k][i][j];break}
        }
      }
      fine.backward(dj.slice(0,c),false)
    }
    return {logits:output.y[0],backward}
  }
}
function spots(size,seed,noise){
  const rng=random(seed)
  return each(size,()=>{
    const x=4+Math.floor(8*rng()),y=4+Math.floor(8*rng()),radius=2+Math.floor(3*rng())
    const mask=grid(16,16,(i,j)=>+(sq(i-y)+sq(j-x)<=sq(radius)))
    return {mask,image:pixels(mask,v=>Math.min(1,relu(.15+.7*v+noise*normal(rng))))}
  })
}
live(217,2,({samples,channels,noise,validationNoise,epochs,lr,seed,threshold},emit)=>{
  count(samples,32);count(channels,4);count(epochs,60)
  check(samples*epochs*channels*channels<=1800,'请缩小批量或模型，样本数 × 轮数 × 通道数² 至多为 1800。')
  const opt=adam(lr),net=tinyUNet(opt,random(seed),channels)
  const data=spots(samples,seed+1,noise),truth=data.map(s=>s.mask),images=data.map(s=>s.image)
  const y=truth.flat(2),losses=[]
  emit(1,{samples,channels,noise,seed},{单通道图像:images.map(m=>[m]),掩膜:truth.map(m=>[m])})
  for(let t=1;t<=epochs;t++){
    const batch=images.map(net),logits=batch.map(a=>a.logits),z=logits.flat(2),p=z.map(sigmoid)
    const ce=mean(z.map((v,i)=>bce(v,y[i]))),num=1+2*dot(p,y),den=1+sum(p)+sum(y),dice=1-num/den
    losses.push(ce+dice)
    const trace=t===1||t===epochs
    if(trace){
      emit(2,{图像:images.map(m=>[m]),轮次:t},{逐像素分数:logits.map(m=>[m])},'第 '+t+' 轮，空间尺寸 16×16，经池化变为 8×8，再上采样并与浅层特征拼接。')
      emit(3,{logits,truth},{平均交叉熵:ce})
      emit(4,{前景概率:p,标签:y},{平滑分子:num,平滑分母:den,软Dice损失:dice})
    }
    // d(BCE+Dice)/dz，Dz 的第二项包含 Sigmoid 导数。
    const grad=p.map((v,i)=>(v-y[i])/p.length+(num-2*y[i]*den)/(den*den)*v*(1-v))
    batch.forEach((item,b)=>item.backward(grid(16,16,(i,j)=>grad[b*256+16*i+j])))
    opt.step()
    if(trace)emit(5,{ce,dice,lr},{总损失历史:losses.slice(),分数梯度:grad})
  }
  const validation=spots(8,seed+2,validationNoise)
  const val=validation.map(s=>s.image),target=validation.map(s=>s.mask).flat(2)
  const pred=val.map(img=>pixels(net(img).logits,v=>+(sigmoid(v)>=threshold)))
  const metrics=m=>{const overlap=dot(m,target);return [2*overlap/(sum(m)+sum(target)),sum(target)-overlap]}
  const result=metrics(pred.flat(2)),base=metrics(val.flat(2).map(v=>+(v>=threshold)))
  emit(6,{验证图:val,threshold,真实掩膜:validation.map(s=>s.mask)},{预测掩膜:pred,网络指标:result,阈值法指标:base},'每组指标依次是硬 Dice 和漏检像素数。')
  return result
},{defaults:{samples:8,channels:2,noise:.13,validationNoise:.18,epochs:30,lr:.025,seed:2,threshold:.5},note:'浏览器版缩小训练批量、通道和轮次，保留 U-Net 结构与全部参数的反向传播。只展开首尾轮，其余轮次计入损失历史。'})
function tileRows(image,p){
  const w=matrix(image)
  count(p);check(image.length%p===0&&w%p===0,'图像高宽都必须能被图块边长整除。')
  return patches(image,p,p,p).flat()
}
live(218,1,({image,p},emit)=>{
  const tiles=tileRows(image,p)
  emit(1,{image,p},{图块行数:image.length/p,图块列数:image[0].length/p})
  emit(2,{image,p},{tiles})
  const tokens=tiles.map(t=>t.flat())
  emit(3,{tiles},{展平图块:tokens})
  emit(4,{展平图块:tokens},{tokens,词元数:tokens.length,每块通道:p*p})
  return tokens
})
live(219,1,({h,w},emit)=>{
  count(h);count(w);count(h*w,16384)
  const rows=grid(h,w,i=>i),cols=grid(h,w,(_,j)=>j)
  emit(1,{h,w},{rows,cols})
  const y=pixels(rows,v=>v/Math.max(h-1,1)),x=pixels(cols,v=>v/Math.max(w-1,1))
  emit(2,{rows,h},{y});emit(3,{cols,w},{x})
  const pos=pair(y.flat(),x.flat(),(v,u)=>[v,u])
  emit(4,{y,x},{pos})
  return pos
})
live(220,1,({query,keys,values},emit)=>{
  vector(query);matrix(values);same(keys,values)
  check(matrix(keys)===query.length,'每个键必须和查询具有相同的特征宽度。')
  emit(1,{query},{Q:query,特征维度:query.length});emit(2,{keys},{K:keys,候选数:keys.length});emit(3,{values},{V:values,值宽度:values[0].length})
  const scores=keys.map(k=>dot(query,k)/Math.sqrt(query.length)),weights=softmax(scores)
  emit(4,{query,keys},{scores});emit(5,{scores},{weights,权重和:sum(weights)})
  const out=mm([weights],values)[0]
  emit(6,{weights,values},{out})
  return out
})
live(221,1,({tokens,heads},emit)=>{
  const d=matrix(tokens)
  count(heads,d);check(d%heads===0,'通道数 '+d+' 不能被 '+heads+' 个头整除。')
  check(tokens.length*tokens.length*heads<=131072,'注意力矩阵过大，请减少输入词元或头数。')
  const width=d/heads
  const pieces=each(heads,h=>tokens.map(row=>row.slice(h*width,h*width+width)))
  emit(1,{tokens,heads},{pieces,头内宽度:width},'按通道拆分，输出轴依次为头、词元、头内通道。')
  const scores=pieces.map(part=>pixels(mm(part,transpose(part)),v=>v/Math.sqrt(width)))
  emit(2,{pieces},{scores},'每个头内的所有词元两两打分。')
  const weights=scores.map(m=>m.map(softmax))
  emit(3,{scores},{weights})
  const updates=pair(weights,pieces,mm)
  emit(4,{weights,pieces},{updates})
  const out=tokens.map((_,i)=>updates.flatMap(m=>m[i]))
  emit(5,{updates},{out},'第 i 行收回各头的第 i 行，通道恢复到 '+d+'。')
  return out
})
live(222,1,({tokens},emit)=>{
  matrix(tokens)
  emit(1,{tokens},{残差旁路:tokens})
  const mu=tokens.map(r=>[mean(r)]),centered=pixels(tokens,(v,i)=>v-mu[i][0])
  emit(2,{tokens},{各行均值:mu,centered})
  const variance=centered.map(r=>[mean(r.map(sq))]),normalized=pixels(centered,(v,i)=>v/Math.sqrt(variance[i][0]+1e-5))
  emit(3,{centered},{variance,normalized})
  const update=pixels(normalized,relu)
  emit(4,{normalized},{update})
  const out=pair(tokens,update,add)
  emit(5,{tokens,update},{out})
  return out
})
live(223,1,({tokens,weight},emit)=>{
  matrix(tokens);same(tokens[0],weight);check(tokens.length>1,'首行 CLS 后面至少需要一个图块。')
  const [cls,...rest]=tokens,avg=transpose(rest).map(mean)
  emit(1,{tokens,weight},{图块数:rest.length,通道数:weight.length});emit(2,{tokens},{cls});emit(3,{图块:rest},{avg})
  const out=[dot(cls,weight),dot(avg,weight)]
  emit(4,{cls,avg,weight},{两种分数:out})
  return out
})
live(224,1,({image,shift},emit)=>{
  const h=image.length,w=matrix(image)
  check(h%2===0&&w%2===0&&Number.isInteger(shift),'高宽均须为偶数，移位量须为整数。')
  emit(1,{image,shift},{窗口网格:[h/2,w/2]})
  const indices=n=>grid(n/2,2,(i,j)=>((2*i+j+shift)%n+n)%n)
  const rows=indices(h),cols=indices(w)
  emit(2,{h,shift},{rows});emit(3,{w,shift},{cols})
  const out=grid(h/2,w/2,(i,j)=>mean(rows[i].flatMap(r=>cols[j].map(c=>image[r][c]))))
  emit(4,{rows,cols,image},{out})
  return out
})
live(225,1,({query,candidates,temperature},emit)=>{
  check(matrix(candidates)===query.length&&temperature>0,'查询与候选宽度要一致，温度要大于 0。')
  function unit(v){const length=Math.max(1e-12,norm(v));return v.map(x=>x/length)}
  const q=unit(query),keys=candidates.map(unit)
  emit(1,{query},{q});emit(2,{candidates},{keys})
  const similarity=keys.map(k=>dot(q,k)),logits=similarity.map(v=>v/temperature)
  emit(3,{q,keys},{similarity});emit(4,{similarity,temperature},{logits})
  const max=Math.max(...logits),loss=max-logits[0]+Math.log(sum(logits.map(v=>Math.exp(v-max))))
  emit(5,{logits},{正样本概率:softmax(logits)[0],loss})
  return loss
})
live(226,1,({prediction,truth,mask},emit)=>{
  check(matrix(prediction)===matrix(truth),'特征维度不相同。');same(prediction,truth);same(mask,truth)
  emit(1,{prediction,truth,mask},{图块数:mask.length,每块特征数:prediction[0].length})
  const ids=mask.flatMap((v,i)=>v?[i]:[])
  emit(2,{mask},{遮挡下标:ids})
  const errors=ids.map(i=>distance(prediction[i],truth[i])/truth[i].length)
  emit(3,{遮挡预测:ids.map(i=>prediction[i]),遮挡真值:ids.map(i=>truth[i])},{errors})
  const loss=divide(sum(errors),errors.length)
  emit(4,{errors},{loss})
  return loss
})
live(227,1,({image,projection},emit)=>{
  check(matrix(projection)===4,'每行投影权重需要 4 项。')
  emit(1,{image},{单通道批次:[[image]]})
  const rows=tileRows(image,2).map(tile=>tile.flat())
  emit(2,{image},{展平图块:rows})
  const kernel=projection.map(r=>[[r.slice(0,2),r.slice(2)]])
  emit(3,{projection},{kernel})
  const features=mm(projection,transpose(rows))
  emit(4,{projection,rows},{按通道组织:features})
  const tokens=transpose(features)
  emit(5,{features},{tokens})
  return tokens
})


// 共用的 Transformer 子层。每次前向传回自己的反向函数，便于同批各图共享参数。
function normalizeRows(x,eps=1e-5){
  const mu=x.map(mean),centered=pixels(x,(v,i)=>v-mu[i])
  const variance=centered.map(r=>mean(r.map(sq))),std=variance.map(v=>Math.sqrt(v+eps))
  const y=pixels(centered,(v,i)=>v/std[i])
  function back(d){
    return d.map((row,i)=>{
      const avg=mean(row),s=dot(y[i],row)/row.length
      return row.map((v,j)=>(v-avg-s*y[i][j])/std[i])
    })
  }
  return {y,mu,variance,back}
}
function attention(opt,rng,width,heads){
  const d=width/heads,div=Math.sqrt(d)
  const input=dense(opt,rng,width,3*width),out=dense(opt,rng,width,width)
  return x=>{
    const n=x.length,qkv=x.map(input.forward)
    const joined=each(n,()=>zeros(width)),maps=[]
    for(let h=0;h<heads;h++){
      const a=h*d
      const weights=each(n,i=>softmax(each(n,j=>{
        let s=0
        for(let k=a;k<a+d;k++)s+=qkv[i][k]*qkv[j][width+k]
        return s/div
      })))
      maps.push(weights)
      for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let k=a;k<a+d;k++)joined[i][k]+=weights[i][j]*qkv[j][2*width+k]
    }
    function back(dy){
      const da=joined.map((v,i)=>out.backward(v,dy[i])),dv=each(n,()=>zeros(width*3))
      for(let h=0;h<heads;h++){
        const a=h*d
        for(let i=0;i<n;i++){
          const weights=maps[h][i],dw=zeros(n)
          for(let j=0;j<n;j++)for(let k=a;k<a+d;k++){
            dw[j]+=qkv[j][2*width+k]*da[i][k]
            dv[j][2*width+k]+=weights[j]*da[i][k]
          }
          const center=dot(dw,weights)
          for(let j=0;j<n;j++){
            const ds=(dw[j]-center)*weights[j]/div
            for(let k=a;k<a+d;k++){
              dv[i][k]+=ds*qkv[j][width+k]
              dv[j][width+k]+=ds*qkv[i][k]
            }
          }
        }
      }
      return x.map((v,i)=>input.backward(v,dv[i]))
    }
    return {y:joined.map(out.forward),maps,back}
  }
}
function checkHeads(width,heads){
  count(width,32);count(heads,width)
  check(width%heads===0,'嵌入宽度必须是头数的整数倍。')
}
const plus=(a,b)=>pair(a,b,add)
function block(opt,rng,width,heads,pre=false,gelu=false){
  checkHeads(width,heads)
  const att=attention(opt,rng,width,heads),ff1=dense(opt,rng,width,2*width),ff2=dense(opt,rng,2*width,width)
  function residual(x,fn){
    const norm=pre?normalizeRows(x):null
    const input=pre?norm.y:x
    const branch=fn(input)
    const joined=plus(x,branch.y)
    const post=pre?null:normalizeRows(joined)
    function back(d){
      const dr=pre?d:post.back(d),df=branch.back(dr)
      return plus(dr,pre?norm.back(df):df)
    }
    return {input,branch,y:pre?joined:post.y,back}
  }
  function ff(x){
    const z=x.map(ff1.forward),hidden=pixels(z,gelu?v=>v*cdf(v):relu)
    function back(d){
      const dh=hidden.map((h,i)=>ff2.backward(h,d[i]))
      const dz=pixels(z,(v,i,j)=>dh[i][j]*(gelu?cdf(v)+v*Math.exp(-.5*v*v)/Math.sqrt(2*Math.PI):+(v>0)))
      return x.map((v,i)=>ff1.backward(v,dz[i]))
    }
    return {y:hidden.map(ff2.forward),hidden,back}
  }
  return x=>{
    const a=residual(x,att),b=residual(a.y,ff)
    return {a,b,y:b.y,back:d=>a.back(b.back(d))}
  }
}
// 亮块左右分类，关掉位置表时使用同一初始化和同一批数据。
function sideSet(seed,noise,repeat){
  const rng=random(seed)
  return each(repeat*16,i=>{
    const image=grid(8,8,(r,c)=>+(4*Math.floor(r/2)+Math.floor(c/2)===i%16)+noise*normal(rng))
    return {image,label:+(i%4>=2),patches:tileRows(image,2).map(r=>r.flat())}
  })
}
function comparePositions({seed,lr,epochs,noise,heads,width,repeat},emit,chapter){
  checkHeads(width,heads);count(repeat,2);count(epochs,120)
  check(epochs*repeat*width*width<=11520,'请减少轮数、重复次数或嵌入宽度。')
  const train=sideSet(12,noise,repeat),val=sideSet(28,noise,repeat)
  const show=chapter?val:train,images=show.map(r=>[r.image]),labels=show.map(r=>r.label)
  emit(1,{noise,repeat},{images,labels},chapter?'验证时叠加另一组噪声。':'亮块所在列决定左右类别。')
  const results=[]
  for(const enabled of [true,false]){
    const opt=adam(lr,.01),rng=random(seed),project=dense(opt,rng,4,width)
    const position=opt.create(16*width,()=>.1*normal(rng))
    const encoder=block(opt,rng,width,heads),fc=dense(opt,rng,width,2)
    function forward({patches,label}){
      const tokens=patches.map(project.forward)
      const x=enabled?pixels(tokens,(v,i,j)=>v+position.w[i*width+j]):tokens
      const enc=encoder(x),features=transpose(enc.y).map(mean),logits=fc.forward(features)
      function back(){
        const d=softmax(logits)
        d[label]-=1
        const df=fc.backward(features,d).map(v=>v/16)
        const dx=enc.back(each(16,()=>df))
        patches.forEach((v,i)=>{
          project.backward(v,dx[i])
          if(enabled)for(let k=0;k<width;k++)position.g[i*width+k]+=dx[i][k]
        })
      }
      return {tokens,x,enc,features,logits,back}
    }
    function trace(batch){
      const tokens=batch.map(r=>r.tokens),x=batch.map(r=>r.x),features=batch.map(r=>r.features),logits=batch.map(r=>r.logits)
      const pos=[each(16,i=>position.w.slice(i*width,i*width+width))]
      const encoded=batch.map(r=>r.enc.y)
      if(chapter){
        const flat=tokens.map(transpose),maps=flat.map(img=>img.map(seq=>each(4,j=>seq.slice(j*4,j*4+4))))
        emit(2,{images},{特征网格:maps});emit(3,{特征网格:maps},{flat,tokens})
        emit(5,{宽度:width},{位置表:pos});emit(4,{tokens,位置表:pos},{x})
        const update=batch.map(r=>r.enc.a.branch.y),first=batch.map(r=>r.enc.a.y)
        emit(6,{x,heads},{注意力权重:batch.map(r=>r.enc.a.branch.maps),update})
        emit(7,{x,update},{first})
        const ff=batch.map(r=>r.enc.b.branch.y)
        emit(8,{first},{隐藏激活:batch.map(r=>r.enc.b.branch.hidden),ff})
        emit(9,{first,ff},{encoded});emit(10,{encoded},{features});emit(11,{features},{logits})
      }else{
        emit(2,{images},{tokens});emit(3,{tokens,位置表:pos},{x})
        emit(4,{x,heads},{分头权重:batch.map(r=>r.enc.a.branch.maps),encoded});emit(5,{encoded},{features,logits})
      }
    }
    const history=[]
    for(let t=0;t<epochs;t++){
      const batch=train.map(forward)
      if(enabled&&!chapter&&!t)trace(batch)
      history.push(mean(batch.map((r,i)=>-Math.log(Math.max(1e-30,softmax(r.logits)[train[i].label])))))
      batch.forEach(r=>r.back())
      opt.step(batch.length)
    }
    const batch=val.map(forward)
    if(enabled&&chapter)trace(batch)
    const pred=batch.map(r=>rank(r.logits)[0]),acc=mean(pred.map((v,i)=>+(v===val[i].label)))
    results.push({history,pred,acc})
  }
  const [on,off]=results
  if(!chapter)emit(6,{lr,epochs},{有位置训练损失:on.history,无位置训练损失:off.history})
  emit(chapter?12:7,{验证标签:val.map(r=>r.label)},{有位置预测:on.pred,无位置预测:off.pred,有位置准确率:on.acc,无位置准确率:off.acc},'两组模型只有位置开关不同。预测结果会随训练参数变化。')
  return [on.acc,off.acc]
}
const miniOptions={defaults:{seed:7,lr:.01,epochs:60,noise:.02,heads:2,width:8,repeat:1},note:'训练带位置与不带位置的两套 MiniViT。网页默认使用 16 幅图和 60 轮，repeat=2 可增至 32 幅。归一化省略仿射参数，随机序列与 PyTorch 不同。width 须能被 heads 整除。'}
live(227,2,(p,e)=>comparePositions(p,e,false),miniOptions)
live('C21',6,(p,e)=>comparePositions(p,e,true),miniOptions)


// 第 21 章：章节图按原编号对应模块。所有输入、参数和中间计算均留在浏览器内。
live('C21',2,({query,keys,values,blocked},emit)=>{
  vector(query);same(keys,values);matrix(values);same(blocked,keys)
  check(matrix(keys)===query.length,'查询和键的特征维度需要一致。')
  check(blocked.some(x=>!x),'至少保留一个可读取的位置。')
  emit(1,{query},{Q:[query]});emit(2,{keys},{K:keys});emit(3,{values},{V:values})
  const raw=keys.map(k=>dot(query,k)),scale=Math.sqrt(query.length),scores=raw.map(s=>s/scale)
  emit(4,{Q:[query],K:keys},{点积:[raw]});emit(5,{点积:[raw],scale},{缩放分数:[scores]})
  const valid=scores.map((v,i)=>blocked[i]?-Infinity:v)
  emit(6,{缩放分数:[scores],屏蔽:[blocked]},{保留位置:blocked.map(v=>!v),未屏蔽权重:[softmax(scores)]},'被挡住的位置在 Softmax 中按负无穷处理。')
  const weights=softmax(valid)
  emit(7,{分数:[scores],屏蔽:[blocked]},{权重:[weights]})
  const contributions=pixels(values,(v,i)=>v*weights[i]),out=[transpose(contributions).map(sum)]
  emit(8,{权重:[weights],V:values},{逐位置贡献:contributions,加权和:out})
  const changed=values.map(r=>r.slice());changed[0][0]+=4
  emit(9,{加权和:out,对照V:changed},{上下文:out,首值加4:mm([weights],changed),只读首项:[values[0]]})
  return out
},{defaults:{query:[0,0],keys:[[1,0],[0,1]],values:[[1,5],[3,7]],blocked:[false,false]},presets:[{query:[1,2],keys:[[1,0],[0,1],[1,2]],values:[[1,5],[3,7],[9,8]],blocked:[false,true,false]}],note:'blocked 与键逐行对应，true 表示禁止读取。最后附加两个独立对照。'})
live('C21',3,({tokens,heads,seed,gain},emit)=>{
  const width=matrix(tokens);checkHeads(width,heads)
  check(heads<=8&&tokens.length<=64,'最多使用 8 个头、64 个词元。')
  const d=width/heads,rng=random(seed),init=()=>gain*(2*rng()-1)/Math.sqrt(width)
  const packed=grid(3*width,width,init),W=grid(width,width,init)
  emit(1,{tokens,heads,seed,gain},{X:tokens,打包权重:packed,头内宽度:d})
  const maps=[],outputs=[]
  for(let h=0;h<heads;h++){
    const id=h===0?2:7,headline='第 '+(h+1)+' 个头。'
    function projection(k){
      const start=width*k+h*d,weight=transpose(packed.slice(start,start+d)),a=mm(tokens,weight)
      emit(id+k,{X:tokens,weight},{['QKV'[k]+(h+1)]:a},headline)
      return a
    }
    const Q=projection(0),K=projection(1),V=projection(2)
    const scores=pixels(mm(Q,transpose(K)),v=>v/Math.sqrt(d)),weights=scores.map(softmax)
    emit(id+3,{Q,K},{缩放分数:scores,权重:weights},headline)
    const out=mm(weights,V)
    emit(id+4,{weights,V},{头输出:out},headline)
    maps.push(weights);outputs.push(out)
  }
  const joined=tokens.map((_,i)=>outputs.flatMap(m=>m[i]))
  emit(12,{分头结果:outputs},{拼接结果:joined})
  const out=mm(joined,W)
  emit(13,{joined,W},{输出:out,分头权重:maps})
  return out
},{defaults:{tokens:grid(16,8,(i,j)=>Math.round(Math.sin(2*i+j)*100)/100),heads:2,seed:21,gain:1},presets:[{tokens:[[1,0,2,3],[2,1,0,4],[1,2,3,4]],heads:4,seed:21,gain:.8}],note:'tokens 是词元×通道矩阵，gain 调节初始化尺度。第一头用左分支，其余各头依次复用右分支。输入和权重采用网页示例，数值与 Python 随机样本不同。'})
live('C21',4,({tokens,epsilon},emit)=>{
  matrix(tokens);check(epsilon>0,'epsilon 必须大于零。')
  emit(1,{tokens},{预归一化输入:tokens})
  const norm=normalizeRows(tokens,epsilon)
  emit(2,{tokens,epsilon},{均值:norm.mu.map(x=>[x]),方差:norm.variance.map(x=>[x]),归一化:norm.y})
  const u=pixels(norm.y,relu),pre=plus(tokens,u)
  emit(3,{归一化:norm.y},{更新:u});emit(4,{tokens,u},{残差和:pre})
  emit(5,{残差和:pre},{预归一化输出:pre,零子层对照:tokens})
  emit(6,{tokens},{后归一化输入:tokens})
  const v=pixels(tokens,relu),r=plus(tokens,v),post=normalizeRows(r,epsilon).y
  emit(7,{tokens},{更新:v});emit(8,{tokens,v},{残差和:r});emit(9,{残差和:r,epsilon},{归一化:post})
  emit(10,{pre,post},{后归一化输出:post,预减后:pixels(pre,(x,i,j)=>x-post[i][j]),零子层对照:norm.y})
  return [pre,post]
},{defaults:{tokens:[[1,3],[2,2]],epsilon:1e-5},note:'按行做 LayerNorm，子层为 ReLU，比较残差两侧归一化的位置。'})
live('C21',7,({image,size,shift,seed,width},emit)=>{
  const w=matrix(image),h=image.length,rng=random(seed)
  count(size,8);count(width,16)
  check(Number.isInteger(shift)&&shift>=0&&shift<size&&w%size===0&&h%size===0,'窗口须整除高和宽，移位为 0 到窗口边长减 1 的整数。')
  check(w*h<=1024,'请使用最多 1024 个像素。')
  const windows=x=>tileRows(x,size).map(m=>m.flat())
  const original=windows(image)
  emit(1,{image,size},{原始窗口:original})
  const shifted=grid(h,w,(i,j)=>image[(i+shift)%h][(j+shift)%w]),tiles=windows(shifted)
  emit(2,{image,shift},{shifted,tiles})
  const region=grid(h,w,(i,j)=>2*Number(i+shift>=h)+Number(j+shift>=w)),groups=windows(region)
  const blocked=groups.map(g=>g.map(a=>g.map(b=>a!==b)))
  emit(3,{region,groups},{blocked},'在同一个移位窗口中阻断跨越原图边缘的连接。')
  const max=Math.max(1,...image.flat().map(Math.abs))
  function project(){
    const weight=each(width,()=>2*rng()-1)
    return tiles.map(row=>row.map(v=>weight.map(a=>a*v/max)))
  }
  const Q=project(),K=project(),V=project()
  const weights=Q.map((q,k)=>q.map((v,i)=>softmax(K[k].map((u,j)=>blocked[k][i][j]?-Infinity:dot(v,u)/Math.sqrt(width)))))
  const out=pair(weights,V,mm),head=x=>x.map(a=>[a])
  emit(4,{Q:head(Q),K:head(K),V:head(V),blocked},{注意力权重:head(weights),窗口结果:head(out)})
  const packed=grid(h,w,(i,j)=>out[Math.floor(i/size)*(w/size)+Math.floor(j/size)][i%size*size+j%size])
  const updated=grid(h,w,(i,j)=>packed[(i+h-shift)%h][(j+w-shift)%w])
  emit(5,{窗口结果:out,shift},{packed,updated})
  emit(6,{updated},{输出网格:updated,左上位置:updated[0][0]})
  emit(7,{image,shift},{循环移位:shifted})
  const small=grid(h/size,w/size,(i,j)=>mean(tiles[i*(w/size)+j]))
  emit(8,{shifted,size},{平均池化:[[small]]})
  emit(9,{平均池化:[[small]]},{缩小图:small})
  return updated
},{defaults:{image:grid(4,4,(i,j)=>4*i+j+1),size:2,shift:1,seed:24,width:2},note:'单头注意力用随机线性投影，width 为每个位置的特征宽度。最后三步单独对照循环移位与均值池化。'})
live('C21',8,({image,negative,projection,temperature,lr,seed},emit)=>{
  tensor3(image);tensor3(negative);same(image,negative)
  check(matrix(projection)===image.length&&temperature>0,'投影的列数须与图像通道数相同，温度须为正。')
  const rng=random(seed)
  function augment(a){
    const k=Math.floor(4*rng()),gain=rng()<.5?.5:1
    let out=a
    for(let i=0;i<k;i++)out=out.map(m=>transpose(m).reverse())
    return out.map(m=>pixels(m,v=>v*gain))
  }
  const encode=a=>a.map(m=>mean(m.flat())),project=x=>projection.map(w=>dot(w,x))
  const unit=v=>{const n=Math.max(norm(v),1e-12);return v.map(x=>x/n)}
  const a=augment(image),b=augment(image)
  emit(1,{image,seed},{原图:image});emit(2,{image},{视角A:a})
  const x=[encode(a),encode(b),encode(negative)],vectors=x.map(project)
  emit(3,{视角A:a,projection},{查询:vectors[0]})
  emit(4,{image},{视角B:b});emit(5,{视角B:b,projection},{正例:vectors[1]})
  emit(6,{negative,projection},{负例:vectors[2],候选:vectors.slice(1)})
  const [q,...keys]=vectors.map(unit)
  emit(7,{查询:vectors[0]},{q});emit(8,{候选:vectors.slice(1)},{keys})
  const scores=keys.map(v=>dot(q,v)/temperature)
  emit(9,{q,keys,temperature},{scores:[scores]})
  const probs=softmax(scores),ds=probs.map((p,i)=>(p-+(i===0))/temperature)
  const dq=mm([ds],keys)[0],d=[dq,...ds.map(v=>q.map(z=>z*v))]
  const dv=vectors.map((v,i)=>{
    const u=unit(v),a=norm(v),proj=dot(d[i],u)
    return u.map((z,j)=>(d[i][j]-(a>=1e-12?z*proj:0))/Math.max(a,1e-12))
  })
  const gradient=mm(transpose(dv),x),after=pixels(projection,(v,i,j)=>v-lr*gradient[i][j])
  const loss=bce(scores[1]-scores[0],0)
  emit(10,{scores,lr},{概率:[probs],正确损失:loss,交换损失:bce(scores[0]-scores[1],0),投影梯度:gradient,更新后投影:after})
  return loss
},{defaults:{image:[[[8,0],[0,0]],[[0,0],[0,0]]],negative:[[[0,0],[0,0]],[[4,0],[0,0]]],projection:[[1,0],[0,1]],temperature:1,lr:.1,seed:25},note:'图像按通道、行、列排列。两次旋转与增益增强后共享线性投影，最后计算一次 SGD 更新。'})

function projectionGrid(image,p){
  const rows=patches(image,p,p,p)
  return {rows,blocks:rows.flat().map(a=>a.flat())}
}
live('C21',5,({images,labels,classes,patch,width,heads,seed,lr},emit)=>{
  const [batch,h,w]=tensor3(images)
  checkHeads(width,heads);count(classes,32);count(patch,16);same(images,labels);labels.forEach(y=>validIndex(y,classes))
  const n=h*w/(patch*patch)
  check(h%patch===0&&w%patch===0&&n<=64&&batch*heads*(n+1)**2<=100000,'图块须整除高和宽，最多每图 64 块。若批次较大请减少头数。')
  const opt=adam(lr,.01),rng=random(seed),init=()=>.02*normal(rng)
  const data=images.map(m=>projectionGrid(m,patch))
  const patchesByImage=data.map(d=>d.blocks)
  emit(1,{images,patch},{图块网格:data.map(d=>d.rows),labels})
  const proj=dense(opt,rng,patch*patch,width),tokens=patchesByImage.map(a=>a.map(proj.forward))
  emit(2,{图块像素:patchesByImage},{tokens})
  const cls=opt.create(width,init)
  emit(4,{width},{共享分类词元:[[cls.w.slice()]]})
  const joined=tokens.map(t=>[cls.w.slice(),...t])
  emit(3,{tokens,分类词元:[[cls.w.slice()]]},{joined})
  const pos=opt.create((n+1)*width,init),table=each(n+1,i=>pos.w.slice(width*i,width*(i+1)))
  emit(6,{词元数:n+1,width},{位置表:[table]})
  const x=joined.map(m=>plus(m,table))
  emit(5,{joined,位置表:[table]},{x})
  const encoder=block(opt,rng,width,heads,true,true),enc=x.map(encoder)
  const update=enc.map(z=>z.a.branch.y)
  emit(7,{x,heads},{归一化:enc.map(z=>z.a.input),注意力权重:enc.map(z=>z.a.branch.maps),update})
  const first=enc.map(z=>z.a.y),ff=enc.map(z=>z.b.branch.y)
  emit(8,{x,update},{first,分类词元:first.map(m=>m[0])})
  emit(9,{first},{激活:enc.map(z=>z.b.branch.hidden),前馈更新:ff})
  const all=enc.map(z=>z.y)
  emit(10,{first,ff},{all})
  const last=normalizeRows(all.map(m=>m[0]))
  emit(11,{all},{图像向量:last.y})
  const fc=dense(opt,rng,width,classes)
  emit(12,{width,classes},{分类权重:each(classes,i=>fc.weight.w.slice(width*i,width*(i+1))),偏置:fc.bias.w.slice()})
  const logits=last.y.map(fc.forward)
  const losses=logits.map((z,i)=>Math.log(sum(z.map(v=>Math.exp(v-Math.max(...z)))))+Math.max(...z)-z[labels[i]])
  const grad=last.back(logits.map((z,i)=>fc.backward(last.y[i],softmax(z).map((v,j)=>(v-+(j===labels[i]))/batch))))
  enc.forEach((model,i)=>{
    const dx=model.back([grad[i],...each(n,()=>zeros(width))])
    dx.forEach((row,j)=>{
      row.forEach((v,k)=>{
        pos.g[j*width+k]+=v
        if(!j)cls.g[k]+=v
      })
      if(j)proj.backward(patchesByImage[i][j-1],row)
    })
  })
  const dc=cls.g.slice()
  opt.step()
  emit(13,{图像向量:last.y,labels,lr},{logits,交叉熵:mean(losses),分类词元梯度:[[dc]],更新后词元:[[cls.w]]})
  return logits
},{defaults:{images:[0,6].map(start=>grid(8,8,(r,c)=>+(r>=start&&r<start+2&&c>=start&&c<start+2))),labels:[0,1],classes:2,patch:2,width:8,heads:2,seed:23,lr:.01},note:'输入为一批灰度图，每个标签从 0 开始。patch 为块边长，width 为投影宽度。单层预归一化 ViT 更新一次，归一化省略仿射参数，GELU 用数值近似。'})
live('C21',9,({image,patch,keep,width,decoderWidth,heads,seed,lr},emit)=>{
  const w=matrix(image),h=image.length
  checkHeads(width,heads);checkHeads(decoderWidth,heads);count(patch,16)
  check(h%patch===0&&w%patch===0,'图块边长须能整除图像的高和宽。')
  const {rows,blocks}=projectionGrid(image,patch),n=blocks.length
  count(n,64);count(keep,n)
  emit(1,{image,patch},{图块网格:rows,图块:blocks})
  const rng=random(seed),order=shuffle(each(n,i=>i),rng),ids=order.slice(0,keep)
  const mask=each(n,i=>!ids.includes(i)),visible=ids.map(i=>blocks[i])
  emit(2,{blocks,keep,seed},{乱序:order,保留:ids,隐藏:mask,可见图块:visible})
  const opt=adam(lr,.01),init=()=>.02*normal(rng)
  const proj=dense(opt,rng,patch*patch,width),pos=opt.create(n*width,init),encoder=block(opt,rng,width,heads,true)
  const input=visible.map((row,i)=>proj.forward(row).map((v,j)=>v+pos.w[ids[i]*width+j]))
  const enc=encoder(input)
  emit(3,{visible,width,heads},{编码器输入:input,可见编码:enc.y})
  const reduce=dense(opt,rng,width,decoderWidth),placeholder=opt.create(decoderWidth)
  const decoderPos=opt.create(n*decoderWidth,init)
  const compact=enc.y.map(reduce.forward),restore=each(n,i=>order.indexOf(i))
  const restored=restore.map((j,i)=>(j<keep?compact[j]:placeholder.w).map((v,k)=>v+decoderPos.w[i*decoderWidth+k]))
  emit(4,{编码:enc.y,占位符:[placeholder.w.slice()],order},{降维:compact,逆排列:restore,恢复后:restored})
  const decoder=block(opt,rng,decoderWidth,heads,true),pixel=dense(opt,rng,decoderWidth,patch*patch)
  const dec=decoder(restored),pred=dec.y.map(pixel.forward)
  emit(5,{restored,heads},{预测:pred})
  emit(6,{image,patch},{像素目标:blocks})
  const errors=pair(pred,blocks,(a,b)=>distance(a,b)/a.length)
  const toy=[[8,8],[1,3]],target=[[0,0],[1,1]],toyErrors=pair(toy,target,(a,b)=>distance(a,b)/a.length)
  emit(7,{pred,blocks,手算预测:toy,手算真值:target},{逐块误差:errors,手算误差:toyErrors})
  const hidden=Math.max(1,n-keep),loss=sum(errors.filter((_,i)=>mask[i]))/hidden
  const grad=pred.map((row,i)=>pixel.backward(dec.y[i],row.map((v,k)=>mask[i]?2*(v-blocks[i][k])/(row.length*hidden):0)))
  const dx=dec.back(grad)
  dx.forEach((row,i)=>row.forEach((v,j)=>{
    decoderPos.g[i*decoderWidth+j]+=v
    if(mask[i])placeholder.g[j]+=v
  }))
  const de=enc.back(ids.map((id,i)=>reduce.backward(enc.y[i],dx[id])))
  de.forEach((row,i)=>{
    proj.backward(visible[i],row)
    row.forEach((v,j)=>pos.g[ids[i]*width+j]+=v)
  })
  const dp=placeholder.g.slice()
  opt.step()
  emit(8,{errors,mask,lr},{模型损失:loss,手算仅第二块:toyErrors[1],占位符梯度:[dp],更新后占位符:[placeholder.w]})
  return loss
},{defaults:{image:grid(8,8,(i,j)=>Math.round(1000*(8*i+j)/63)/1000),patch:2,keep:4,width:8,decoderWidth:4,heads:2,seed:26,lr:.001},note:'单层编码器和单层解码器各做一次前向与反向。keep 指保留的块数，两个宽度均须能被头数整除。随机序列与 Python 不同，归一化省略仿射参数。'})
})()

