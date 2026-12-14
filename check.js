import {colorProject,profiles,defaults} from './project'
import {start,font,design,output} from './model'
import {initial} from './settings'
import {unzipSync,strFromU8} from 'fflate'
import assert from 'node:assert/strict'
import fs from 'fs'
;(async()=>{await start()
const sample=font(fs.readFileSync('node_modules/@fontsource/mountains-of-christmas/files/mountains-of-christmas-latin-700-normal.woff'))
for(const [bed,w,d] of [['standard',256,256],['mini',180,180],['large',325,320],['custom',245.5,158]]){
  const m=design({...initial,bed,bedWidth:245.5,bedDepth:158},sample)
  assert.deepEqual([m.bed.width,m.bed.depth],[w,d])
  const machine=defaults[bed]||defaults.standard
  const data=colorProject(m,machine),files=unzipSync(data)
  const [x,y]=profiles[machine][1][2].split('x').map(Number)
  const settings=JSON.parse(strFromU8(files['Metadata/project_settings.config']))
  assert.deepEqual(settings.printable_area,profiles[machine][1])
  assert.equal(settings.printer_settings_id,machine)
  assert.equal(settings.print_settings_id,profiles[machine][3][0])
  assert.ok(!Object.keys(files).some(n=>n.includes('preset')))
  assert.ok(settings.different_settings_to_system.every(k=>k===''))
  assert.deepEqual(settings.filament_colour,['#884800','#FFFFFF'])
  const transform=strFromU8(files['3D/3dmodel.model']).match(/transform="([^"]+)"/)[1].split(' ').map(Number)
  assert.equal(transform[9],x/2)
  assert.equal(transform[10]+m.cy,y/2)
  assert.equal(m.width,90)
  if(process.env.BED_SAMPLES)fs.writeFileSync(process.env.BED_SAMPLES+'/'+bed+'.3mf',data)
}
for(const [name,colors,slots] of [['default',['#884800','#FFFFFF','#FFFFFF'],[1,2,2]],['custom',['#AF0022','#2288CC','#EEDDAA'],[1,2,3]],['one',['#123456','#123456','#123456'],[1,1,1]]]){
 const [base,paw,detail]=colors
 const m=design({...initial,base,paw,detail},sample)
 const project=colorProject(m)
 const files=unzipSync(project)
 const cfg=JSON.parse(strFromU8(files['Metadata/project_settings.config']))
 assert.deepEqual(cfg.filament_colour,[...new Set(colors)])
 assert.equal(cfg.filament_self_index.length,cfg.filament_colour.length)
 assert.equal(cfg.filament_extruder_variant.length,cfg.filament_colour.length)
 assert.deepEqual([...strFromU8(files['Metadata/model_settings.config']).matchAll(/key="extruder" value="(\d+)"/g)].slice(1).map(x=>+x[1]),slots)
 for(const direct of [true,false]){
  const modelFiles=unzipSync(output(m,false,direct))
  assert(!modelFiles['Metadata/project_settings.config'])
  const xml=strFromU8(modelFiles['3D/3dmodel.model'])
  assert.equal(xml.includes('paint_color='),direct)
  assert(!xml.includes('BambuStudio'))
  for(const color of colors)assert(xml.includes(color))
 }
 if(process.env.BED_SAMPLES)fs.writeFileSync(process.env.BED_SAMPLES+'/'+name+'.3mf',project)
}
assert.throws(()=>colorProject(design(initial,sample),defaults.standard,'Unknown'))
for(const [bedWidth,bedDepth] of [[80,200],[200,85],['',100],[100,-1]]){
  const m=design({...initial,bed:'custom',bedWidth,bedDepth},sample)
  assert.ok(m.bedError)
  assert.throws(()=>output(m,false))
}
for(let type of ['mountains-of-christmas','pacifico','fredoka','lobster','dancing-script','bree-serif','chewy','berkshire-swash','concert-one','grand-hotel','ultra','alfa-slab-one','leckerli-one','shrikhand']){
let f=font(fs.readFileSync('node_modules/@fontsource/'+type+'/files/'+type+'-latin-'+(['mountains-of-christmas','fredoka','dancing-script'].includes(type)?700:400)+'-normal.woff'))
for(let name of ['Blue','Milo','Zoë','Princess Bella','']){
let m=design({...initial,name},f)
console.log(type,name,m.parts.map(p=>p.paths.length),output(m,true).length)
if(type=='mountains-of-christmas'&&name=='Blue')for(let ext of ['stl','3mf'])fs.writeFileSync('test.'+ext,ext=='stl'?output(m,true):colorProject(m))}}})()
