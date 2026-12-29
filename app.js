const $=s=>document.querySelector(s)
const icons={
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 film:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 4v16M18 4v16M2 9h4m12 0h4M2 15h4m12 0h4"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4.5 2.6c-1.3.7-1.5 1.2-1.5 2.4M12 17h.01"/>',
 drag:'<path d="M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3"/>',
 mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
 cursor:'<path d="m4 3 16 7-7 3-3 7zM14 14l7 7"/>',
 minus:'<path d="M5 12h14"/>', plus:'<path d="M5 12h14M12 5v14"/>',
 fit:'<path d="M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5"/><circle cx="12" cy="12" r="3"/>',
 center:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
 full:'<path d="M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5M3 3l6 6m6 6 6 6M3 21l6-6m6-6 6-6"/>',
 close:'<path d="M5 5l14 14M5 19 19 5"/>',right:'<path d="m9 6 6 6-6 6"/>',
 love:'<path fill="currentColor" d="M12 21 3 12a5.6 5.6 0 1 1 9-7 5.6 5.6 0 1 1 9 7Z"/>',
 enemy:'<path d="m14 2-11 12h8l-1 8 11-13h-8z" fill="currentColor"/>'
}
function icon(name,size=18){return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" stroke-width="1.7" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`}
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i,el.id==='about'?23:el.closest('.guide')||el.dataset.i==='down'?16:18))
const stage=$('#stage'), world=$('#world'),detail=$('#detail'),search=$('#search'),info=$('#info')
const byId=Object.fromEntries(people.map(p=>[p.id,p]))
const initial=people.map(p=>[p.x,p.y])
const core=new Set(people.slice(0,13).map(p=>p.id))
const rim={eleven:'#ff3238',vecna:'#ff3b35',mike:'#ff96b1',hopper:'#f5be74',joyce:'#f5be74',nancy:'#ecc998',jonathan:'#efc889',robin:'#65d4bd',max:'#73cffc',sullivan:'#f35858',brenner:'#f35858',kay:'#f35858',akers:'#f35858'}
let season=4,filter='',selection=null,hover='',cast=[],edges=[],base=1,width,height,cam={x:0,y:0,k:1},tween=0
const mobile=()=>innerWidth<=760
const color=e=>types[e.type][1]
const label=e=>season===5&&e.endLabel||e.label
const other=(e,id)=>byId[e.a===id?e.b:e.a]
const includes=(e,id)=>e.a===id||e.b===id
function face(p){
 return `<span class="face"><img alt="" draggable="false" src="assets/${p.id}.jpg" style="width:${32000/p.crop}%;left:${50-p.cx*100/p.crop}%;top:${50-p.cy*100/p.crop}%;filter:brightness(${p.light}) saturate(.92)"></span>`
}
function draw(){
 world.classList.toggle('overview',cam.k<base*.77)
 world.style.transform=`translate(${cam.x}px,${cam.y}px) scale(${cam.k})`
 $('#ratio').textContent=Math.round(cam.k/base*100)+'%'
}
function go(x,y,k,animate=true){
 cancelAnimationFrame(tween)
 const start={...cam},t0=performance.now()
 function frame(t){
  const f=animate && $('#motion').checked?1-Math.pow(1-Math.min(1,(t-t0)/370),3):1
  cam={x:start.x+(x-start.x)*f,y:start.y+(y-start.y)*f,k:start.k+(k-start.k)*f}
  draw()
  if(f<1)tween=requestAnimationFrame(frame)
 }
 frame(t0)
}
function reset(animate=true){go(width/2+(width<500?8:0),height/2-24*base,base,animate)}
// 横屏用多出的宽度拉开角色间距，用户自行排布后保留拖动的位置。
function layout(){
 const sx=mobile()?1:Math.min(1.65,Math.max(1,width/(1390*base)))
 const sy=mobile()?1:Math.min(1.4,Math.max(1,height/(735*base)))
 people.forEach((p,i)=>{
  const [x,y]=initial[i]
  p.x=x*sx
  p.y=y*sy
  if(width<500 && (p.id==='dustin'||p.id==='will'))p.x=Math.sign(x)*359
 })
 position()
 highlight()
}
function resize(){
 width=stage.clientWidth
 height=stage.clientHeight-parseFloat(getComputedStyle(document.body).getPropertyValue('--bottom'))
 if(orbit.on)return orbit.resize()
 base=Math.min(Math.max(width/1390,mobile()?Math.min(width/478,.87):.68),height/712,1.7)
 if(!moved)layout()
 if(selection)focusOn(selection,false)
 else reset(false)
}
function fit(nodes=cast){
 const xs=nodes.map(p=>p.x),ys=nodes.map(p=>p.y)
 const l=Math.min(...xs)-107,r=Math.max(...xs)+107,t=Math.min(...ys)-96,b=Math.max(...ys)+143
 return {x:(l+r)/2,y:(t+b)/2,k:Math.min(width/(r-l),height/(b-t))}
}
function panorama(){
 clear()
 if(orbit.on)return orbit.fit()
 const {x,y,k}=fit()
 if(Math.abs(cam.k-k)<.005)reset()
 else go(width/2-x*k,height/2-y*k,k)
}
function zoom(f,x=width/2,y=height/2,smooth=false){
 if(orbit.on)return orbit.zoom(f,smooth)
 const k=Math.max(fit().k*.78,Math.min(Math.max(base*2.8,1.6),cam.k*f))
 go(x+(cam.x-x)*k/cam.k,y+(cam.y-y)*k/cam.k,k,smooth)
}
function focusOn(obj,animate=true){
 if(orbit.on)return orbit.focus(obj,animate)
 const w=width-(mobile()?0:detail.offsetWidth+32),h=mobile()?Math.min(height,innerHeight-detail.offsetHeight-stage.offsetTop):height
 let x=obj.x,y=obj.y,k=Math.max(base,.94)
 if(obj.a){
  const a=byId[obj.a],b=byId[obj.b]
  x=(a.x+b.x)/2;y=(a.y+b.y)/2
  k=Math.min(k,w/(Math.abs(a.x-b.x)+175),h/(Math.abs(a.y-b.y)+248))
 }
 go(w/2-x*k,h/2-(y+24)*k,k,animate)
}
function build(){
 cast=people.filter(p=>p.season<=season)
 edges=ties.filter(e=>e.season<=season)
 $('#cast').replaceChildren();$('#links').replaceChildren();$('#tags').replaceChildren()
 for(const p of cast){
  const n=document.createElement('button')
  n.className='node'+(p.id==='eleven'?' hero':'')
  n.dataset.id=p.id
  n.setAttribute('aria-label','查看'+p.name+'的人物介绍')
  n.setAttribute('aria-controls','detail')
  n.style.cssText=`--c:${rim[p.id]||'#76caff'};--d:${p.size}px`
  n.innerHTML=face(p)+`<span class="title">${p.name}<span class="latin">${p.en}</span></span>`
  n.onclick=()=>select(p)
  n.onpointerenter=ev=>{if(!orbit.busy&&!selection&&!filter&&!drag&&ev.pointerType==='mouse'){hover=p.id;highlight()}}
  n.onpointerleave=()=>{if(hover&&!drag){hover='';highlight()}}
  n.onfocus=ev=>{if(n.matches(':focus-visible'))focusOn(p)}
  $('#cast').append(n);p.node=n
 }
 for(const e of edges){
  for(const name of ['wire','hit']){
   const path=document.createElementNS('http://www.w3.org/2000/svg','path')
   path.setAttribute('class',name)
   $('#links').append(path);e[name]=path
  }
  const c=color(e)
  e.wire.style.stroke=c
  if(e.type==='enemy')e.wire.style.strokeDasharray='7 5'
  const tag=document.createElement('button')
  tag.className='tag';tag.style.color=c
  tag.innerHTML=(icons[e.type]?icon(e.type,12):'')+label(e)
  tag.setAttribute('aria-label',byId[e.a].name+'和'+byId[e.b].name+'，'+label(e))
  tag.onclick=e.hit.onclick=()=>select(e)
  tag.onfocus=()=>{if(tag.matches(':focus-visible'))focusOn(e)}
  e.hit.onpointerenter=ev=>{if(!orbit.busy&&!drag&&ev.pointerType==='mouse'&&e.hit.style.pointerEvents!=='none'){e.wire.style.opacity='1';e.wire.style.strokeWidth='3';e.badge.hidden=false}}
  e.hit.onpointerleave=event=>{
   if(!tag.contains(event.relatedTarget))highlight()
  }
  tag.onpointerleave=()=>highlight()
  $('#tags').append(tag);e.badge=tag
 }
 position()
 highlight()
 $('#stats').textContent=`当前收录 ${cast.length} 位人物、${edges.length} 组关系，涵盖第 1 至 ${season} 季。`
}
function place(el,x,y){el.style.left=x+'px';el.style.top=y+'px'}
function position(){
 if(orbit.on)return orbit.render()
 for(const p of cast)place(p.node,p.x,p.y)
 for(const e of edges){
  const a=byId[e.a],b=byId[e.b],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1
  const bend=Math.sign(e.bend)*Math.min(Math.abs(e.bend),len*.55)
  const cx=(a.x+b.x)/2-bend*dy/len,cy=(a.y+b.y)/2+bend*dx/len
  const path=`M${a.x} ${a.y} Q${cx} ${cy} ${b.x} ${b.y}`
  e.wire.setAttribute('d',path);e.hit.setAttribute('d',path)
  const t=e.tag||.5,s=1-t
  e.tx=s*s*a.x+2*s*t*cx+t*t*b.x
  e.ty=s*s*a.y+2*s*t*cy+t*t*b.y
  place(e.badge,e.tx,e.ty)
 }
}
function highlight(){
 const focus=selection?.id||hover,pair=selection?.a
 const bright=new Set()
 const revealed=[]
 for(const e of edges){
  const direct=pair?e===selection:focus?includes(e,focus):filter?filter===e.type:false
  const muted=!!(pair||focus||filter)&&!direct
  const main=!!e.tag||edges.indexOf(e)<19
  e.main=main;e.direct=direct;e.muted=muted
  const peripheral=!core.has(e.a)||!core.has(e.b)
  e.wire.classList.toggle('outer',peripheral&&!muted&&!direct)
  if(direct){bright.add(e.a);bright.add(e.b)}
  e.wire.style.opacity=direct ? 1 : muted ? .045 : e.tag ? .99 : main ? .68 : peripheral ? .26 : .115
  e.wire.style.strokeWidth=direct?2.6:main?2:1.35
  e.hit.style.pointerEvents=muted?'none':'stroke'
  const blocked=!pair && (!e.tag||moved) && (cast.some(p=>Math.abs(p.x-e.tx)<p.size*.5+30 && Math.abs(p.y-e.ty+24)<p.size*.5+42)||revealed.some(f=>Math.abs(f.tx-e.tx)<84&&Math.abs(f.ty-e.ty)<32))
  e.badge.hidden=muted||(!e.tag&&!direct)||blocked
  if(!e.badge.hidden)revealed.push(e)
 }
 if(orbit.on)orbit.styleEdges()
 for(const p of cast){
  p.node.setAttribute('aria-expanded',String(selection===p))
  p.node.classList.toggle('faint',!!(pair||focus||filter)&&!bright.has(p.id)&&focus!==p.id)
  p.node.classList.toggle('active',selection===p||!!pair&&includes(selection,p.id))
 }
 document.querySelectorAll('#legend button').forEach(b=>{
  b.className=!filter?'':b.dataset.key===filter?'chosen':'off'
  b.setAttribute('aria-pressed',b.dataset.key===filter)
 })
}
function clear(){
 const refocus=orbit.on&&!!selection
 selection=null;hover='';detail.hidden=true;detail.replaceChildren();highlight()
 if(refocus)orbit.recenter()
}
function closePop(){
 $('#matches').hidden=true;$('.searchbox').classList.remove('open');$('#options').hidden=true
 $('#period').setAttribute('aria-expanded','false');search.blur()
}
function actorName(p){
 return p.id==='holly'&&season===5?'Nell Fisher（第五季）':p.actor
}
function select(obj){
 closePop();filter='';hover='';selection=obj
 detail.hidden=false
 let body=''
 if(obj.id){
  const rel=edges.filter(e=>includes(e,obj.id))
  const bio=obj.id==='holly'&&season===5
   ?'霍莉是南希和迈克的妹妹。她在学校里很难融入同学之间，便向一位只有自己看得见的朋友寻求安慰。被困在亨利的记忆里后，她遇见了麦克斯，两人一起寻找回家的路。'
   :obj.bio
  body=`<section class="dossier">
   <div class="profile">${face(obj)}<div><h2>${obj.name}</h2><span class="latin">${obj.en}</span>
   <div class="role">${obj.role}</div></div></div>
   <p class="bio">${bio}</p>
   <div class="credit"><span>扮演者</span>${actorName(obj)}</div>
  </section><h3>直接关系 · ${rel.length}</h3>`
  body+=rel.map(e=>{
   const p=other(e,obj.id)
   return `<div class="contact">
    <button class="portrait" data-person="${p.id}" title="查看${p.name}的人物介绍" aria-label="查看${p.name}的人物介绍">${face(p)}</button>
    <button class="row" data-edge="${edges.indexOf(e)}">${p.name}<em style="color:${color(e)}">${label(e)}</em>${icon('right',14)}</button>
   </div>`
  }).join('')
 }else{
  const person=id=>`<button data-person="${id}">${face(byId[id])}${byId[id].name}</button>`
  body=`<div class="pair" style="--c:${color(obj)}">${person(obj.a)}<strong>${label(obj)}</strong>${person(obj.b)}</div>
  <h3 style="color:${color(obj)}">${types[obj.type][0]}关系</h3><p>${obj.story}</p>`
  if(season===5&&obj.ending)body+=`<h3 class="end">第五季 · 终章</h3><p>${obj.ending}</p>`
 }
 detail.innerHTML=`<div class="top"><small>${obj.id?'人物介绍　/　CHARACTER FILE':'关系详情　/　CONNECTION'}</small><button class="icon" aria-label="关闭详情">${icon('close')}</button></div>${body}`
 detail.scrollTop=0
 detail.querySelector('.icon').onclick=clear
 detail.querySelectorAll('[data-edge]').forEach(b=>b.onclick=()=>select(edges[+b.dataset.edge]))
 detail.querySelectorAll('[data-person]').forEach(b=>b.onclick=()=>select(byId[b.dataset.person]))
 highlight();focusOn(obj)
}

