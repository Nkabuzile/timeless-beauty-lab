'use strict';
/* ============================================================
   TIMELESS BEAUTY LAB — Main JS
   ============================================================ */

/* ── Navbar ─────────────────────────────────────────────────── */
(function(){
  const nav    = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  const links  = document.getElementById('navLinks');
  if(!nav) return;

  function onScroll(){
    nav.classList.toggle('scrolled', window.scrollY > 60);
    highlightNav();
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  toggle?.addEventListener('click', ()=>{
    const open = toggle.classList.toggle('open');
    links?.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  document.querySelectorAll('.nav-a').forEach(a=>{
    a.addEventListener('click',()=>{
      toggle?.classList.remove('open');
      links?.classList.remove('open');
      toggle?.setAttribute('aria-expanded','false');
      document.body.style.overflow='';
    });
  });

  function highlightNav(){
    let cur='';
    document.querySelectorAll('section[id]').forEach(s=>{
      if(window.scrollY >= s.offsetTop - 130) cur = s.id;
    });
    document.querySelectorAll('.nav-a:not(.nav-cta)').forEach(a=>{
      a.classList.toggle('active', a.getAttribute('href')==='#'+cur);
    });
  }
})();

/* ── Hero video — 3 clips, non-stop, crossfade ───────────────── */
(function(){
  /*
    Three <video> elements, one per clip, all stacked via CSS.
    Only one is visible at a time (opacity:1 via .hero-vid-active).
    When the active clip ends  →  fade it out, fade next one in.
    Cycle: 0 → 1 → 2 → 0 → 1 → 2 … forever.
  */
  const vids = [
    document.getElementById('heroVid0'),
    document.getElementById('heroVid1'),
    document.getElementById('heroVid2'),
  ];

  if(vids.some(v => !v)) return; // bail if any element is missing

  let current = 0;

  /* When each clip ends, advance to the next one */
  vids.forEach((vid, i) => {
    vid.addEventListener('ended', () => {
      if(i !== current) return;          // ignore stale events
      const next = (current + 1) % vids.length;
      vids[current].classList.remove('hero-vid-active'); // fade out
      current = next;
      vids[current].currentTime = 0;    // rewind before playing
      vids[current].classList.add('hero-vid-active');   // fade in
      vids[current].play().catch(()=>{});
    });
  });

  /* Start the first clip */
  vids[0].play().catch(()=>{});
})();

/* ── Scroll-reveal ───────────────────────────────────────────── */
(function(){
  if(window.matchMedia('(prefers-reduced-motion:reduce)').matches){
    document.querySelectorAll('.rev,.rev-l,.rev-r').forEach(e=>e.classList.add('vis'));
    return;
  }
  const obs = new IntersectionObserver(entries=>{
    entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('vis'); obs.unobserve(e.target); }});
  },{threshold:.1,rootMargin:'0px 0px -40px 0px'});
  document.querySelectorAll('.rev,.rev-l,.rev-r').forEach(e=>obs.observe(e));
})();

/* ── Gallery filter ──────────────────────────────────────────── */
(function(){
  document.querySelectorAll('.gal-filter').forEach(group=>{
    group.querySelectorAll('.fbtn').forEach(btn=>{
      btn.addEventListener('click',()=>{
        group.querySelectorAll('.fbtn').forEach(b=>b.classList.remove('active'));
        btn.classList.add('active');
        const f = btn.dataset.filter;
        const gallery = btn.closest('section');
        gallery?.querySelectorAll('.m-item').forEach(item=>{
          const show = f==='all' || item.dataset.cat===f;
          item.style.opacity = show ? '' : '0';
          item.style.pointerEvents = show ? '' : 'none';
          setTimeout(()=>{ item.style.display = show ? '' : 'none'; }, show ? 0 : 280);
          if(show) setTimeout(()=>{ item.style.opacity=''; item.style.display=''; }, 10);
        });
      });
    });
  });
})();

