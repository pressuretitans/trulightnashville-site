/* TruLight Nashville homepage.
   The page scrolls natively (so Mac trackpads, mouse wheels, keys and swipes all behave normally) over invisible
   full-height snap points, one per step. The visible screens are fixed and fade in place to match the snap point. */
(function(){
const root=document.documentElement;
if(!root.classList.contains('deck'))return;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const screens=$$('.screen');
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const steps=[];
screens.forEach((sc,i)=>{const n=+(sc.dataset.steps||1);for(let k=0;k<n;k++)steps.push([i,k])});

/* invisible snap track */
const track=document.createElement('div');track.className='snaps';track.setAttribute('aria-hidden','true');
steps.forEach(()=>{const d=document.createElement('div');d.className='snap';track.appendChild(d)});
document.body.appendChild(track);
const snaps=[...track.children];

/* side dots */
const dots=document.createElement('nav');dots.className='dots';dots.setAttribute('aria-label','Sections');
screens.forEach((sc,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<span>'+(sc.dataset.label||'')+'</span>';b.setAttribute('aria-label',sc.dataset.label||('Section '+(i+1)));b.addEventListener('click',()=>jumpScreen(i));dots.appendChild(b)});
document.body.appendChild(dots);
const hint=document.createElement('div');hint.className='hint';hint.innerHTML='<i></i>Scroll';document.body.appendChild(hint);

function warm(i){for(let j=Math.max(0,i-1);j<Math.min(screens.length,i+3);j++)screens[j].querySelectorAll('img[data-src]').forEach(im=>{im.src=im.dataset.src;im.removeAttribute('data-src')})}

/* holiday stage */
const H=(()=>{const sc=$('.holidays');if(!sc)return null;
  return{data:JSON.parse(sc.dataset.scenes),frames:[...sc.querySelectorAll('.frames img')],big:sc.querySelector('.big'),sub:sc.querySelector('.sub'),count:sc.querySelector('.count b'),rail:[...sc.querySelectorAll('.rail i')],beam:sc.querySelector('.beam'),state:-1}})();
function setHoliday(k,animate){if(!H||H.state===k)return;const prev=H.state;H.state=k;
  H.frames.forEach((f,j)=>{f.classList.toggle('instant',!animate);f.classList.toggle('shown',j<=k)});
  H.rail.forEach((r,j)=>r.classList.toggle('done',j<=k));
  if(animate&&prev>=0&&!RM){const fwd=k>prev,b=H.beam;b.style.setProperty('--beam',H.data[fwd?k:prev].glow);b.classList.remove('go','back');void b.offsetWidth;b.classList.add(fwd?'go':'back')}
  const d=H.data[k];let j=0;H.big.classList.remove('in');
  H.big.innerHTML=d.n.split(' ').map(w=>'<span class="wd">'+w.split('').map(ch=>'<span class="ch" style="transition-delay:'+((j++)*18+(animate?250:0))+'ms">'+ch+'</span>').join('')+'</span>').join(' ');
  requestAnimationFrame(()=>requestAnimationFrame(()=>H.big.classList.add('in')));
  H.sub.textContent=d.s;H.count.textContent=String(k+1).padStart(2,'0')}

function countUps(sc){sc.querySelectorAll('[data-count]').forEach(el=>{if(el.dataset.done)return;el.dataset.done=1;const to=+el.dataset.count,suf=el.dataset.suffix||'',t0=performance.now(),d=RM?1:1200;
  const ease=t=>1-Math.pow(1-t,3),fmt=v=>to>=1e6?(v/1e6).toFixed(v>=to?0:1)+'M':Math.round(v).toLocaleString();
  const st=t=>{const k=Math.min(1,(t-t0)/d);el.textContent=fmt(to*ease(k))+suf;if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)})}

let cur=-1,freeze=false;
function show(n,animate){
  n=Math.max(0,Math.min(steps.length-1,n));if(n===cur)return;
  const [si,st]=steps[n],prevScreen=cur<0?-1:steps[cur][0];cur=n;
  warm(si);
  if(si!==prevScreen){
    screens.forEach((sc,i)=>{const on=i===si;sc.classList.toggle('on',on);sc.setAttribute('aria-hidden',on?'false':'true');if(on)sc.removeAttribute('inert');else sc.setAttribute('inert','')});
    const sy=screens[si].querySelector('.scroll-y');if(sy)sy.scrollTop=0;
  }
  const sc=screens[si];sc.dataset.state=st;
  if(sc.classList.contains('holidays'))setHoliday(st,animate&&si===prevScreen);
  if(sc.querySelector('[data-count]'))countUps(sc);
  [...dots.children].forEach((b,i)=>b.setAttribute('aria-current',i===si?'true':'false'));
  const top=$('.top');if(top)top.classList.toggle('solid',n>0);
  if(n>0)hint.classList.add('gone');
  history.replaceState(null,'',si===0?location.pathname:'#'+sc.id);
}
function nearest(){const y=scrollY;let best=0,bd=1e9;snaps.forEach((s,i)=>{const d=Math.abs(s.offsetTop-y);if(d<bd){bd=d;best=i}});return best}
let ticking=false;
addEventListener('scroll',()=>{if(freeze||ticking)return;ticking=true;requestAnimationFrame(()=>{ticking=false;show(nearest(),true)})},{passive:true});

/* Mouse wheels and trackpads: one swipe or notch = one screen.
   A new swipe is spotted by a pause or by the scroll speeding up again, so Mac trackpad momentum doesn't swallow it. */
const hist=[];let lastT=0,wlock=0;
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
addEventListener('wheel',e=>{
  if(e.ctrlKey||freeze)return;
  const dy=e.deltaMode===1?e.deltaY*16:e.deltaY;if(!dy||Math.abs(dy)<Math.abs(e.deltaX))return;
  const sy=e.target.closest&&e.target.closest('.scroll-y');
  if(sy&&sy.scrollHeight>sy.clientHeight+2&&(dy>0?sy.scrollTop+sy.clientHeight<sy.scrollHeight-2:sy.scrollTop>2))return;
  e.preventDefault();
  const t=performance.now(),gap=t-lastT;lastT=t;hist.push(Math.abs(dy));if(hist.length>16)hist.shift();
  let fresh=gap>200;
  if(!fresh&&hist.length>=8){const a=avg(hist.slice(-4)),b=avg(hist.slice(-8,-4));fresh=a>b*1.3+1}
  if(!fresh||t<wlock)return;
  wlock=t+650;jump(cur+(dy>0?1:-1),true);
},{passive:false});
function jump(n,animate){n=Math.max(0,Math.min(steps.length-1,n));show(n,!!animate);window.scrollTo({top:snaps[n].offsetTop,behavior:'instant'})}
function jumpScreen(i){const n=steps.findIndex(s=>s[0]===i);if(n>=0)jump(n)}
function jumpId(id){const i=screens.findIndex(s=>s.id===id);if(i>=0){jumpScreen(i);return true}return false}

document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
  const u=new URL(a.getAttribute('href'),location.href);if(u.pathname!==location.pathname||!u.hash)return;
  if(jumpId(u.hash.slice(1))){e.preventDefault();const nv=$('.nav');if(nv)nv.classList.remove('open')}});

/* typing in the form: phones scroll the page to show the keyboard, so hold the screen still */
document.addEventListener('focusin',e=>{if(e.target.matches&&e.target.matches('input,textarea,select'))freeze=true});
document.addEventListener('focusout',e=>{if(!(e.target.matches&&e.target.matches('input,textarea,select')))return;freeze=false;
  setTimeout(()=>{if(!document.activeElement||!document.activeElement.matches('input,textarea,select'))window.scrollTo({top:snaps[cur].offsetTop,behavior:'instant'})},60)});

addEventListener('resize',()=>{if(!freeze)window.scrollTo({top:snaps[Math.max(0,cur)].offsetTop,behavior:'instant'})});

const start=location.hash?screens.findIndex(s=>s.id===location.hash.slice(1)):-1;
if('scrollRestoration' in history)history.scrollRestoration='manual';
jump(start>0?steps.findIndex(s=>s[0]===start):0);

/* hero: the lights come up a moment after the page loads */
setTimeout(()=>{const h=$('.hero');if(h)h.classList.add('lit')},RM?0:900);
})();
