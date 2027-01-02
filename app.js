/* ===== موقع خامس ابتدائي — اللغة العربية — مستر محمد الشاذلي ===== */

const META  = window.__META__ || {};
const SHEET = window.__SHEET__ || {blocks:[]};
const WORDS = window.__WORDS__ || [];
const app   = document.getElementById('app');

/* ---------- أدوات ---------- */
const ARD = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
const ar = n => String(n).replace(/\d/g, d => ARD[+d]);
const esc = s => String(s==null?'':s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rnd = n => Math.floor(Math.random()*n);
const shuffle = a => { a=a.slice(); for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];} return a; };
const pick = (a,n) => shuffle(a).slice(0,n);
const go = h => { location.hash = h; };
const LET = ['أ','ب','جـ','د'];

const STORE = {
  get(k,d){ try{ const v = localStorage.getItem('sh5:'+k); return v==null?d:JSON.parse(v); }catch(e){ return d; } },
  set(k,v){ try{ localStorage.setItem('sh5:'+k, JSON.stringify(v)); }catch(e){} }
};

/* ---------- بيانات مسطّحة ---------- */
const ALL = [];
SHEET.blocks.forEach((b,bi) => b.questions.forEach(q => { q.bi = bi; q.bk = b.name; q.bkick = b.kick; ALL.push(q); }));
const MCQ = ALL.filter(q => q.type === 'mcq');
const TFQ = ALL.filter(q => q.type === 'tf');
const PLAY = ALL.filter(q => q.type === 'mcq' || q.type === 'tf');

/* خلط الاختيارات مرة واحدة عند التحميل: الإجابة الصح مش دايمًا الأولى */
ALL.forEach(q => {
  if(q.type !== 'mcq') return;
  const opts = q.options.slice();
  const order = shuffle(opts.map((_,i) => i));
  q.options = order.map(i => opts[i]);
  q.correct = order.indexOf(q.correct);
});

/* ---------- النقط ---------- */
let points = STORE.get('points', 0);
function addPoints(n){ points = Math.max(0, points + n); STORE.set('points', points); paintPoints(); }
let lastPoints = points;
function paintPoints(){
  document.querySelectorAll('[data-points]').forEach(el => el.textContent = ar(points));
  if(points !== lastPoints){
    const pill = document.querySelector('.pill-points');
    if(pill && !REDUCE){ pill.classList.remove('bump'); void pill.offsetWidth; pill.classList.add('bump'); }
    lastPoints = points;
  }
}
/* ---------- حركة اللمس ---------- */
const REDUCE = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function rippleAt(el, x, y){
  const r = el.getBoundingClientRect();
  const d = Math.max(r.width, r.height) * .55;
  const s = document.createElement('span');
  s.className = 'ripple';
  s.style.cssText = 'width:'+d+'px;height:'+d+'px;left:'+(x-r.left-d/2)+'px;top:'+(y-r.top-d/2)+'px';
  el.appendChild(s);
  setTimeout(() => s.remove(), 600);
}
function burstAt(el, ok){
  const r = el.getBoundingClientRect();
  const cx = r.left + r.width/2, cy = r.top + r.height/2;
  const color = ok ? 'var(--ok)' : 'var(--bad)';
  for(let i=0;i<10;i++){
    const p = document.createElement('span');
    p.className = 'burst';
    const a = (Math.PI*2*i)/10 + Math.random()*.5, dist = 34 + Math.random()*26;
    p.style.cssText = 'left:'+cx+'px;top:'+cy+'px;background:'+color
      +';--dx:'+(Math.cos(a)*dist).toFixed(1)+'px;--dy:'+(Math.sin(a)*dist).toFixed(1)+'px'
      +';animation:burstFly '+(520+Math.random()*220).toFixed(0)+'ms cubic-bezier(.2,.7,.3,1) forwards';
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 820);
  }
}
document.addEventListener('pointerdown', e => {
  if(REDUCE || !e.target || !e.target.closest) return;
  const t = e.target.closest('.btn,.tile,.opt,.mcard,.pill-icon,.pill');
  if(t) rippleAt(t, e.clientX, e.clientY);
}, {passive:true});
const fxSeen = new WeakSet();
if(window.MutationObserver && !REDUCE){
  const mo = new MutationObserver(list => {
    for(const m of list){
      const el = m.target;
      if(!el || el.nodeType !== 1 || !el.matches) continue;
      if(fxSeen.has(el)) continue;
      if(el.matches('.opt.is-correct, .opt.is-wrong, .drop.ok, .mitem.ok')){
        fxSeen.add(el);
        burstAt(el, el.matches('.is-correct, .ok'));
      }
    }
  });
  mo.observe(document.documentElement, {subtree:true, attributes:true, attributeFilter:['class']});
}

/* ---------- ملصقات ---------- */
const STK_R = ['stk-sah1-6c7928ef.webp','stk-sah2-79700a6e.webp','stk-sah3-b2fb278e.webp',
  'stk-sah4-12be0b52.webp','stk-sah5-d29f5a49.webp','stk-unclear1-bff4c3eb.webp'];
const STK_W = ['stk-khatta1-d117e894.webp','stk-khatta2-ed69eca1.webp','stk-khatta3-f0c8c113.webp',
  'stk-khatta4-7dc5fb3f.webp'];
let lastStk = '';
function sticker(ok){
  const pool = ok ? STK_R : STK_W;
  let p = pool[rnd(pool.length)];
  if(pool.length > 1 && p === lastStk) p = pool[(pool.indexOf(p)+1) % pool.length];
  lastStk = p;
  const w = document.createElement('div');
  w.className = 'sticker-pop';
  w.innerHTML = '<img src="assets/'+p+'" alt="">';
  document.body.appendChild(w);
  setTimeout(()=>{ w.style.transition='opacity .35s'; w.style.opacity='0'; setTimeout(()=>w.remove(), 420); }, 2200);
}

/* ---------- سماع الكلمة ---------- */
function loadScript(src){
  return new Promise((res, rej) => {
    const el = document.createElement('script');
    el.src = src; el.async = true;
    el.onload = () => res(); el.onerror = () => rej(new Error('load'));
    document.head.appendChild(el);
  });
}
let WMAP = null, pWords = null, wAudio = null, lastWord = '';
function needWords(){
  if(WMAP) return Promise.resolve(WMAP);
  if(pWords) return pWords;
  pWords = loadScript('data-words.js?v=16').then(() => { WMAP = window.__WORD_AUDIO__ || {}; if(Object.keys(WMAP).length) document.documentElement.classList.add('wordaudio'); return WMAP; })
    .catch(() => { pWords = null; return null; });
  return pWords;
}
function normWord(w){
  return String(w || '').replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, '').trim();
}
function wordAtPoint(x, y){
  let node = null, off = 0;
  if(document.caretPositionFromPoint){ const p = document.caretPositionFromPoint(x, y); if(p){ node = p.offsetNode; off = p.offset; } }
  if(!node && document.caretRangeFromPoint){ const r = document.caretRangeFromPoint(x, y); if(r){ node = r.startContainer; off = r.startOffset; } }
  if(!node || node.nodeType !== 3) return '';
  const t = node.nodeValue || '';
  const isW = ch => /[\u0621-\u064A\u0660-\u0669\u0671-\u06D3\u0640]/.test(ch);
  let s = off, e = off;
  while(s > 0 && isW(t.charAt(s - 1))) s--;
  while(e < t.length && isW(t.charAt(e))) e++;
  let w = t.slice(s, e);
  if(!w && off > 0){
    s = off - 1; e = off - 1;
    while(s > 0 && isW(t.charAt(s - 1))) s--;
    while(e < t.length && isW(t.charAt(e))) e++;
    w = t.slice(s, e);
  }
  return /[\u0621-\u064A]/.test(w) ? w : '';
}
const WORD_HOST = '.q-text,.opt,.why,.why-a,.flash-face,.row-t,.row-s,.review-item,.essay-req,.write-line';
function playWord(k){
  if(!k || STORE.get('mute', false)) return;
  needWords().then(map => {
    if(!map) return;
    const f = map[k];
    if(!f) return;
    if(!wAudio){ wAudio = new Audio(); wAudio.preload = 'auto'; }
    const src = 'assets/words/' + f;
    if(wAudio.getAttribute('data-src') !== src){
      wAudio.setAttribute('data-src', src);
      wAudio.src = src;
    }
    try { wAudio.currentTime = 0; } catch(e){}
    wAudio.play().catch(() => {});
  });
}
function toggleMute(){
  const now = !STORE.get('mute', false);
  STORE.set('mute', now);
  if(wAudio) { try { wAudio.pause(); } catch(e){} }
  route();
}
document.addEventListener('pointerdown', e => {
  if(!e.target || !e.target.closest || !e.target.closest(WORD_HOST)) return;
  const k = normWord(wordAtPoint(e.clientX, e.clientY));
  if(k && k !== lastWord) needWords();
}, {passive:true});
document.addEventListener('click', e => {
  if(!e.target || !e.target.closest || !e.target.closest(WORD_HOST)) return;
  const k = normWord(wordAtPoint(e.clientX, e.clientY));
  if(!k) return;
  lastWord = k;
  playWord(k);
});

/* ---------- أيقونات ---------- */
const IC = {
  book:'<path d="M12 4 3 8l9 4 9-4z"/><path d="M7 11v4c0 1.7 2.2 3 5 3s5-1.3 5-3v-4"/>',
  game:'<rect x="3" y="7" width="18" height="12" rx="4"/><path d="M8 13h2M9 12v2M15.5 13.5h.01M17 11.5h.01"/>',
  bolt:'<path d="M13 3 5 14h5l-1 7 8-11h-5z"/>',
  box:'<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  rescue:'<circle cx="12" cy="7" r="3"/><path d="M12 10v6M9 13l3-3 3 3M12 16l-3 5M12 16l3 5"/>',
  drag:'<path d="M4 7h7M4 12h10M4 17h7"/><path d="M17 9v9M17 18l-3-3M17 18l3-3"/>',
  key:'<circle cx="8" cy="8" r="4"/><path d="M11 11l8 8M16 16l2-2M18 18l2-2"/>',
  ghost:'<path d="M5 20V10a7 7 0 0 1 14 0v10l-3-2-2 2-2-2-2 2-2-2z"/><path d="M9.5 10h.01M14.5 10h.01"/>',
  wheel:'<circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3 6.3 17.7"/>',
  chain:'<path d="M9 12h6"/><path d="M10 8H7a4 4 0 0 0 0 8h3"/><path d="M14 8h3a4 4 0 0 1 0 8h-3"/>',
  team:'<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M3 20c0-2.8 2.2-5 5-5s5 2.2 5 5M11 20c0-2.8 2.2-5 5-5s5 2.2 5 5"/>',
  card:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>',
  lvl:'<path d="M4 20h16M6 20v-6M12 20V8M18 20v-9"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>',
  moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',
  sound:'<path d="M11 5 6.5 9H3v6h3.5L11 19z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18 6a8.5 8.5 0 0 1 0 12"/>',
  mute:'<path d="M11 5 6.5 9H3v6h3.5L11 19z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  arrow:'<path d="M14 6l-6 6 6 6"/>',
  play:'<path d="M8 5v14l11-7z"/>',
  check:'<path d="M4 12l5 5L20 6"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  fire:'<path d="M12 3s5 4.5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.5 2 1.5 2.5 2 2.5 1.5 0 1-3 1-7z"/>',
  clock:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
  pen:'<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3z"/><path d="M14.5 6.5l3 3"/>',
  list:'<path d="M4 6h16M4 12h10M4 18h13"/>',
  chart:'<path d="M4 19V5M4 19h16"/><path d="M8 15l3-4 3 2 4-6"/>',
  lock:'<rect x="4.5" y="10.5" width="15" height="9.5" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>'
};
const svg = (n, cls) => '<svg viewBox="0 0 24 24" '+(cls?'class="'+cls+'" ':'')+'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(IC[n]||'')+'</svg>';

