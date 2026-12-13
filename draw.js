
const shade=(hex,k)=>'rgb('+hex.slice(1).match(/../g).map(x=>Math.round(k>1?255-(255-parseInt(x,16))*(2-k):parseInt(x,16)*k)).join(',')+')'
export function paint(canvas,model,x,y,zoom){
let w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,Math.max(1.5,devicePixelRatio))
canvas.width=w*d;canvas.height=h*d
let ctx=canvas.getContext('2d'),small=matchMedia('(max-width:800px)').matches
let k=Math.min(w*(small?.72:.74)/model.width,(h-(small?80:185))*.89/model.height,7.7)*zoom*d
let a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),e=Math.sin(y),cx=w*d/2,cy=(h/2-(small?0:14))*d
let front=a*c>0
let layers=model.parts.map(p=>{
let path=new Path2D()
for(let pts of p.paths){pts.forEach(([u,v],i)=>{v-=model.cy;path[i?'lineTo':'moveTo'](u*c*k,(-a*v+b*e*u)*k)});path.closePath()}
return {...p,path}})
if(!front)layers.reverse()
for(let {path,color,z,h:depth,title} of layers){
let bottom=front?z:z+depth,top=front?z+depth:z
function move(z){ctx.setTransform(1,0,0,1,cx+e*k*(z-model.z/2),cy-b*c*k*(z-model.z/2))}
move(bottom)
ctx.save()
let first=path===layers[0].path
ctx.shadowColor=first?'#201b4260':'#461a2090'
ctx.shadowBlur=(first?2.8:.56)*k
ctx.shadowOffsetY=(first?2.6:.45)*k
ctx.shadowOffsetX=(first?1.4:.18)*k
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
