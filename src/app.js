import {mount} from './scene.js'
let change3D
const $=s=>document.querySelector(s), pics=ASSETS
const products=[
['Tarrazú','Chocolate, naranja y miel','medio',8500,'#f8b389','#681f10','#a73719',22],
['Naranjo','Manzana, lima y panela','claro',8900,'#a7ce9d','#113e2b','#246040',20],
['Valle Central','Cacao, almendra y caramelo','medio oscuro',8200,'#dfaed1','#451431','#782456',12.6]]
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
let current=0,cart=[0,0,0],start
try{const saved=JSON.parse(localStorage.bruma1);if(saved?.length===3&&saved.every(v=>Number.isSafeInteger(v)&&v>=0))cart=saved}catch{}
const money=v=>'₡'+String(v).replace(/\B(?=(\d{3})+(?!\d))/g,'.')
$('#farm').src=pics[7]
const bits=[[5,-4,8,14,22,2],[3,23,10,4.6,95,0],[4,72,6,3.3,10,1],[3,93,16,10,63,3],[3,10,78,6,-70,0],[4,33,82,3.4,42,1],[5,73,72,9,78,0],[3,61,87,4.4,15,0]]
bits.forEach(([id,x,y,w,r,blur],k)=>{
let el=document.createElement('div');el.className='deco'
let my=[34,4,1,43,75,94,74,94][k],mx=[-2,14,78,92,9,23,77,72][k]
el.style.cssText='--mx:'+mx+'%;--my:'+my+'%;left:'+x+'%;top:'+y+'%;width:'+w+'vw;filter:blur('+blur+'px)'
let im=new Image;im.src=pics[id];im.alt='';el.append(im);$('.stage').append(el)
gsap.set(im,{rotation:r})
if(motion)gsap.to(im,{rotation:r+18,y:10+k,duration:2.6+k*.25,repeat:-1,yoyo:true,ease:'sine.inOut'})
})
const picks=products.map(([name],i)=>{
let btn=document.createElement('button');btn.className='pick';btn.setAttribute('aria-label',name)
let img=new Image;img.src=pics[i];img.alt='';btn.append(img)
btn.onclick=()=>{if(i!==current)select(i,i>current?1:-1)}
$('#next').before(btn);return btn})
function select(i,d=1){
current=(i+3)%3
let [name,notes,roast,price,bg,ink,title,size]=products[current]
for(let [key,val] of Object.entries({bg,ink,title}))document.body.style.setProperty('--'+key,val)
$('h1').textContent=name;$('h1').style.fontSize=size+'vw'
$('#notes').textContent=notes;$('#roast').textContent='Tueste '+roast+'  ·  En grano  ·  340 g'
$('#price').textContent=money(price);$('#bag').src=pics[current];$('#bag').alt='Bruma '+name
picks.forEach((b,j)=>b.setAttribute('aria-pressed',j===current))
change3D?.(d);const angle=[10,-9,7][current]
if(!motion){gsap.set('#bag',{rotation:angle});return}
gsap.fromTo('#bag',{xPercent:60*d,rotation:angle+24*d,rotationY:65*d,opacity:0,scale:.7},{opacity:1,xPercent:0,rotation:angle,rotationY:0,scale:1,duration:.34,ease:'expo.out',overwrite:true})
gsap.fromTo('h1',{xPercent:-12*d,opacity:0},{xPercent:0,opacity:1,duration:.30,ease:'power3.out',overwrite:true})
gsap.fromTo('#profile',{opacity:0,y:12},{opacity:1,y:0,duration:.22,overwrite:true})
gsap.fromTo('.deco',{x:k=>d*(k%2?44:-54),rotation:40*d},{x:0,rotation:0,duration:.32,ease:'power3.out',overwrite:true})
}
select(0)
$('#prev').onclick=()=>select(current-1,-1);$('#next').onclick=()=>select(current+1)
document.onkeydown=e=>{if($('dialog').open||e.altKey||e.ctrlKey)return
if(e.key==='ArrowLeft')$('#prev').click();if(e.key==='ArrowRight')$('#next').click()}
$('.stage').onpointerdown=e=>{if(e.target.closest('button'))return;start=e.clientX;$('.stage').setPointerCapture(e.pointerId)}
$('.stage').onpointerup=e=>{if(e.target.closest('button'))return;if(e.target.closest('#pack')&&change3D)return;if(Math.abs(e.clientX-start)>35)(e.clientX<start?$('#next'):$('#prev')).click()}
if(motion){
gsap.to('#pack',{y:-10,repeat:-1,yoyo:true,duration:2.2,ease:'sine.inOut'})
$('#cafe').onpointermove=e=>{if(!change3D&&e.pointerType==='mouse')gsap.to('#pack',{rotationY:(e.clientX/innerWidth-.5)*25,rotationX:(.5-e.clientY/innerHeight)*16,transformPerspective:800,duration:.18,overwrite:'auto'})}
onscroll=()=>{let t=Math.min(scrollY/innerHeight,1)
gsap.set('.stage',{yPercent:t*23,scale:1-.18*t,rotation:t*-9})
gsap.set('#farm',{yPercent:10*(t-1),scale:1.15-.15*t})}
onscroll()}
const modal=$('dialog')
function save(){try{localStorage.bruma1=JSON.stringify(cart)}catch{}
$('#count').textContent=cart.reduce((a,b)=>a+b,0)}
save()
function draw(done=false){
let total=0,html=''
cart.forEach((n,i)=>{if(!n)return
let [name,,,price]=products[i];total+=price*n
html+='<div class="line"><img alt="" src="'+pics[i]+'"><div><strong>'+name+'</strong><small>340 g en grano</small><br><button data-id="'+i+'" data-n="-1" aria-label="Restar '+name+'">−</button> '+n+' <button data-id="'+i+'" data-n="1" aria-label="Sumar '+name+'">+</button></div><b>'+money(price*n)+'</b></div>'})
$('#items').innerHTML=html+(total?'<p class="row">Total <b>'+money(total)+'</b></p><small>Compra de prueba. No se harán cobros ni envíos.</small><button class="buy" id="checkout">Simular compra</button>':'<p>'+(done?'¡Compra simulada con éxito! No se realizó ningún cobro.':'Tu carrito está vacío.')+'</p>')+'<button id="back" style="margin:24px auto;display:block;text-decoration:underline">Seguir explorando</button>'
}
function openCart(){draw();modal.showModal();if(motion)gsap.fromTo(modal,{xPercent:100},{xPercent:0,duration:.24,ease:'power3.out'})}
$('.cart').onclick=openCart;$('#add').onclick=()=>{cart[current]++;save();openCart()}
modal.onclick=e=>{let btn=e.target.closest('button')
if(!btn){if(e.clientX<modal.getBoundingClientRect().left)modal.close();return}
if(btn.id==='close'||btn.id==='back')modal.close()
if(btn.id==='checkout'){cart=[0,0,0];save();draw(true);$('#back').focus()}
if(btn.dataset.id){cart[btn.dataset.id]+=Number(btn.dataset.n);save();draw();($('[aria-label="'+btn.ariaLabel+'"]')||$('#back')).focus()}}


mount($('.stage'),pics,products,bits,motion,()=>current).then(fn=>{change3D=fn;if(fn){gsap.killTweensOf('.deco img');gsap.killTweensOf('#pack');gsap.set('#pack',{clearProps:'transform'})}}).catch(console.warn)