/* ---------- الهيكل ---------- */
function topbar(active){
  const nav = [['sheet','الملزمة','#/sheet'],['games','الألعاب','#/games'],['huruf','الحروف','#/huruf'],['daily','سؤال اليوم','#/daily'],['me','مستواك','#/me']];
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  return '<header class="topbar" id="topbar"><div class="wrap topbar-in">'
    + '<a class="brand" href="#/" aria-label="shazly — الصفحة الرئيسية">'
    +   '<span class="brand-photo"><img src="assets/brand-face.webp" width="36" height="36" alt="مستر محمد الشاذلي" decoding="async"></span>'
    +   '<span class="brand-txt"><b class="brand-mark">shazly<span>.</span></b><span class="brand-sub">مستر محمد الشاذلي</span></span></a>'
    + '<nav class="navpills" aria-label="أقسام الموقع">'
    + nav.map(([id,t,h]) => '<a class="navlink'+(active===id?' is-on':'')+'" href="'+h+'"'+(active===id?' aria-current="page"':'')+'>'+t+'</a>').join('')
    + '</nav>'
    + '<div class="topbar-tools">'
    +   '<span class="pill pill-points" title="نقطك">'+svg('fire')+' <span data-points>'+ar(points)+'</span></span>'
    +   '<button class="pill pill-icon" data-mute-toggle title="'+(STORE.get('mute',false)?'شغّل صوت الكلمات':'اقفل صوت الكلمات')+'" aria-label="صوت الكلمات">'+svg(STORE.get('mute',false)?'mute':'sound')+'</button>'
    +   '<button class="pill pill-icon" data-theme-toggle title="الوضع الليلي" aria-label="تبديل الوضع الليلي">'+svg(dark?'sun':'moon')+'</button>'
    + '</div></div></header>';
}
function footer(){
  return '<footer class="footer"><div class="wrap narrow">'
    + '<span class="fmark" aria-hidden="true">ش</span>'
    + '<p class="fbrand">shazly</p>'
    + '<p>مستر محمد الشاذلي · اللغة العربية · الصف الخامس الابتدائي · الفصل الدراسي الأول</p>'
    + '<p><a href="tel:+201118930186">01118930186</a><span class="fsep">·</span><a href="tel:+201016404569">01016404569</a></p>'
    + '<p class="f-tag">Shazly · Arabic Language</p>'
    + '</div></footer>';
}
let animateNext = true, tbScroll = null;
function shell(active, inner, opts){
  opts = opts || {};
  app.innerHTML = '<div class="page">' + topbar(active) + (opts.bare ? inner : '<main class="wrap">'+inner+'</main>') + footer() + '</div>';
  document.querySelectorAll('[data-theme-toggle]').forEach(b => b.onclick = toggleTheme);
  document.querySelectorAll('[data-mute-toggle]').forEach(b => b.onclick = toggleMute);
  paintPoints();
  if(tbScroll) window.removeEventListener('scroll', tbScroll);
  const bar = document.getElementById('topbar');
  tbScroll = () => { if(bar) bar.classList.toggle('is-stuck', (window.scrollY||0) > 6); };
  window.addEventListener('scroll', tbScroll, {passive:true});
  if(animateNext){ animateNext = false; animateIn(); }
  window.scrollTo(0,0); tbScroll();
}
function pageHead(kicker, title, lead, meta){
  return '<header class="pagehead"><p class="eyebrow">'+kicker+'</p><h1 class="display">'+title+'</h1>'
    + (lead ? '<p class="lead">'+lead+'</p>' : '')
    + (meta && meta.length ? '<div class="pagehead-meta">'+meta.map(m => '<span class="chip">'+m+'</span>').join('')+'</div>' : '')
    + '</header>';
}
function animateIn(){
  if(!window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const els = Array.from(document.querySelectorAll('.pagehead > *, .hero-copy > *, .hero-media, .band, .section-title, .tiles .tile, .rows > .row, .card, .mcard'));
  els.forEach((el,i) => { el.classList.add('reveal'); el.style.setProperty('--i', Math.min(i,8)); });
  if(!('IntersectionObserver' in window)){ els.forEach(el => el.classList.add('in')); return; }
  const io = new IntersectionObserver(es => { es.forEach(e => { if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); }, {threshold:.04, rootMargin:'0px 0px -6% 0px'});
  els.forEach(el => io.observe(el));
}
function toggleTheme(){
  const now = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', now);
  STORE.set('theme', now);
  route();
}
function bindGo(){
  document.querySelectorAll('[data-go]').forEach(el => {
    if(el.dataset.goBound) return;
    el.dataset.goBound = '1';
    el.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); go(el.dataset.go); });
  });
}

/* ---------- جدولة ظهور الأسئلة ---------- */
const IVL = [10*60*1000, 24*3600e3, 3*864e5, 7*864e5, 16*864e5, 35*864e5];
function srsAll(){ return STORE.get('srs', {}); }
function srsMark(q, ok){
  const s = srsAll();
  const r = s[q.id] || {box:0, seen:0, wrong:0, right:0};
  r.seen++;
  if(ok){ r.right++; r.box = Math.min((r.box||0)+1, 5); } else { r.wrong++; r.box = 0; }
  r.due = Date.now() + IVL[r.box];
  s[q.id] = r;
  STORE.set('srs', s);
}
function dueList(){
  const s = srsAll(), now = Date.now();
  return PLAY.filter(q => s[q.id] && s[q.id].due <= now).sort((a,b) => s[a.id].due - s[b.id].due);
}
function dueCount(){ return dueList().length; }
function wrongList(){
  const s = srsAll();
  return PLAY.filter(q => s[q.id] && s[q.id].wrong > 0).sort((a,b) => (s[b.id].wrong||0) - (s[a.id].wrong||0));
}
/* مجموعة أسئلة أي لعبة: المستحقّ للمراجعة الأول، وبعده الجديد، وبعده الباقي */
function gamePool(n){
  const s = srsAll();
  const due = dueList();
  const fresh = shuffle(PLAY.filter(q => !s[q.id]));
  const rest = shuffle(PLAY);
  const out = [], seen = new Set();
  due.forEach(q => { if(out.length < Math.ceil(n*0.6) && !seen.has(q.id)){ out.push(q); seen.add(q.id); } });
  fresh.forEach(q => { if(out.length < n && !seen.has(q.id)){ out.push(q); seen.add(q.id); } });
  rest.forEach(q => { if(out.length < n && !seen.has(q.id)){ out.push(q); seen.add(q.id); } });
  return shuffle(out);
}
function sectionName(bi){ return SHEET.blocks[bi] ? SHEET.blocks[bi].kick + ': ' + SHEET.blocks[bi].name : ''; }
function shortQ(q, n){ const t = q.text.replace(/\s+/g,' '); return t.length > n ? t.slice(0,n-1)+'…' : t; }
function shortA(q, n){ const t = (q.answer||q.options[q.correct]||'').replace(/\s+/g,' '); return t.length > n ? t.slice(0,n-1)+'…' : t; }

/* ---------- المستويات ---------- */
const LEVELS = [
  {n:'المستوى ١', bi:[0,1], qs:6, need:0},
  {n:'المستوى ٢', bi:[2],   qs:6, need:60},
  {n:'المستوى ٣', bi:[3],   qs:6, need:140},
  {n:'المستوى ٤', bi:[4],   qs:6, need:240},
  {n:'المستوى ٥', bi:[5],   qs:6, need:360},
  {n:'المستوى ٦', bi:[0,1,2,3,4,5], qs:8, need:500}
];
function levelUnlocked(i){ return points >= LEVELS[i].need; }


/* ================================================================
   الرئيسية
   ================================================================ */
function viewHome(){
  const mh = SHEET.blocks.map((b,i) => {
    const n = b.questions.filter(q => q.type !== 'write' && q.type !== 'plan').length;
    return '<a class="mmini" href="#/sheet/'+i+'"><span class="mmini-n">'+ar(i+1)+'</span>'
      + '<span class="mmini-t">'+esc(b.name)+'</span>'
      + '<span class="mmini-c">'+ar(b.questions.length)+(b.questions.length === 1 ? ' نشاط' : ' سؤال')+'</span></a>';
  }).join('');

  const tiles = [
    ['box','صندوق المفاجآت','٩ صناديق: نقط أو سؤال','#/game/box'],
    ['rescue','لعبة الإنقاذ','متسيبوش يقع — جاوب صح','#/game/rescue'],
    ['wheel','عجلة الحظ','لف العجلة وخد سؤالك','#/game/wheel'],
    ['ghost','تحدي الشبح','اتسابق مع أحسن نتيجة ليك','#/game/ghost'],
    ['team','تحدي الفريقين','فريقين وشاشة واحدة','#/game/team'],
    ['chain','سلسلة الأيام','سؤال كل يوم والنار بتزيد','#/daily']
  ];

  const inner = ''
  + '<section class="hero"><div class="wrap hero-in">'
  +   '<div class="hero-copy">'
  +     '<p class="eyebrow">'+esc(META.name)+' · '+esc(META.grade)+' · '+esc(META.term)+'</p>'
  +     '<h1 class="display">مراجعة العربي<em>خامس ابتدائي</em></h1>'
  +     '<p class="hero-lead">'+ar(45)+' سؤال من شيت الإجابات، كلهم جوّه ألعاب. والسؤال اللي تغلط فيه بيرجعلك تاني بعد شوية، في شكل لعبة تانية.</p>'
  +     '<div class="hero-stats">'
  +       '<div class="stat"><b>'+ar(SHEET.blocks.length)+'</b><i>أقسام الملزمة</i></div>'
  +       '<div class="stat"><b>'+ar(45)+'</b><i>سؤال بإجابته</i></div>'
  +       '<div class="stat"><b>'+ar(GAMES.length)+'</b><i>ألعاب</i></div>'
  +     '</div>'
  +     '<div class="hero-cta">'
  +       '<button class="btn btn-gold" data-go="#/games">'+svg('play')+' يلا نلعب</button>'
  +       '<button class="btn btn-ghost" data-go="#/sheet">الملزمة</button>'
  +     '</div>'
  +     '<div class="stepper">'
  +       '<span class="step"><span class="step-n">١</span> اختار لعبة</span>'
  +       '<span class="step"><span class="step-n">٢</span> غلط عادي</span>'
  +       '<span class="step"><span class="step-n">٣</span> السؤال يرجعلك لوحده</span>'
  +     '</div>'
  +   '</div>'
  +   '<div class="hero-media"><div class="figure"><img src="assets/teacher-cut.webp" width="847" height="667" alt="مستر محمد الشاذلي"></div></div>'
  + '</div></section>'
  + '<section class="section wrap"><div class="section-title"><h2>الألعاب</h2><span>هنا الشغل كله</span></div>'
  +   '<div class="tiles">'+tiles.map(t => '<div class="tile" data-go="'+t[3]+'"><span class="tile-ic">'+svg(t[0])+'</span>'
  +     '<div><p class="tile-t">'+t[1]+'</p><p class="tile-s">'+t[2]+'</p></div><span class="tile-go">'+svg('arrow')+'</span></div>').join('')+'</div>'
  +   '<div style="text-align:center;margin-top:16px"><button class="btn btn-ghost" data-go="#/games">كل الألعاب</button></div>'
  + '</section>'
  + '<section class="section wrap">'
  +   '<div class="sheet-feature"><div class="sf-head">'
  +     '<span class="sf-badge">'+svg('book')+' الملزمة</span>'
  +     '<h2 class="display">إجابات الملزمة كاملة</h2>'
  +     '<p>٨ أقسام و٤٥ سؤال، سؤال بسؤال، وكل سؤال بإجابته النموذجية من الشيت وشرح قصير. عايز تراجع من غير لعب؟ اتفضل.</p>'
  +     '<div class="sf-cta"><button class="btn btn-gold" data-go="#/sheet">'+svg('play')+' افتح الملزمة</button>'
  +       '<span class="sf-meta">'+ar(45)+' سؤال · '+ar(8)+' أقسام</span></div>'
  +   '</div><div class="sf-list">'+mh+'</div></div>'
  + '</section>'
  + '<section class="wrap">'+welcomeBand()+'</section>';
  shell('', inner);
  bindGo();
}
function welcomeBand(){
  return '<div class="band band-msg"><div><p class="band-t">أهلًا بيكم يا أبطال!</p>'
    + '<p class="band-s">الشيت ده كله ألعاب. متخافوش من الغلط: الغلط هو اللي بيرجّع السؤال تاني لحد ما تعرفوه صح. العبوا كتير، والنقط هتيجي لوحدها.</p></div>'
    + '<button class="btn btn-gold btn-sm" data-go="#/game/box">ابدأ</button></div>';
}

/* ================================================================
   الملزمة
   ================================================================ */
function progGet(){ return STORE.get('prog', {}); }
function viewSheet(){
  const prog = progGet();
  const cards = SHEET.blocks.map((b,i) => {
    const n = b.questions.length;
    const done = Math.min(prog[i]||0, n);
    const pct = Math.round(done/n*100);
    return '<a class="mcard" href="#/sheet/'+i+'"><span class="mcard-n">'+ar(i+1)+'</span>'
      + '<div class="mcard-body"><p class="mcard-k">'+esc(b.kick)+'</p><p class="mcard-t">'+esc(b.name)+'</p>'
      + '<div class="mcard-f"><span class="chip">'+ar(n)+(n===1?' نشاط':' سؤال')+'</span>'
      + (done ? '<span class="chip chip-ok">اتحل '+ar(done)+'</span>' : '')+'</div>'
      + (done ? '<div class="progress mcard-p"><i style="width:'+pct+'%"></i></div>' : '')
      + '</div><span class="mcard-go">'+svg('arrow')+'</span></a>';
  }).join('');
  const notes = '<details class="acc"><summary>عن الشيت ومصادره</summary><div class="acc-body"><ul class="bullets">'
    + SHEET.notes.map(n => '<li>'+esc(n)+'</li>').join('') + '</ul></div></details>';
  const inner = '<section class="section">'
    + pageHead('شيت الإجابات', 'الملزمة كاملة، سؤال بسؤال',
        'ثمانية أقسام: استماع، وإملاء، وقراءة، ونصوص شعرية، ونحو، وخط، وتعبير. كل إجابة هنا منقولة من الشيت بالحرف.',
        [ar(SHEET.blocks.length)+' أقسام', ar(45)+' سؤال', 'إجابة وشرح لكل سؤال'])
    + '<div class="sheet-cta"><button class="btn btn-gold" data-go="#/sheet/0">'+svg('play')+' ابدأ من أول قسم</button>'
    +   '<button class="btn btn-ghost" data-go="#/games">أو العب أحسن</button></div>'
    + '<div class="mcards">'+cards+'</div><div class="sheet-notes">'+notes+'</div></section>';
  shell('sheet', inner);
  bindGo();
}

