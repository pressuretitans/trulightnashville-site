/* where this visitor came from (first page of the visit): referrer host and utm tags only */
const SRC=(()=>{try{let v=sessionStorage.getItem('tl_src');if(v===null){const q=new URLSearchParams(location.search),r=document.referrer?new URL(document.referrer).hostname.replace(/^www\./,''):'';
  const u=[q.get('utm_source'),q.get('utm_medium'),q.get('utm_campaign')].filter(Boolean).join('/');
  v=u||(r&&r!==location.hostname?r:'direct');sessionStorage.setItem('tl_src',v)}return v}catch(_){return ''}})();
/* TruLight Nashville — interactions. Vanilla JS, no libraries. */
(function(){
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const root=document.documentElement,DECK=root.classList.contains('deck');

/* Header + menu */
const top=$('.top');
const onHead=()=>{if(!DECK&&top)top.classList.toggle('solid',scrollY>40)};
const mb=$('.menu-btn');
if(mb){mb.addEventListener('click',()=>{const n=$('.nav');const o=n.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
  $$('.nav a').forEach(a=>a.addEventListener('click',()=>{$('.nav').classList.remove('open');mb.setAttribute('aria-expanded','false')}))}

/* Reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
if(!DECK)$$('.rv').forEach(el=>io.observe(el));

/* Lazy-load images marked data-src when they get close */
const lz=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.querySelectorAll('img[data-src]').forEach(i=>{i.src=i.dataset.src;i.removeAttribute('data-src')});lz.unobserve(e.target)}}),{rootMargin:'1200px 0px'});
if(!DECK)$$('[data-lazy]').forEach(el=>lz.observe(el));

/* Pinned progress */
const pins=$$('[data-pin]');
const pinP=el=>{const r=el.getBoundingClientRect(),h=r.height-innerHeight;return h>0?clamp(-r.top/h,0,1):0};

/* Holiday stage */
const stage=$('#holidays[data-pin]');let H=null;
if(stage){
  const frames=[...stage.querySelectorAll('.frames img')];
  const data=JSON.parse(stage.dataset.scenes);
  frames.forEach((f,k)=>f.style.zIndex=k+1);
  H={frames,data,big:stage.querySelector('.big'),sub:stage.querySelector('.sub'),count:stage.querySelector('.count b'),rail:[...stage.querySelectorAll('.rail i')],beam:stage.querySelector('.beam'),shown:-1};
}
function drawStage(p){
  const N=H.frames.length,seg=p*(N-1),i=Math.min(N-1,Math.floor(seg)),t=seg-i;
  const a=i>=N-1?0:ease(clamp((t-.18)/.64,0,1));
  H.frames.forEach((f,k)=>{let c;if(k<=i)c='inset(0 0 0 0)';else if(k===i+1)c=`inset(0 ${(1-a)*100}% 0 0)`;else c='inset(0 100% 0 0)';if(f._c!==c){f.style.clipPath=c;f._c=c}});
  if(a>0&&a<1){H.beam.style.opacity=Math.sin(Math.PI*a).toFixed(3);H.beam.style.left=(a*100)+'%';H.beam.style.setProperty('--beam',H.data[i+1].glow)}else H.beam.style.opacity=0;
  const show=a>.5?i+1:i;
  if(show!==H.shown){H.shown=show;const d=H.data[show];
    let j=0;H.big.innerHTML=d.n.split(' ').map(w=>'<span class="wd">'+w.split('').map(ch=>`<span class="ch" style="transition-delay:${(j++)*18}ms">${ch}</span>`).join('')+'</span>').join(' ');
    const chs=H.big.querySelectorAll('.ch');chs.forEach(c=>{c.style.opacity=0;c.style.transform='translateY(.35em)'});
    requestAnimationFrame(()=>requestAnimationFrame(()=>chs.forEach(c=>{c.style.opacity=1;c.style.transform='none'})));
    H.sub.textContent=d.s;H.count.textContent=String(show+1).padStart(2,'0')}
  H.rail.forEach((r,k)=>r.style.setProperty('--f',k<=i?1:(k===i+1?a:0)));
}

/* Close-up tips */
const tips=$$('#closeup .tip');
/* Horizontal gallery */
const inst=$('#installs'),track=inst&&inst.querySelector('.track');
function sizeInstalls(){if(!inst||!track)return;const over=track.scrollWidth-innerWidth+44;inst.style.height=(innerHeight+Math.max(0,over))+'px';inst._over=Math.max(0,over)}
sizeInstalls();addEventListener('resize',sizeInstalls);addEventListener('load',sizeInstalls);

