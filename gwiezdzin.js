'use strict';
(()=>{
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const drawer=$('#drawer'), box=$('#lightbox'), scans=all('[data-scan]'), sheet=$('.sheet'), image=sheet.querySelector('img');
if(!box||typeof box.showModal!=='function')return;
document.body.classList.add('live');
$('.menu').onclick=()=>{drawer.showModal();drawer.scrollTop=0;};
$('.print').onclick=()=>window.print();
all('[data-close]').forEach(x=>x.onclick=()=>x.closest('dialog').close());
drawer.addEventListener('click',e=>{if(e.target.closest('a')||e.clientX<drawer.getBoundingClientRect().left)drawer.close();});
let pos=0, factor=1, base=0;
function scale(n=1,reset=false){
 const r=sheet.clientWidth,h=sheet.clientHeight,w=parseFloat(image.style.width)||r;
 const x=(sheet.scrollLeft+r/2)/w,y=(sheet.scrollTop+h/2)/w;
 factor=Math.max(1,Math.min(10,n));
 const width=Math.round(base*factor);
 image.style.width=width+'px';
 sheet.scrollTop=reset?0:Math.max(0,y*width-h/2);
 sheet.scrollLeft=reset?0:Math.max(0,x*width-r/2);
 $('#minus').disabled=factor<=1;$('#plus').disabled=factor>=10;
 image.style.cursor=factor>=4?'zoom-out':'zoom-in';
}
function fit(){
 if(!image.naturalWidth)return;
 base=Math.min(sheet.clientWidth-1,sheet.clientHeight*image.naturalWidth/image.naturalHeight);
 scale(1,true);
}
function show(n){
 pos=n;
 const a=scans[pos],map=pos===0;
 if(!box.open)box.showModal();
 $('#scanname').textContent=(map?'':pos+' / '+(scans.length-1)+'  ·  ')+a.dataset.title;
 $('#prev').hidden=map;$('#next').hidden=map;
 $('#prev').disabled=n===1;$('#next').disabled=n===scans.length-1;
 $('#full').href=a.href;$('#full').textContent='Otwórz obraz ↗';
 image.alt=a.dataset.title;
 image.onload=fit;image.src=a.href;
 if(image.complete)fit();
}
scans.forEach((a,i)=>a.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();show(i);});
$('#prev').onclick=()=>{if(pos>1)show(pos-1);};
$('#next').onclick=()=>{if(pos>0&&pos<scans.length-1)show(pos+1);};
$('#minus').onclick=()=>scale(factor/1.5);
$('#plus').onclick=()=>scale(factor*1.5);
$('#fit').onclick=fit;
image.onclick=e=>{
 const x=e.offsetX/image.clientWidth,y=e.offsetY/image.clientWidth;
 if(factor>=4){fit();return;}
 scale(factor*2);sheet.scrollLeft=image.clientWidth*x-sheet.clientWidth/2;sheet.scrollTop=image.clientWidth*y-sheet.clientHeight/2;
};
box.onkeydown=e=>{
 if(pos===0&&e.key.startsWith('Arrow'))return;
 if(e.key==='ArrowRight')$('#next').click();
 if(e.key==='ArrowLeft')$('#prev').click();
 if(e.key==='+')$('#plus').click();
 if(e.key==='-')$('#minus').click();
};
window.addEventListener('resize',()=>{if(box.open)fit()});
const key='gwiezdzin-rozdzial-v1', chapters=all('.prose section'), resume=$('#resume');
const read=k=>{try{return localStorage.getItem(k);}catch{return null;}};
const save=(k,v)=>{try{localStorage.setItem(k,v);}catch{}};
if(resume){
 const size=$('.adjust');
 function setSize(large){
  document.body.classList.toggle('larger',large);size.textContent=large?'A−':'A+';
  size.setAttribute('aria-pressed',String(large));size.setAttribute('aria-label',large?'A−, przywróć rozmiar tekstu':'A+, powiększ tekst');
 }
 setSize(read(key+'-size')==='duzy');
 size.onclick=()=>{
  const para=all('.prose p').find(p=>p.getBoundingClientRect().bottom>90);
  const old=para?.getBoundingClientRect().top;
  setSize(!document.body.classList.contains('larger'));
  if(para&&old<innerHeight)window.scrollBy(0,para.getBoundingClientRect().top-old);
  save(key+'-size',document.body.classList.contains('larger')?'duzy':'zwykly');
 };
 const last=chapters.find(x=>x.id===read(key));
 const audio=document.createElement('p');audio.className='duration';audio.textContent='Ta opowieść nie ma jeszcze nagrania.';$('.duration')?.after(audio);
 if(last){resume.href='#'+last.id;resume.textContent='Wznów od rozdz. '+last.querySelector('.eyebrow').textContent.slice(0,2);resume.hidden=false;}
}
let pending=false, previous='';
const progress=$('.progress');
function update(){
 pending=false;
 progress.style.width=Math.max(0,Math.min(100,100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))+'%';
 if(!chapters.length)return;
 const active=chapters.find(c=>{const r=c.getBoundingClientRect();return r.top<innerHeight*.45&&r.bottom>innerHeight*.45;});
 if(active&&previous!==active.id){
  save(key,active.id);previous=active.id;
  // Wspólny spis ostatnio czytanych opowieści dla strony głównej portalu.
  if(resume)try{
   const k='ziemia-czarne.lektura.1',o=JSON.parse(localStorage.getItem(k)||'{}')||{};
   o['gwiezdzin']={id:active.id,t:active.querySelector('h2')?.textContent.trim()||'',n:'Gwieździn',d:Date.now()};
   localStorage.setItem(k,JSON.stringify(o));
  }catch{}
 }
}
window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(update)}},{passive:true});
update();
})();

(()=>{function showRegisters(){const el=document.querySelector('#metryki');if(el&&location.hash==='#metryki'){el.open=true;el.scrollIntoView({block:'start'});}}window.addEventListener('hashchange',showRegisters);showRegisters()})();