let SQ = null;
function viewBlock(parts){
  const bi = Math.max(0, Math.min(SHEET.blocks.length-1, +(parts[0]||0)));
  SQ = { bi, qi: 0 };
  paintQ();
}
function paintQ(){
  const bi = SQ.bi, b = SHEET.blocks[bi], n = b.questions.length, q = b.questions[SQ.qi];
  const pct = Math.round((SQ.qi+1)/n*100);
  let body = '';
  if(q.type === 'write' || q.type === 'plan'){
    body = writeBody(q);
  } else {
    const opts = q.options.map((o,idx) => '<button class="opt" data-opt="'+idx+'">'
      + '<span class="opt-n">'+LET[idx]+'</span><span>'+esc(o)+'</span></button>').join('');
    body = '<div class="card sq-card"><p class="q-label">سؤال '+ar(SQ.qi+1)+(q.src?' · '+esc(q.src):'')+'</p>'
      + '<p class="q-text">'+esc(q.text)+'</p><div class="opts" id="sqOpts">'+opts+'</div>'
      + '<div class="why" id="sqWhy" hidden></div></div>';
  }
  const inner = '<section class="section">'
    + '<div class="sq-top"><a class="backlink" href="#/sheet">'+svg('arrow')+' كل الأقسام</a>'
    +   '<span class="chip">'+ar(SQ.qi+1)+' من '+ar(n)+'</span></div>'
    + '<div class="sq-head"><p class="eyebrow">'+esc(b.kick)+'</p><h1 class="sq-title">'+esc(b.name)+'</h1>'
    +   (b.desc ? '<p style="margin:6px 0 0;font-size:.92rem;color:rgba(246,238,223,.88)">'+esc(b.desc)+'</p>' : '')+'</div>'
    + '<div class="progress sq-prog"><i style="width:'+pct+'%"></i></div>'
    + body
    + '<div class="sq-nav">'
    +   (SQ.qi > 0 ? '<button class="btn btn-ghost" id="sqPrev">'+svg('arrow')+' السابق</button>' : '<span></span>')
    +   (SQ.qi < n-1 ? '<button class="btn btn-gold" id="sqNext">التالي</button>'
        : '<button class="btn btn-gold" data-go="#/sheet">خلصت القسم</button>')
    + '</div></section>';
  shell('sheet', inner);
  bindGo();

  const prev = document.getElementById('sqPrev');
  if(prev) prev.onclick = () => { SQ.qi--; paintQ(); window.scrollTo(0,0); };
  const next = document.getElementById('sqNext');
  if(next) next.onclick = () => { SQ.qi++; paintQ(); window.scrollTo(0,0); };
  if(q.type === 'write' || q.type === 'plan'){ bindWrite(q, bi); return; }

  const reveal = (idx) => {
    const ok = idx === q.correct;
    document.querySelectorAll('#sqOpts [data-opt]').forEach(x => {
      const i = +x.dataset.opt; x.disabled = true;
      if(i === q.correct) x.classList.add('is-correct');
      else if(i === idx) x.classList.add('is-wrong');
      else x.classList.add('is-dim');
    });
    const why = document.getElementById('sqWhy');
    why.hidden = false;
    why.innerHTML = '<p class="why-t">الإجابة النموذجية'+(ok?' · صح عليك':'')+'</p>'
      + '<p class="why-a">'+esc(q.answer || q.options[q.correct])+'</p>'
      + (q.why ? '<p class="why-e">'+esc(q.why)+'</p>' : '');
    srsMark(q, ok);
    if(ok){ addPoints(5); sticker(true); } else { sticker(false); }
    const prog = progGet();
    prog[bi] = Math.max(prog[bi]||0, SQ.qi+1);
    STORE.set('prog', prog);
  };
  document.querySelectorAll('#sqOpts [data-opt]').forEach(btn => btn.onclick = () => reveal(+btn.dataset.opt));
}
function writeBody(q){
  const key = 'w:'+q.id;
  const saved = STORE.get(key, '');
  if(q.type === 'plan'){
    return '<div class="card sq-card"><p class="q-label">نشاط · '+esc(q.src||'')+'</p>'
      + '<p class="q-text">'+esc(q.text)+'</p>'
      + '<div class="essay-req"><p class="essay-req-t">الرسالة</p><p style="margin:0;line-height:2;font-size:.94rem">'+esc(q.letter)+'</p></div>'
      + '<div id="planWrap"></div>'
      + '<button class="btn btn-gold" id="planShow" style="margin-top:12px">شوف المخطط كامل</button></div>';
  }
  return '<div class="card sq-card"><p class="q-label">نشاط · '+esc(q.src||'')+'</p>'
    + '<p class="q-text">'+esc(q.text)+'</p>'
    + (q.line ? '<div class="write-line">'+esc(q.line)+'</div>' : '')
    + '<p class="q-label" style="margin-top:14px">اكتب هنا</p>'
    + '<textarea class="write-ta" id="wta" placeholder="اكتب هنا…">'+esc(saved)+'</textarea>'
    + '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">'
    + '<button class="btn btn-ghost btn-sm" id="wsave">احفظ كتابتك</button>'
    + '<button class="btn btn-gold btn-sm" id="wshow">شوف النموذج</button></div>'
    + '<div id="wmodel"></div></div>';
}
function bindWrite(q, bi){
  if(q.type === 'plan'){
    const show = document.getElementById('planShow');
    if(show) show.onclick = () => {
      document.getElementById('planWrap').innerHTML = '<table class="plan-tbl"><tbody>'
        + q.rows.map(r => '<tr><th>'+esc(r.k)+'</th><td>'+esc(r.v)+'</td></tr>').join('') + '</tbody></table>';
      show.disabled = true;
      addPoints(5); sticker(true);
      const prog = progGet(); prog[bi] = Math.max(prog[bi]||0, SQ.qi+1); STORE.set('prog', prog);
    };
    return;
  }
  const ta = document.getElementById('wta');
  const save = document.getElementById('wsave');
  if(save) save.onclick = () => {
    STORE.set('w:'+q.id, ta.value);
    save.textContent = 'اتحفظ ✓';
    addPoints(2);
    const prog = progGet(); prog[bi] = Math.max(prog[bi]||0, SQ.qi+1); STORE.set('prog', prog);
  };
  const show = document.getElementById('wshow');
  if(show) show.onclick = () => {
    document.getElementById('wmodel').innerHTML = '<div class="why" style="text-align:start">'
      + '<p class="why-t">نموذج الشيت</p><p class="why-a">'+esc(q.model)+'</p>'
      + (q.tips ? '<ul class="bullets" style="margin-top:8px">'+q.tips.map(t => '<li>'+esc(t)+'</li>').join('')+'</ul>' : '')
      + '</div>';
    show.disabled = true;
    sticker(true);
  };
}

/* ================================================================
   محرك الأسئلة (اختيار من متعدد)
   ================================================================ */
let Q = null;
function runQuiz(cfg){
  Q = { cfg, i:0, score:0, wrong:[], answered:false, timer:null, left:0 };
  renderIntro();
}
function renderIntro(){
  const c = Q.cfg;
  const inner = '<section class="section"><div class="card" style="max-width:680px;margin:0 auto;text-align:center">'
    + '<div style="width:64px;height:64px;margin:0 auto 12px;border-radius:20px;display:grid;place-items:center;background:linear-gradient(180deg,var(--gold-2),var(--gold));color:var(--accent);box-shadow:0 4px 0 var(--gold-3)">'+svg(c.icon||'game')+'</div>'
    + '<span class="chip" style="background:var(--burg);color:#F4E6CF">'+esc(c.kind)+'</span>'
    + '<h1 class="display" style="font-size:clamp(1.8rem,4vw,2.6rem);margin:10px 0 6px;color:var(--accent)">'+esc(c.title)+'</h1>'
    + '<p class="muted" style="line-height:1.9;margin:0 0 16px">'+esc(c.sub)+'</p>'
    + '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:18px">'
    +   '<span class="chip">'+ar(c.qs.length)+' أسئلة</span>'
    +   (c.perQuestion ? '<span class="chip">'+ar(c.perQuestion)+' ثانية لكل سؤال</span>' : '<span class="chip">من غير مؤقت</span>')
    +   '<span class="chip">'+ar(c.points||10)+' نقط للإجابة الصح</span>'
    + '</div>'
    + '<button class="btn btn-gold" id="start">'+svg('play')+' يلا نبدأ</button>'
    + (c.note ? '<p class="muted" style="font-size:.78rem;margin:14px 0 0">'+esc(c.note)+'</p>' : '')
    + '</div></section>';
  shell(c.tab||'games', inner);
  document.getElementById('start').onclick = () => { Q.i = 0; Q.score = 0; Q.wrong = []; renderQ(); };
}
function renderQ(){
  const c = Q.cfg, q = c.qs[Q.i];
  Q.answered = false;
  const opts = q.options.map((o,idx) => '<button class="opt" data-opt="'+idx+'">'
    + '<span class="opt-n">'+LET[idx]+'</span><span>'+esc(o)+'</span></button>').join('');
  const inner = '<section class="section"><div style="max-width:760px;margin:0 auto">'
    + '<div class="exam-top"><button class="pill pill-icon" id="quit" title="خروج">'+svg('x')+'</button>'
    +   '<div class="progress"><i style="width:'+((Q.i)/c.qs.length*100)+'%"></i></div>'
    +   '<span class="chip">سؤال '+ar(Q.i+1)+' من '+ar(c.qs.length)+'</span>'
    +   (c.perQuestion ? '<span class="timer" id="timer">'+ar(c.perQuestion)+'</span>' : '')
    + '</div>'
    + '<div class="card">'
    + (q.src ? '<p class="q-label">'+esc(q.src)+'</p>' : '')
    + '<p class="q-text">'+esc(q.text)+'</p><div class="opts" id="opts">'+opts+'</div>'
    + '<div id="why"></div>'
    + '<div id="nextwrap" style="margin-top:16px;display:none"><button class="btn btn-dark btn-block" id="next">'+(Q.i+1<c.qs.length?'السؤال اللي بعده':'شوف النتيجة')+'</button></div>'
    + '</div></div></section>';
  shell(c.tab||'games', inner);
  document.getElementById('quit').onclick = () => { clearInterval(Q.timer); go(c.back||'#/games'); };
  document.querySelectorAll('[data-opt]').forEach(b => b.onclick = () => answer(+b.dataset.opt));
  if(c.perQuestion) startTimer();
}
function startTimer(){
  const c = Q.cfg, el = document.getElementById('timer');
  clearInterval(Q.timer);
  Q.left = c.perQuestion;
  const tick = () => {
    if(!el) return;
    el.textContent = ar(Q.left);
    el.classList.toggle('is-low', Q.left <= 8);
    if(Q.left <= 0){ clearInterval(Q.timer); if(!Q.answered) answer(-1); return; }
    Q.left--;
  };
  tick();
  Q.timer = setInterval(tick, 1000);
}
function answer(idx){
  if(Q.answered) return;
  Q.answered = true;
  clearInterval(Q.timer);
  const c = Q.cfg, q = c.qs[Q.i], ok = idx === q.correct;
  document.querySelectorAll('[data-opt]').forEach(b => {
    const i = +b.dataset.opt; b.disabled = true;
    if(i === q.correct) b.classList.add('is-correct');
    else if(i === idx) b.classList.add('is-wrong');
    else b.classList.add('is-dim');
  });
  const why = document.getElementById('why');
  const head = idx === -1 ? 'خلص الوقت' : (ok ? 'إجابة صح' : 'إجابة غلط');
  why.innerHTML = '<div class="why"><b>'+head+'.</b> الإجابة الصح: <b>'+LET[q.correct]+'</b> — '+esc(q.options[q.correct])
    + (q.why ? '<br>'+esc(q.why) : '') + '</div>';
  srsMark(q, ok);
  if(ok){ Q.score += (c.points||10); addPoints(c.points||10); sticker(true); }
  else { Q.wrong.push(q); sticker(false); }
  document.getElementById('nextwrap').style.display = 'block';
  document.getElementById('next').onclick = () => { Q.i++; if(Q.i < c.qs.length) renderQ(); else finishQuiz(); };
}
function finishQuiz(){
  const c = Q.cfg, total = c.qs.length, pct = Math.round(Q.score / (total*(c.points||10)) * 100);
  const best = STORE.get('best:'+c.key, 0);
  if(pct > best) STORE.set('best:'+c.key, pct);
  const review = Q.wrong.length ? '<div style="margin-top:18px"><p class="row-t" style="margin-bottom:6px">راجع غلطاتك</p>'
    + Q.wrong.map(q => '<div class="review-item"><span class="review-x">✕</span><div><b>'+esc(q.text)+'</b><br>الصح: '+esc(q.options[q.correct])+(q.why?' — '+esc(q.why):'')+'</div></div>').join('')+'</div>'
    : '<p class="muted" style="margin-top:14px">كل الإجابات صح 👌</p>';
  const inner = '<section class="section"><div class="card" style="max-width:680px;margin:0 auto;text-align:center">'
    + '<div class="score-ring" style="--p:'+pct+'"><span>'+ar(pct)+'٪</span></div>'
    + '<h1 class="display" style="font-size:2rem;color:var(--accent);margin:0">'+ar(Q.score)+' نقطة من '+ar(total*(c.points||10))+'</h1>'
    + '<p class="muted" style="margin:6px 0 18px">'+ar(total-Q.wrong.length)+' صح من '+ar(total)+' · أحسن نتيجة ليك: '+ar(best)+'٪</p>'
    + '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">'
    + '<button class="btn btn-gold" id="again">العب تاني</button>'
    + '<button class="btn btn-ghost" data-go="'+(c.back||'#/games')+'">رجوع</button></div>'
    + '<div style="text-align:start">'+review+'</div></div></section>';
  shell(c.tab||'games', inner);
  sticker(pct >= 50);
  document.getElementById('again').onclick = () => { const nc = c.make ? c.make() : c; runQuiz(nc); };
  bindGo();
}

