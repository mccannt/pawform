
const shade=(hex,k)=>'rgb('+hex.slice(1).match(/../g).map(x=>Math.round(k>1?255-(255-parseInt(x,16))*(2-k):parseInt(x,16)*k)).join(',')+')'
export function paint(canvas,model,x,y,zoom,showBed,closeUp){
let w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,Math.max(1.5,devicePixelRatio))
canvas.width=w*d;canvas.height=h*d
let ctx=canvas.getContext('2d'),small=matchMedia('(max-width:800px)').matches
let k=Math.min(w*(small?.72:.74)/model.width,(h-(small?80:185))*.89/model.height,7.7)*zoom*d
let a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),e=Math.sin(y),cx=w*d/2,cy=(h/2-(small?0:14))*d
// The plate and the backing share a single orthographic transform at z = 0.
const front=a*c>0
if(!closeUp&&model.bed){
  const W=Math.max(model.bed.width,model.width),H=Math.max(model.bed.depth,model.height)
  const projectedHeight=Math.abs(a)*H+Math.abs(b*e)*W
  k=Math.min((w-(small?54:100))/W,
    Math.max(45,h-(small?134:228))/Math.max(H,projectedHeight))*d*zoom
  cy=(h/2-(small?-6:16))*d
}
const plane=new DOMMatrix([c,b*e,0,a,0,0])
function origin(z){
  return [cx+e*k*(z-model.z/2),cy-b*c*k*(z-model.z/2)]
}
if(showBed&&model.bed){
  const {width,depth}=model.bed
  const dark=document.documentElement.classList.contains('dark')
  const W=width*k,H=depth*k
  ctx.save()
  ctx.translate(...origin(0))
  const point=(u,v)=>[plane.a*u,plane.b*u+plane.d*v]
  const corners=[point(-W/2,-H/2),point(W/2,-H/2),point(W/2,H/2),point(-W/2,H/2)]
  ctx.beginPath()
  corners.forEach(([u,v],i)=>i?ctx.lineTo(u,v):ctx.moveTo(u,v))
  ctx.closePath()
  ctx.fillStyle=dark?'#222536':'#fdfdff'
  ctx.fill()
  ctx.strokeStyle=model.bedError?'#ef7047':(dark?'#9189c8':'#9694be')
  ctx.lineWidth=1.4*d
  ctx.stroke()
  const step=k/d<.45?50:10
  for(let major of [false,true]){
    ctx.beginPath()
    const interval=step*(major?5:1)
    if(Math.abs(c)*interval*k>3*d)
      for(let u=step;u<width;u+=step)if((u%(step*5)===0)===major){
        ctx.moveTo(...point(u*k-W/2,-H/2));ctx.lineTo(...point(u*k-W/2,H/2))
      }
    if(Math.abs(a*c)*interval*k>3*d)
      for(let v=step;v<depth;v+=step)if((v%(step*5)===0)===major){
        ctx.moveTo(...point(-W/2,H/2-v*k));ctx.lineTo(...point(W/2,H/2-v*k))
      }
    ctx.strokeStyle=dark?(major?'#474e67':'#32374c'):(major?'#cdd1e6':'#e7e9f4')
    ctx.lineWidth=d*(major?1:.75)
    ctx.stroke()
  }
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillStyle=dark?'#cbc9e9':'#545575'
  ctx.font='800 '+(small?11:13)*d+'px Nunito, sans-serif'
  function label([x1,y1],[x2,y2],mm){
    const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)
    if(len<65*d||Math.abs(a*c)<.12)return
    const pad=(front?1:-1)*14*d/len
    ctx.save()
    ctx.translate((x1+x2)/2+dy*pad,(y1+y2)/2-dx*pad)
    ctx.rotate(Math.atan2(dy,dx)+(dx<0?Math.PI:0))
    ctx.fillText(mm+' mm',0,0)
    ctx.restore()
  }
  label(corners[0],corners[1],width)
  label(corners[3],corners[0],depth)
  ctx.restore()
}
let layers=model.parts.map(p=>{
let path=new Path2D()
for(let pts of p.paths){pts.forEach(([u,v],i)=>{v-=model.cy;path[i?'lineTo':'moveTo'](u*plane.a*k,(-plane.d*v+plane.b*u)*k)});path.closePath()}
return {...p,path}})
if(!front)layers.reverse()
for(let {path,color,z,h:depth,title} of layers){
let bottom=front?z:z+depth,top=front?z+depth:z
function move(z){ctx.setTransform(1,0,0,1,...origin(z))}
move(bottom)
ctx.save()
let first=path===layers[0].path
ctx.shadowColor=first?'#201b4240':'#461a2090'
ctx.shadowBlur=(first?1.3:.56)*k
ctx.shadowOffsetY=(first?.65:.45)*k
ctx.shadowOffsetX=(first?.35:.18)*k
ctx.fillStyle=shade(color,.76);ctx.fill(path);ctx.restore()
let n=Math.ceil(k*depth*1.8)
for(let i=0;i<=n;i++){
move(bottom+(top-bottom)*i/n)
ctx.fillStyle=shade(color,.70+.14*i/n+(i%3==0?.025:0));ctx.fill(path)
}
ctx.save();ctx.clip(path)
let g=ctx.createLinearGradient(-30*k,-42*k,24*k,40*k)
g.addColorStop(0,shade(color,1.17));g.addColorStop(.45,color);g.addColorStop(1,shade(color,.963));ctx.fillStyle=g;ctx.fill(path)
ctx.lineJoin='round';ctx.lineWidth=k*.46;ctx.strokeStyle='#ffffff85';ctx.stroke(path)
ctx.translate(.08*k,.16*k);ctx.strokeStyle='#ffffff38';ctx.lineWidth=k*.21;ctx.stroke(path)
ctx.beginPath()
for(let q=-120*k;q<120*k;q+=Math.max(1.6,.24*k)){ctx.moveTo(q,-60*k);ctx.lineTo(q+60*k,60*k)}
ctx.lineWidth=.65;ctx.strokeStyle='#3919320c';ctx.stroke()
ctx.restore()
}}
