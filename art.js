/* 原创低分辨率场景。用整数坐标直接绘制，实验室和封面共用同一幅图。 */
function paint(canvas){
  const g=canvas.getContext('2d'),W=462,H=132
  canvas.width=W;canvas.height=H
  let seed=1234567
  function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
  function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
  function dot(x,y,c){box(x,y,1,1,c)}
  function circ(x,y,r,c){
    for(let i=-r;i<=r;i++){
      let a=Math.round(Math.sqrt(r*r-i*i));box(x-a,y+i,2*a+1,1,c)
    }
  }
  function star(x,y,c,r=2){box(x-r,y,r*2+1,1,c);box(x,y-r,1,r*2+1,c);if(r>2)box(x-1,y-1,3,3,c)}
  const sky=g.createLinearGradient(0,0,0,79)
  ;['#352585','#5c3ec4','#975bda','#ec7fbd','#ffb48b','#ffdd99'].forEach((c,i)=>sky.addColorStop(i/5,c))
  box(0,0,W,H,sky)
  for(let i=0;i<155;i++)dot(rnd()*W,rnd()*60,rnd()>.4?'#c0a7ff':'#fff4c2')
  ;[[176,18],[206,36],[254,12],[356,19],[429,9],[309,24],[228,21],[448,38],[287,7]].forEach(([x,y],i)=>star(x,y,i%2?'#fff6be':'#e0dcff',i%4==0?3:2))
  function cloud(x,y,s){
    const colors=['#d877c4','#fc98bf','#ffbdbe','#ffdbbf']
    for(let j=0;j<4;j++){
      let t=j*2
      for(let [dx,dy,w] of [[0,0,45],[17,-3,16],[28,-6,7],[38,-4,16],[46,-2,16],[53,-5,6],[-8,2,36]]){
        box(x+dx*s,y+(dy+2-j)*s,w*s,Math.max(1,1.3*s),colors[j])
      }
    }
    box(x+8*s,y+7*s,20*s,1,'#ffcabc');box(x-15*s,y+5*s,11*s,1,'#ffcabc')
  }
  cloud(195,49,1);cloud(380,39,1.5);cloud(412,24,1);cloud(246,35,.7);cloud(308,49,.55)
  circ(311,59,24,'#ffd09b');circ(311,59,22,'#fff0ad');circ(311,58,20,'#fffacb')
  for(let y of [54,60,62,67])box(278+Math.floor(rnd()*14),y,46,1,'#ffcd9e')
  function ridge(points,shade,sun,near,rough){
    let height=0
    for(let i=0;i<points.length-1;i++){
      const [x,y]=points[i],[ex,ey]=points[i+1]
      for(let j=x;j<ex;j++){
        height=height*.7+(rnd()-.5)*rough
        let top=Math.round(y+(ey-y)*(j-x)/(ex-x)+height)
        box(j,top,1,85-top,shade)
        let side=ey>y ? j<310 : j>310
        if(side)box(j,top,1,Math.min(85-top,Math.floor((near?7:4)+rnd()*3)),sun)
      }
    }
  }
  ridge([[0,37],[193,47],[220,39],[250,64],[276,48],[303,73],[319,65],[324,68],[357,39],[381,65],[450,35],[462,51]],'#8857be','#fc99b7',false,2.5)
  ridge([[0,56],[182,36],[208,48],[218,45],[236,64],[244,63],[261,71],[270,66],[288,76],[309,79],[335,71],[344,62],[353,66],[383,45],[404,52],[428,24],[462,56]],'#5137a2','#b671d6',true,1.6)
  ridge([[0,66],[191,48],[241,73],[258,70],[276,78],[290,82],[312,83],[332,80],[355,71],[367,74],[402,57],[426,53],[462,36]],'#392a89','#7449b7',false,1.6)
  const water=g.createLinearGradient(0,82,0,123)
  ;['#f795bf','#a667d7','#5866dc','#3162c3'].forEach((c,i)=>water.addColorStop(i/3,c))
  box(0,82,W,53,water)
  for(let j=0;j<500;j++){
    let y=rnd()*48+82,x=rnd()*W
    box(x,y,1+rnd()*9,1,rnd()>.5?'#fed0e54d':'#4d3eaf66')
  }
  for(let i=0;i<120;i++){
    let y=rnd()*35+82,x=311+(rnd()-.5)*(18+y-82)
    box(x-3,y,2+rnd()*8,1,y>99?'#ff93bf':'#ffdea4')
  }
  function pine(x,y,h,c,lit){
    box(x-1,y-h,2,h+1,c)
    for(let j=0;j<5;j++){
      let w=Math.round(h*(.09+j*.027)),a=Math.round(y-h+j*h*.14)
      for(let t=0;t<w;t++){
        let r=Math.floor(.73*t)
        box(x-r,a+t,2*r+1,Math.ceil(h*.048),c)
        if(lit)dot(x-r,a+t,lit)
      }
    }
  }
  for(let x=150;x<290;x++){
    let y=86-(290-x)*.17 + Math.sin(x/12)*2
    box(x,y,1,88-y,'#2b2271')
    if(rnd()<.28)pine(x,y,(290-x)*rnd()*.14+4,'#2b2271')
  }
  for(let x=329;x<W;x++){
    let y=88-(x-329)*.18
    box(x,y,1,89-y,'#302473')
    if(rnd()<.33)pine(x,y,rnd()*(x-329)*.18+4,'#302473')
  }
  for(let [x,y,h] of [[245,108,23],[228,104,35],[201,95,37],[268,109,19],[348,102,32],[439,112,77],[453,108,87],[425,98,42],[334,110,20],[233,121,49]]){
    pine(x,y,h,'#1b1959','#6043a6')
  }
  function earth(x){return Math.round(114+5*Math.cos(x/23)-13*Math.exp(-(((x-395)/53)**2))+1.65*Math.cos(x/6))}
  for(let x=0;x<W;x++){
    let y=earth(x),d=rnd()*3
    box(x,y,1,H-y,'#181449');box(x,y-d,1,7+d,'#463190');box(x,y-d,1,3,'#8353bc')
    if(rnd()<.49)box(x,y-d,1,2,'#f28db5')
    if(rnd()<.4)box(x,y+9+rnd()*13,2,2,'#463484')
  }
  // 复古电脑，带荧光光标与小键盘
  const line='#191543',mid='#9a72cf',light='#ffe1be',shadow='#674397'
  function bezel(x,y,w,h,r,c){box(x+r,y,w-2*r,h,c);box(x,y+r,w,h-r*2,c);box(x+1,y+1,w-2,h-2,c)}
  function crt(x,y,w,h,r,c){bezel(x,y,w,h,r,line);bezel(x+2,y+2,w-4,h-4,r-1,c)}
  box(355,101,69,4,line)
  crt(366,87,46,13,3,mid)
  crt(354,40,64,54,4,shadow)
  box(361,42,52,5,'#be8de2')
  crt(354,40,54,54,4,mid)
  bezel(356,42,48,48,3,light)
  box(357,43,44,2,'#fff8dd');box(356,45,2,41,'#fff8dd');box(357,87,46,3,'#ffb48e')
  for(let i=0;i<6;i++)box(410,55+i*3,5,2,line)
  bezel(360,47,41,34,3,shadow)
  bezel(361,48,39,32,3,line)
  bezel(363,50,35,28,3,'#193255')
  for(let i=0;i<12;i++)box(364,51+2*i,33,1,'#203961')
  box(364,51,9,1,'#5087a1');box(364,52,1,3,'#5087a1')
  for(let j=0;j<6;j++){
    box(370+j,58+j,3,2,'#76ffdf');box(375-j,64+j,3,2,'#76ffdf')
  }
  box(382,67,9,3,'#76ffdf');box(394,83,5,3,line);box(395,83,3,2,'#28c997')
  box(362,83,13,2,'#c2819f')
  crt(350,95,48,10,2,light)
  for(let j=0;j<2;j++)for(let k=0;k<10;k++)box(353+k*4+j,97+3*j,3,2,shadow)
  box(400,98,10,6,line);bezel(401,98,8,4,1,light)
  // 坐在键盘旁的小猫
  box(328,100,17,7,line);box(332,91,11,13,line)
  box(330,85,16,12,line);box(331,81,3,6,line);box(343,81,3,6,line)
  box(334,83,2,4,line);box(341,83,2,4,line)
  box(331,90,2,2,'#ffd78e');box(339,90,2,2,'#ffd78e')
  box(334,94,3,1,'#ffbac2');box(327,103,6,4,line);box(324,101,5,4,line);box(322,98,4,4,line)
  ;[[337,73],[341,73],[338,74],[339,75],[340,74]].forEach(([x,y])=>box(x,y,3,3,'#ff75a5'))
  for(let i=0;i<145;i++){
    let x=Math.floor(188+rnd()*274),y=Math.floor(earth(x)+rnd()*20),h=2+Math.floor(rnd()*6)
    if(x>319&&x<422&&y<116)continue
    box(x,y-h,1,h,'#35afb4');box(x+1,y-3,2,1,'#61e2b3')
    if(rnd()<.52){
      const petals=['#ff668f','#f3b4ff','#ffe47a','#9e89ff'][Math.floor(rnd()*4)]
      star(x,y-h,petals,1);dot(x,y-h,'#fff6a2')
    }
  }
  for(let [x,y] of [[280,61],[315,96],[256,91],[433,68],[349,33],[205,75]])star(x,y,'#fff9bc',1)
  return canvas
}