/* ================================================================
   الألعاب
   ================================================================ */
const GAMES = [
  {id:'box',    ic:'box',    kind:'صندوق المفاجآت', title:'صندوق المفاجآت', sub:'٩ صناديق: نقط مخبّية أو سؤال لازم تجاوبه'},
  {id:'rescue', ic:'rescue', kind:'لعبة الإنقاذ',   title:'الإنقاذ',        sub:'كل غلطة بتنزّله درجة — جاوب صح وطلّعه'},
  {id:'drag',   ic:'drag',   kind:'المطابقة بالسحب', title:'اسحب وطابق',    sub:'اسحب الإجابة وحطها على سؤالها'},
  {id:'hidden', ic:'key',    kind:'الكلمة المخفية', title:'الكلمة المخفية', sub:'كل إجابة صح بتكشف حرف من الكلمة'},
  {id:'ghost',  ic:'ghost',  kind:'تحدي الشبح',     title:'تحدي الشبح',     sub:'اتسابق مع أحسن نتيجة ليك'},
  {id:'wheel',  ic:'wheel',  kind:'عجلة الحظ',      title:'عجلة الحظ',      sub:'لف العجلة وخد سؤال من القسم اللي توقف عليه'},
  {id:'chain',  ic:'chain',  kind:'سلسلة الأيام',   title:'سلسلة الأيام',   sub:'سؤال كل يوم والنار بتزيد', href:'#/daily'},
  {id:'team',   ic:'team',   kind:'تحدي الفريقين',  title:'تحدي الفريقين',  sub:'فريقين، دور ورا دور، والفايز بياخد الشاشة'},
  {id:'quick',  ic:'bolt',   kind:'ع السريع',       title:'ع السريع',       sub:'٨ أسئلة في ٤ دقايق'},
  {id:'flash',  ic:'card',   kind:'بطاقات',         title:'بطاقات المراجعة', sub:'اقلب البطاقة وقرر: عرفتها ولا لأ'},
  {id:'levels', ic:'lvl',    kind:'المستويات',      title:'خريطة المستويات', sub:'٦ مستويات بتفتح باللعب مش بالقراءة'}
];
function viewGames(){
  const rows = GAMES.map(g => '<div class="row" data-go="'+(g.href||('#/game/'+g.id))+'"><span class="row-ic">'+svg(g.ic)+'</span>'
    + '<div><p class="row-s" style="margin:0 0 2px;font-weight:700;color:var(--accent)">'+esc(g.kind)+'</p>'
    + '<p class="row-t">'+esc(g.title)+'</p><p class="row-s">'+esc(g.sub)+'</p></div>'
    + '<span class="row-meta">'+svg('arrow')+'</span></div>').join('');
  const due = dueCount();
  const inner = '<section class="section">'
    + pageHead('ألعاب على المنهج', 'العب وذاكر',
        'كل لعبة مبنية على أسئلة الملزمة. والسؤال اللي تغلط فيه بيرجعلك لوحده بعد شوية في لعبة تانية.',
        [ar(GAMES.length)+' ألعاب', ar(45)+' سؤال', due ? ar(due)+' سؤال مستني' : 'ابدأ أي لعبة'])
    + (due ? '<div class="band band-msg" style="margin-bottom:16px"><div><p class="band-t">عندك '+ar(due)+' سؤال مستني</p>'
        + '<p class="band-s">أسئلة غلطت فيها قبل كده، مستنية ترجعلك في الألعاب. أي لعبة هتفتحها هتلاقي فيهم أسئلة من دول.</p></div>'
        + '<button class="btn btn-gold btn-sm" data-go="#/game/quick">يلا نراجع</button></div>' : '')
    + '<div class="rows" style="max-width:760px;margin:0 auto">'+rows
    +   '<div class="row" data-go="#/huruf"><span class="row-ic">'+svg('book')+'</span>'
    +   '<div><p class="row-s" style="margin:0 0 2px;font-weight:700;color:var(--accent)">الحروف والحركات</p>'
    +   '<p class="row-t">حروف وكلمات</p><p class="row-s">كل حرف بالكسرة تسمعه، وكلمات بالفتحة والكسرة بس</p></div>'
    +   '<span class="row-meta">'+svg('arrow')+'</span></div>'
    + '</div></section>';
  shell('games', inner);
  bindGo();
}
function viewGame(parts){
  const id = parts[0] || '';
  if(id === 'box') return gameBox();
  if(id === 'rescue') return gameRescue();
  if(id === 'drag') return gameDrag();
  if(id === 'hidden') return gameHidden();
  if(id === 'ghost') return gameGhost();
  if(id === 'wheel') return gameWheel();
  if(id === 'team') return gameTeam();
  if(id === 'flash') return gameFlash();
  if(id === 'levels') return gameLevels();
  if(id === 'quick' || id === '') {
    const mk = () => ({ key:'quick', kind:'ع السريع', icon:'bolt', tab:'games', title:'ع السريع',
      sub:'٨ أسئلة عشوائية. اختار الإجابة الصح قبل ما الوقت يخلص.',
      qs: gamePool(8), perQuestion:30, points:10, back:'#/games', note:'الأسئلة اللي تغلط فيها هترجعلك في لعبة تانية بعد شوية.' });
    runQuiz(mk());
    return;
  }
  viewGames();
}
function gameHeader(icon, title, sub){
  return '<div class="exam-top" style="align-items:center">'
    + '<button class="pill pill-icon" id="quit" title="خروج">'+svg('x')+'</button>'
    + '<div style="display:flex;align-items:center;gap:8px;font-weight:700;color:var(--accent);min-width:0">'+svg(icon)+'<span style="white-space:nowrap">'+esc(title)+'</span></div>'
    + '</div>'
    + '<p class="muted" style="font-size:.8rem;margin:-6px 0 12px">'+esc(sub)+'</p>';
}

/* ---------- ١) صندوق المفاجآت ---------- */
let BX = null;
function gameBox(){
  const items = [], pool = gamePool(9);
  for(let i=0;i<9;i++){
    if(i % 3 === 2) items.push({kind:'p', pts: [5,10,15][rnd(3)], done:false});
    else items.push({kind:'q', q: pool[i] || PLAY[rnd(PLAY.length)], done:false});
  }
  BX = { items, open: -1, score: 0, answered: false };
  renderBox();
}
function renderBox(){
  const grid = BX.items.map((it,i) => {
    if(it.done) return '<div class="bx opened used">'+svg('check')+'</div>';
    return '<div class="bx" data-bx="'+i+'">'+ar(i+1)+'</div>';
  }).join('');
  const it = BX.open >= 0 ? BX.items[BX.open] : null;
  let panel = '';
  if(it && it.kind === 'q'){
    const q = it.q;
    const opts = q.options.map((o,idx) => '<button class="opt" data-opt="'+idx+'"><span class="opt-n">'+LET[idx]+'</span><span>'+esc(o)+'</span></button>').join('');
    panel = '<div class="card" style="margin-top:16px"><p class="q-label">'+esc(q.src||'')+'</p>'
      + '<p class="q-text">'+esc(q.text)+'</p><div class="opts" id="bxOpts">'+opts+'</div><div id="bxWhy"></div>'
      + '<div id="bxNext" style="display:none;margin-top:14px"><button class="btn btn-dark btn-block" id="bxContinue">افتح صندوق تاني</button></div></div>';
  }
  const inner = '<section class="section"><div style="max-width:760px;margin:0 auto">'
    + gameHeader('box','صندوق المفاجآت','افتح صندوق صندوق — جوّاه نقط أو سؤال')
    + '<div style="display:flex;gap:8px;justify-content:center;margin-bottom:14px">'
    + '<span class="chip">'+ar(BX.score)+' نقطة</span>'
    + '<span class="chip">'+ar(BX.items.filter(x=>x.done).length)+' / ٩ صناديق</span></div>'
    + '<div class="card"><div class="bx-grid">'+grid+'</div></div>'
    + panel + '</div></section>';
  shell('games', inner);
  document.getElementById('quit').onclick = () => go('#/games');
  document.querySelectorAll('[data-bx]').forEach(el => el.onclick = () => openBox(+el.dataset.bx));
  if(it && it.kind === 'q' && !BX.answered){
    document.querySelectorAll('#bxOpts [data-opt]').forEach(b => b.onclick = () => boxAnswer(+b.dataset.opt));
  }
  const cont = document.getElementById('bxContinue');
  if(cont) cont.onclick = () => {
    BX.open = -1;
    if(BX.items.every(x => x.done)) return gameResult('صندوق المفاجآت', BX.score, 90, () => gameBox());
    renderBox();
  };
  bindGo();
}
function openBox(i){
  const it = BX.items[i];
  if(!it || it.done || BX.open >= 0) return;
  it.done = true;
  if(it.kind === 'p'){
    BX.score += it.pts; addPoints(it.pts);
    sticker(true);
    BX.open = -1;
    renderBox();
    const g = document.querySelectorAll('[data-bx]')[i];
    return;
  }
  BX.open = i; BX.answered = false;
  renderBox();
}
function boxAnswer(idx){
  if(BX.answered) return;
  BX.answered = true;
  const it = BX.items[BX.open], q = it.q, ok = idx === q.correct;
  document.querySelectorAll('#bxOpts [data-opt]').forEach(b => {
    const i = +b.dataset.opt; b.disabled = true;
    if(i === q.correct) b.classList.add('is-correct');
    else if(i === idx) b.classList.add('is-wrong');
    else b.classList.add('is-dim');
  });
  document.getElementById('bxWhy').innerHTML = '<div class="why"><b>'+(ok?'صح عليك':'لأ')+'.</b> الصح: '+esc(q.options[q.correct])+(q.why?'<br>'+esc(q.why):'')+'</div>';
  srsMark(q, ok);
  if(ok){ BX.score += 10; addPoints(10); sticker(true); } else sticker(false);
  document.getElementById('bxNext').style.display = 'block';
}

/* ---------- ٢) لعبة الإنقاذ ---------- */
let RS = null;
function gameRescue(){
  RS = { qs: gamePool(8), i: 0, pos: 6, max: 6, score: 0, answered: false };
  renderRescue();
}
function renderRescue(){
  if(RS.pos <= 0) return rescueOver(false);
  if(RS.i >= RS.qs.length) return rescueOver(true);
  const q = RS.qs[RS.i];
  const steps = [];
  for(let s=1;s<=RS.max;s++) steps.push('<div class="resc-step" style="top:'+(100 - s/RS.max*100)+'%"></div>');
  const heroTop = Math.max(0, 100 - (RS.pos/RS.max*100) - 8);
  const opts = q.options.map((o,idx) => '<button class="opt" data-opt="'+idx+'"><span class="opt-n">'+LET[idx]+'</span><span>'+esc(o)+'</span></button>').join('');
  const inner = '<section class="section"><div style="max-width:820px;margin:0 auto">'
    + gameHeader('rescue','الإنقاذ','كل غلطة بتنزّله درجة — ٦ درجات وبيقع')
    + '<div class="resc-wrap">'
    +   '<div class="resc-ladder">'+steps.join('')+'<div class="resc-rope"></div>'
    +     '<div class="resc-hero" style="top:'+heroTop+'%"><span class="resc-ava">'+svg('rescue')+'</span></div></div>'
    +   '<div class="card"><p class="q-label">'+esc(q.src||'')+' · سؤال '+ar(RS.i+1)+' من '+ar(RS.qs.length)+'</p>'
    +     '<p class="q-text">'+esc(q.text)+'</p><div class="opts" id="rsOpts">'+opts+'</div><div id="rsWhy"></div>'
    +     '<div id="rsNext" style="display:none;margin-top:14px"><button class="btn btn-dark btn-block" id="rsGo">'+(RS.i+1<RS.qs.length?'السؤال اللي بعده':'شوف النتيجة')+'</button></div>'
    +   '</div></div>'
    + '<div style="display:flex;gap:8px;justify-content:center;margin-top:14px"><span class="chip">'+ar(RS.score)+' نقطة</span>'
    + '<span class="chip">'+ar(RS.pos)+' / '+ar(RS.max)+' درجات</span></div>'
    + '</div></section>';
  shell('games', inner);
  document.getElementById('quit').onclick = () => go('#/games');
  RS.answered = false;
  document.querySelectorAll('#rsOpts [data-opt]').forEach(b => b.onclick = () => rescueAnswer(+b.dataset.opt));
  const nb = document.getElementById('rsGo');
  if(nb) nb.onclick = () => { RS.i++; renderRescue(); };
  bindGo();
}
function rescueAnswer(idx){
  if(RS.answered) return;
  RS.answered = true;
  const q = RS.qs[RS.i], ok = idx === q.correct;
  document.querySelectorAll('#rsOpts [data-opt]').forEach(b => {
    const i = +b.dataset.opt; b.disabled = true;
    if(i === q.correct) b.classList.add('is-correct');
    else if(i === idx) b.classList.add('is-wrong');
    else b.classList.add('is-dim');
  });
  if(ok){ RS.pos = Math.min(RS.max, RS.pos+1); RS.score += 10; addPoints(10); sticker(true); }
  else { RS.pos -= 1; sticker(false); }
  srsMark(q, ok);
  document.getElementById('rsWhy').innerHTML = '<div class="why"><b>'+(ok?'صح — طلّعته درجة':'لأ — نزل درجة')+'.</b> الصح: '+esc(q.options[q.correct])+(q.why?'<br>'+esc(q.why):'')+'</div>';
  document.getElementById('rsNext').style.display = 'block';
}
function rescueOver(saved){
  const pct = Math.round(RS.score / (RS.qs.length*10) * 100);
  const inner = '<section class="section"><div class="card" style="max-width:620px;margin:0 auto;text-align:center">'
    + '<div class="big-ico">'+svg(saved?'check':'x')+'</div>'
    + '<h1 class="display" style="font-size:1.9rem;color:var(--accent);margin:6px 0">'+(saved?'وصلت بيه لبر الأمان':'للأسف وقع')+'</h1>'
    + '<p class="muted">'+ar(RS.score)+' نقطة · '+ar(pct)+'٪ · '+ar(RS.pos)+' درجات فاضلة</p>'
    + '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px">'
    + '<button class="btn btn-gold" id="again">جرّب تاني</button>'
    + '<button class="btn btn-ghost" data-go="#/games">ألعاب تانية</button></div></div></section>';
  shell('games', inner);
  sticker(saved);
  document.getElementById('again').onclick = () => gameRescue();
  bindGo();
}

