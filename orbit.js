// 头像共享一套球面坐标。投影每帧更新，平面模式下用户拖动的位置独立保留。
const orbit=(()=>{
 const canvas=document.getElementById('orbits'), pen=canvas.getContext('2d')
 const TAU=2*Math.PI, d=.34, lens=Math.sqrt(1-d*d)
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
 const angle=x=>Math.atan2(Math.sin(x),Math.cos(x))
 let yaw=0,pitch=0,rx=590,ry=309,zoomLevel=1,offsetX=0,offsetY=0
 let running=0,spin=false,inFlight=false,ratio=1,active=true
 const startPositions={
  eleven:[0,0],mike:[-.31,-.59],hopper:[.28,-.61],
  nancy:[-.705,-.57],joyce:[.68,-.57],
  steve:[-.963,.018],dustin:[-.49,.02],will:[.49,-.02],jonathan:[.963,.025],
  robin:[-.74,.575],lucas:[-.31,.622],max:[.238,.625],vecna:[.72,.548],
  kali:[-.017,-.986],erica:[-.017,.985]
 }
 // 由首屏的屏幕位置反求球面交点，背面人物按经纬度分层。
 function ray(u,v){
  const r2=u*u+v*v,z=(r2*d+lens*lens*Math.sqrt(1-r2))/(lens*lens+r2*d*d)
  return [u*(1-d*z)/lens,v*(1-d*z)/lens,z]
 }
 function polar(a,b){return [Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)]}
 const back={
  barb:[-102,-24],karen:[-127,-42],holly:[-173,-60],murray:[122,-42],bob:[100,-31],
  suzie:[-123,5],brenner:[116,17],alexei:[155,-11],sullivan:[95,9],
  billy:[132,54],eddie:[-164,21],vickie:[-87,31],chrissy:[-105,65],
  derek:[-153,-18],kay:[168,37],akers:[133,23]
 }
 const vectors={}
 for(const [key,p] of Object.entries(startPositions))vectors[key]=ray(...p)
 for(const [key,[a,b]] of Object.entries(back))vectors[key]=polar(a*TAU/360,b*TAU/360)
 const lines=[]
 const dust=Array.from({length:460},(_,i)=>polar(i*2.39996,Math.asin((i+.5)/230-1)))
 for(let i=0;i<9;i++)lines.push(Array.from({length:97},(_,j)=>polar(i*Math.PI/9,j*TAU/96)))
 for(let i=-3;i<=3;i++)lines.push(Array.from({length:121},(_,j)=>polar(j*TAU/120,i*Math.PI/9)))
 let cy,sy,cp,sp
 function project([x,y,z]){
  const xx=x*cy+z*sy,zz=z*cy-x*sy,Z=zz*cp+y*sp
  const q=lens/(1-d*Z)
  return {x:xx*q*rx,y:(y*cp-zz*sp)*q*ry,z:Z}
 }
 function light(){
  const c=pen
  c.setTransform(1,0,0,1,0,0)
  c.clearRect(0,0,canvas.width,canvas.height)
  const k=cam.k*ratio
  c.setTransform(k,0,0,k,cam.x*ratio,cam.y*ratio)
  c.save()
  c.scale(rx,ry)
  const g=c.createRadialGradient(0,0,0,0,0,1.16)
  for(const [p,col] of [[0,'#38122560'],[.3,'#120e1e66'],[.7,'#08101e8e'],[.82,'#0f1c3288'],[.856,'#4f729d33'],[.863,'#e6f5ff40'],[.87,'#17355832'],[1,'#0b132400']])g.addColorStop(p,col)
  c.fillStyle=g;c.fillRect(-1.16,-1.16,2.32,2.32)
  c.restore()
  const side=c.createLinearGradient(-rx,0,rx,0)
  side.addColorStop(0,'#45bcff');side.addColorStop(.36,'#9acfff');side.addColorStop(.64,'#ffaba5');side.addColorStop(1,'#ff393d')
  c.strokeStyle=side;c.fillStyle=side
  c.globalCompositeOperation='lighter'
  for(const [w,alpha] of [[32,.018],[15,.035],[5,.08],[1,.42]]){
   c.lineWidth=w;c.globalAlpha=alpha
   c.beginPath();c.ellipse(0,0,rx,ry,0,0,TAU);c.stroke()
  }
  for(const v of dust){
   const p=project(v)
   const size=.8+1.3*(p.z+1)*.5
   c.globalAlpha=.08+.26*(p.z+1)*.5
   c.fillRect(p.x,p.y,size,size)
  }
  for(const line of lines){
   c.beginPath()
   for(const v of line){const p=project(v);c.lineTo(p.x,p.y)}
   c.globalAlpha=.15;c.lineWidth=.85;c.stroke()
  }
  // 两个倾斜大圆向外延伸，星点随视角发生视差。
  for(const [j,tilt] of [-.21,.17].entries()){
   const points=[]
   for(let i=0;i<=240;i++){
    const a=i*TAU/240
    const X=Math.cos(a),Z=Math.sin(a),Y=Math.sin(a)*(.19+j*.14)
    const f=(1.095+j*.04)/(1-.23*Z)
    points.push([(X*Math.cos(tilt)-Y*Math.sin(tilt))*f*rx,(X*Math.sin(tilt)+Y*Math.cos(tilt))*f*ry])
   }
   c.beginPath()
   for(const pt of points)c.lineTo(...pt)
   c.globalAlpha=.38-j*.16;c.lineWidth=1;c.setLineDash(j?[2,5]:[]);c.stroke();c.setLineDash([])
   for(let n=0;n<11;n++){
    const t=Math.round(240*(n/11-yaw/TAU+j*.03))
    const [x,y]=points[(t%240+240)%240]
    for(const r of [9,4,1.6]){
     c.globalAlpha=r===9?.04:r===4?.2:.9;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
    }
   }
  }
  c.globalAlpha=1;c.globalCompositeOperation='source-over'
 }
 function render(){
  if(!active||!width)return
  cy=Math.cos(yaw);sy=Math.sin(yaw);cp=Math.cos(pitch);sp=Math.sin(pitch)
  cam={x:width/2+offsetX,y:height/2-14*base+offsetY,k:zoomLevel*base}
  draw()
  light()
  for(const p of cast){
   const q=project(vectors[p.id])
   p.view=q
   q.scale=(.59+.23*q.z+.29*q.z*q.z)*(q.z<0?.77:1)
   if(p.id==='eleven')q.scale*=.96-.24*(1-q.z)
   q.r=q.scale*p.size*.5
  }
  const near=[]
  for(const p of [...cast].sort((a,b)=>b.view.z-a.view.z)){
   const q=p.view,n=p.node
   const overlap=near.some(o=>Math.hypot(o.x-q.x,o.y-q.y)<(q.r+o.r)*.95)
   q.fade=overlap ? .025 : q.z<0 ? .08+.13*(q.z+1) : .38+.62*Math.min(1,q.z*1.58)
   const nameFits=!near.some(o=>Math.abs(o.x-q.x)<o.r+45*q.scale&&Math.abs(o.y-q.y-q.r-16*q.scale)<o.r+16)
   if(!overlap&&q.z>-.15)near.push(q)
   n.style.transform='translate(-50%,-50%) translate('+q.x+'px,'+q.y+'px) scale('+q.scale+')'
   n.style.zIndex=Math.round(150+100*q.z)
   n.style.setProperty('--depth',q.fade)
   n.style.pointerEvents=overlap?'none':'auto'
   q.name=q.z>=.17&&nameFits&&!overlap
   n.classList.toggle('distant',!q.name)
   n.classList.toggle('far',q.z<0)
  }
  for(const e of edges){
   const a=byId[e.a].view,b=byId[e.b].view
   const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1
   const depth=Math.min(a.z,b.z)
   const bend=clamp(e.bend*.75,-L*.235,L*.235)
   // 控制点取两人空间弦线的中点，沿径向向球外凸出。
   const bulge=1+Math.min(.21,(dx*dx/rx/rx+dy*dy/ry/ry)*.14)
   const cx=(a.x+b.x)*bulge/2-bend*dy/L,cy=(a.y+b.y)*bulge/2+bend*dx/L
   const path='M'+a.x+' '+a.y+'Q'+cx+' '+cy+' '+b.x+' '+b.y
   e.wire.setAttribute('d',path);e.hit.setAttribute('d',path)
   e.controlX=cx;e.controlY=cy
   tagPoint(e,.5)
   e.depth=depth
  }
  styleEdges()
 }
 function tagPoint(e,t){
  const a=byId[e.a].view,b=byId[e.b].view,s=1-t
  e.tx=s*s*a.x+2*s*t*e.controlX+t*t*b.x
  e.ty=s*s*a.y+2*s*t*e.controlY+t*t*b.y
 }
 function styleEdges(){
  const badges=[]
  for(const e of edges){
   if(e.depth===undefined)continue
   const boost=e.direct||e===selection
   const a=byId[e.a].view,b=byId[e.b].view
   const visible=e.depth>.05&&Math.min(a.fade,b.fade)>.2
   const outer=!core.has(e.a)||!core.has(e.b)
   e.wire.style.opacity=e.muted ? .035 : boost ? (visible?1:.48) : !visible ? .076 : e.tag ? .97 : (e.main||outer) ? .61 : .17
   e.hit.style.pointerEvents=e.muted||(!visible&&!boost)||inFlight?'none':'stroke'
   const show=!e.muted&&visible&&(boost||e.tag||outer)&&!inFlight
   let room=false
   if(show){
    for(const t of [e.tag||.5,.5,.45,.55,.39,.61,.33,.67]){
     tagPoint(e,t)
     if(!nearTag(e,badges)){room=true;break}
    }
   }
   e.badge.hidden=!room
   if(room){place(e.badge,e.tx,e.ty);badges.push(e)}
  }
 }
 function nearTag(e,badges){
  const half=14+label(e).length*7+(['love','enemy'].includes(e.type)?9:0)
  return cast.some(({view:p})=>{
   if(p.fade<.38)return false
   const dx=Math.abs(p.x-e.tx),dy=e.ty-p.y
   if(Math.hypot(Math.max(0,dx-half),Math.max(0,Math.abs(dy)-14))<p.r+4)return true
   return p.name&&dy>p.r-6&&dy<p.r+51*p.scale+11&&dx<half+(mobile()?34:62)*p.scale
  })||badges.some(f=>Math.abs(f.tx-e.tx)<half+48&&Math.abs(f.ty-e.ty)<30)
 }
 function stop(){
  cancelAnimationFrame(running);cancelAnimationFrame(tween)
  spin=false;inFlight=false
  $('#spin').setAttribute('aria-pressed','false')
  $('#spin').title='自动旋转'
  stage.classList.remove('turning')
 }
 function move(a,b,k=zoomLevel,x=offsetX,y=offsetY,ms=640){
  stop()
  const da=angle(a-yaw),t0=performance.now()
  const from=[yaw,pitch,zoomLevel,offsetX,offsetY]
  if(!motion.checked)ms=0
  function frame(t){
   const f=ms?clamp((t-t0)/ms,0,1):1
   const ease=1-(1-f)**3
   const mix=(n,to)=>from[n]+(to-from[n])*ease
   yaw=from[0]+da*ease;pitch=mix(1,b);zoomLevel=mix(2,k);offsetX=mix(3,x);offsetY=mix(4,y)
   inFlight=f<1
   stage.classList.toggle('turning',inFlight)
   render()
   if(inFlight)running=requestAnimationFrame(frame)
  }
  frame(t0)
 }
 function reset(animate=true){move(0,0,1,0,0,animate?760:0)}
 function resize(){
  ratio=Math.min(devicePixelRatio,2)
  canvas.width=width*ratio;canvas.height=height*ratio
  base=Math.min(height/805,width/690,1.55)
  rx=clamp((width/base-106)/2,292,570)
  ry=clamp(height/base*.39,279,445)
  stop();offsetX=offsetY=0
  if(selection)focus(selection,false)
  else render()
 }
 function focus(p,animate=true){
  let v=vectors[p.id],fitScale=1
  const w=width-(mobile()?0:detail.offsetWidth+32)
  const h=mobile()?Math.min(height,innerHeight-detail.offsetHeight-stage.offsetTop):height
  if(p.a){
   v=vectors[p.a].map((n,i)=>n+vectors[p.b][i])
   fitScale=Math.min(1,w/(2*rx+162)/base,h/(2*ry+156)/base)
  }
  const a=-Math.atan2(v[0],v[2]),b=Math.atan2(v[1],Math.hypot(v[0],v[2]))
  move(a,b,p.a?fitScale:Math.min(1.12,h/(270*base)),(w-width)/2,(h-height)/2-8,animate?720:0)
 }
 function zoom(f,smooth=false){
  move(yaw,pitch,clamp(zoomLevel*f,.54,2.35),offsetX,offsetY,smooth?260:0)
 }
 function turn(dx,dy){
  yaw+=dx;pitch=clamp(pitch+dy,-Math.PI*.5,Math.PI*.5);render()
 }
 function coast(vx,vy){
  if(!motion.checked||Math.hypot(vx,vy)<.00045)return
  stop()
  let last=performance.now()
  inFlight=true;stage.classList.add('turning')
  function glide(t){
   const dt=clamp(t-last,0,45);last=t
   const decay=Math.exp(-dt/112)
   vx*=decay;vy*=decay
   if(Math.hypot(vx,vy)<.00015){stop();render();return}
   turn(vx*dt,vy*dt)
   running=requestAnimationFrame(glide)
  }
  running=requestAnimationFrame(glide)
 }
 function rotate(){
  if(spin){stop();render();return}
  if(selection)clear()
  stop();spin=true;offsetX=offsetY=0;hover='';highlight();stage.classList.add('turning')
  $('#spin').setAttribute('aria-pressed','true')
  $('#spin').title='停止旋转'
  let last=performance.now()
  function loop(t){
   turn(Math.min(50,t-last)*.00016,0);last=t;running=requestAnimationFrame(loop)
  }
  running=requestAnimationFrame(loop)
 }
 function mode(value){
  if(value===active)return
  stop();active=value;selection=null;filter='';hover='';detail.hidden=true
  document.body.classList.toggle('space',active)
  $('#spatial').setAttribute('aria-pressed',active)
  $('#flat').setAttribute('aria-pressed',!active)
  $('#spin').hidden=!active
  $('#gesture').textContent=active?'拖动旋转':'拖动探索'
  stage.setAttribute('aria-label','霍金斯人物关系图。拖动'+(active?'旋转':'平移')+'，滚轮或双指缩放。')
  build();window.onresize()
 }
 function init(){
  document.body.classList.add('space')
  $('#spatial').onclick=()=>mode(true)
  $('#flat').onclick=()=>mode(false)
  $('#spin').onclick=rotate
  yaw=-.56;pitch=-.18;zoomLevel=.78
 }
 return {get on(){return active},get busy(){return inFlight||spin},get pitch(){return pitch},get yaw(){return yaw},
  init,render,styleEdges,focus,reset,stop,turn,zoom,resize,coast,
  intro:()=>move(0,0,1,0,0,1450),
  fit:()=>move(yaw,pitch,zoomLevel<.9?1:.77,0,0),
  recenter:()=>move(yaw,pitch,1,0,0,420)}
})()