let moved=false,drag=null,blockClick=false,pinch=null
const pointers=new Map()
function two(){
 const [a,b]=[...pointers.values()]
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)||1}
}
function point(e){return {x:e.clientX,y:e.clientY-stage.offsetTop}}
stage.onpointerdown=e=>{
 if(e.button!==0)return
 if(orbit.on){orbit.stop();orbit.styleEdges()}
 cancelAnimationFrame(tween)
 const pt=point(e)
 pointers.set(e.pointerId,pt)
 if(pointers.size===1){
  blockClick=false
  const p=byId[e.target.closest('.node')?.dataset.id]
  drag={...pt,p,sx:p?p.x:cam.x,sy:p?p.y:cam.y,last:e.timeStamp,vx:0,vy:0}
 }else{
  blockClick=true;drag=null;pinch=two();stage.setPointerCapture(e.pointerId)
 }
}
stage.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return
 const pt=point(e);pointers.set(e.pointerId,pt)
 if(pinch&&pointers.size>1){
  const next=two()
  if(!orbit.on){cam.x+=next.x-pinch.x;cam.y+=next.y-pinch.y}
  zoom(next.d/pinch.d,next.x,next.y);pinch=next
 }else if(drag){
  const dx=pt.x-drag.x,dy=pt.y-drag.y
  if(!blockClick&&Math.hypot(dx,dy)<(e.pointerType==='touch'?10:6))return
  if(!blockClick){
   stage.setPointerCapture(e.pointerId);stage.classList.add('drag')
   blockClick=true;hover='';highlight()
  }
  if(orbit.on){
   const sensitivity=3.4/Math.min(width,height,800)
   const rate=sensitivity/Math.max(12,e.timeStamp-drag.last)
   drag.vx=Math.max(-.003,Math.min(.003,dx*rate))
   drag.vy=Math.max(-.003,Math.min(.003,dy*rate))
   drag.last=e.timeStamp
   orbit.turn(dx*sensitivity,dy*sensitivity)
   drag.x=pt.x;drag.y=pt.y
  }else if(drag.p){
   moved=true;drag.p.x=drag.sx+dx/cam.k;drag.p.y=drag.sy+dy/cam.k
   position()
  }else{cam.x=drag.sx+dx;cam.y=drag.sy+dy;draw()}
 }
}
function release(e){
 pointers.delete(e.pointerId)
 if(pointers.size<2)pinch=null
 if(!pointers.size){
  if(orbit.on&&drag&&blockClick&&e.type==='pointerup'&&e.timeStamp-drag.last<85)orbit.coast(drag.vx,drag.vy)
  drag=null;stage.classList.remove('drag');if(blockClick)highlight()
 }
}
stage.onpointerup=stage.onpointercancel=release
stage.addEventListener('click',e=>{
 if(blockClick&&e.detail){e.stopPropagation();blockClick=false;return}
 if(!e.target.closest('.node,.tag,.hit')){filter='';clear()}
},true)
stage.addEventListener('wheel',e=>{
 e.preventDefault()
 const {x,y}=point(e)
 zoom(Math.exp(-Math.max(-180,Math.min(180,e.deltaY*(e.deltaMode?22:1)))*.00165),x,y)
},{passive:false})
for(const [key,[text,c]] of Object.entries(types)){
 const button=document.createElement('button')
 button.dataset.key=key;button.title='筛选'+text+'关系'
 button.innerHTML=`<span class="sample" style="--c:${c}"></span>${text}`
 button.onclick=()=>{
  filter=filter===key?'':key;clear()
  if(orbit.on)return orbit.recenter()
  if(filter){
   const nodes=cast.filter(p=>edges.some(e=>e.type===filter&&includes(e,p.id)))
   const {x,y,k}=fit(nodes)
   go(width/2-x*k,height/2-y*k,k)
  }else reset()
 }
 $('#legend').append(button)
}
$('#plus').onclick=()=>zoom(1.25,undefined,undefined,true)
$('#minus').onclick=()=>zoom(.8,undefined,undefined,true)
$('#fit').onclick=panorama
$('#ratio').onclick=()=>{clear();orbit.on?orbit.reset():reset()}
function home(){
 if(orbit.on){filter='';clear();orbit.reset();return}
 moved=false
 filter='';layout();clear();reset()
}
$('#home').onclick=home
$('#full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{ $('#full').hidden=true }
}
$('#period').onclick=()=>{
 const show=$('#options').hidden;closePop()
 $('#options').hidden=!show;$('#period').setAttribute('aria-expanded',show)
}
function updateSeason(value){
 season=value;filter='';selection=null;hover='';detail.hidden=true
 $('#period span').textContent='第 1–'+season+' 季'
 document.querySelectorAll('[data-season]').forEach(b=>b.classList.toggle('on',+b.dataset.season===season))
 search.value='';closePop();build()
 if(orbit.on&&width)orbit.recenter()
}
document.querySelectorAll('[data-season]').forEach(b=>b.onclick=()=>updateSeason(+b.dataset.season))
function results(){
 $('#options').hidden=true;$('#period').setAttribute('aria-expanded','false');$('#matches').hidden=false
 const norm=s=>s.toLowerCase().replace(/[\s·.]/g,'')
 const q=norm(search.value)
 const found=cast.filter(p=>[p.name,p.en,p.alias,actorName(p)].some(v=>norm(v).includes(q)))
 $('#matches').innerHTML=found.map(p=>`<button data-id="${p.id}">${face(p)}<span>${p.name}<small>${p.en}</small></span></button>`).join('')||'<p>当前季范围内未找到人物</p>'
 $('#matches').querySelectorAll('button').forEach(b=>b.onclick=()=>{search.value='';select(byId[b.dataset.id])})
}
function openSearch(){
 closePop();$('.searchbox').classList.add('open');search.focus();results()
}
$('#find').onclick=openSearch
search.onfocus=search.oninput=results
search.onkeydown=e=>{
 if(e.key==='Enter'&&!e.isComposing)$('#matches button')?.click()
 if(e.key==='ArrowDown'){e.preventDefault();$('#matches button')?.focus()}
}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.searchbox,.seasons'))closePop()})
$('#about').onclick=()=>info.showModal()
$('#closeInfo').onclick=()=>info.close()
info.onclick=e=>{if(e.target===info&&!info.matches(':hover'))info.close()}
document.addEventListener('keydown',e=>{
 if(info.open)return
 if(e.key==='Escape'){
  if(!$('#matches').hidden||!$('#options').hidden)closePop()
  else{filter='';clear()}
  return
 }
 if(document.activeElement===search||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.key==='/'){e.preventDefault();openSearch()}
 if(['+','='].includes(e.key))$('#plus').click()
 if(e.key==='-')$('#minus').click()
 if(e.key==='0')home()
 const d={ArrowLeft:[65,0],ArrowUp:[0,65],ArrowRight:[-65,0],ArrowDown:[0,-65]}[e.key]
 if(d&&!e.target.closest('#detail,.popup')){
  e.preventDefault()
  if(orbit.on){orbit.stop();orbit.turn(-d[0]/235,-d[1]/235)}
  else go(cam.x+d[0],cam.y+d[1],cam.k,false)
 }
})
// 环境层独立投影，图谱不随鼠标改变点击区域。
const air=$('#air'),ctx=air.getContext('2d'),sky=$('.sky'),motion=$('#motion')
let mx=0,my=0,px=0,py=0,anim=0,last=0
motion.checked=!matchMedia('(prefers-reduced-motion: reduce)').matches
const specks=Array.from({length:285},()=>({x:Math.random()*2-1,y:Math.random()*2-1,z:Math.random()*1.7+.36,seed:Math.random()*7}))
function atmosphere(t){
 if(motion.checked)anim=requestAnimationFrame(atmosphere)
 if(t-last<32&&t>0)return
 last=t
 const w=air.width,h=air.height
 px+=(mx-px)*.055;py+=(my-py)*.055
 sky.style.transform=motion.checked?`scale(1.035) translate(${-px*8}px,${-py*6}px)`:'scale(1.03)'
 ctx.clearRect(0,0,w,h)
 for(const s of specks){
  const depth=s.z
  const x=w*.5+(s.x*w*.84+Math.sin(t*.00027+s.seed)*23-px*23)/depth
  const y=h*.5+((s.y-t*.000021+1e3)%2-1)*h/depth-py*16/depth
  if(x<0||x>w||y<0||y>h)continue
  const r=Math.min(2.2,1.32/depth)
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2)
  ctx.fillStyle=s.seed<3.8?'#ff4935':'#d6e4ef'
  ctx.globalAlpha=.44+.24*Math.sin(t*.001+s.seed*3)
  ctx.fill()
 }
}
motion.onchange=()=>{cancelAnimationFrame(anim);mx=my=px=py=0;atmosphere(0)}
window.onpointermove=e=>{if(motion.checked){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1}}
window.onresize=()=>{air.width=innerWidth;air.height=innerHeight;motion.onchange();resize()}
orbit.init();updateSeason(4);window.onresize();orbit.intro()