/* ---------- ٣) المطابقة بالسحب ---------- */
let DG = null;
function gameDrag(){
  const pool = gamePool(5);
  DG = { pairs: pool.map(q => ({q, a: shortA(q, 40)})), sel: null, done: 0, tries: 0 };
  renderDrag();
}
function renderDrag(){
  const drops = DG.pairs.map((p,i) => '<div class="drop" data-drop="'+i+'">'+esc(shortQ(p.q, 70))+'</div>').join('');
  const chips = shuffle(DG.pairs.map((p,i) => ({i, a:p.a}))).map(o => '<div class="drag" draggable="true" data-drag="'+o.i+'">'+esc(o.a)+'</div>').join('');
  const inner = '<section class="section"><div style="max-width:760px;margin:0 auto">'
    + gameHeader('drag','اسحب وطابق','اسحب الإجابة من تحت وحطها قصاد سؤالها — أو دوس عليها وبعدين على السؤال')
    + '<div class="card"><p class="q-label">الإجابات</p><div class="drag-pool" id="pool">'+chips+'</div>'
    + '<p class="q-label" style="margin-top:16px">الأسئلة</p><div class="drop-list">'+drops+'</div>'
    + '<p class="muted" style="font-size:.8rem;margin:12px 0 0">'+ar(DG.done)+' / '+ar(DG.pairs.length)+' صح</p></div></div></section>';
  shell('games', inner);
  document.getElementById('quit').onclick = () => go('#/games');

  document.querySelectorAll('[data-drag]').forEach(el => {
    el.addEventListener('dragstart', ev => { ev.dataTransfer.setData('text/plain', el.dataset.drag); el.classList.add('sel'); });
    el.addEventListener('dragend', () => el.classList.remove('sel'));
    el.addEventListener('click', () => {
      document.querySelectorAll('[data-drag]').forEach(x => x.classList.remove('sel'));
      el.classList.add('sel'); DG.sel = +el.dataset.drag;
    });
  });
  document.querySelectorAll('[data-drop]').forEach(el => {
    el.addEventListener('dragover', ev => { ev.preventDefault(); el.classList.add('over'); });
    el.addEventListener('dragleave', () => el.classList.remove('over'));
    el.addEventListener('drop', ev => {
      ev.preventDefault(); el.classList.remove('over');
      const idx = +(ev.dataTransfer.getData('text/plain') || DG.sel);
      dropIt(idx, +el.dataset.drop, el);
    });
    el.addEventListener('click', () => { if(DG.sel != null) dropIt(DG.sel, +el.dataset.drop, el); });
  });
  bindGo();
}
function dropIt(from, to, el){
  if(from == null || isNaN(from)) return;
  const p = DG.pairs[to];
  if(from === to){
    el.classList.add('ok');
    el.textContent = p.a;
    el.removeAttribute('data-drop');
    const chip = document.querySelector('[data-drag="'+from+'"]');
    if(chip) chip.classList.add('done');
    DG.done++; DG.sel = null;
    addPoints(10); sticker(true); srsMark(p.q, true);
    if(DG.done >= DG.pairs.length){
      setTimeout(()=>{ gameResult('اسحب وطابق', DG.done*10, DG.pairs.length*10, () => gameDrag()); }, 500);
    }
  } else {
    el.classList.add('over');
    DG.tries++;
    sticker(false);
    srsMark(p.q, false);
    setTimeout(()=>el.classList.remove('over'), 400);
  }
}

/* ---------- ٤) الكلمة المخفية ---------- */
let HW = null;
function gameHidden(){
  const w = WORDS[rnd(WORDS.length)];
  HW = { word: w.w, hint: w.hint, revealed: new Set(), qs: gamePool(8), i:0, lives:3, answered:false, score:0 };
  HW.revealed.add(0);
  renderHidden();
}
function hiddenWordHTML(){
  return HW.word.split('').map((ch,i) => {
    if(ch === ' ') return '<span class="hw-letter sp"></span>';
    return '<span class="hw-letter'+(HW.revealed.has(i)?' on':'')+'">'+(HW.revealed.has(i)?esc(ch):'')+'</span>';
  }).join('');
}
function renderHidden(){
  const q = HW.qs[HW.i];
  const opts = q.options.map((o,idx) => '<button class="opt" data-opt="'+idx+'"><span class="opt-n">'+LET[idx]+'</span><span>'+esc(o)+'</span></button>').join('');
  const inner = '<section class="section"><div style="max-width:720px;margin:0 auto">'
    + gameHeader('key','الكلمة المخفية','كل إجابة صح بتكشف حرف — ٣ غلطات والكلمة تضيع')
    + '<div class="card" style="text-align:center">'
    +   '<p class="q-label">الكلمة المخفية</p>'
    +   '<div class="hw-word">'+hiddenWordHTML()+'</div>'
    +   '<p class="muted" style="font-size:.86rem;margin:0 0 10px">تلميح: '+esc(HW.hint)+'</p>'
    +   '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">'
    +     '<span class="chip">المحاولات: '+ar(Math.max(0,HW.lives))+'</span>'
    +     '<span class="chip">'+ar(HW.score)+' نقطة</span></div>'
    + '</div>'
    + '<div class="card" style="margin-top:14px"><p class="q-label">'+esc(q.src||'')+' · '+ar(HW.i+1)+' من '+ar(HW.qs.length)+'</p>'
    +   '<p class="q-text">'+esc(q.text)+'</p><div class="opts" id="hwOpts">'+opts+'</div><div id="hwWhy"></div>'
    +   '<div id="hwNext" style="display:none;margin-top:14px"><button class="btn btn-dark btn-block" id="hwGo">'+(HW.i+1<HW.qs.length?'السؤال اللي بعده':'خلصت')+'</button></div>'
    + '</div></div></section>';
  shell('games', inner);
  document.getElementById('quit').onclick = () => go('#/games');
  HW.answered = false;
  document.querySelectorAll('#hwOpts [data-opt]').forEach(b => b.onclick = () => hiddenAnswer(+b.dataset.opt));
  const nb = document.getElementById('hwGo');
  if(nb) nb.onclick = () => { HW.i++; if(HW.i >= HW.qs.length) hiddenOver(false); else renderHidden(); };
  bindGo();
}
function hiddenAnswer(idx){
  if(HW.answered) return;
  HW.answered = true;
  const q = HW.qs[HW.i], ok = idx === q.correct;
  document.querySelectorAll('#hwOpts [data-opt]').forEach(b => {
    const i = +b.dataset.opt; b.disabled = true;
    if(i === q.correct) b.classList.add('is-correct');
    else if(i === idx) b.classList.add('is-wrong');
    else b.classList.add('is-dim');
  });
  let extra = '';
  if(ok){
    HW.score += 10; addPoints(10); sticker(true);
    const hidden = [];
    for(let i=0;i<HW.word.length;i++) if(HW.word[i] !== ' ' && !HW.revealed.has(i)) hidden.push(i);
    if(hidden.length){ HW.revealed.add(hidden[0]); extra = ' — كشفت حرف جديد!'; }
    else extra = ' — الكلمة كاملة!';
  } else {
    HW.lives--; sticker(false);
    extra = ' — خسرت قلب (فاضل '+ar(Math.max(0,HW.lives))+')';
  }
  srsMark(q, ok);
  document.getElementById('hwWhy').innerHTML = '<div class="why"><b>'+(ok?'صح':'لأ')+'.</b> الصح: '+esc(q.options[q.correct])+extra+'</div>';
  document.getElementById('hwNext').style.display = 'block';
  document.querySelector('.hw-word').innerHTML = hiddenWordHTML();
  if(HW.lives <= 0){
    document.getElementById('hwGo').textContent = 'شوف النتيجة';
    HW.i = HW.qs.length - 1;
    setTimeout(()=>hiddenOver(true), 900);
  }
}
function hiddenOver(lost){
  const full = HW.word;
  const inner = '<section class="section"><div class="card" style="max-width:620px;margin:0 auto;text-align:center">'
    + '<div class="big-ico">'+svg(lost?'lock':'key')+'</div>'
    + '<h1 class="display" style="font-size:1.9rem;color:var(--accent);margin:6px 0">'+(lost?'الكلمة ضاعت':'عرفتها!')+'</h1>'
    + '<p style="font-family:var(--f-display);font-size:1.6rem;color:var(--burg);margin:6px 0">'+esc(full)+'</p>'
    + '<p class="muted">'+ar(HW.score)+' نقطة · '+esc(HW.hint)+'</p>'
    + '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px">'
    + '<button class="btn btn-gold" id="again">كلمة تانية</button>'
    + '<button class="btn btn-ghost" data-go="#/games">ألعاب تانية</button></div></div></section>';
  shell('games', inner);
  sticker(!lost);
  document.getElementById('again').onclick = () => gameHidden();
  bindGo();
}
function gameResult(title, score, max, againFn){
  const pct = Math.round(score/max*100);
  const inner = '<section class="section"><div class="card" style="max-width:620px;margin:0 auto;text-align:center">'
    + '<div class="score-ring" style="--p:'+pct+'"><span>'+ar(pct)+'٪</span></div>'
    + '<h1 class="display" style="font-size:1.9rem;color:var(--accent);margin:0">'+ar(score)+' نقطة من '+ar(max)+'</h1>'
    + '<p class="muted" style="margin:6px 0 18px">'+esc(title)+'</p>'
    + '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">'
    + '<button class="btn btn-gold" id="again">العب تاني</button>'
    + '<button class="btn btn-ghost" data-go="#/games">ألعاب تانية</button></div></div></section>';
  shell('games', inner);
  sticker(pct >= 50);
  document.getElementById('again').onclick = () => againFn ? againFn() : go('#/games');
  bindGo();
}

/* ---------- ٥) تحدي الشبح ---------- */
let GH = null;
function gameGhost(){
  const best = STORE.get('ghost:best', 0);
  const pace = best ? best : 14;              /* ثانية لكل سؤال عند الشبح */
  GH = { qs: gamePool(8), i:0, you:0, ghost:0, score:0, answered:false, pace, timer:null, race:null, over:false };
  renderGhost();
}
function renderGhost(){
  const q = GH.qs[GH.i];
  const opts = q.options.map((o,idx) => '<button class="opt" data-opt="'+idx+'"><span class="opt-n">'+LET[idx]+'</span><span>'+esc(o)+'</span></button>').join('');
  const inner = '<section class="section"><div style="max-width:760px;margin:0 auto">'
    + gameHeader('ghost','تحدي الشبح','الشبح بيمشي بسرعة أحسن نتيجة ليك — اتسابق معاه')
    + '<div class="card" style="margin-bottom:14px">'
    +   '<div class="ghost-lbl"><span>إنت</span><span id="gyt">'+ar(Math.round(GH.you))+'٪</span></div>'
    +   '<div class="ghost-track"><i class="ghost-you" id="gy" style="width:'+GH.you+'%"></i></div>'
    +   '<div class="ghost-lbl" style="margin-top:8px"><span>الشبح</span><span id="ggt">'+ar(Math.round(GH.ghost))+'٪</span></div>'
    +   '<div class="ghost-track"><i class="ghost-ghost" id="gg" style="width:'+GH.ghost+'%"></i></div>'
    + '</div>'
    + '<div class="card"><p class="q-label">'+esc(q.src||'')+' · '+ar(GH.i+1)+' من '+ar(GH.qs.length)+'</p>'
    +   '<p class="q-text">'+esc(q.text)+'</p><div class="opts" id="ghOpts">'+opts+'</div><div id="ghWhy"></div>'
    +   '<div id="ghNext" style="display:none;margin-top:14px"><button class="btn btn-dark btn-block" id="ghGo">'+(GH.i+1<GH.qs.length?'السؤال اللي بعده':'شوف النتيجة')+'</button></div>'
    + '</div></div></section>';
  shell('games', inner);
  document.getElementById('quit').onclick = () => { clearInterval(GH.race); go('#/games'); };
  GH.answered = false;
  document.querySelectorAll('#ghOpts [data-opt]').forEach(b => b.onclick = () => ghostAnswer(+b.dataset.opt));
  const nb = document.getElementById('ghGo');
  if(nb) nb.onclick = () => { GH.i++; if(GH.i >= GH.qs.length || GH.over) ghostOver(); else renderGhost(); };
  clearInterval(GH.race);
  const step = 100 / GH.qs.length;
  GH.race = setInterval(() => {
    if(GH.over) return;
    GH.ghost = Math.min(100, GH.ghost + step * (1.0 / GH.pace));
    const el = document.getElementById('gg');
    if(el) el.style.width = GH.ghost + '%';
    const t = document.getElementById('ggt');
    if(t) t.textContent = ar(Math.round(GH.ghost)) + '٪';
    if(GH.ghost >= 100){ GH.over = true; clearInterval(GH.race); ghostOver(); }
  }, 1000);
  bindGo();
}
function ghostAnswer(idx){
  if(GH.answered) return;
  GH.answered = true;
  const q = GH.qs[GH.i], ok = idx === q.correct;
  document.querySelectorAll('#ghOpts [data-opt]').forEach(b => {
    const i = +b.dataset.opt; b.disabled = true;
    if(i === q.correct) b.classList.add('is-correct');
    else if(i === idx) b.classList.add('is-wrong');
    else b.classList.add('is-dim');
  });
  if(ok){ GH.you = Math.min(100, GH.you + 100/GH.qs.length); GH.score += 10; addPoints(10); sticker(true); }
  else sticker(false);
  srsMark(q, ok);
  const y = document.getElementById('gy'); if(y) y.style.width = GH.you + '%';
  const yt = document.getElementById('gyt'); if(yt) yt.textContent = ar(Math.round(GH.you)) + '٪';
  document.getElementById('ghWhy').innerHTML = '<div class="why"><b>'+(ok?'صح':'لأ')+'.</b> الصح: '+esc(q.options[q.correct])+'</div>';
  document.getElementById('ghNext').style.display = 'block';
  if(GH.you >= 100){ GH.over = true; clearInterval(GH.race); }
}
function ghostOver(){
  clearInterval(GH.race);
  const won = GH.you >= GH.ghost;
  const inner = '<section class="section"><div class="card" style="max-width:620px;margin:0 auto;text-align:center">'
    + '<div class="big-ico">'+svg('ghost')+'</div>'
    + '<h1 class="display" style="font-size:1.9rem;color:var(--accent);margin:6px 0">'+(won?'سبقت الشبح!':'الشبح سبقك')+'</h1>'
    + '<p class="muted">إنت '+ar(Math.round(GH.you))+'٪ · الشبح '+ar(Math.round(GH.ghost))+'٪ · '+ar(GH.score)+' نقطة</p>'
    + '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px">'
    + '<button class="btn btn-gold" id="again">اتسابق تاني</button>'
    + '<button class="btn btn-ghost" data-go="#/games">ألعاب تانية</button></div></div></section>';
  shell('games', inner);
  sticker(won);
  document.getElementById('again').onclick = () => gameGhost();
  bindGo();
}

