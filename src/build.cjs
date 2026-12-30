const fs=require('fs'),sharp=require('sharp')
async function build(){
fs.mkdirSync('../outputs',{recursive:true});let page=fs.readFileSync('index.html','utf8')
for(let [name,path] of Object.entries({sans:'-variable/dm-sans/files/dm-sans-latin-wght',serif:'/fraunces/files/fraunces-latin-900'}))
page=page.replace('@'+name,'data:font/woff2;base64,'+fs.readFileSync('node_modules/@fontsource'+path+'-normal.woff2').toString('base64'))
let src=[]
for(let i=0;i<8;i++){
let j=i-3
let pic=i===7?sharp('farm.png'):i<3?sharp('bags.png').extract({left:512*i,top:0,width:512,height:1024}):sharp('beans.png').extract({left:627*(j%2),top:627*Math.floor(j/2),width:627,height:627})
let out=await pic.resize({width:i<3?512:i==7?1600:i===6?550:300}).webp({quality:i<3?93:84}).toBuffer()
src.push('data:image/webp;base64,'+out.toString('base64'))
}
for(const [file,width] of [['shrub.png',768],['vista.png',1920]]){
 const out=await sharp(file).resize({width}).webp({quality:88}).toBuffer()
 src.push('data:image/webp;base64,'+out.toString('base64'))
}
let js=require('esbuild').buildSync({entryPoints:['app.js'],bundle:true,write:false,minify:true,format:'iife'}).outputFiles[0].text.replace('ASSETS',JSON.stringify(src))
page=page.replace('/*gsap*/',()=>fs.readFileSync('node_modules/gsap/dist/gsap.min.js','utf8')).replace('/*app*/',()=>js)
let licenses=['@fontsource-variable/dm-sans','@fontsource/fraunces'].map(p=>fs.readFileSync('node_modules/'+p+'/LICENSE','utf8'))
fs.writeFileSync('../outputs/Bruma.html',page+'<!--'+fs.readFileSync('node_modules/three/LICENSE','utf8')+'-->'+'<!--'+licenses.join('\n')+'-->')
}
build()

