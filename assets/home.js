/* TruLight Nashville homepage.
   Scrolling (trackpad, wheel, swipe, keys) moves a "position" instead of the page. Everything is drawn from that
   position, so the current screen fades into the next one as you move, the dusk photo lights up as you scroll,
   and the holiday wipe follows your fingers. Inside a screen it stays where you stop; between screens it settles on the nearest one. */
(function(){
const root=document.documentElement;
const FLOW=root.classList.contains('flow');
if(!root.classList.contains('deck')&&!FLOW)return;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const screens=$$('.screen');
if(FLOW){flowMode();return}
const steps=[];const first={};
screens.forEach((sc,i)=>{const n=+(sc.dataset.steps||1);first[i]=steps.length;for(let k=0;k<n;k++)steps.push([i,k])});
const MAX=steps.length-1;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const smooth=t=>t*t*(3-2*t);
let H=innerHeight;addEventListener('resize',()=>{H=innerHeight});

/* side dots + hint */
const dots=document.createElement('nav');dots.className='dots';dots.setAttribute('aria-label','Sections');
screens.forEach((sc,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<span>'+(sc.dataset.label||'')+'</span>';b.setAttribute('aria-label',sc.dataset.label||('Section '+(i+1)));b.addEventListener('click',()=>goTo(first[i]));dots.appendChild(b)});
document.body.appendChild(dots);
const hint=document.createElement('div');hint.className='hint';hint.innerHTML='<i></i>Scroll';document.body.appendChild(hint);

function warm(i){for(let j=Math.max(0,i-1);j<Math.min(screens.length,i+3);j++)screens[j].querySelectorAll('img[data-src]').forEach(im=>{im.src=im.dataset.src;im.removeAttribute('data-src')})}

/* hero */
const hero=$('.hero');
/* holiday stage */
const HS=(()=>{const sc=$('.holidays');if(!sc)return null;
  return{sc,idx:screens.indexOf(sc),data:JSON.parse(sc.dataset.scenes),frames:[...sc.querySelectorAll('.frames img')],big:sc.querySelector('.big'),sub:sc.querySelector('.sub'),count:sc.querySelector('.count b'),rail:[...sc.querySelectorAll('.rail i b')],beam:sc.querySelector('.beam'),shown:-1}})();
function holidayTitle(k){if(HS.shown===k)return;HS.shown=k;const d=HS.data[k];let j=0;HS.big.classList.remove('in');
  HS.big.innerHTML=d.n.split(' ').map(w=>'<span class="wd">'+w.split('').map(ch=>'<span class="ch" style="transition-delay:'+((j++)*16)+'ms">'+ch+'</span>').join('')+'</span>').join(' ');
  requestAnimationFrame(()=>requestAnimationFrame(()=>HS.big.classList.add('in')));
  HS.sub.textContent=d.s;HS.count.textContent=String(k+1).padStart(2,'0')}
function drawHoliday(p){/* p = 0..scenes-1 */
  const N=HS.frames.length;let beamOn=0,beamX=0,beamCol='';
  for(let k=1;k<N;k++){const f=smooth(clamp(p-(k-1),0,1));HS.frames[k].style.clipPath='inset(0 '+((1-f)*100).toFixed(2)+'% 0 0)';
    if(f>0&&f<1){beamOn=Math.sin(Math.PI*f);beamX=f*100;beamCol=HS.data[k].glow}}
  HS.beam.style.opacity=beamOn.toFixed(3);HS.beam.style.left=beamX+'%';if(beamCol)HS.beam.style.setProperty('--beam',beamCol);
  HS.rail.forEach((b,k)=>b.style.transform='scaleX('+(k===0?1:smooth(clamp(p-(k-1),0,1))).toFixed(3)+')');
  holidayTitle(clamp(Math.round(p),0,N-1))}

function countUps(sc){sc.querySelectorAll('[data-count]').forEach(el=>{if(el.dataset.done)return;el.dataset.done=1;const to=+el.dataset.count,suf=el.dataset.suffix||'',t0=performance.now(),d=1200;
  const ease=t=>1-Math.pow(1-t,3),fmt=v=>to>=1e6?(v/1e6).toFixed(v>=to?0:1)+'M':Math.round(v).toLocaleString();
  const st=t=>{const k=Math.min(1,(t-t0)/d);el.textContent=fmt(to*ease(k))+suf;if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)})}

/* draw everything for a position */
let pos=0,active=-1;
function render(){
  const i=Math.floor(pos),t=pos-i;
  const a=steps[clamp(i,0,MAX)],b=steps[clamp(i+1,0,MAX)];
  const op=new Array(screens.length).fill(0),sc=new Array(screens.length).fill(1);
  if(a[0]===b[0]||t===0){op[a[0]]=1}
  else{const e=smooth(t);op[a[0]]=1-e;op[b[0]]=e}
  screens.forEach((s,k)=>{const o=op[k];s.style.opacity=o.toFixed(3);s.style.visibility=o>0.001?'visible':'hidden';s.style.transform=sc[k]===1?'':'scale('+sc[k].toFixed(4)+')'});
  /* hero: dusk -> lights on, follows the scroll */
  if(hero){const h=clamp(pos-first[screens.indexOf(hero)],0,1);hero.style.setProperty('--h',h.toFixed(3))}
  /* holidays: wipe follows the scroll */
  if(HS&&op[HS.idx]>0)drawHoliday(clamp(pos-first[HS.idx],0,HS.frames.length-1));
  /* the screen you're mostly looking at */
  const cur=steps[clamp(Math.round(pos),0,MAX)][0];
  if(cur!==active){active=cur;warm(cur);
    screens.forEach((s,k)=>{const on=k===cur;s.classList.toggle('on',on);s.setAttribute('aria-hidden',on?'false':'true');if(on)s.removeAttribute('inert');else s.setAttribute('inert','')});
    const sy=screens[cur].querySelector('.scroll-y');if(sy)sy.scrollTop=0;
    if(screens[cur].querySelector('[data-count]'))countUps(screens[cur]);
    [...dots.children].forEach((d,k)=>d.setAttribute('aria-current',k===cur?'true':'false'));
    history.replaceState(null,'',cur===0?location.pathname:'#'+screens[cur].id)}
  const top=$('.top');if(top)top.classList.toggle('solid',pos>.35);
  if(pos>.1)hint.classList.add('gone');
}
let rq=false;const draw=()=>{if(rq)return;rq=true;requestAnimationFrame(()=>{rq=false;render()})};

/* settling animation */
let base=0,anim=null,settleT=null,dest=0;
function animateTo(target,ms){target=clamp(target,0,MAX);dest=target;stop();clearTimeout(settleT);
  const from=pos,d=target-from;if(Math.abs(d)<1e-4){pos=target;base=target;draw();return}
  const dur=ms||clamp(650+Math.abs(d)*850,650,1500),t0=performance.now();
  const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
  const step=now=>{const k=Math.min(1,(now-t0)/dur);pos=from+d*ease(k);render();if(k<1)anim=requestAnimationFrame(step);else{anim=null;pos=target;base=target;render()}};
  anim=requestAnimationFrame(step)}
/* inside one screen (the dusk-to-lights-on hero, the holiday wipe) the position stays wherever you stop,
   like a scrub bar. Only a half-finished change between two different screens settles. */
function within(p){const i=Math.floor(p);if(p-i<1e-3)return true;return steps[clamp(i,0,MAX)][0]===steps[clamp(i+1,0,MAX)][0]}
function settle(){if(within(pos)){base=clamp(Math.round(pos),0,MAX);return}
  const d=pos-base;let target=base;if(d>.08)target=base+1;else if(d<-.08)target=base-1;animateTo(target)}
function goTo(n){/* jumps: quick fade straight to the target */
  n=clamp(n,0,MAX);stop();clearTimeout(settleT);
  if(Math.abs(n-pos)<=1.01){animateTo(n);return}
  root.classList.add('jumping');pos=n;base=n;render();setTimeout(()=>root.classList.remove('jumping'),420)}
function stop(){cancelAnimationFrame(anim);anim=null;cancelAnimationFrame(chase);chase=null}
/* wheel + trackpad: the wheel sets a goal and the screen follows it at a calm, capped speed,
   so one hard swipe can't flip a screen in a blink or skip past the next one */
const FULL=1100;/* ms: the fastest one full screen change can be */
let goal=0,chase=null,chaseT=0,lockT=0;
function follow(){if(chase)return;chaseT=performance.now();
  const step=now=>{const dt=Math.min(120,now-chaseT);chaseT=now;const d=goal-pos,a=Math.abs(d);
    if(a<.002){pos=goal;chase=null;render();return}
    pos+=Math.sign(d)*Math.min(a*(1-Math.exp(-dt/170)),dt/FULL);render();chase=requestAnimationFrame(step)};
  chase=requestAnimationFrame(step)}
function settleWheel(){if(lockT)return;if(within(goal)){base=clamp(Math.round(goal),0,MAX);return}
  const d=goal-base;goal=clamp(d>.08?base+1:(d<-.08?base-1:base),0,MAX);if(goal!==base)lockT=performance.now();base=goal;follow()}
function startGesture(){stop();clearTimeout(settleT);base=clamp(Math.round(pos),0,MAX)}

/* can an inner text panel still scroll this way? */
function panelCan(t,dir){const el=t&&t.closest&&t.closest('.scroll-y');if(!el||el.scrollHeight<=el.clientHeight+2)return false;
  return dir>0?el.scrollTop+el.clientHeight<el.scrollHeight-2:el.scrollTop>2}

/* trackpad + wheel */
const hist=[];let lastT=0,owner='deck';
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
addEventListener('wheel',e=>{
  if(e.ctrlKey)return;
  const dy=e.deltaMode===1?e.deltaY*16:(e.deltaMode===2?e.deltaY*H:e.deltaY);if(!dy||Math.abs(dy)<Math.abs(e.deltaX))return;
  const now=e.timeStamp||performance.now(),gap=now-lastT;lastT=now;hist.push(Math.abs(dy));if(hist.length>16)hist.shift();
  let fresh=gap>220;if(!fresh&&hist.length>=8){fresh=avg(hist.slice(-4))>avg(hist.slice(-8,-4))*1.3+1}
  if(fresh)owner=panelCan(e.target,Math.sign(dy))?'panel':'deck';
  if(owner==='panel')return;
  e.preventDefault();
  /* one swipe = one step. After a step, ignore the rest of that swipe until it has gone quiet (or it's clearly a new push) */
  if(lockT){const done=!chase||Math.abs(goal-pos)<.12,quiet=gap>220,push=now-lockT>FULL+250&&(fresh||Math.abs(dy)>=60);
    if(!done||!(quiet||push))return;lockT=0;base=clamp(Math.round(goal),0,MAX)}
  if(anim){stop();goal=pos}else if(!chase)goal=pos;
  if(fresh&&!chase)base=clamp(Math.round(goal),0,MAX);
  clearTimeout(settleT);
  goal=clamp(goal+dy/(H*.9),Math.max(0,base-1),Math.min(MAX,base+1));
  const m=goal-base,to=base+Math.sign(m),cross=!within(goal)||(Number.isInteger(goal)&&steps[goal][0]!==steps[base][0]);
  if(m&&Math.abs(m)>=(cross?.35:1)){goal=clamp(to,0,MAX);base=goal;lockT=now}
  else settleT=setTimeout(settleWheel,220);
  follow();
},{passive:false});

/* touch */
let ty=null,tpos=0,tmode=null,tv=0,tlast=0,tlastY=0;
addEventListener('touchstart',e=>{if(e.touches.length!==1)return;const tg=e.target;if(tg.closest&&tg.closest('input,textarea,select'))return;
  ty=e.touches[0].clientY;tmode=null;tv=0;tlast=performance.now();tlastY=ty;startGesture();tpos=pos},{passive:true});
addEventListener('touchmove',e=>{if(ty===null)return;const y=e.touches[0].clientY,dy=ty-y;
  if(tmode===null){if(Math.abs(dy)<6)return;tmode=panelCan(e.target,Math.sign(dy))?'panel':'deck'}
  if(tmode!=='deck')return;e.preventDefault();
  const now=performance.now();tv=(tlastY-y)/Math.max(1,now-tlast);tlast=now;tlastY=y;
  pos=clamp(tpos+dy/(H*.7),Math.max(0,base-1),Math.min(MAX,base+1));draw()},{passive:false});
addEventListener('touchend',()=>{if(ty===null)return;ty=null;if(tmode!=='deck'){tmode=null;return}tmode=null;
  if(within(pos)){if(tv>.35)animateTo(Math.min(Math.ceil(pos-1e-3),base+1));else if(tv<-.35)animateTo(Math.max(Math.floor(pos+1e-3),base-1));return}
  const d=pos-base;let target=base;if(d>.12||tv>.35)target=base+1;else if(d<-.12||tv<-.35)target=base-1;animateTo(target)},{passive:true});

/* keys */
addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]'))return;
  const k=e.key;let d=0;
  if(k==='ArrowDown'||k==='PageDown'||(k===' '&&!e.shiftKey))d=1;else if(k==='ArrowUp'||k==='PageUp'||(k===' '&&e.shiftKey))d=-1;
  else if(k==='Home'){e.preventDefault();goTo(0);return}else if(k==='End'){e.preventDefault();goTo(MAX);return}
  if(!d||panelCan(document.activeElement,d))return;e.preventDefault();
  const tgt=clamp((anim?dest:chase?goal:Math.round(pos))+d,0,MAX);base=tgt-d;animateTo(tgt)});

/* in-page links (#quote, /#colors) */
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
  const u=new URL(a.getAttribute('href'),location.href);if(u.pathname!==location.pathname||!u.hash)return;
  const i=screens.findIndex(s=>s.id===u.hash.slice(1));if(i<0)return;e.preventDefault();
  const nv=$('.nav');if(nv)nv.classList.remove('open');goTo(first[i])});