/* ---------- ٦) عجلة الحظ ---------- */
let WH = null;
function gameWheel(){
  const SHORT = ['استماع','إملاء','قراءة','تابع','نصوص','نحو'];
  const secs = [];
  SHEET.blocks.forEach((b,i) => { if(b.questions.some(q => q.type==='mcq'||q.type==='tf')) secs.push({name: SHORT[i] || b.name, bi:i}); });
  const bonus = {name:'نقطة', bi:-1};
  secs.splice(2,0,bonus); secs.splice(5,0,bonus);
  WH = { secs: secs.slice(0,8), spins: 0, score: 0, spinning: false, q: null, answered: false, deg: 0 };
  renderWheel();
}
function renderWheel(){
  const n = WH.secs.length, stepA = 360/n;
  const labels = WH.secs.map((s,i) => {
    const a = (i*stepA + stepA/2 - 90) * Math.PI/180;
    const x = 50 + 33*Math.cos(a), y = 50 + 33*Math.sin(a);
    return '<span class="sect" style="left:'+x+'%;top:'+y+'%;transform:translate(-50%,-50%)">'+esc(s.name)+'</span>';
  }).join('');
  let panel = '';
  if(WH.q){
    const q = WH.q;
    const opts = q.options.map((o,idx) => '<button class="opt" data-opt="'+idx+'"><span class="opt-n">'+LET[idx]+'</span><span>'+esc(o)+'</span></button>').join('');
    panel = '<div class="card" style="margin-top:14px"><p class="q-label">'+esc(q.src||'')+'</p>'
      + '<p class="q-text">'+esc(q.text)+'</p><div class="opts" id="whOpts">'+opts+'</div><div id="whWhy"></div></div>';
  }
  const done = WH.spins >= 5 && !WH.q;
  const inner = '<section class="section"><div style="max-width:760px;margin:0 auto">'
    + gameHeader('wheel','عجلة الحظ','لف العجلة وخد سؤال من القسم اللي توقف عليه')
    + '<div class="card" style="text-align:center">'
    +   '<div class="g5-wheel-stage"><div class="g5-pointer"></div>'
    +     '<div class="g5-wheel" id="wheelEl" style="transform:rotate('+WH.deg+'deg)">'+labels+'</div></div>'
    +   (done ? '<button class="btn btn-gold" id="wDone">شوف النتيجة</button>'
             : '<button class="btn btn-gold" id="spinBtn">'+svg('wheel')+' لف العجلة</button>')
    +   '<p class="muted" style="font-size:.8rem;margin:10px 0 0">'+ar(Math.min(WH.spins,5))+' / ٥ لفّات · '+ar(WH.score)+' نقطة</p>'
    + '</div>' + panel + '</div></section>';
  shell('games', inner);
  document.getElementById('quit').onclick = () => go('#/games');
  const btn = document.getElementById('spinBtn');
  if(btn) btn.onclick = spinWheel;
  const dbtn = document.getElementById('wDone');
  if(dbtn) dbtn.onclick = () => gameResult('عجلة الحظ', WH.score, 65, () => gameWheel());
  if(WH.q && !WH.answered){
    document.querySelectorAll('#whOpts [data-opt]').forEach(b => b.onclick = () => wheelAnswer(+b.dataset.opt));
  }
  bindGo();
}
function spinWheel(){
  if(WH.spinning || WH.spins >= 5) return;
  WH.spinning = true;
  WH.q = null; WH.answered = false;
  const n = WH.secs.length, idx = rnd(n), stepA = 360/n;
  const turns = 4 + rnd(3);
  WH.deg = 360*turns - (idx*stepA + stepA/2);
  const el = document.getElementById('wheelEl');
  if(el) el.style.transform = 'rotate('+WH.deg+'deg)';
  const btn = document.getElementById('spinBtn');
  if(btn) btn.disabled = true;
  setTimeout(() => {
    WH.spinning = false;
    WH.spins++;
    const sec = WH.secs[idx];
    if(sec.bi < 0){
      WH.score += 15; addPoints(15); sticker(true);
      WH.deg = WH.deg % 360;
      renderWheel();
      return;
    }
    const pool = PLAY.filter(q => q.bi === sec.bi);
    WH.q = pool[rnd(pool.length)];
    WH.deg = WH.deg % 360;
    renderWheel();
  }, 3300);
}
function wheelAnswer(idx){
  if(WH.answered) return;
  WH.answered = true;
  const q = WH.q, ok = idx === q.correct;
  document.querySelectorAll('#whOpts [data-opt]').forEach(b => {
    const i = +b.dataset.opt; b.disabled = true;
    if(i === q.correct) b.classList.add('is-correct');
    else if(i === idx) b.classList.add('is-wrong');
    else b.classList.add('is-dim');
  });
  if(ok){ WH.score += 10; addPoints(10); sticker(true); } else sticker(false);
  srsMark(q, ok);
  document.getElementById('whWhy').innerHTML = '<div class="why"><b>'+(ok?'صح':'لأ')+'.</b> الصح: '+esc(q.options[q.correct])+(q.why?'<br>'+esc(q.why):'')+'</div>';
}

/* ---------- ٧) تحدي الفريقين ---------- */
let TM = null;
function gameTeam(){
  TM = { names: ['الفريق الأحمر','الفريق الأخضر'], scores:[0,0], turn:0, qs: gamePool(12), i:0, answered:false, started:false };
  renderTeam();
}
function renderTeam(){
  if(!TM.started){
    const inner = '<section class="section"><div style="max-width:620px;margin:0 auto">'
      + '<div class="sq-top"><a class="backlink" href="#/games">'+svg('arrow')+' كل الألعاب</a></div></div>'
      + '<div class="card" style="max-width:620px;margin:0 auto;text-align:center">'
      + '<h1 class="display" style="font-size:1.9rem;color:var(--accent);margin:0 0 6px">تحدي الفريقين</h1>'
      + '<p class="muted" style="margin:0 0 16px">كل فريق بيلعب دوره. ١٢ سؤال، ٦ لكل فريق، والفريق اللي بياخد نقط أكتر بيكسب.</p>'
      + '<div style="display:grid;gap:10px;max-width:340px;margin:0 auto 16px">'
      + '<input class="write-ta" id="t1" style="min-height:0;padding:10px 12px" value="'+esc(TM.names[0])+'">'
      + '<input class="write-ta" id="t2" style="min-height:0;padding:10px 12px" value="'+esc(TM.names[1])+'">'
      + '</div><button class="btn btn-gold" id="tstart">'+svg('play')+' ابدأ التحدي</button></div></section>';
    shell('games', inner);
    document.getElementById('tstart').onclick = () => {
      TM.names = [document.getElementById('t1').value.trim() || 'الفريق الأول', document.getElementById('t2').value.trim() || 'الفريق التاني'];
      TM.started = true; renderTeam();
    };
    return;
  }
  const q = TM.qs[TM.i];
  const opts = q.options.map((o,idx) => '<button class="opt" data-opt="'+idx+'"><span class="opt-n">'+LET[idx]+'</span><span>'+esc(o)+'</span></button>').join('');
  const panels = '<div class="team-split" style="margin-bottom:14px">'
    + TM.names.map((nm,i) => '<div class="team-panel'+(TM.turn===i?' on':'')+'"><p class="team-name">'+esc(nm)+'</p>'
      + '<p class="team-score">'+ar(TM.scores[i])+'</p>'+(TM.turn===i?'<span class="chip">دوره</span>':'')+'</div>').join('')
    + '</div>';
  const inner = '<section class="section"><div style="max-width:760px;margin:0 auto">'
    + gameHeader('team','تحدي الفريقين','دور '+esc(TM.names[TM.turn]))
    + panels
    + '<div class="card"><p class="q-label">'+esc(q.src||'')+' · سؤال '+ar(TM.i+1)+' من '+ar(TM.qs.length)+'</p>'
    +   '<p class="q-text">'+esc(q.text)+'</p><div class="opts" id="tmOpts">'+opts+'</div><div id="tmWhy"></div>'
    +   '<div id="tmNext" style="display:none;margin-top:14px"><button class="btn btn-dark btn-block" id="tmGo">'+(TM.i+1<TM.qs.length?'دور الفريق التاني':'شوف الفايز')+'</button></div>'
    + '</div></div></section>';
  shell('games', inner);
  document.getElementById('quit').onclick = () => go('#/games');
  TM.answered = false;
  document.querySelectorAll('#tmOpts [data-opt]').forEach(b => b.onclick = () => teamAnswer(+b.dataset.opt));
  const nb = document.getElementById('tmGo');
  if(nb) nb.onclick = () => { TM.i++; TM.turn = 1 - TM.turn; if(TM.i >= TM.qs.length) teamOver(); else renderTeam(); };
  bindGo();
}
function teamAnswer(idx){
  if(TM.answered) return;
  TM.answered = true;
  const q = TM.qs[TM.i], ok = idx === q.correct;
  document.querySelectorAll('#tmOpts [data-opt]').forEach(b => {
    const i = +b.dataset.opt; b.disabled = true;
    if(i === q.correct) b.classList.add('is-correct');
    else if(i === idx) b.classList.add('is-wrong');
    else b.classList.add('is-dim');
  });
  if(ok){ TM.scores[TM.turn] += 10; addPoints(5); sticker(true); } else sticker(false);
  srsMark(q, ok);
  document.getElementById('tmWhy').innerHTML = '<div class="why"><b>'+(ok?'نقطة لـ '+esc(TM.names[TM.turn]):'مفيش نقطة')+'.</b> الصح: '+esc(q.options[q.correct])+'</div>';
  document.getElementById('tmNext').style.display = 'block';
}
function teamOver(){
  const a = TM.scores[0], b = TM.scores[1];
  const win = a === b ? -1 : (a > b ? 0 : 1);
  const inner = '<section class="section"><div class="card" style="max-width:620px;margin:0 auto;text-align:center">'
    + '<div class="big-ico">'+svg('team')+'</div>'
    + '<h1 class="display" style="font-size:1.9rem;color:var(--accent);margin:6px 0">'+(win<0?'تعادل!':esc(TM.names[win])+' كسب')+'</h1>'
    + '<p class="muted">'+esc(TM.names[0])+' '+ar(a)+' · '+esc(TM.names[1])+' '+ar(b)+'</p>'
    + '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px">'
    + '<button class="btn btn-gold" id="again">تحدي جديد</button>'
    + '<button class="btn btn-ghost" data-go="#/games">ألعاب تانية</button></div></div></section>';
  shell('games', inner);
  sticker(win >= 0);
  document.getElementById('again').onclick = () => gameTeam();
  bindGo();
}

