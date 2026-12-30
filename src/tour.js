import * as T from 'three'
const {PI,sin,cos,abs,max,min}=Math
const clamp=x=>max(0,min(1,x))
const step=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
const path=d=>.73*sin(d*.39)-.26*sin(d*.68)
const slope=d=>-.042*d-.08*sin(d*.7)-max(0,d-14)**2*.064

export async function tour(pics){
 const section=document.querySelector('#origen'),view=section.firstElementChild
 const copy=[...view.querySelectorAll('article')],bar=view.querySelector('.route span')
 const canvas=document.createElement('canvas')
 const gl=canvas.getContext('webgl2',{antialias:false,alpha:false})
 if(!gl)return
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:false})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.06,46)
 const load=async src=>{
  const img=new Image();img.src=src;await img.decode()
  const tex=new T.Texture(img);tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;return tex
 }
 const [shrub,sky]=await Promise.all([load(pics[8]),load(pics[9])])
 scene.background=sky
 scene.fog=new T.FogExp2(0xffbe74,.047)
 let seed=730
 function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 // A curved ribbon follows the same center line as the camera.
 const soil=document.createElement('canvas');soil.width=512;soil.height=1024
 const ctx=soil.getContext('2d'),pixels=ctx.createImageData(512,1024)
 for(let j=0;j<1024;j++)for(let i=0;i<512;i++){
  let x=i/256-1,y=j/1024*6.283185
  const edge=step(.15,.4,abs(x)+.023*sin(8*y)+rand()*.05)
  const light=.86+.08*sin(y*3-x*17+sin(31*x))+.06*cos(8*y+x*32+2*sin(y*4-x*51))+.7*(rand()-.5)+.08*sin(y*7+x*52+sin(10*y+x*134))
  let k=(j*512+i)*4
  pixels.data[k]=(175-136*edge)*light;pixels.data[k+1]=(114-69*edge)*light;pixels.data[k+2]=(61-49*edge)*light;pixels.data[k+3]=255
 }
 ctx.putImageData(pixels,0,0)
 for(let i=0;i<11500;i++){
  ctx.fillStyle=['#3a1b0877','#ffcd7977','#25100066','#af611c99'][i%4]
  ctx.beginPath();ctx.ellipse(256+(rand()-.5)*310,rand()*1024,rand()*2.4,rand()*2.2,rand()*4,0,7);ctx.fill()
 }
 const groundMap=new T.CanvasTexture(soil);groundMap.colorSpace=T.SRGBColorSpace;groundMap.anisotropy=4;groundMap.wrapT=T.RepeatWrapping;groundMap.repeat.y=6
 const geo=new T.PlaneGeometry(9,30,32,110)
 const pos=geo.attributes.position
 for(let k=0;k<pos.count;k++){
  let x=pos.getX(k),d=pos.getY(k)+12
  pos.setXYZ(k,path(d)+x,slope(d)+.11*step(.74,1.55,abs(x))+.017*rand(),-d)
 }
 scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({map:groundMap})))
 // Curved, interlocking foliage planes share one geometry and one draw call.
 const bushGeo=new T.PlaneGeometry(1,1,10,8)
 const v=bushGeo.attributes.position
 for(let k=0;k<v.count;k++)v.setZ(k,.17-.62*v.getX(k)**2+.03*sin(k*7))
 const bushes=new T.InstancedMesh(bushGeo,new T.MeshBasicMaterial({map:shrub,alphaTest:.42,side:T.DoubleSide}),320)
 const tmp=new T.Object3D(),tone=new T.Color()
 let n=0
 for(let row=0;row<3;row++)for(let j=0;j<21;j++)for(const side of [-1,1]){
  let d=j*1.32-1.3+rand()*.4,x=path(d)+side*(1.88+row*1.86+rand()*.23)
  let h=1.72+.62*rand()+row*.19
  for(let layer=0;layer<(row?1:2);layer++){
   tmp.position.set(x,slope(d)+h*.5-.13,-d)
   tmp.rotation.set(-.05,side*(layer?-1.36:-.27)+.43*(rand()-.5),.18*(rand()-.5))
   tmp.scale.set(h*(.96+rand()*.18),h,1.8)
   tmp.updateMatrix();bushes.setMatrixAt(n,tmp.matrix)
   bushes.setColorAt(n++,tone.setRGB(1,.85+rand()*.15,.74).multiplyScalar(.58+rand()*.42))
  }
 }
 bushes.count=n;scene.add(bushes)
 // Timber rails define a short lookout at the end of the path.
 const timber=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:0x87502a}),60)
 let pieces=0
 function wood(x,y,z,a,b,c,angle=0){
  tmp.position.set(x,y,z);tmp.rotation.set(0,angle,0);tmp.scale.set(a,b,c);tmp.updateMatrix()
  timber.setMatrixAt(pieces++,tmp.matrix)
 }
 for(let i=-4;i<=4;i++){
  wood(i*1.18,.02,-15.6,.12,1.64,.12)
  if(i<4)for(const h of [.18,.69])wood((i+.5)*1.18,h,-15.6,1.18,.09,.09)
 }
 timber.count=pieces;scene.add(timber,new T.HemisphereLight(0xffefc5,0x624228,1.45))
 const sun=new T.DirectionalLight(0xffdf90,1.9);sun.position.set(-4,6,2);scene.add(sun)
 let width,height,top,span,previous=-1,queued=0
 function resize(){
  width=view.clientWidth;height=view.clientHeight;top=section.offsetTop;span=section.offsetHeight-height
  const ratio=min(1.3,devicePixelRatio,Math.sqrt(1050000/(width*height)))
  renderer.setSize(Math.round(width*ratio),Math.round(height*ratio),false)
  camera.aspect=width/height;camera.fov=width<650?75:60;camera.updateProjectionMatrix()
  previous=-1;draw()
 }
 function draw(){
  queued=0
  const y=scrollY-top
  const p=clamp((y+.4*height)/(span+.4*height))
  if(p===previous)return
  previous=p
  const d=p*13.6,exit=step(.68,1,p),entry=1-step(0,.33,p)
  const close=sin(PI*p)**2
  camera.position.set(path(d)+close*.24,1.47+slope(d)+entry*1.62+exit*1.66,-d)
  camera.lookAt(path(d+3.5)+.55*close,camera.position.y-.17-.86*entry-.26*exit,-d-3.5)
  const w=min(1,camera.aspect/2)*.91,h=min(1,2/camera.aspect)*.86
  sky.repeat.set(w,h);sky.offset.set((1-w)*.34+.025*sin(p*6),.06+.04*exit)
  renderer.render(scene,camera)
  bar.style.transform='scaleX('+p+')'
  const weights=[1-step(.36,.44,p),step(.36,.44,p)-step(.68,.76,p),step(.68,.76,p)]
  copy.forEach((el,i)=>{
   const a=weights[i]
   el.style.opacity=clamp(2*a-1)
   el.style.visibility=a>.5?'visible':'hidden'
   el.style.transform='translateY('+(1-a)*34+'px)'
  })
 }
 function scroll(){if(!queued)queued=requestAnimationFrame(draw)}
 function fallback(){
  section.classList.remove('walk');canvas.remove();copy.forEach(el=>el.removeAttribute('style'))
  window.removeEventListener('scroll',scroll);observer.disconnect()
 }
 const observer=new ResizeObserver(resize)

 canvas.addEventListener('webglcontextlost',fallback)
 section.classList.add('walk')
 try{resize();view.prepend(canvas);view.querySelector('img').hidden=true}
 catch(err){fallback();throw err}
 canvas.addEventListener('webglcontextlost',()=>view.querySelector('img').hidden=false)
 observer.observe(view);observer.observe(section);observer.observe(document.querySelector('#cafe'))
 window.addEventListener('scroll',scroll,{passive:true})
}