/* ── Lightbox ────────────────────────────────────────────────── */
(function(){
  const lb    = document.getElementById('lb');
  const lbImg = document.getElementById('lbImg');
  const lbCap = document.getElementById('lbCap');
  if(!lb) return;
  let imgs=[], cur=0;

  function open(i){
    cur=i;
    lbImg.src = imgs[cur].src;
    lbImg.alt = imgs[cur].alt;
    lbCap.textContent = imgs[cur].cap||'';
    lb.classList.add('open');
    document.body.style.overflow='hidden';
  }
  function close(){ lb.classList.remove('open'); document.body.style.overflow=''; }
  function prev(){ go((cur-1+imgs.length)%imgs.length); }
  function next(){ go((cur+1)%imgs.length); }
  function go(i){
    cur=i;
    lbImg.style.opacity='0';
    setTimeout(()=>{
      lbImg.src=imgs[cur].src; lbImg.alt=imgs[cur].alt; lbCap.textContent=imgs[cur].cap||'';
      lbImg.style.opacity='1';
    },180);
  }

  function attachSection(section){
    imgs=[];
    section.querySelectorAll('.m-item img').forEach(img=>{
      imgs.push({src:img.src,alt:img.alt,cap:img.dataset.caption||img.alt});
    });
  }

  document.querySelectorAll('.m-item').forEach(item=>{
    item.addEventListener('click',()=>{
      const sec = item.closest('section');
      attachSection(sec);
      const img = item.querySelector('img');
      const i = imgs.findIndex(x=>x.src===img.src);
      open(Math.max(0,i));
    });
  });

  document.getElementById('lbClose')?.addEventListener('click',close);
  document.getElementById('lbPrev')?.addEventListener('click',prev);
  document.getElementById('lbNext')?.addEventListener('click',next);
  lb.addEventListener('click',e=>{ if(e.target===lb) close(); });
  document.addEventListener('keydown',e=>{
    if(!lb.classList.contains('open')) return;
    if(e.key==='Escape') close();
    if(e.key==='ArrowLeft') prev();
    if(e.key==='ArrowRight') next();
  });
  lbImg.style.transition='opacity .18s ease';
})();

/* ── Lazy load ───────────────────────────────────────────────── */
(function(){
  if(!('IntersectionObserver' in window)) return;
  const obs = new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        const img=e.target;
        if(img.dataset.src){ img.src=img.dataset.src; img.removeAttribute('data-src'); }
        obs.unobserve(img);
      }
    });
  },{rootMargin:'220px 0px'});
  document.querySelectorAll('img[data-src]').forEach(img=>obs.observe(img));
})();

/* ── Smooth scroll with offset ───────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click',function(e){
    const t=document.querySelector(this.getAttribute('href'));
    if(!t) return;
    e.preventDefault();
    window.scrollTo({top: t.getBoundingClientRect().top + window.scrollY - 80, behavior:'smooth'});
  });
});

/* ── Booking form → WhatsApp ─────────────────────────────────── */
(function(){
  const form = document.getElementById('bookingForm');
  if(!form) return;
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(!validate(form)) return;
    const v = id => form.querySelector('#'+id)?.value?.trim()||'';
    const msg = encodeURIComponent(
      `Hello Timeless Beauty Lab! 💅\n\n`+
      `I would like to book an appointment.\n\n`+
      `*Name:* ${v('fname')}\n`+
      `*Contact:* ${v('fphone')}\n`+
      `*Service:* ${v('fservice')||'Not specified'}\n`+
      `*Date:* ${v('fdate')||'Flexible'}\n`+
      `*Time:* ${v('ftime')||'Flexible'}\n`+
      (v('fmsg')?`*Notes:* ${v('fmsg')}\n`:'')+
      `\nThank you! 🌸`
    );
    form.style.display='none';
    document.getElementById('formOk')?.classList.add('show');
    setTimeout(()=>window.open(`https://wa.me/27706484810?text=${msg}`,'_blank'),1200);
  });
  function validate(form){
    let ok=true;
    form.querySelectorAll('[required]').forEach(el=>{
      el.style.borderColor='';
      if(!el.value.trim()){ el.style.borderColor='#c0392b'; if(ok){el.focus();} ok=false; }
    });
    return ok;
  }
})();

/* ── Footer year & date min ──────────────────────────────────── */
document.getElementById('fyear')?.addEventListener('DOMContentLoaded',()=>{});
(function(){
  const y = document.getElementById('fyear');
  if(y) y.textContent = new Date().getFullYear();
  const d = document.getElementById('fdate');
  if(d) d.min = new Date().toISOString().split('T')[0];
})();

/* ── WhatsApp float pulse ────────────────────────────────────── */
setTimeout(()=>document.getElementById('waFloat')?.classList.add('pulse'), 3500);
