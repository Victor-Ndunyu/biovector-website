const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const menu=$('#menu'),nav=$('#nav')
function toggle(open){menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);menu.textContent=open?'Close':'Menu'}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}})
document.addEventListener('click',e=>{if(!e.target.closest('header'))toggle(false)})
const meter=$('progress')
function scrollUpdate(){
 $('header').classList.toggle('compact',scrollY>90)
 if(meter)meter.value=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)
}
addEventListener('scroll',scrollUpdate,{passive:true});scrollUpdate()
for(const a of all('[data-photo]')){
 const update=()=>{const pic=$('.index img');pic.src=a.dataset.photo;pic.alt=a.dataset.alt;$('.index div small').textContent='Field photography / '+a.querySelector('small').textContent}
 a.onfocus=a.onmouseenter=update
}
const gallery=all('[data-category]'),dialog=$('dialog')
for(const b of all('[data-filter]'))b.onclick=()=>{
 for(const f of all('[data-filter]'))f.setAttribute('aria-pressed',String(f===b))
 for(const p of gallery)p.hidden=b.dataset.filter!=='all'&&b.dataset.filter!==p.dataset.category
}
if(dialog){
 let current
 function view(b){current=b;const i=b.querySelector('img');$('dialog img').src=i.src;$('dialog img').alt=i.alt;$('dialog p').textContent=i.alt}
 function move(n){const items=gallery.filter(x=>!x.hidden);view(items[(items.indexOf(current)+n+items.length)%items.length])}
 for(const b of gallery)b.onclick=()=>{view(b);dialog.showModal()}
 $('#close').onclick=()=>dialog.close();$('#prev').onclick=()=>move(-1);$('#next').onclick=()=>move(1)
 dialog.onkeydown=e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)}
}

const old={'#team':'/about#team','#partners':'/partnerships','#contact':'/contact','#research':'/work','#vector':'/services/vector-research-surveillance','#biosecurity':'/services/biosecurity','#training':'/services/training','#services':'/services','#partner':'/partnerships'}
if(location.pathname==='/'&&Object.hasOwn(old,location.hash))location.replace(old[location.hash])
if(location.hash.startsWith('#insights-')){const a=document.getElementById(location.hash.slice(1));if(a?.href)location.replace(a.href)}
const form=$('form')
if(form){
 const btn=$('form button'),status=$('[role=status]'),topic=new URLSearchParams(location.search).get('topic')
 if(all('option').some(o=>o.value===topic))$('select').value=topic
 btn.disabled=false
 form.onsubmit=async e=>{
 e.preventDefault();btn.disabled=true;status.textContent='Sending…'
 try{
 const res=await fetch('/api/enquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form))),signal:AbortSignal.timeout(15000)})
 const data=await res.json()
 if(!res.ok||!data.reference)throw Error()
 form.reset();status.textContent='Enquiry recorded. Keep this reference — '+data.reference
 }catch{status.textContent='We could not confirm receipt. Your message is still here. Please email contact@biovectorafrica.com.'}
 finally{btn.disabled=false}
 }
}
const groups=all('.navgroup button')
function collapse(except){
 for(const b of groups)if(b!==except){b.setAttribute('aria-expanded','false');b.nextElementSibling.hidden=true}
}
nav.addEventListener('click',e=>{if(e.target.closest('a')){collapse();toggle(false)}})
$('header').addEventListener('focusout',e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))toggle(false)})
matchMedia('(max-width:1100px)').addEventListener('change',()=>{collapse();toggle(false)})
for(const b of groups){
 b.onclick=()=>{collapse(b);const panel=b.nextElementSibling;panel.hidden=!panel.hidden;b.setAttribute('aria-expanded',String(!panel.hidden))}
 b.parentElement.onfocusout=e=>{if(!b.parentElement.contains(e.relatedTarget))collapse()}
}
document.addEventListener('click',e=>{if(!e.target.closest('.navgroup'))collapse()})
document.addEventListener('keydown',e=>{
 const b=groups.find(x=>!x.nextElementSibling.hidden)
 if(e.key==='Escape'&&b){e.stopImmediatePropagation();collapse();b.focus()}
},true)

if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
 const seen=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   entry.target.classList.add('inview')
   seen.unobserve(entry.target)
  }
 },{rootMargin:'0px 0px -8% 0px'})
 all('.spread,.index,.purpose,.invite,footer').forEach(el=>seen.observe(el))
}
