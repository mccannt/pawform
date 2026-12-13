import {bedSize} from './settings'
import init from 'manifold-3d'
import ot from 'opentype.js'
import {zipSync,strToU8} from 'fflate'
import wasmBinary from './node_modules/manifold-3d/manifold.wasm'
let C,M,garbage=[]
export async function start(){let m=await init({wasmBinary});m.setup();C=m.CrossSection;M=m.Manifold}
const own=x=>(garbage.push(x),x)
function clear(){garbage.forEach(o=>o.delete());garbage=[]}
export const font=b=>ot.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))
const area=p=>p.reduce((s,[x,y],i)=>{let [a,b]=p[(i+1)%p.length];return s+x*b-y*a},0)
const solid=p=>area(p)<0?p.reverse():p
const oval=(x,y,w,h=w,r=0)=>Array.from({length:108},(_,i)=>{let a=i*Math.PI/54,u=w*Math.cos(a),v=h*Math.sin(a);return [x+u*Math.cos(r)-v*Math.sin(r),y+v*Math.cos(r)+u*Math.sin(r)]})
function curves(cmd){
let paths=[],p=[],a,b
for(let {type,x,y,x1,y1,x2,y2} of cmd){
if(type=='M'){paths.push(p=[[x,y]])}
if(type=='L')p.push([x,y])
if(type=='Q'||type=='C'){
let n=Math.min(40,Math.max(type=="C"?18:5,Math.ceil(Math.hypot(a-x,b-y)/.55)))
for(let i=1;i<=n;i++){let t=i/n,s=1-t
p.push(type=='Q'?[s*s*a+2*s*t*x1+t*t*x,s*s*b+2*s*t*y1+t*t*y]:[s**3*a+3*s*s*t*x1+3*s*t*t*x2+t**3*x,s**3*b+3*s*s*t*y1+3*s*t*t*y2+t**3*y])}}
a=x;b=y
}return paths}
function bez(x,y,...parts){return solid(curves([{type:'M',x,y},...parts.map(([x1,y1,x2,y2,x,y])=>({type:'C',x1,y1,x2,y2,x,y}))])[0])}
function motif(kind,x,y,r){
let paths=[]
if(kind=='Heart')paths=[bez(0,-.95,[-2, .4,-.63,1.45,0,.55],[.63,1.45,2,.4,0,-.95])]
if(kind=='Star')paths=[Array.from({length:10},(_,i)=>{let a=Math.PI*i/5,d=i%2?.48:1;return [Math.sin(a)*d,Math.cos(a)*d]})]
return paths.map(p=>solid(p.map(([u,v])=>[x+r*u,y+r*v])))}
const cross=p=>own(new C(p)),off=(c,d)=>own(c.offset(d,'Round',2,48))
function flake(x,y,r,angle,stroke,double=false){
let paths=[]
for(let i=0;i<6;i++){
let a=angle+i*Math.PI/3
function line(u,v,U,V){
let d=Math.hypot(U-u,V-v),p=(V-v)*.04/d,q=(u-U)*.04/d
let map=([m,n])=>[x+m*Math.cos(a)-n*Math.sin(a),y+n*Math.cos(a)+m*Math.sin(a)]
paths.push(solid([[u+p,v+q],[U+p,V+q],[U-p,V-q],[u-p,v-q]].map(map)))}
line(0,0,0,r)
for(let t of double?[.22,.60]:[.54])for(let k of [-1,1])line(0,t*r,k*r*(double?.26:.24),r*(t+.15))
}
return off(cross(paths),stroke/2-.04)
}
export function design(s,f){
clear()
function shape(...args){return solid(bez(...args).map(([x,y])=>[(x-490)/8,(415-y)/8]))}
let pad=shape(490,373,[548,373,585,413,628,462],[671,510,721,520,718,627],[715,723,651,738,581,722],[545,714,516,705,490,705],[464,705,435,714,399,722],[329,738,265,723,262,627],[259,520,309,510,352,462],[395,413,432,373,490,373])
let inside=shape(391,125,[451,125,470,184,474,256],[477,314,447,370,395,360],[339,349,298,301,307,229],[313,182,350,125,391,125])
let outside=shape(241,266,[280,266,331,356,340,398],[349,439,300,483,256,483],[195,483,166,421,169,369],[171,322,207,266,241,266])
let mirror=p=>solid(p.map(([x,y])=>[-x,y]))
let pads=cross([pad,inside,mirror(inside),outside,mirror(outside)])
let edge=off(off(off(pads,5.2),1.6),-1.6)
let scale=s.width/(edge.bounds().max[0]-edge.bounds().min[0])
let base=edge
if(s.loop){
let r=s.hole/2/scale,R=r+2.6/scale,Y=Math.max(39.5,36+r)
let hole=cross([oval(0,Y,r)])
base=own(own(edge.add(cross([oval(0,Y,R),solid([[-9,29],[9,29],[R*.85,Y-1],[-R*.85,Y-1]])]))).subtract(hole))
edge=own(edge.subtract(hole))}
let rim=own(edge.subtract(pads))
if(s.style=='Snowflake'){
for(let [i,fl] of [flake(-34,10.8,9.8,-.105,1.32,true),flake(14,24,9,.14,1.85),flake(-2.4,3.5,13.3,-.19,1.55,true)].entries()){
rim=own(rim.add(own(fl.intersect(off(cross([outside,mirror(inside),pad].slice(i,i+1)),.4)))))}
}else if(s.style!='Ban')for(let [u,v] of [[-29,5],[-12,21],[12,21],[29,5]])rim=own(rim.add(cross(motif(s.style,u,v,6))))
base=own(base.scale(scale))
let parts=[],z=0
function put(title,c,color,h){
if(c.isEmpty())return
parts.push({title,paths:c.toPolygons(),color,z,h});z+=h}
put('Backing',base,s.base,s.thick)
put('Border and decorations',own(own(rim.simplify(.015)).scale(scale)),s.paw,s.raise)
z=s.thick
let ornaments=[]
if(s.heart)ornaments.push(...motif('Heart',0,-33,3.3))
let word=s.name.trim(),warn=''
if(word){
if([...word].some(ch=>!f.charToGlyphIndex(ch)))throw Error('This font lacks a character. Try another font.')
let paths=curves(f.getPath(word,0,0,30, {features:{liga:true,rlig:true}}).commands).filter(p=>p.length>2).map(p=>p.map(([x,y])=>[x,-y]))
if(!paths.length)throw Error('Choose a printable name.')
if(area(paths.reduce((a,b)=>Math.abs(area(a))>Math.abs(area(b))?a:b))<0)paths.forEach(p=>p.reverse())
let name=cross(paths),{min,max}=name.bounds(),w=max[0]-min[0],h=max[1]-min[1]
let size=s.size,k
function place(){
k=Math.min(47/w,(s.heart?13:16)/h)*size/100
return off(own(own(own(name.translate(-(min[0]+max[0])/2,-(min[1]+max[1])/2)).scale(k)).translate(0,(s.heart?-20:-22-(s.style=='Snowflake'?Math.max(0,size-125)*.06:0))+s.lift)),s.bold/scale)}
let text=place(),safe=off(own(cross([pad]).subtract(rim)),-1)
if(s.heart)safe=own(safe.subtract(off(cross(motif('Heart',0,-33,3.3)),.9)))
if(!own(text.subtract(safe)).isEmpty()){
let low=0,high=size
while(high-low>1){
size=Math.floor((low+high)/2)
if(own(place().subtract(safe)).isEmpty())low=size
else high=size
}
if(!low)throw Error('Reduce the lettering thickness or center it.')
size=low
text=place()
warn='Name fitted to '+size+'% to keep it inside the design.'
}
ornaments.push(...text.toPolygons())
if(h*k*scale<7||k*scale<.24)warn+=(warn?' ':'')+'Fine lettering. Check the strokes in your sliced preview.'}
if(ornaments.length)put('Details',own(own(cross(ornaments).simplify(.012)).scale(scale)),s.detail,s.top)
z=Math.max(z,s.thick+s.raise)
let {min,max}=base.bounds()
const bed=bedSize(s),height=max[1]-min[1]
const bedError=!bed?'Enter a bed width and depth from 1 to 5000 mm.':
  s.width>bed.width||height>bed.depth?'Ornament exceeds the bed. Reduce its width or choose a larger bed.':''
return {customPlate:s.bed==='custom',bed,bedError,parts,width:s.width,height,cy:(max[1]+min[1])/2,z,warn}}
function meshed(m){
if(m.status()!='NoError'||m.isEmpty())throw Error('Could not build this shape. Try a different font.')
let {vertProperties:v,triVerts:t}=m.getMesh()
return {v,t}}
export function output(model,stl){
if(model.bedError)throw Error(model.bedError)
const {width:W,depth:D}=model.bed
clear()
try{
let solids=model.parts.map(p=>own(own(cross(p.paths).extrude(p.h)).translate(0,0,p.z)))
if(stl){
let body=own(M.union(solids)),{v,t}=meshed(body)
let data=new Uint8Array(84+t.length/3*50),view=new DataView(data.buffer)
view.setUint32(80,t.length/3,true)
for(let i=0;i<t.length;i+=3){
let a=3*t[i],b=3*t[i+1],c=3*t[i+2],n=[0,1,2].map(j=>{let k=(j+1)%3,l=(j+2)%3;return (v[b+k]-v[a+k])*(v[c+l]-v[a+l])-(v[b+l]-v[a+l])*(v[c+k]-v[a+k])})
let d=Math.hypot(...n)||1
;[...n.map(x=>x/d),...v.slice(a,a+3),...v.slice(b,b+3),...v.slice(c,c+3)].forEach((x,j)=>view.setFloat32(84+i/3*50+j*4,x,true))}
return data}
const palette=[...new Set(model.parts.map(p=>p.color.toUpperCase()))]
const project={
  name:'project_settings',from:'project',version:'02.00.00.00',
  filament_is_support:palette.map(()=>'0'),filament_soluble:palette.map(()=>'0'),
  printable_area:['0x0',W+'x0',W+'x'+D,'0x'+D],printable_height:'180',layer_height:'0.2',
  printer_settings_id:'',printer_model:'',printer_variant:'',print_settings_id:'',nozzle_diameter:['0.4'],filament_ids:palette.map(()=>'GFL99'),filament_map:palette.map(()=>'1'),
  filament_colour:palette,filament_type:palette.map(()=>'PLA'),
  filament_settings_id:palette.map(()=>'Generic PLA'),
  filament_diameter:palette.map(()=>'1.75')
}
let components='',objects='',materials='',config=''
solids.forEach((m,i)=>{
let {v,t}=meshed(m),id=i+1,p=model.parts[i]
materials+='<base name="'+p.title+'" displaycolor="'+p.color+'FF"/>'
objects+='<object id="'+id+'" type="model" name="'+p.title+'" pid="9" pindex="'+i+'"><mesh><vertices>'
for(let j=0;j<v.length;j+=3)objects+='<vertex x="'+v[j]+'" y="'+v[j+1]+'" z="'+v[j+2]+'"/>'
objects+='</vertices><triangles>'
for(let j=0;j<t.length;j+=3)objects+='<triangle v1="'+t[j]+'" v2="'+t[j+1]+'" v3="'+t[j+2]+'"/>'
objects+='</triangles></mesh></object>'
components+='<component objectid="'+id+'"/>'
config+='<part id="'+id+'" subtype="normal_part"><metadata key="name" value="'+p.title+'"/><metadata key="extruder" value="'+(1+palette.indexOf(p.color.toUpperCase()))+'"/></part>'})
let xml=s=>strToU8('<?xml version="1.0" encoding="UTF-8"?>'+s)
return zipSync({
'[Content_Types].xml':xml('<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/><Default Extension="config" ContentType="application/xml"/></Types>'),
'_rels/.rels':xml('<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>'),
'3D/3dmodel.model':xml('<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:BambuStudio="http://schemas.bambulab.com/package/2021"><metadata name="Application">BambuStudio-02.00.00.00</metadata><metadata name="BambuStudio:3mfVersion">1</metadata><metadata name="Designer">PawPrints</metadata><resources><basematerials id="9">'+materials+'</basematerials>'+objects+'<object id="10" type="model" name="Paw ornament"><components>'+components+'</components></object></resources><build><item objectid="10" transform="1 0 0 0 1 0 0 0 1 '+(W/2)+' '+(D/2-model.cy)+' 0"/></build></model>'),
'Metadata/project_settings.config':strToU8(JSON.stringify(project,null,2)),
'Metadata/model_settings.config':xml('<config><object id="10"><metadata key="name" value="Paw ornament"/><metadata key="extruder" value="1"/>'+config+'</object><plate><metadata key="plater_id" value="1"/><metadata key="locked" value="false"/><model_instance><metadata key="object_id" value="10"/><metadata key="instance_id" value="0"/><metadata key="identify_id" value="1"/></model_instance></plate></config>')})
}finally{clear()}}
