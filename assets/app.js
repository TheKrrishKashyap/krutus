function startKrutus(){
const lifecycle=new AbortController(),{signal}=lifecycle
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)],root=document.documentElement
const reduce=matchMedia('(prefers-reduced-motion:reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)'),slow=navigator.connection?.saveData
const header=$('header'),drawer=$('#drawer'),menu=$('#menu'),steps=$('.steps')
let previous=scrollY,queued=false,locked=false,timer
function themes(){for(const a of all('.theme'))a.setAttribute('aria-label',root.dataset.theme==='light'?'Switch to dark theme':'Switch to light theme')}
themes()
for(const a of all('.theme'))a.onclick=()=>{
root.classList.add('switching');root.dataset.theme=root.dataset.theme==='light'?'dark':'light'
try{localStorage.krutusTheme=root.dataset.theme}catch{}
themes();clearTimeout(timer);timer=setTimeout(()=>root.classList.remove('switching'),360)
}
function toggle(open){
locked=open;drawer.hidden=!open;document.body.classList.toggle('menuOpen',open);menu.setAttribute('aria-expanded',open);menu.setAttribute('aria-label',open?'Close menu':'Open menu')
for(const a of all('main,footer'))a.inert=open
if(open){header.classList.remove('away');drawer.querySelector('a').focus()}else menu.focus({preventScroll:true})
}
menu.onclick=()=>toggle(drawer.hidden)
document.addEventListener('keydown',e=>{if(!drawer.hidden&&e.key==='Escape')toggle(false)},{signal})
matchMedia('(min-width:721px)').addEventListener('change',e=>{if(e.matches&&locked)toggle(false)},{signal})
for(const a of all('.row button'))a.onclick=()=>{const active=a.closest('.row').classList.toggle('open');a.setAttribute('aria-expanded',active);document.getElementById(a.getAttribute('aria-controls')).setAttribute('aria-hidden',!active)}
const clamp=t=>Math.max(0,Math.min(1,t))
const thumbs=all('.thumb')
function update(){
queued=false
if(signal.aborted)return
const y=Math.max(0,scrollY),h=innerHeight
if(!locked&&Math.abs(y-previous)>6){header.classList.toggle('away',y>previous&&y>125);previous=y}
header.classList.toggle('scrolled',y>12)
header.style.setProperty('--read',clamp(y/Math.max(root.scrollHeight-h,1)))
if(steps){const rect=steps.getBoundingClientRect();steps.style.setProperty('--step',clamp((h*.66-rect.top)/rect.height))}
if(reduce.matches)return
for(const el of thumbs){const box=el.getBoundingClientRect();if(box.bottom>0&&box.top<h)el.style.setProperty('--drift',((box.top+box.height/2-h/2)/h*1.3)+'%')}
}
function schedule(){if(!queued){requestAnimationFrame(update);queued=true}}
addEventListener('scroll',schedule,{passive:true,signal});addEventListener('resize',schedule,{signal});update()
const observe=new IntersectionObserver(entries=>{for(const {target:el,isIntersecting:on} of entries){
el.classList.toggle('in',on)
if(on&&el.classList.contains('reveal')){el.classList.remove('waiting');observe.unobserve(el)}
if(on&&el.hasAttribute('data-number')){let start=performance.now();let tick=t=>{const n=reduce.matches?1:clamp((t-start)/960);el.textContent=(+el.dataset.number*(1-(1-n)**3)).toLocaleString('en',{maximumFractionDigits:1});if(n<1)requestAnimationFrame(tick)};requestAnimationFrame(tick);observe.unobserve(el)}
if(el.matches('.cover video'))on&&!slow&&!reduce.matches?play(el):stop(el)
if(el.matches('.thumb video')&&!on)stop(el)
}},{threshold:0.08})
for(const el of all('.reveal,.steps>div,.marquee,[data-number],.cover video,.thumb video')){
if(el.matches('.reveal')&&el.getBoundingClientRect().top>innerHeight)el.classList.add('waiting');observe.observe(el)}
function play(v){
if(!v.src)v.src=window.krutusAsset?.(v.dataset.src)||v.dataset.src
v.muted=true
v.onplaying=()=>{v.classList.add('playing')}
v.play().catch(()=>{})
}
function stop(v){v.pause();v.classList.remove('playing')}
document.addEventListener('visibilitychange',()=>{for(const v of all('.cover video,.thumb video'))if(document.hidden)stop(v);else if(v.matches('.cover .in')&&!reduce.matches&&!slow)play(v)},{signal})
reduce.addEventListener('change',()=>{schedule()},{signal})
if(fine.matches&&!reduce.matches){
for(const el of all('.btn')){
const move=el
el.onpointermove=e=>{let r=el.getBoundingClientRect(),x=((e.clientX-r.left)/r.width-.5)*12,y=((e.clientY-r.top)/r.height-.5)*12;move.style.transform='translate('+x+'px,'+y+'px)'}
el.onpointerleave=()=>move.style.transform=''
}
for(const th of thumbs){
const v=th.querySelector('video'),cursor=th.querySelector('.view')
th.onpointerenter=()=>{if(!slow)play(v)}
th.onpointermove=e=>{let r=th.getBoundingClientRect();th.classList.add('moving');cursor.style.left=Math.max(66,Math.min(r.width-66,e.clientX-r.left))+'px';cursor.style.top=Math.max(28,Math.min(r.height-28,e.clientY-r.top))+'px'}
th.onpointerleave=()=>{th.classList.remove('moving');stop(v)}
}
}
const form=$('#enquiry')
if(form){
const fields=form.elements,status=form.querySelector('[role=status]'),send=form.querySelector('button'),original=send.innerHTML
const hash=location.hash.split('#').pop()
if([...fields.service.options].some(o=>o.value===hash))fields.service.value=hash
fields.email.oninput=()=>fields.email.setCustomValidity(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.value)?'':'Please enter a valid work email.')
fields.website.onblur=()=>{const value=fields.website.value.trim();if(value&&!value.includes('://'))fields.website.value='https://'+value}
fields.project.oninput=()=>fields.project.setCustomValidity(fields.project.value.trim().length<10?'Please add at least 10 characters about the project.':'')
form.onsubmit=e=>{
 e.preventDefault()
 if(!form.reportValidity()||form.elements.fax.value)return
 const f=form.elements
 const email=form.closest('.contact').querySelector('a[href^="mailto:"]').getAttribute('href')
 const brief=['Hi Krrish,','',f.project.value.trim(),'','Name: '+f.name.value.trim(),'Work email: '+f.email.value.trim(),'Company: '+f.company.value.trim(),f.website.value?'Website: '+f.website.value.trim():'','Service: '+f.service.selectedOptions[0].textContent,'Monthly budget: '+f.budget.value.trim()].join('\r\n')
 const url=email+'?subject='+encodeURIComponent('Krutus enquiry from '+f.company.value.trim())+'&body='+encodeURIComponent(brief)
 const msg=form.querySelector('[role=status]')
 msg.textContent=url.length>1900?'This brief is long. Copy it into an email to '+email.slice(7)+'.':'Send the message in your email app. If it didn’t open, copy your brief and email '+email.slice(7)+'.'
 const copy=document.createElement('button')
 copy.type='button';copy.className='btn outline';copy.textContent='Copy brief';copy.style.display='flex';copy.style.marginTop='12px'
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(brief);copy.textContent='Copied'}catch{const box=document.createElement('textarea');box.readOnly=true;box.value=brief;box.setAttribute('aria-label','Enquiry text');msg.append(box);box.select()}}
 msg.append(copy)
 if(url.length<=1900)window.location.href=url
}
}return ()=>{observe.disconnect();lifecycle.abort();clearTimeout(timer);root.classList.remove('switching');for(const v of all('video'))v.pause()}
}
if(!window.krutusOffline)startKrutus()
