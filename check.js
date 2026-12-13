import {start,font,design,output} from './model'
import {initial} from './settings'
import {unzipSync,strFromU8} from 'fflate'
import assert from 'node:assert/strict'
import fs from 'fs'
;(async()=>{await start()
const sample=font(fs.readFileSync('node_modules/@fontsource/mountains-of-christmas/files/mountains-of-christmas-latin-700-normal.woff'))
for(const [bed,w,d] of [['standard',256,256],['mini',180,180],['large',325,320],['custom',245.5,158]]){
  const m=design({...initial,bed,bedWidth:245.5,bedDepth:158},sample)
  const data=output(m,false),files=unzipSync(data)
  const settings=JSON.parse(strFromU8(files['Metadata/project_settings.config']))
  assert.deepEqual(settings.printable_area,['0x0',w+'x0',w+'x'+d,'0x'+d])
  assert.deepEqual(settings.filament_colour,['#FF9227','#FFFFFF'])
  const transform=strFromU8(files['3D/3dmodel.model']).match(/transform="([^"]+)"/)[1].split(' ').map(Number)
  assert.equal(transform[9],w/2)
  assert.equal(transform[10]+m.cy,d/2)
  assert.equal(m.width,90)
  if(process.env.BED_SAMPLES)fs.writeFileSync(process.env.BED_SAMPLES+'/'+bed+'.3mf',data)
}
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
if(type=='mountains-of-christmas'&&name=='Blue')for(let ext of ['stl','3mf'])fs.writeFileSync('test.'+ext,output(m,ext=='stl'))}}})()
