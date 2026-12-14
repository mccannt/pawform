import {profiles,defaults,colorProject} from './project'
import {start,font,design,output} from './model'
import {initial} from './settings'
import {paint} from './draw'
import F0 from './chewy.woff'
import F1 from './berkshire-swash.woff'
import F2 from './concert-one.woff'
import F3 from './grand-hotel.woff'
import F4 from './ultra.woff'
import F5 from './alfa-slab-one.woff'
import F6 from './leckerli-one.woff'
import F7 from './shrikhand.woff'
import Winter from './mountains-of-christmas.woff'
import Pacifico from './pacifico.woff'
import Lobster from './lobster.woff'
import Fredoka from './fredoka.woff'
import Bree from './bree-serif.woff'
import Dancing from './dancing-script.woff'
import {Sun,Moon,createElement,Download,BookOpen,Box,Undo2,Redo2,Mouse,Minus,Plus,Grid2x2,RotateCcw,Type,Upload,Sparkles,Palette,Ruler,ChevronDown,CircleDot,X,Snowflake,Heart,Star,Ban,Layers} from 'lucide'
const icons={Download,BookOpen,Box,Undo2,Redo2,Mouse,Minus,Plus,Grid2x2,RotateCcw,Type,Upload,Sparkles,Palette,Ruler,ChevronDown,CircleDot,X,Snowflake,Heart,Star,Ban,Layers}
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),dialog=document.querySelector('dialog')
function refreshTheme(){
  const dark=document.documentElement.classList.contains('dark')
  $('theme').replaceChildren(createElement(dark?Sun:Moon))
  $('theme').setAttribute('aria-pressed',String(dark))
  $('theme').title=dark?'Switch to light mode':'Switch to dark mode'
}
$('theme').onclick=()=>{
  const dark=document.documentElement.classList.toggle('dark')
  try{localStorage.setItem('pawformTheme',dark?'dark':'light')}catch{}
  refreshTheme()
  draw()
}
refreshTheme()
const fonts=new Map(),back=[],forward=[]
const defaultTilt=.815,defaultYaw=.56
let s={...initial},model,x=defaultTilt,y=defaultYaw,zoom=1,closeUp=false
// Only explicit framing actions change the reference angles for 100% zoom.
let framing={tilt:x,yaw:y}
function fitView(){
  framing={tilt:x,yaw:y}
  zoom=1
  draw()
}
function add(name,b){
let parsed=font(b),family='Font'+fonts.size
let face=new FontFace(family,b);document.fonts.add(face);face.load().catch(()=>{})
let opt=new Option(name,name);opt.style.fontFamily=family;$('type').add(opt);fonts.set(name,{parsed,family})}
for(let [name,b] of Object.entries({'Mountains of Christmas':Winter,Pacifico,Lobster,Fredoka,'Bree Serif':Bree,'Dancing Script':Dancing,'Chewy':F0,'Berkshire Swash':F1,'Concert One':F2,'Grand Hotel':F3,'Ultra':F4,'Alfa Slab One':F5,'Leckerli One':F6,'Shrikhand':F7}))add(name,b)
for(let [style,label] of Object.entries({Snowflake:'Snowflake',Heart:'Heart',Star:'Star',Ban:'None'})){
$('styles').insertAdjacentHTML('beforeend','<button data-i="'+style+'" id="'+style+'">'+label+'</button>')
$(style).onclick=()=>edit('style',style)}
for(let [key,label] of Object.entries({base:'Base',paw:'Border',detail:'Details'}))
$('colors').insertAdjacentHTML('beforeend','<label class=color><span></span>'+label+'<input type=color id='+key+'></label>')
function slider(box,key,label,min,max,step=1,unit='mm'){
$(box).insertAdjacentHTML('beforeend','<div class="row range field"><label for="'+key+'">'+label+'</label><input type=range min="'+min+'" max="'+max+'" step="'+step+'" id="'+key+'"><output id="'+key+'Val"></output></div>')
$(key).dataset.unit=unit}
slider('letter','size','Name size',35,150,1,'%')
$('letter').insertAdjacentHTML('beforeend','<details id=more style="border:0;padding:0"><summary style="font-size:13px;color:var(--main)">Adjust lettering <span data-i=ChevronDown></span></summary><div id=extras></div></details>')
slider('extras','lift','Move up',-3,3,.2)
slider('extras','bold','Thicken',0,.6,.05)
slider('sizing','width','Width',55,150)
slider('sizing','thick','Base',1.6,5,.2)
slider('sizing','raise','Border',.6,3,.2)
slider('sizing','top','Details',.4,2,.2)
slider('holes','hole','Hole size',3,9,.5)
document.querySelectorAll('[data-i]').forEach(el=>{el.prepend(createElement(icons[el.dataset.i]));if(el.title&&!el.hasAttribute("aria-label"))el.setAttribute('aria-label',el.title)})
function draw(){
canvas.parentElement.classList.toggle('studio', $('showBed').checked)
$('bedView').querySelector('span').textContent=closeUp?'Fit bed':'Close-up'
if(model)paint(canvas,model,x,y,zoom,$('showBed').checked,closeUp,framing);$('zoom').textContent=Math.round(zoom*100)+'%'}
function refresh(){
for(let [key,val] of Object.entries(s)){
let el=$(key);if(!el)continue
if(el.type=='number'&&document.activeElement===el&&el.value===String(val))continue
if(el.type=='checkbox')el.checked=val
else if(el.value!==String(val))el.value=val
if(el.type=='range')$(key+'Val').textContent=val+(el.dataset.unit=='%'?'%':' mm')
if(el.type=='color')el.previousElementSibling.style.background=val}
$('customBed').hidden=s.bed!=='custom'
$('holes').hidden=!s.loop
$('type').style.fontFamily=fonts.get(s.type).family
$('count').textContent=s.name.length+' / 24'
for(let btn of $('styles').children){btn.classList.toggle('active',btn.id==s.style);btn.setAttribute('aria-pressed',btn.id==s.style)}
$('undo').disabled=!back.length;$('redo').disabled=!forward.length
try{model=design(s,fonts.get(s.type).parsed)
$('dimensions').querySelector('span').textContent=[model.width,model.height,model.z].map(v=>+v.toFixed(1)).join(' × ')+' mm'
const b=model.bed
$('bedStatus').textContent=model.bedError||(b.width+' × '+b.depth+' mm · Ornament fits')
$('bedStatus').classList.toggle('invalid',!!model.bedError)
$('notice').textContent=model.bedError||model.warn;$('export').disabled=!!model.bedError;draw()
try{localStorage.pawformWinter=JSON.stringify({...s,type:[...fonts.keys()].slice(0,14).includes(s.type)?s.type:'Pacifico'})}catch{}
}catch(e){$('notice').textContent=e.message||'Try another font.';$('export').disabled=true;console.error(e)}}
let last='',time=0
function edit(key,value){
if(key.startsWith('bed')||key==='reset'){closeUp=false;framing={tilt:x,yaw:y};zoom=1}
if(key==last&&Date.now()-time<650&&key!='style'&&key!='heart'&&key!='reset'){}else back.push(s)
if(back.length>100)back.shift()
time=Date.now();last=key;forward.length=0
s=key=='reset'?{...initial}:{...s,[key]:value};refresh()}
for(let key in s)if($(key))$(key).oninput=e=>{let t=e.target;edit(key,t.type=='checkbox'?t.checked:t.type=='range'?+t.value:t.value)}
$('reset').onclick=()=>{edit('reset');$('home').click()}
$('undo').onclick=()=>{last='';forward.push(s);s=back.pop();refresh()}
$('redo').onclick=()=>{last='';back.push(s);s=forward.pop();refresh()}
$('upload').onclick=()=>$('file').click()
$('file').onchange=async e=>{let file=e.target.files[0];if(!file)return
try{let name=file.name.replace(/\.[^.]+$/,'')+' ('+(fonts.size-13)+')';add(name,new Uint8Array(await file.arrayBuffer()));edit('type',name)}
catch{modal('Font unavailable','<p>Try a static .ttf, .otf or .woff font.</p>')}e.target.value=''}
function magnify(k){zoom=Math.max(.4,Math.min(closeUp?3:10,k));draw()}
$('minus').onclick=()=>magnify(zoom-.1);$('plus').onclick=()=>magnify(zoom+.1)
$('front').onclick=()=>{x=y=0;fitView()}
$('home').onclick=()=>{
  drag=null
  closeUp=false
  $('showBed').checked=true
  x=defaultTilt
  y=defaultYaw
  fitView()
}
$('home').setAttribute('aria-label','Reset view')
$('showBed').onchange=draw
$('bedView').onclick=()=>{closeUp=!closeUp;fitView()}
canvas.onwheel=e=>{e.preventDefault();magnify(zoom*Math.exp(-e.deltaY*.001))}
// Bambu Studio medium orbit sensitivity, expressed in CSS pixels.
const radiansPerPixel=.4*Math.PI/180
let drag,points=new Map(),pinch
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 points.set(e.pointerId,[e.clientX,e.clientY])
 drag={left:e.clientX,top:e.clientY,tap:true}
 if(points.size>1){drag=null;pinch=[distance(),zoom]}
}
function distance(){let [a,b]=points.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
canvas.onpointermove=e=>{
 if(!points.has(e.pointerId))return
 points.set(e.pointerId,[e.clientX,e.clientY])
 if(points.size>1)return magnify(pinch[1]*distance()/Math.max(1,pinch[0]))
 if(!drag)return
 const dx=e.clientX-drag.left,dy=e.clientY-drag.top
 if(drag.tap&&Math.hypot(dx,dy)<=4)return
 drag.tap=false
 drag.left=e.clientX
 drag.top=e.clientY
 // Advance the anchor even at either pole so reversing is immediate.
 x=Math.max(0,Math.min(Math.PI,x-dy*radiansPerPixel))
 y-=dx*radiansPerPixel
 draw()
}
canvas.onlostpointercapture=e=>{points.delete(e.pointerId);drag=null}
new ResizeObserver(draw).observe(canvas)
function modal(title,html){$('title').textContent=title;$('body').innerHTML=html;dialog.showModal()}
$('close').onclick=()=>dialog.close()
$('guide').onclick=()=>modal('Printing with Bambu Studio','<ol><li>For color, use File → Open Project and choose your 3MF. Importing geometry only can discard filament colors. Keep the backing flat at 100% scale.</li><li>Choose your actual printer, nozzle and filament profiles. Choose the matching system profiles in Export. The project uses PLA Basic. To leave your current printer and process selected, use a model-only export and match the filaments. Check the assigned colors under Objects and match them to your AMS spools before printing.</li><li>For manual color changes, slice the STL at 0.2 mm with a 0.2 mm first layer. Swap filament once after the backing at '+s.thick.toFixed(1)+' mm. The border and name start together, so use the same color for both when swapping manually.</li><li>Review thin letters and the loop in Preview before printing.</li></ol>'+layers()+'<p>Edits save locally when available. Re-upload custom fonts after reopening.</p>')
function layers(){return model?model.parts.map(p=>'<div class="row field"><span style="border:1px solid #0002;width:18px;height:18px;border-radius:50%;background:'+p.color+'"></span>'+p.title.replace('Border and decorations','Border')+' <small>'+p.color.toUpperCase()+'</small><span class=push>'+p.z.toFixed(1)+' – '+(p.z+p.h).toFixed(1)+' mm</span></div>').join(''):''}
$('export').onclick=()=>{
const m=model
modal('Export ornament','<p>'+$('dimensions').innerText+' · Flat back<br>Preview bed '+model.bed.width+' × '+model.bed.depth+' mm</p><button class="format active" id=multi><span>3MF · Multicolor<small>Keep design colors or use your current filament slots.</small></span></button><button class=format id=single><span>STL · One solid<small>Single color or manual filament swaps</small></span></button><div id=mapHelp><label class=field>Color handling<select id=handling><option value=project>Bambu project · Keep design colors</option><option value=match>Model only · Match colors manually</option><option value=slots>Model only · Use existing slots</option></select></label><div id=system><label class=field>Printer and nozzle<select id=machine></select></label><label class=field>System process<select id=process></select></label></div><small id=how></small><p>Filament slots</p><div id=legend></div></div><details><summary>Layer heights</summary>'+layers()+'</details><p id=error></p><button class=primary id=save>Download 3MF</button>')
 for(const slot of [...new Set(m.parts.map(p=>p.slot))].sort()){
 const color=m.palette[slot-1], names=m.parts.filter(p=>p.slot==slot).map(p=>p.title).join(', ')
 $('legend').insertAdjacentHTML('beforeend','<div class="row" style="margin:6px 0"><span class=swatch style="flex:none;background:'+color+'"></span><b>'+slot+'</b> '+names+'<small class=push>'+color+'</small></div>')
}
let saved={}
 try{saved=JSON.parse(localStorage.getItem('pawPrinter-'+s.bed)||localStorage.getItem('truckPrinter-'+s.bed)||'{}')}catch{}
 for(let name of Object.keys(profiles))$('machine').add(new Option(name,name))
 $('machine').value=profiles[saved.machine]?saved.machine:defaults[s.bed]||defaults.standard
 $('machine').onchange=()=>{
  const choices=profiles[$('machine').value][3]
  $('process').replaceChildren(...choices.map(n=>new Option(n,n)))
  if(choices.includes(saved.process))$('process').value=saved.process
 }
 $('machine').onchange()
 $('handling').onchange=()=>{
  let mode=$('handling').value
  $('system').hidden=mode!='project'
  $('how').textContent=mode=='project'?'Open as a project to load these colors and the selected system profiles. Check PLA Basic and your spool mapping before printing.':mode=='slots'?'Assigns paint by number using your current filament colors.':'Match filaments in Bambu Studio. Skip removes the paint.'
 }
 if(['project','slots','match'].includes(saved.mode))$('handling').value=saved.mode
 $('handling').onchange()
let stl=false
for(let key of ['multi','single'])$(key).onclick=()=>{stl=key=='single';$('mapHelp').hidden=stl;$('error').textContent='';$('multi').classList.toggle('active',!stl);$('single').classList.toggle('active',stl);$('save').textContent=stl?'Download STL':'Download 3MF'}
$('save').onclick=()=>{try{
const mode=$('handling').value,machine=$('machine').value,process=$('process').value
const bytes=stl?output(m,true):mode==='project'?colorProject(m,machine,process):output(m,false,mode==='slots')
if(!stl)try{localStorage.setItem('pawPrinter-'+s.bed,JSON.stringify({machine,process,mode}))}catch{}
const suffix={project:'Color',match:'Model',slots:'Slots'}
let a=document.createElement('a');a.download=(s.name.trim().replace(/[^\p{L}\d -]/gu,'')||'Pet')+(stl?'-Paw.stl':'-Paw-'+suffix[mode]+'.3mf')
a.href=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);dialog.close()
}catch(e){$('error').textContent=e.message}}}
start().then(()=>{try{if(localStorage.pawformWinter)s={...s,...JSON.parse(localStorage.pawformWinter)}}catch{}refresh()}).catch(e=>$('notice').textContent=e.message)