addEventListener('hashchange',()=>{const i=screens.findIndex(s=>s.id===location.hash.slice(1));if(i>=0&&steps[Math.round(pos)][0]!==i)goTo(first[i])});
/* desktop: shrink a screen's content slightly if it would otherwise need its own scrolling */
function fitScreens(){screens.forEach(s=>{const y=s.querySelector('.scroll-y');if(!y)return;
  let f=y.querySelector(':scope>.fit');if(!f){f=document.createElement('div');f.className='fit';while(y.firstChild)f.appendChild(y.firstChild);y.appendChild(f)}
  f.style.zoom='';if(innerWidth<=860)return;
  const over=y.scrollHeight-y.clientHeight;if(over>1)f.style.zoom=Math.max(.72,(y.clientHeight-6)/y.scrollHeight).toFixed(3)})}
fitScreens();addEventListener('resize',fitScreens);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitScreens);addEventListener('load',fitScreens);
const start=location.hash?screens.findIndex(s=>s.id===location.hash.slice(1)):-1;
pos=base=start>0?first[start]:0;render();

/* Phones: a normal page that scrolls natively, so nothing scrolls inside a box.
   The hero and the holiday wipe sit in tall sections with a sticky "pin": they stay on screen
   and play as you scroll through them, then the page carries on. Other sections fade in (site.js .rv). */
