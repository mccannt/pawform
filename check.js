import {start,font,design,output} from './model'
import {initial} from './settings'
import fs from 'fs'
;(async()=>{await start()
for(let type of ['mountains-of-christmas','pacifico','fredoka','lobster','dancing-script','bree-serif','chewy','berkshire-swash','concert-one','grand-hotel','ultra','alfa-slab-one','leckerli-one','shrikhand']){
let f=font(fs.readFileSync('node_modules/@fontsource/'+type+'/files/'+type+'-latin-'+(['mountains-of-christmas','fredoka','dancing-script'].includes(type)?700:400)+'-normal.woff'))
for(let name of ['Blue','Milo','Zoë','Princess Bella','']){
let m=design({...initial,name},f)
console.log(type,name,m.parts.map(p=>p.paths.length),output(m,true).length)
if(type=='mountains-of-christmas'&&name=='Blue')for(let ext of ['stl','3mf'])fs.writeFileSync('test.'+ext,output(m,ext=='stl'))}}})()
