import * as T from 'three'
const {sin,cos,PI,abs,pow}=Math
// Parametric panels share the same seam positions.
function surface(cols,rows,point){
 const pos=[],uv=[],idx=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const u=i/cols,v=j/rows,[x,y,z,s=u,t=v]=point(u,v)
  pos.push(x,y,z);uv.push(s,t)
  const a=j*(cols+1)+i
  if(i&&j)idx.push(a-cols-2,a-cols-1,a,a-cols-2,a,a-1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals();return g
}
const smooth=t=>T.MathUtils.smoothstep(t,0,1)
function pouch(u,v,side){
 const a=2*u-1,seal=smooth((v-.73)/.21),base=smooth(v/.055)
 const w=.478-.025*seal+.008*sin(PI*v)
 const edge=pow(abs(a),5),crinkle=(sin(50*v+a*7)+sin(97*v-13*a))*.004
 const depth=.012+(1-seal)*(.145+.035*base)+.003*sin(365*v)*seal
 const bulge=(1-seal)*(.115*base*(1-pow(a,4))+.014*sin(8*a+v*24)*edge*base+crinkle*edge)
 const x=w*a+edge*.003*sin(29*v+2*a)*base*(1-seal)
 return [x,2*v-1,side*(depth+bulge),.035+.85*u+seal*(.035-.048*u),.052+v*.899]
}
const panel=(front)=>surface(56,84,(u,v)=>front?pouch(u,v,1):[...pouch(1-u,v,-1).slice(0,3),u,v])
function gusset(right){
 return surface(18,84,(u,v)=>{
  let [x,y,z]=pouch(+right,v,1)
  let fold=(1-abs(u*2-1))**1.4
  return [x-Math.sign(x)*fold*z*.59,y,z*(1-2*u)]
 })
}
function cap(top){
 return surface(56,18,(u,v)=>{
  if(u===0||u===1){
   let [x,y,z]=pouch(u,+top,1)
   return [x-Math.sign(x)*(1-abs(v*2-1))**1.4*z*.59,y,z*(1-2*v)]
  }
  let [x,y,z]=pouch(u,+top,1)
  return [x-Math.sign(x)*(1-abs(v*2-1))**1.4*z*.59*pow(abs(2*u-1),3),y,z*(1-2*v)]
 })
}
function texture(c){
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
function back(product,img){
 let c=document.createElement('canvas');c.width=512;c.height=1024
 let ctx=c.getContext('2d'),[name,notes,roast,,,ink]=product
 ctx.fillStyle=ink;ctx.fillRect(0,0,512,1024)
 ctx.drawImage(img,50,470,395,440,0,650,512,374)
 ctx.fillStyle='#fff1cd';ctx.textAlign='center'
 function line(t,y,font){ctx.font=font;ctx.fillText(t,256,y,450)}
 line('C O S T A   R I C A',110,'bold 22px DM');line('Bruma',220,'100px F')
 line(name,320,'52px F');line('NOTAS DE CATA',420,'bold 22px DM')
 line(notes,472,'28px DM');line('Tueste '+roast,540,'26px DM')
 line('Café en grano   /   340 g',590,'24px DM')
 return texture(c)
}
function bean(){
 return surface(44,28,(u,v)=>{
  let a=(u-.5)*PI*2,b=PI*v,y=-cos(b),x=sin(a)*sin(b)
  let slit=Math.exp(-pow((a-.095*sin(y*4))/.135,2))
  return [.39*x,.57*y,(.32*cos(a)-.125*slit)*sin(b)]
 })
}
export async function mount(stage,images,products,bits,motion,getCurrent){
 const canvas=document.createElement('canvas')
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!gl)return
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
 let scene=new T.Scene(),camera=new T.PerspectiveCamera(18,1,.1,30)
 camera.position.z=9
 let key=new T.DirectionalLight(0xfff6e9,1.85);key.position.set(-4,6,5)
 let rim=new T.DirectionalLight(0xffead7,2.1);rim.position.set(4,3,-4)
 scene.add(key,rim,new T.HemisphereLight(0xffffff,0xffe5d5,1.82))
 await document.fonts.ready
 let imgs=await Promise.all(images.slice(0,6).map(async src=>{let im=new Image;im.src=src;await im.decode();return im}))
 const pack=new T.Group();scene.add(pack)
 const mat=options=>new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.64,...options})
 const faces=products.map((p,i)=>[mat({map:texture(imgs[i])}),mat({map:back(p,imgs[i])}),mat({color:p[6]})])
 const parts=[panel(true),panel(false),gusset(true),gusset(false),cap(true),cap(false)]
 parts.forEach((g,j)=>pack.add(new T.Mesh(g,faces[0][Math.min(j,2)])))
 const grain=document.createElement('canvas');grain.width=grain.height=256
 const paint=grain.getContext('2d')
 paint.drawImage(imgs[4],90,90,118,118,0,0,256,256)
 const grainTex=texture(grain)
 const beanGeo=bean(),beanMat=mat({color:0xceae94,map:grainTex,bumpMap:grainTex,bumpScale:.016,roughness:.53})
 const leaf=surface(20,20,(u,v)=>[u-.5,v-.5,.12*sin(PI*u)*sin(PI*v)-.13*abs(u-v)])
 const leafMat=mat({map:texture(imgs[5]),transparent:true,alphaTest:.4})
 const decor=bits.map(([id])=>{let m=id===5?new T.Mesh(leaf,leafMat):new T.Mesh(beanGeo,beanMat);scene.add(m);return m})
 let width,height,worldW,worldH,mobile,ratio,turn=0,target=0,drag=null,mx=0,my=0,rx=0,ry=0,
 t=0,last=0,raf,visible=true,selected=-1,phase=0,dir=1,stopped=false
 function size(){
  width=stage.clientWidth;height=stage.clientHeight;mobile=innerWidth<=800
  worldH=2*Math.tan(PI/20)*9;worldW=worldH*width/height/1.44
  ratio=Math.min(devicePixelRatio,1.4,Math.sqrt(990000/(width*height*1.44)))
  renderer.setPixelRatio(ratio);renderer.setSize(width,height*1.44,false)
  camera.aspect=width/(height*1.44);camera.updateProjectionMatrix()
  pack.scale.setScalar((mobile?.84:1)*worldH/3.12)
  refresh()
 }
 function refresh(){if(!raf&&visible&&!stopped)raf=requestAnimationFrame(render)}
 function render(now){
  raf=0
  let dt=Math.min(.05,(now-last)/1000);last=now
  if(motion)t+=dt
  let ease=1-Math.exp(-dt*15)
  rx+=(mx-rx)*ease;ry+=(my-ry)*ease
  turn+=(target-turn)*(motion&&!drag?1-Math.exp(-dt*21):1)
  phase=Math.max(0,phase-dt/.34)
  const slide=phase**3*dir
  let i=getCurrent()
  if(i!==selected){selected=i;pack.children.forEach((m,k)=>m.material=faces[i][Math.min(k,2)])}
  let scroll=motion?Math.min(1,scrollY/innerHeight):0
  pack.rotation.set(-.055+ry*.21,turn-.16+rx*.48+slide*1.18+scroll*1.3,[-.15,.14,-.10][i]+sin(t*1.55)*.026-slide*.26)
  pack.position.set(slide*.72,(mobile?-.119:0)*worldH+.033*sin(t*2.25),-.24-abs(slide)*1.4)
  decor.forEach((m,k)=>{
   const [id,x,y,w,r]=bits[k],mult=mobile?1.35:1
   const xx=mobile?[-2,14,78,92,9,23,77,72][k]:x,yy=mobile?[34,4,1,43,75,89,74,89][k]:y
   let z=(k%3-1)*.8,depth=(9-z)/9,s=worldW*w*.01*mult*depth
   m.scale.setScalar(s)
   m.position.set((xx*.01-.5+w*.005)*worldW*depth+rx*z*.14+slide*(k%2?.5:-.5),(.5-yy*.01)*worldH/1.44*depth-s*.44+.04*sin(t*1.7+k)-ry*z*.1,z)
   m.rotation.set(.16*sin(t+k),id===5?.35:.55*sin(.85*t+k),-r*PI/180+.26*sin(t*.8+k)+slide)
  })
  renderer.render(scene,camera)
  if(motion && scrollY < height*1.12)refresh()
 }
 function change(d){phase=motion?1:0;dir=d;target=turn=0;label();refresh()}
 const handle=document.querySelector('#pack')
 handle.onpointerdown=e=>{if(!e.isPrimary)return;e.stopPropagation();drag={x:e.clientX,y:turn};handle.setPointerCapture(e.pointerId)}
 handle.onpointermove=e=>{if(drag){target=drag.y+(e.clientX-drag.x)*PI/handle.clientWidth;refresh()}}
 function label(){document.querySelector('#spin').lastChild.nodeValue=Math.round(target/PI)%2?'Ver frente':'Ver reverso'}
 handle.onlostpointercapture=()=>{drag=null;target=Math.round(target/PI)*PI;label();refresh()}
 document.querySelector('#spin').onclick=()=>{target=Math.round(target/PI)*PI+PI;label();refresh()}
 if(motion)stage.addEventListener('pointermove',e=>{if(!drag&&e.pointerType==='mouse'){mx=e.clientX/width-.5;my=e.clientY/innerHeight-.4}})
 stage.onpointerleave=()=>{mx=my=0}
 canvas.onwebglcontextlost=()=>{stopped=true;stage.classList.remove('ready');canvas.remove()}
 size();cancelAnimationFrame(raf);render(performance.now());stage.append(canvas);stage.classList.add('ready')
 window.addEventListener('scroll',()=>{if(motion&&scrollY<height*1.12)refresh()},{passive:true})
 new ResizeObserver(size).observe(stage)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)refresh()}).observe(stage)
 return change
}
