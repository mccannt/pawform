require("fs").mkdirSync("docs",{recursive:true})
const fs=require('fs')
let fonts=['mountains-of-christmas','pacifico','lobster','fredoka','bree-serif','chewy','berkshire-swash','concert-one','grand-hotel','ultra','alfa-slab-one','leckerli-one','shrikhand','dancing-script','nunito'],css='',licenses=''
for(let name of fonts){
let path='node_modules/@fontsource/'+name
for(let weight of name=='nunito'?[700,800,900]:[['mountains-of-christmas','fredoka','dancing-script'].includes(name)?700:400]){
let file=path+'/files/'+name+'-latin-'+weight+'-normal.'
if(name=='nunito')css+='@font-face{font-family:Nunito;font-weight:'+weight+';src:url(data:font/woff2;base64,'+fs.readFileSync(file+'woff2').toString('base64')+')}'
else fs.copyFileSync(file+'woff',name+'.woff')
}}
for(let name of [...fonts.map(n=>'@fontsource/'+n),'manifold-3d','opentype.js','fflate','lucide'])licenses+='\n'+name+'\n'+fs.readFileSync('node_modules/'+name+'/LICENSE','utf8')
let js=require('esbuild').buildSync({entryPoints:['app.js'],write:false,bundle:true,platform:'browser',define:{'import.meta.url':'location.href'},external:['node:module'],target:'es2022',loader:{'.woff':'binary','.wasm':'binary'},minify:true,logLevel:'error'}).outputFiles[0].text
const html=fs.readFileSync('index.html','utf8')
const paw=html.match(/<div id=logo[^>]*><svg[^>]*>([\s\S]*?)<\/svg>/)[1]
const favicon='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="12" fill="#6452dd"/><g fill="white" transform="translate(4 4) rotate(-14 16 16)">'+paw+'</g></svg>'
fs.writeFileSync('docs/index.html',html.replace('href="data:,"','href="data:image/svg+xml,'+encodeURIComponent(favicon)+'"').replace('<style>','<style>'+css)+'<script>'+js.replaceAll('</script','<\\/script')+'</script><!--'+licenses.replaceAll('--','- -')+'-->')
