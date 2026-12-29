const {chromium}=require('playwright');(async()=>{
let browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
for(let [width,height] of [[1366,768],[390,844],[320,640]]){
const p=await browser.newPage({viewport:{width,height},reducedMotion:width===320?'reduce':'no-preference'})
p.on('pageerror',e=>console.log(e));p.on('console',m=>console.log(m.text().slice(0,170)))
await p.goto(process.argv[2]||require('url').pathToFileURL(require('path').resolve('../outputs/Bruma.html')).href)
await p.waitForSelector('.ready canvas',{timeout:8000})
await p.waitForTimeout(650);await p.screenshot({path:'3d'+width+'.jpg'})
await p.click('#spin',{timeout:3500});await p.waitForTimeout(450);await p.screenshot({path:'back'+width+'.jpg'})
await p.evaluate(()=>{for(let i=0;i<10;i++)document.querySelector('#next').click()})
await p.waitForTimeout(450);await p.screenshot({path:'green'+width+'.jpg'})
console.log(width,await p.innerText('h1'))
await p.click('#add');console.log(await p.innerText('#items'));await p.click('#checkout');await p.close()
}}finally{await browser.close()}})()
