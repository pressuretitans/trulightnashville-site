/* TruLight Nashville homepage: each scroll, swipe or arrow key swaps to the next screen in place. */
(function(){
const root=document.documentElement;
if(!root.classList.contains('deck'))return;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const screens=$$('.screen');
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const steps=[];
screens.forEach((sc,i)=>{const n=+(sc.dataset.steps||1);for(let k=0;k<n;k++)steps.push([i,k])});
let cur=-1,lock=0,lastWheel=0,fresh=true,acc=0;

/* side dots */
const dots=document.createElement('nav');dots.className='dots';dots.setAttribute('aria-label','Sections');
screens.forEach((sc,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<span>'+(sc.dataset.label||'')+'</span>';b.setAttribute('aria-label',sc.dataset.label||('Section '+(i+1)));b.addEventListener('click',()=>goScreen(i));dots.appendChild(b)});
document.body.appendChild(dots);
const hint=document.createElement('div');hint.className='hint';hint.innerHTML='<i></i>Scroll';document.body.appendChild(hint);

/* lazy images: load the screen you're on and the next two */
function warm(i){for(let j=i;j<Math.min(screens.length,i+3);j++)screens[j].querySelectorAll('img[data-src]').forEach(im=>{im.src=im.dataset.src;im.removeAttribute('data-src')})}

/* holiday stage */
const H=(()=>{const sc=$('.holidays');if(!sc)return null;const data=JSON.parse(sc.dataset.scenes);
  return{sc,data,frames:[...sc.querySelectorAll('.frames img')],big:sc.querySelector('.big'),sub:sc.querySelector('.sub'),count:sc.querySelector('.count b'),rail:[...sc.querySelectorAll('.rail i')],beam:sc.querySelector('.beam'),state:0}})();
function setHoliday(k,animate){if(!H)return;const prev=H.state;H.state=k;
  H.frames.forEach((f,j)=>f.classList.toggle('shown',j<=k));
  H.rail.forEach((r,j)=>r.classList.toggle('done',j<=k));
  if(animate&&k!==prev&&!RM){const fwd=k>prev,b=H.beam;b.style.setProperty('--beam',H.data[fwd?k:prev].glow);b.classList.remove('go','back');void b.offsetWidth;b.classList.add(fwd?'go':'back')}
  const d=H.data[k];let j=0;
  H.big.classList.remove('in');
  H.big.innerHTML=d.n.split(' ').map(w=>'<span class="wd">'+w.split('').map(ch=>'<span class="ch" style="transition-delay:'+((j++)*22+(animate?380:0))+'ms">'+ch+'</span>').join('')+'</span>').join(' ');
  requestAnimationFrame(()=>requestAnimationFrame(()=>H.big.classList.add('in')));
  H.sub.textContent=d.s;H.count.textContent=String(k+1).padStart(2,'0')}

/* count-ups when the specs screen opens */
function countUps(sc){sc.querySelectorAll('[data-count]').forEach(el=>{if(el.dataset.done)return;el.dataset.done=1;const to=+el.dataset.count,suf=el.dataset.suffix||'',t0=performance.now(),d=RM?1:1400;
  const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,fmt=v=>to>=1e6?(v/1e6).toFixed(v>=to?0:1)+'M':Math.round(v).toLocaleString();
  const st=t=>{const k=Math.min(1,(t-t0)/d);el.textContent=fmt(to*ease(k))+suf;if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)})}

function go(n,fromLoad){
  n=Math.max(0,Math.min(steps.length-1,n));if(n===cur)return;
  const [si,st]=steps[n],prevScreen=cur<0?-1:steps[cur][0];cur=n;
  warm(si);
  screens.forEach((sc,i)=>{const on=i===si;sc.classList.toggle('on',on);sc.setAttribute('aria-hidden',on?'false':'true');if(on)sc.removeAttribute('inert');else sc.setAttribute('inert','')});
  const sc=screens[si];sc.dataset.state=st;
  if(sc.classList.contains('holidays'))setHoliday(st,si===prevScreen&&!fromLoad);
  if(sc.querySelector('[data-count]'))countUps(sc);
  const lb=sc.querySelector('.leds');if(lb)lb.classList.add('on');
  [...dots.children].forEach((b,i)=>b.setAttribute('aria-current',i===si?'true':'false'));
  const top=$('.top');if(top)top.classList.toggle('solid',n>0);
  if(n>0)hint.classList.add('gone');
  if(sc.id&&!fromLoad)history.replaceState(null,'',si===0?location.pathname:'#'+sc.id);
  const sy=sc.querySelector('.scroll-y');if(sy&&si!==prevScreen)sy.scrollTop=0;
  lock=performance.now()+(RM?250:950);
}
function goScreen(i){const n=steps.findIndex(s=>s[0]===i);if(n>=0)go(n)}
function goId(id){const i=screens.findIndex(s=>s.id===id);if(i>=0){goScreen(i);return true}return false}

/* can an inner panel still scroll in this direction? */
function innerScroll(t,dir){const el=t&&t.closest&&t.closest('.scroll-y');if(!el||el.scrollHeight<=el.clientHeight+2)return false;
  return dir>0?el.scrollTop+el.clientHeight<el.scrollHeight-2:el.scrollTop>2}

addEventListener('wheel',e=>{
  const dir=Math.sign(e.deltaY);if(!dir||Math.abs(e.deltaY)<Math.abs(e.deltaX))return;
  if(innerScroll(e.target,dir))return;
  e.preventDefault();
  const now=performance.now();
  if(now-lastWheel>260)fresh=true;lastWheel=now;
  if(now<lock||!fresh)return;
  acc+=e.deltaY;if(Math.abs(acc)<28)return;
  acc=0;fresh=false;go(cur+dir);
},{passive:false});

let ty=null,tx=null,tt=null;
addEventListener('touchstart',e=>{const t=e.touches[0];ty=t.clientY;tx=t.clientX;tt=e.target},{passive:true});
addEventListener('touchend',e=>{if(ty===null)return;const t=e.changedTouches[0],dy=ty-t.clientY,dx=tx-t.clientX;const tgt=tt;ty=null;
  if(Math.abs(dy)<50||Math.abs(dy)<Math.abs(dx)*1.2)return;
  if(tgt&&tgt.closest&&tgt.closest('input,textarea,select,.lab .swatches'))return;
  const dir=dy>0?1:-1;if(innerScroll(tgt,dir))return;
  if(performance.now()<lock)return;go(cur+dir)},{passive:true});
addEventListener('touchmove',e=>{if(!(e.target.closest&&e.target.closest('.scroll-y,input,textarea')))e.preventDefault()},{passive:false});

addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]'))return;
  const k=e.key;let d=0;
  if(k==='ArrowDown'||k==='PageDown'||(k===' '&&!e.shiftKey))d=1;else if(k==='ArrowUp'||k==='PageUp'||(k===' '&&e.shiftKey))d=-1;
  else if(k==='Home'){e.preventDefault();go(0);return}else if(k==='End'){e.preventDefault();go(steps.length-1);return}
  if(!d)return;if(innerScroll(document.activeElement,d))return;e.preventDefault();if(performance.now()<lock)return;go(cur+d)});

/* in-page links (#quote, /#colors) */
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
  const u=new URL(a.getAttribute('href'),location.href);if(u.pathname!==location.pathname||!u.hash)return;
  if(goId(u.hash.slice(1))){e.preventDefault();const n=$('.nav');if(n)n.classList.remove('open')}});

/* form fields: keep the quote screen in view when the keyboard opens */
document.addEventListener('focusin',e=>{const sc=e.target.closest&&e.target.closest('.screen');if(sc&&!sc.classList.contains('on'))goScreen(screens.indexOf(sc))});

const start=location.hash&&screens.findIndex(s=>s.id===location.hash.slice(1));
go(start>0?steps.findIndex(s=>s[0]===start):0,true);
})();