/* Process line */
const steps=$('.steps'),stepEls=$$('.step');

function frame(){
  onHead();
  pins.forEach(el=>{const r=el.getBoundingClientRect();if(r.bottom<-50||r.top>innerHeight+50)return;const p=pinP(el);el.style.setProperty('--p',p.toFixed(4));
    if(el===stage&&H)drawStage(p);
    if(el.id==='closeup')tips.forEach((t,k)=>t.classList.toggle('on',p>.12+k*.22));
    if(el===inst&&track)track.style.setProperty('--x',(-p*inst._over).toFixed(1)+'px');
    if(el.classList.contains('page-hero'))0;
  });
  if(steps){const r=steps.getBoundingClientRect();const p=clamp((innerHeight*.75-r.top)/r.height,0,1);steps.style.setProperty('--p',p);
    stepEls.forEach((s,k)=>s.classList.toggle('lit',p>=(k/(stepEls.length))+.02))}
  $$('.page-hero').forEach(h=>{const r=h.getBoundingClientRect();h.style.setProperty('--p',clamp(-r.top/r.height,0,1))});
}
let ticking=false;
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(()=>{frame();ticking=false})}},{passive:true});
addEventListener('resize',frame);frame();

/* Count-ups */
const cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target,to=+el.dataset.count,suf=el.dataset.suffix||'',t0=performance.now(),d=RM?1:1400;
  const fmt=v=>to>=1e6?(v/1e6).toFixed(v>=to?0:1)+'M':Math.round(v).toLocaleString();
  const st=t=>{const k=clamp((t-t0)/d,0,1);el.textContent=fmt(to*ease(k))+suf;if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st);cio.unobserve(el)}),{threshold:.6});
if(!DECK)$$('[data-count]').forEach(el=>cio.observe(el));

/* LED ring demo */
const leds=$('.leds');
if(leds){const cols=['#ff4d6d','#3ddc84','#4d7cff','#ff9f1c','#b44dff','#00d4ff'];let k=0;
  new IntersectionObserver(es=>es.forEach(e=>leds.classList.toggle('on',e.isIntersecting)),{threshold:.5}).observe(leds);
  setInterval(()=>{k=(k+1)%cols.length;leds.style.setProperty('--c',cols[k])},1400)}

/* Color lab */
const lab=$('.lab');
if(lab){const view=lab.querySelector('.view'),base=view.querySelector('img.base'),label=view.querySelector('.label'),btns=[...lab.querySelectorAll('.sw')];let busy=false;
  btns.forEach(b=>b.addEventListener('click',()=>{if(busy||b.getAttribute('aria-pressed')==='true')return;busy=true;
    btns.forEach(x=>x.setAttribute('aria-pressed',x===b));
    const n=new Image();n.className='next';n.alt=b.dataset.alt;n.src=b.dataset.img;view.insertBefore(n,label);
    const go=()=>{requestAnimationFrame(()=>requestAnimationFrame(()=>n.classList.add('go')));setTimeout(()=>{base.src=n.src;base.alt=n.alt;n.remove();busy=false},RM?50:1150)};
    label.textContent=b.dataset.name;
    (n.decode?n.decode():Promise.resolve()).then(go,go)}))}

/* Service-area map */
const map=$('.mapbox');
if(map){const card=$('.town-card'),towns=JSON.parse(map.dataset.towns);
  const pick=id=>{const t=towns[id];if(!t)return;map.querySelectorAll('.town').forEach(g=>g.classList.toggle('sel',g.dataset.id===id));
    card.innerHTML=`<h3>${t.name}</h3><p>${t.blurb}</p>`+(t.url?`<a class="btn ghost" href="${t.url}">Permanent lights in ${t.name} →</a>`:`<a class="btn ghost" href="/service-area.html#${id}">More about ${t.name} →</a>`)};
  map.querySelectorAll('.town').forEach(g=>{g.addEventListener('click',()=>pick(g.dataset.id));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(g.dataset.id)}})});
  pick(map.dataset.start||'franklin')}