/* ---------- ٨) بطاقات ---------- */
let FL = null;
function gameFlash(){
  FL = { deck: gamePool(12), i:0, flipped:false, known:0 };
  renderFlash();
}
function renderFlash(){
  if(FL.i >= FL.deck.length) return flashOver();
  const q = FL.deck[FL.i];
  const inner = '<section class="section"><div style="max-width:720px;margin:0 auto">'
    + gameHeader('card','بطاقات المراجعة','اقلب البطاقة: السؤال قصادك، والإجابة في الضهر')
    + '<div class="flash'+(FL.flipped?' flipped':'')+'" id="flashEl"><div class="flash-in">'
    +   '<div class="flash-face"><div><p class="q-label">'+esc(q.src||'')+'</p><p style="font-weight:700;line-height:1.9">'+esc(q.text)+'</p>'
    +     '<p class="muted" style="font-size:.78rem;margin:12px 0 0">دوس على البطاقة تشوف الإجابة</p></div></div>'
    +   '<div class="flash-face flash-back"><div><p class="q-label">الإجابة النموذجية</p>'
    +     '<p style="line-height:2;font-weight:600">'+esc(q.answer||q.options[q.correct])+'</p>'
    +     (q.why?'<p class="muted" style="font-size:.86rem;line-height:1.9;margin:10px 0 0">'+esc(q.why)+'</p>':'')+'</div></div>'
    + '</div></div>'
    + '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px">'
    +   '<button class="btn btn-ghost" id="fNo">مش فاكرها</button>'
    +   '<button class="btn btn-gold" id="fYes">عرفتها</button></div>'
    + '<p class="muted" style="text-align:center;font-size:.8rem;margin-top:10px">'+ar(FL.i+1)+' / '+ar(FL.deck.length)+'</p>'
    + '</div></section>';
  shell('games', inner);
  document.getElementById('quit').onclick = () => go('#/games');
  const card = document.getElementById('flashEl');
  card.onclick = () => { FL.flipped = !FL.flipped; card.classList.toggle('flipped'); };
  document.getElementById('fYes').onclick = (ev) => { ev.stopPropagation(); srsMark(q, true); addPoints(5); FL.known++; FL.i++; FL.flipped=false; renderFlash(); };
  document.getElementById('fNo').onclick = (ev) => { ev.stopPropagation(); srsMark(q, false); FL.i++; FL.flipped=false; renderFlash(); };
  bindGo();
}
function flashOver(){
  const inner = '<section class="section"><div class="card" style="max-width:620px;margin:0 auto;text-align:center">'
    + '<div class="big-ico">'+svg('card')+'</div>'
    + '<h1 class="display" style="font-size:1.9rem;color:var(--accent);margin:6px 0">خلصت البطاقات</h1>'
    + '<p class="muted">'+ar(FL.known)+' من '+ar(FL.deck.length)+' عرفتهم من أول مرة. الباقي هيرجعلك في لعبة تانية.</p>'
    + '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px">'
    + '<button class="btn btn-gold" id="again">بطاقات جديدة</button>'
    + '<button class="btn btn-ghost" data-go="#/games">ألعاب تانية</button></div></div></section>';
  shell('games', inner);
  document.getElementById('again').onclick = () => gameFlash();
  bindGo();
}

/* ---------- ٩) خريطة المستويات ---------- */
function gameLevels(){
  const rows = LEVELS.map((lv,i) => {
    const open = levelUnlocked(i);
    const names = lv.bi.map(b => SHEET.blocks[b] ? SHEET.blocks[b].name : '').filter(Boolean).join(' · ');
    return '<div class="lvl-row'+(open?'':' lock')+'">'
      + '<span class="lvl-n">'+ar(i+1)+'</span>'
      + '<div style="flex:1"><p class="row-t" style="margin:0">'+esc(lv.n)+'</p>'
      + '<p class="row-s" style="margin:2px 0 0">'+esc(names)+' · '+ar(lv.qs)+' أسئلة</p></div>'
      + (open ? '<button class="btn btn-gold btn-sm" data-lvl="'+i+'">العب</button>'
              : '<span class="chip">' + ar(lv.need) + ' نقطة</span>')
      + '</div>';
  }).join('');
  const inner = '<section class="section"><div style="max-width:720px;margin:0 auto">'
    + pageHead('المستويات', 'خريطة المستويات',
        'كل مستوى بيفتح لما تجمع نقط من اللعب. مفيش قراءة إجبارية — العب وخلاص.',
        [ar(points)+' نقطة', ar(LEVELS.filter((_,i)=>levelUnlocked(i)).length)+' / '+ar(LEVELS.length)+' مفتوح'])
    + '<div class="lvl">'+rows+'</div></div></section>';
  shell('games', inner);
  document.querySelectorAll('[data-lvl]').forEach(b => b.onclick = () => startLevel(+b.dataset.lvl));
  bindGo();
}
function startLevel(i){
  const lv = LEVELS[i];
  const pool = shuffle(PLAY.filter(q => lv.bi.indexOf(q.bi) >= 0));
  const qs = pool.slice(0, lv.qs);
  while(qs.length < lv.qs) qs.push(PLAY[rnd(PLAY.length)]);
  runQuiz({ key:'lvl'+i, kind:lv.n, icon:'lvl', tab:'games', title:lv.n,
    sub:'أسئلة من: '+lv.bi.map(b => SHEET.blocks[b] ? SHEET.blocks[b].name : '').filter(Boolean).join(' · '),
    qs, perQuestion:0, points:15, back:'#/levels', note:'لو خلصت المستوى بنتيجة كويسة، اللي بعده بيفتح.' });
}

/* ================================================================
   سؤال اليوم + سلسلة الأيام
   ================================================================ */
function dkey(d){ d = d || new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); }
function dailySeed(){ const d = new Date(); return d.getFullYear()*10000 + (d.getMonth()+1)*100 + d.getDate(); }
function viewDaily(){
  const q = PLAY[dailySeed() % PLAY.length];
  const st = STORE.get('daily', {date:'', streak:0, days:{}});
  const answeredToday = st.date === dkey();
  const opts = q.options.map((o,idx) => '<button class="opt" data-opt="'+idx+'"><span class="opt-n">'+LET[idx]+'</span><span>'+esc(o)+'</span></button>').join('');
  const DAYN = ['الأحد','الاتنين','الثلاثاء','الأربع','الخميس','الجمعة','السبت'];
  const chain = [];
  for(let i=6;i>=0;i--){
    const d = new Date(Date.now() - i*864e5);
    const k = dkey(d);
    chain.push('<div class="chain-day'+(st.days && st.days[k] ? ' on':'')+'"><b>'+ar(7-i)+'</b>'+DAYN[d.getDay()]+'</div>');
  }
  const inner = '<section class="section"><div style="max-width:720px;margin:0 auto">'
    + pageHead('سؤال اليوم', 'سؤال كل يوم — والسلسلة بتكبر',
        'سؤال واحد بس في اليوم، وكل يوم تجاوب فيه السلسلة بتزيد يوم. ماتقطعهاش.',
        [ar(st.streak||0)+' يوم متتابع', ar(45)+' سؤال في الملزمة'])
    + '<div class="chain">'+chain.join('')+'</div>'
    + '<div class="card" style="margin-top:14px">'
    +   '<p class="q-label">'+esc(q.src||'')+'</p><p class="q-text">'+esc(q.text)+'</p>'
    +   '<div class="opts" id="dOpts">'+opts+'</div><div id="dWhy"></div>'
    +   (answeredToday ? '<p class="muted" style="font-size:.82rem;margin:12px 0 0">جاوبت سؤال النهاردة. استنى بكرة لسؤال جديد.</p>' : '')
    + '</div>'
    + '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px">'
    +   '<button class="btn btn-gold" data-go="#/game/quick">ع السريع</button>'
    +   '<button class="btn btn-ghost" data-go="#/games">كل الألعاب</button></div>'
    + '</div></section>';
  shell('daily', inner);
  document.querySelectorAll('#dOpts [data-opt]').forEach(b => b.onclick = () => {
    const idx = +b.dataset.opt, ok = idx === q.correct;
    document.querySelectorAll('#dOpts [data-opt]').forEach(x => {
      const i = +x.dataset.opt; x.disabled = true;
      if(i === q.correct) x.classList.add('is-correct');
      else if(i === idx) x.classList.add('is-wrong');
      else x.classList.add('is-dim');
    });
    document.getElementById('dWhy').innerHTML = '<div class="why"><b>'+(ok?'صح عليك':'الإجابة الصح: '+LET[q.correct])+'.</b> '+esc(q.answer||q.options[q.correct])+'</div>';
    srsMark(q, ok);
    if(ok){ addPoints(10); sticker(true); } else sticker(false);
    if(!answeredToday){
      const y = new Date(Date.now()-864e5);
      const wasY = st.date === dkey(y);
      st.streak = wasY ? (st.streak||0)+1 : 1;
      st.date = dkey();
      st.days = st.days || {};
      st.days[dkey()] = true;
      STORE.set('daily', st);
    }
  });
  bindGo();
}

/* ================================================================
   مستواك
   ================================================================ */
function viewMe(){
  const s = srsAll();
  const seen = Object.keys(s).length;
  const right = Object.keys(s).reduce((a,k) => a + (s[k].right||0), 0);
  const wrong = Object.keys(s).reduce((a,k) => a + (s[k].wrong||0), 0);
  const due = dueCount();
  const master = SHEET.blocks.map((b,i) => {
    const qs = b.questions.filter(q => q.type==='mcq'||q.type==='tf');
    if(!qs.length) return '';
    const ok = qs.filter(q => s[q.id] && s[q.id].right > 0 && s[q.id].box >= 2).length;
    const pct = qs.length ? Math.round(ok/qs.length*100) : 0;
    return '<div style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;font-size:.85rem;margin-bottom:4px">'
      + '<span style="font-weight:700">'+esc(b.name)+'</span><span class="muted">'+ar(ok)+' / '+ar(qs.length)+'</span></div>'
      + '<div class="mini-bar"><i style="width:'+pct+'%"></i></div></div>';
  }).join('');
  const lvl = LEVELS.filter((_,i) => levelUnlocked(i)).length;
  const inner = '<section class="section"><div style="max-width:720px;margin:0 auto">'
    + pageHead('مستواك', 'شوف وصلت لفين',
        'الأرقام دي بتتحدّث لوحدها من غير ما تتابعها. كل إجابة صح بتقوّي السؤال، وكل غلطة بترجّعه.',
        [ar(points)+' نقطة', ar(lvl)+' / '+ar(LEVELS.length)+' مستويات'])
    + '<div class="tiles tiles-2" style="margin-bottom:18px">'
    +   '<div class="tile"><span class="tile-ic">'+svg('chart')+'</span><div><p class="tile-t">'+ar(seen)+' سؤال اشتغلت عليه</p><p class="tile-s">'+ar(right)+' إجابة صح · '+ar(wrong)+' غلطة</p></div></div>'
    +   '<div class="tile" data-go="#/game/quick"><span class="tile-ic">'+svg('clock')+'</span><div><p class="tile-t">'+ar(due)+' سؤال مستني</p><p class="tile-s">ادخل أي لعبة وهتلاقيهم</p></div></div>'
    + '</div>'
    + '<div class="card"><p class="row-t" style="margin:0 0 12px">قوة كل قسم</p>'+master+'</div>'
    + '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px">'
    +   '<button class="btn btn-gold" data-go="#/game/levels">خريطة المستويات</button>'
    +   '<button class="btn btn-ghost" data-go="#/mistakes">دفتر الأخطاء</button></div>'
    + '</div></section>';
  shell('me', inner);
  bindGo();
}
function viewMistakes(){
  const list = wrongList();
  const rows = list.length ? list.map(q => '<div class="row" style="cursor:default">'
      + '<span class="row-ic">'+svg('x')+'</span>'
      + '<div><p class="row-s" style="margin:0 0 2px">'+esc(q.src||'')+' · غلط '+ar(srsAll()[q.id].wrong)+' مرة</p>'
      + '<p class="row-t">'+esc(q.text)+'</p><p class="row-s" style="color:var(--ok)">الصح: '+esc(q.answer||q.options[q.correct])+'</p></div></div>').join('')
    : '<div class="card" style="text-align:center"><p class="row-t" style="margin:0">مفيش أخطاء مسجّلة</p><p class="muted" style="margin:6px 0 0">العب أي لعبة، وأي غلطة هتظهر هنا.</p></div>';
  const inner = '<section class="section"><div style="max-width:760px;margin:0 auto">'
    + pageHead('دفتر الأخطاء', 'الأسئلة اللي غلطت فيها', 'دي الأسئلة اللي محتاجة شغل. هتلاقيها بتظهرلك في الألعاب، وهنا تقدر تشوفها كلها مرة واحدة.')
    + (list.length ? '<div style="text-align:center;margin-bottom:14px"><button class="btn btn-gold" id="revAll">راجعهم كلهم ('+ar(list.length)+')</button></div>' : '')
    + '<div class="rows">'+rows+'</div></div></section>';
  shell('me', inner);
  const b = document.getElementById('revAll');
  if(b) b.onclick = () => runQuiz({ key:'mistakes', kind:'مراجعة الأخطاء', icon:'x', tab:'me', title:'مراجعة الأخطاء',
    sub:'الأسئلة اللي غلطت فيها قبل كده. لو جبتها صح هتخرج من القائمة.', qs: shuffle(list).slice(0,10), perQuestion:0, points:10, back:'#/mistakes' });
  bindGo();
}

/* ================================================================
   الراوتر
   ================================================================ */

/* ================================================================
   الحروف والحركات
   ================================================================ */