function flowMode(){
  const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),sm=t=>t*t*(3-2*t);
  const hero=$('.hero'),hol=$('.holidays');
  const pin=sc=>{if(!sc)return;const p=document.createElement('div');p.className='pin';while(sc.firstChild)p.appendChild(sc.firstChild);sc.appendChild(p)};
  pin(hero);pin(hol);
  const load=im=>{if(!im.dataset.src)return;im.decoding='async';im.src=im.dataset.src;im.removeAttribute('data-src')};
  /* the hero and holiday photos load right away, so nothing pops in mid-animation; the rest shortly before they arrive */
  [hero,hol].forEach(s=>s&&s.querySelectorAll('img[data-src]').forEach(load));
  const lz=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.querySelectorAll('img[data-src]').forEach(load);lz.unobserve(e.target)}),{rootMargin:'1200px 0px'});
  screens.forEach(s=>lz.observe(s));
  /* text fades in a touch before it's on screen, not after */
  const rio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target)}}),{rootMargin:'0px 0px 12% 0px'});
  $$('.screen .rv').forEach(el=>rio.observe(el));
  /* holiday wipe: each photo sits in a sliding window (.fw) and slides the other way inside it,
     so the reveal is two GPU transforms instead of re-clipping a full-screen photo every frame */
  let H=null;
  if(hol){H={data:JSON.parse(hol.dataset.scenes),frames:[...hol.querySelectorAll('.frames img')],big:hol.querySelector('.big'),sub:hol.querySelector('.sub'),
    count:hol.querySelector('.count b'),rail:[...hol.querySelectorAll('.rail i b')],beam:hol.querySelector('.beam'),shown:-1,last:-1};
    H.win=H.frames.map((im,k)=>{if(!k)return null;const w=document.createElement('div');w.className='fw';im.parentNode.insertBefore(w,im);w.appendChild(im);im.style.clipPath='none';return w})}
  const title=k=>{if(H.shown===k)return;H.shown=k;const d=H.data[k];let j=0;H.big.classList.remove('in');
    H.big.innerHTML=d.n.split(' ').map(w=>'<span class="wd">'+w.split('').map(ch=>'<span class="ch" style="transition-delay:'+((j++)*16)+'ms">'+ch+'</span>').join('')+'</span>').join(' ');
    requestAnimationFrame(()=>requestAnimationFrame(()=>H.big.classList.add('in')));H.sub.textContent=d.s;H.count.textContent=String(k+1).padStart(2,'0')};
  const wipe=p=>{if(Math.abs(p-H.last)<1e-4)return;H.last=p;const N=H.frames.length;let bOn=0,bX=0,bC='';
    for(let k=1;k<N;k++){const f=sm(cl(p-(k-1),0,1)),o=((1-f)*100).toFixed(3);
      H.win[k].style.transform='translate3d(-'+o+'%,0,0)';H.frames[k].style.transform='translate3d('+o+'%,0,0)';
      if(f>0&&f<1){bOn=Math.sin(Math.PI*f);bX=f*W;bC=H.data[k].glow}}
    H.beam.style.opacity=bOn.toFixed(3);H.beam.style.transform='translate3d('+bX.toFixed(1)+'px,0,0)';if(bC)H.beam.style.setProperty('--beam',bC);
    H.rail.forEach((b,k)=>b.style.transform='scaleX('+(k===0?1:sm(cl(p-(k-1),0,1))).toFixed(3)+')');title(cl(Math.round(p),0,N-1))};
  /* Positions are measured once (and again only when the width changes, e.g. rotating the phone).
     The phone's address bar sliding in and out changes the window height while you scroll; ignoring that keeps
     the animations from jumping. Each frame then only reads scrollY: no layout work while scrolling. */
  const probe=document.createElement('div');probe.style.cssText='position:fixed;left:0;top:0;width:1px;height:100vh;height:100svh;visibility:hidden;pointer-events:none';document.body.appendChild(probe);
  let V=innerHeight,W=innerWidth,hT=0,hR=1,lT=0,lR=1,lH=0,lastH=-1;
  const measure=()=>{V=probe.offsetHeight||innerHeight;W=innerWidth;const y=scrollY;
    if(hero){hT=hero.getBoundingClientRect().top+y;hR=Math.max(1,hero.offsetHeight-V)}
    if(hol){lT=hol.getBoundingClientRect().top+y;lH=hol.offsetHeight;lR=Math.max(1,lH-V)}};
  let rq=false;
  const draw=()=>{rq=false;const y=scrollY;
    if(hero){const h=+sm(cl((y-hT)/hR/.85,0,1)).toFixed(3);if(h!==lastH){lastH=h;hero.style.setProperty('--h',h)}}
    if(H&&y+V>lT-100&&y<lT+lH+100)wipe(cl((y-lT)/lR/.9,0,1)*(H.frames.length-1))};
  const req=()=>{if(!rq){rq=true;requestAnimationFrame(draw)}};
  addEventListener('scroll',req,{passive:true});
  addEventListener('resize',()=>{if(innerWidth!==W){measure();req()}});
  addEventListener('load',()=>{measure();req()});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{measure();req()});
  measure();draw();
}
})();