/* Quote form -> Google Apps Script (Sheet + phone alert) */
const GAS='https://script.google.com/macros/s/AKfycbxW3v5O9UYVQ5SQl4PcVEQd9IUP0qwPPEsET4H4f3wYX8aB6wHC6y5_gZgX_H8f5rHr/exec';
/* Quick quote: tap an answer to move on; Back steps back. Without JS every step simply shows. */
$$('form.qq').forEach(f=>{
  f.classList.add('js');
  const steps=[...f.querySelectorAll('.qq-s')],n=f.querySelector('.qq-n b'),bar=f.querySelector('.qq-bar i');let cur=0;
  const go=i=>{cur=Math.max(0,Math.min(steps.length-1,i));steps.forEach((s,k)=>s.classList.toggle('on',k===cur));
    if(n)n.textContent=cur+1;if(bar)bar.style.transform='scaleX('+((cur+1)/steps.length)+')';
    if(cur===steps.length-1&&!matchMedia('(pointer:coarse)').matches){const nm=f.elements.name;nm&&setTimeout(()=>nm.focus(),250)}};
  f.addEventListener('click',e=>{const r=e.target.closest&&e.target.closest('input[type=radio]');if(!r)return;
    const k=steps.indexOf(r.closest('.qq-s'));if(k===cur)setTimeout(()=>go(cur+1),200)});
  f.querySelectorAll('.qq-back').forEach(b=>b.addEventListener('click',()=>go(cur-1)));
  f._qqgo=go;go(0);
});
/* "Get a quote" buttons open the quick quote pop-up wherever you are (falls back to the #quote section) */
const sheet=document.getElementById('qqsheet');
if(sheet&&typeof sheet.showModal==='function'){
  const close=()=>{sheet.close()};
  sheet.addEventListener('close',()=>root.classList.remove('qq-open'));
  sheet.querySelector('.qq-x').addEventListener('click',close);
  sheet.addEventListener('click',e=>{if(e.target===sheet)close()});
  ['wheel','touchstart','touchmove','keydown'].forEach(t=>sheet.addEventListener(t,e=>e.stopPropagation(),{passive:true}));
  document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||sheet.contains(a))return;
    const h=a.getAttribute('href');if(h!=='#quote'&&h!=='/#quote')return;
    e.preventDefault();e.stopPropagation();const f=sheet.querySelector('form');f.classList.remove('done');f._qqgo&&f._qqgo(0);
    root.classList.add('qq-open');sheet.showModal();const nav=document.getElementById('nav');nav&&nav.classList.remove('open')},true);
}
$$('form.qform').forEach(f=>{
  const m=f.querySelector('.msg');
  f.addEventListener('submit',async e=>{e.preventDefault();
    if(f.elements._honey&&f.elements._honey.value)return;
    const b=f.querySelector('button[type=submit]');b.disabled=true;m.textContent='Sending…';
    const d={};new FormData(f).forEach((v,k)=>{if(k[0]!=='_'&&String(v).trim())d[k]=String(v).trim()});
    const cv=f.elements._cover&&f.elements._cover.value,st=f.elements._stories&&f.elements._stories.value;
    if(cv||st){const q='Quick quote: '+[cv,st].filter(Boolean).join(' · ');d.notes=d.notes?q+' | '+d.notes:q}
    d.page=(f.dataset.page||location.pathname+(f.closest('dialog')?' (quick quote pop-up)':''))+(SRC?' | via '+SRC:'');
    const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);let ok=false;
    try{const r=await fetch(f.dataset.endpoint||GAS,{method:'POST',signal:c.signal,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(d)});ok=(await r.json()).ok===true}catch(_){}
    clearTimeout(t);b.disabled=false;
    if(ok){m.textContent="Got it! Michael will text you from (615) 576-0797 with your quote.";f.reset();f.classList.add('done');
      try{window.dataLayer&&dataLayer.push({event:'lead'})}catch(_){}
      try{window.fbq&&fbq('track','Lead',{content_name:'Quote request'},{eventID:'web-lead-'+Date.now()})}catch(_){};return}
    const body='Quote request\nName: '+(d.name||'')+'\nPhone: '+(d.phone||'')+'\nAddress: '+(d.address||'')+(d.notes?'\n'+d.notes:'');
    const touch=matchMedia('(pointer:coarse)').matches,a=document.createElement('a');a.className='btn';a.style.marginTop='10px';
    if(touch){a.href='sms:+16155760797?&body='+encodeURIComponent(body);a.textContent='Text my request instead'}
    else{a.href='mailto:pmokllc@gmail.com?subject='+encodeURIComponent('Quote request - '+(d.name||''))+'&body='+encodeURIComponent(body);a.textContent='Email my request instead'}
    m.replaceChildren("That didn't go through on our end. "+(touch?'Tap below to text the same details, or call (615) 576-0797.':'Click below to email the same details, or call or text (615) 576-0797.'),document.createElement('br'),a)});
});

$$('.yr').forEach(e=>e.textContent=new Date().getFullYear());
})();