let HARF_AUDIO = null, pHarf = null, hAudio = null;
function needHarf(){
  if(HARF_AUDIO) return Promise.resolve(HARF_AUDIO);
  if(pHarf) return pHarf;
  pHarf = loadScript('data-harf.js?v=16').then(() => { HARF_AUDIO = window.__HARF_AUDIO__ || {}; return HARF_AUDIO; })
    .catch(() => { pHarf = null; return null; });
  return pHarf;
}
function playHarf(file){
  if(!file || STORE.get('mute', false)) return;
  if(!hAudio){ hAudio = new Audio(); hAudio.preload = 'auto'; }
  const src = 'assets/harf/' + file;
  if(hAudio.getAttribute('data-src') !== src){
    hAudio.setAttribute('data-src', src);
    hAudio.src = src;
  }
  try { hAudio.currentTime = 0; } catch(e){}
  hAudio.play().catch(() => {});
}
function kasraHTML(w){
  return Array.from(w).map(ch => {
    if(ch === '\u064E') return '<i class="hr-f">\u064E</i>';
    if(ch === '\u0650') return '<i class="hr-k">\u0650</i>';
    return ch;
  }).join('');
}
function hasKasra(w){ return w.indexOf('\u0650') > -1; }
function viewHuruf(parts){
  const tab = (parts && parts[0]) || 'all';
  if(HARF_AUDIO) return paintHuruf(tab);
  paintHuruf(tab);
  needHarf().then(a => { if(a && Object.keys(a).length) paintHuruf(tab); });
}
function paintHuruf(tab){
  const D = window.__HURUF__ || {letters:[], words:[]};
  const A = HARF_AUDIO || {};
  const letters = D.letters.map(([c,n]) => {
    const k = c + '\u0650';
    const file = (A.letters && (A.letters[c] || A.letters[k])) || '';
    return '<button class="hr-cell'+(file ? ' has-a' : '')+'" data-harf="'+esc(file)+'" data-l="'+esc(k)+'">'
      + '<span class="hr-ch">'+esc(k)+'</span><span class="hr-n">'+esc(n)+'</span></button>';
  }).join('');
  const all = D.words || [];
  const filtered = tab === 'kasra' ? all.filter(w => hasKasra(w))
                 : tab === 'fatha' ? all.filter(w => !hasKasra(w))
                 : all;
  const words = filtered.map((w,i) => {
    const file = (A.words && A.words[w]) || '';
    if(!file) return '<div class="hr-word is-soon"><span class="hr-w">'+kasraHTML(w)+'</span>'
      + '<span class="hr-soon">الصوت قريب</span></div>';
    return '<button class="hr-word has-a" data-harf="'+esc(file)+'">'
      + '<span class="hr-w">'+kasraHTML(w)+'</span>'
      + '<span class="hr-play">'+svg('sound')+'</span></button>';
  }).join('');
  const tabs = [['all','الكل'],['fatha','بالفتحة'],['kasra','بالكسرة']].map(([id,t]) =>
    '<a class="hr-tab'+(tab===id?' is-on':'')+'" href="#/huruf/'+id+'">'+t+'</a>').join('');
  const inner = '<section class="section">'
    + pageHead('الحركات', 'الحروف والحركات',
        'كل حرف وعليه كسرة — دوس عليه تسمعه. وبعدين كلمات بالفتحة والكسرة بس، من غير ضمة ولا سكون ولا شدة.',
        [ar(D.letters.length)+' حرف', ar(all.length)+' كلمة'])
    + '<div class="hr-games">'
    +   '<a class="hr-game" href="#/harfgame/sound"><span class="hr-g-ic">'+svg('sound')+'</span>'
    +     '<div><p class="hr-g-t">اسمع واختار الحرف</p><p class="hr-g-s">تسمع الحرف وتختار شكله</p></div></a>'
    +   '<a class="hr-game" href="#/harfgame/mark"><span class="hr-g-ic">'+svg('pen')+'</span>'
    +     '<div><p class="hr-g-t">حط الحركة</p><p class="hr-g-s">فتحة ولا كسرة على الحرف</p></div></a>'
    + '</div>'
    + '<div class="hr-block"><div class="section-title"><h2>حروف بالكسرة</h2><span>دوس على الحرف</span></div>'
    +   '<div class="hr-grid">'+letters+'</div></div>'
    + '<div class="hr-block"><div class="section-title"><h2>كلمات</h2><span>فتحة وكسرة بس</span></div>'
    +   '<div class="hr-tabs">'+tabs+'</div>'
    +   '<div class="hr-words">'+words+'</div></div>'
    + '</section>';
  shell('huruf', inner);
  bindGo();
  document.querySelectorAll('[data-harf]').forEach(b => {
    b.onclick = () => {
      if(!b.dataset.harf) return;
      playHarf(b.dataset.harf);
      b.classList.remove('is-say'); void b.offsetWidth; b.classList.add('is-say');
    };
  });
}


/* ================================================================
   ألعاب الحروف والحركات
   ================================================================ */
let HG = null;
function parseTashkeel(w){
  const out = [];
  for(const ch of w){
    if(ch === '\u064E' || ch === '\u0650'){
      if(out.length) out[out.length-1].m = ch;
      else out.push({c:'', m:ch});
    } else {
      out.push({c:ch, m:''});
    }
  }
  return out;
}
function buildHarfDeck(mode){
  const D = window.__HURUF__ || {letters:[], words:[]};
  const A = HARF_AUDIO || {};
  const deck = [];
  if(mode === 'sound'){
    const pool = D.letters.filter(([c]) => A.letters && A.letters[c]);
    const src = shuffle(pool.slice()).slice(0, 8);
    for(const [c, n] of src){
      const others = shuffle(pool.filter(([x]) => x !== c).slice()).slice(0, 3);
      const opts = shuffle([c].concat(others.map(o => o[0])));
      deck.push({ letter: c, name: n, file: A.letters[c], options: opts, correct: opts.indexOf(c) });
    }
  } else {
    const withAudio = D.words.filter(w => A.words && A.words[w]);
    const pool = withAudio.length >= 8 ? withAudio.slice() : D.words.slice();
    const src = shuffle(pool).slice(0, 8);
    for(const w of src){
      const toks = parseTashkeel(w);
      const marked = toks.map((t,i) => t.m ? i : -1).filter(i => i >= 0);
      if(!marked.length) continue;
      const idx = marked[Math.floor(Math.random()*marked.length)];
      const answer = toks[idx].m;
      const opts = answer === '\u064E' ? ['\u064E','\u0650'] : ['\u0650','\u064E'];
      deck.push({ word: w, toks, idx, answer, options: opts, correct: 0, file: (A.words && A.words[w]) || '' });
    }
  }
  return deck;
}
function viewHarfGame(parts){
  const mode = (parts && parts[0]) === 'mark' ? 'mark' : 'sound';
  const go = () => {
    const deck = buildHarfDeck(mode);
    if(!deck.length) return viewHuruf(['all']);
    HG = { mode, deck, i:0, score:0, answered:false };
    renderHarfQ();
  };
  if(HARF_AUDIO) return go();
  needHarf().then(go);
}
function harfWordHTML(t, blank){
  return t.map((tok, i) => {
    if(blank === i) return '<span class="mk-slot">'+esc(tok.c)+'</span>';
    if(tok.m === '\u064E') return esc(tok.c) + '<i class="hr-f">\u064E</i>';
    if(tok.m === '\u0650') return esc(tok.c) + '<i class="hr-k">\u0650</i>';
    return esc(tok.c);
  }).join('');
}
function renderHarfQ(){
  const G = HG, q = G.deck[G.i], n = G.deck.length;
  let opts, stem;
  if(G.mode === 'sound'){
    stem = '<div class="hg-hear"><button class="btn btn-gold" id="hgPlay">'+svg('sound')+' اسمع تاني</button>'
      + '<p class="hg-hint">دوس على الحرف اللي سمعته</p></div>';
    opts = q.options.map((c, i) => '<button class="opt hg-letter" data-opt="'+i+'">'
      + '<span class="hr-ch">'+esc(c + '\u0650')+'</span></button>').join('');
  } else {
    stem = '<p class="hg-word">'+harfWordHTML(q.toks, q.idx)+'</p>'
      + '<p class="hg-hint">إيه الحركة اللي على الحرف المعلّم؟</p>';
    opts = q.options.map((m, i) => '<button class="opt hg-mark" data-opt="'+i+'">'
      + '<span class="hr-w">'+esc('ب' + m)+'</span>'
      + '<span class="hg-mark-t">'+(m === '\u064E' ? 'فَتحة' : 'كَسرة')+'</span></button>').join('');
  }
  const inner = '<section class="section"><div style="max-width:680px;margin:0 auto">'
    + '<div class="exam-top"><button class="pill pill-icon" id="hgQuit" title="خروج">'+svg('x')+'</button>'
    +   '<div class="progress"><i style="width:'+Math.round(G.i/n*100)+'%"></i></div>'
    +   '<span class="chip">'+ar(G.i+1)+' من '+ar(n)+'</span></div>'
    + '<div class="card hg-card">'
    +   '<p class="q-label">'+(G.mode === 'sound' ? 'اسمع واختار' : 'حط الحركة')+'</p>'
    +   stem
    +   '<div class="opts'+(G.mode === 'mark' ? ' hg-marks' : '')+'" id="hgOpts">'+opts+'</div>'
    +   '<div id="hgWhy"></div>'
    +   '<div id="hgNextWrap" style="margin-top:16px;display:none"><button class="btn btn-dark btn-block" id="hgNext">'
    +     (G.i+1 < n ? 'اللي بعده' : 'شوف النتيجة')+'</button></div>'
    + '</div></div></section>';
  shell('huruf', inner);
  document.getElementById('hgQuit').onclick = () => go('#/huruf');
  if(G.mode === 'sound'){
    const play = () => playHarf(q.file);
    document.getElementById('hgPlay').onclick = play;
    setTimeout(play, 250);
  }
  document.querySelectorAll('[data-opt]').forEach(b => b.onclick = () => answerHarf(+b.dataset.opt));
}
function answerHarf(idx){
  const G = HG; if(G.answered) return;
  G.answered = true;
  const q = G.deck[G.i], ok = idx === q.correct;
  document.querySelectorAll('[data-opt]').forEach(b => {
    const i = +b.dataset.opt; b.disabled = true;
    if(i === q.correct) b.classList.add('is-correct');
    else if(i === idx) b.classList.add('is-wrong');
    else b.classList.add('is-dim');
  });
  const why = document.getElementById('hgWhy');
  if(G.mode === 'sound'){
    why.innerHTML = '<div class="why"><b>'+(ok ? 'صح عليك' : 'لأ')+'.</b> الحرف هو <b>'+esc(q.letter + '\u0650')+'</b> ('+esc(q.name)+').</div>';
  } else {
    const full = q.toks.map(t => esc(t.c) + (t.m === '\u064E' ? '<i class="hr-f">\u064E</i>' : t.m === '\u0650' ? '<i class="hr-k">\u0650</i>' : '')).join('');
    why.innerHTML = '<div class="why"><b>'+(ok ? 'صح عليك' : 'لأ')+'.</b> الصح <b>'+esc(q.answer === '\u064E' ? 'فَتحة' : 'كَسرة')+'</b> — '
      + full + (q.file ? ' <button class="btn btn-ghost btn-sm" id="hgHearWord">'+svg('sound')+' اسمع</button>' : '') + '</div>';
    const hw = document.getElementById('hgHearWord');
    if(hw) hw.onclick = () => playHarf(q.file);
  }
  if(ok){ G.score++; addPoints(4); sticker(true); if(G.mode === 'mark' && q.file) playHarf(q.file); }
  else sticker(false);
  const wrap = document.getElementById('hgNextWrap');
  wrap.style.display = 'block';
  document.getElementById('hgNext').onclick = () => {
    G.i++; G.answered = false;
    if(G.i < G.deck.length) renderHarfQ(); else harfOver();
  };
}
function harfOver(){
  const G = HG, n = G.deck.length, ok = G.score === n;
  const inner = '<section class="section"><div class="card" style="max-width:640px;margin:0 auto;text-align:center">'
    + '<div style="width:66px;height:66px;margin:0 auto 12px;border-radius:20px;display:grid;place-items:center;background:linear-gradient(180deg,var(--gold-2),var(--gold));color:var(--accent)">'+svg(ok ? 'fire' : 'check')+'</div>'
    + '<h1 class="display" style="font-size:1.9rem;margin:0 0 6px;color:var(--accent)">'+ar(G.score)+' من '+ar(n)+'</h1>'
    + '<p class="muted" style="margin:0 0 18px">'+(ok ? 'كله صح! ما شاء الله' : 'تمام — جرّب تاني وخد أكتر')+'</p>'
    + '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">'
    +   '<button class="btn btn-gold" id="hgAgain">العب تاني</button>'
    +   '<button class="btn btn-ghost" data-go="#/huruf">رجوع للحروف</button></div>'
    + '</div></section>';
  shell('huruf', inner);
  bindGo();
  document.getElementById('hgAgain').onclick = () => viewHarfGame([G.mode]);
}

const ROUTES = {
  '': viewHome, 'home': viewHome,
  'sheet': viewSheet, 'games': viewGames, 'game': viewGame,
  'daily': viewDaily, 'me': viewMe, 'mistakes': viewMistakes, 'levels': gameLevels,
  'huruf': viewHuruf, 'harfgame': viewHarfGame
};
document.addEventListener('click', ev => {
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-go]') : null;
  if(!el) return;
  ev.preventDefault();
  go(el.dataset.go);
});
function route(){
  clearInterval(Q && Q.timer);
  clearInterval(GH && GH.race);
  const parts = (location.hash.replace(/^#\/?/, '') || '').split('/');
  const name = parts[0] || '';
  animateNext = true;
  if(name === 'sheet' && parts[1] !== undefined && parts[1] !== '') return viewBlock(parts.slice(1));
  const fn = ROUTES[name] || viewHome;
  fn(parts.slice(1));
}
window.addEventListener('hashchange', route);
(function boot(){
  const t = STORE.get('theme', 'light');
  document.documentElement.setAttribute('data-theme', t);
  route();
})();
