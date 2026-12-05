/* כיוון – תפריט אחיד לכל העמודים */
(function () {
  const here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const cur = f => (here === f ? ' aria-current="page"' : '');
  const COMPASS = '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="27" fill="none" stroke="currentColor" stroke-width="3.2"/><path d="M32 5v54M5 32h54" stroke="currentColor" stroke-width="1.6" opacity=".55"/><path d="M32 9l6.5 23h-13z" fill="#E8761A"/><path d="M32 55l-6.5-23h13z" fill="currentColor"/><circle cx="32" cy="32" r="2.6" fill="#fff" stroke="currentColor" stroke-width="1.4"/></svg>';
  window.KIVUN_COMPASS = COMPASS;
  const h = document.createElement('header');
  h.className = 'kv-head';
  // כל הכלים באתר, מסודרים לפי סוג המסמך (צבע) – מופיעים בתפריט "כל הכלים"
  const LI = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + p + '</svg>';
  const TOOLS = [
    ['data.html', 'מאגר התארים', 'תנאי קבלה, ספים ואיפה מתקבלים', '#9CCBFF', '#06203B', '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>'],
    ['compare.html', 'השוואת תחומים', 'שכר, תעסוקה ומשך – זה לצד זה', '#FFA3A6', '#330709', '<path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/>'],
    ['plan.html', 'התוכנית שלי', 'הרשימה, הסיכויים ומועדי ההרשמה', '#93E2B6', '#062A1A', '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01"/>'],
    ['finance.html', 'כמה זה עולה', 'סימולטור פיננסי לתואר', '#FFB25E', '#2B1400', '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M8 6h8M16 14v4M16 10h.01M12 10h.01M8 10h.01M12 14h.01M8 14h.01M12 18h.01M8 18h.01"/>'],
    ['transit.html', 'זמני נסיעה', 'מהבית לכל קמפוס בתחבורה ציבורית', '#F7D5CC', '#3A1712', '<path d="M8 6v6M15 6v6M2 12h19.6M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/>'],
    ['curricula.html', 'תוכניות לימודים', 'אילו קורסים לומדים בכל שנה', '#93E2B6', '#062A1A', '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>'],
    ['combos.html', 'שילובי תארים', 'חוגים שאפשר ללמוד יחד', '#9CCBFF', '#06203B', '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>'],
    ['grad.html', 'תואר שני', 'תוכניות לפי התואר והממוצע שלך', '#93E2B6', '#062A1A', '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>'],
    ['checklist.html', 'לפני שמתחילים ללמוד', 'מה לבדוק ומה לקנות לשנה א׳', '#FFA3A6', '#330709', '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8M13 12h8M13 18h8"/>'],
    ['faq.html', 'איך זה עובד', 'תשובות קצרות לשאלות נפוצות', '#F7D5CC', '#3A1712', '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/>']
  ];
  window.KIVUN_TOOLS = TOOLS; window.KIVUN_LI = LI;
  const inTools = TOOLS.some(t => t[0] === here && !['data.html', 'compare.html', 'plan.html'].includes(here));
  h.innerHTML = `<div class="in">
    <a class="kv-brand" href="index.html" aria-label="כיוון – לדף הבית">${COMPASS}כיוון</a>
    <button class="kv-burger" type="button" aria-expanded="false" aria-controls="kvNav" aria-label="תפריט"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>
    <nav class="kv-nav" id="kvNav" aria-label="ניווט ראשי">
      <a href="index.html"${here === 'index.html' ? ' aria-current="page"' : ''}>מה ללמוד</a>
      <a href="data.html"${cur('data.html')}>מאגר התארים</a>
      <a href="compare.html"${cur('compare.html')}>השוואה</a>
      <a href="plan.html"${cur('plan.html')}>התוכנית שלי${(() => { try { const n = (JSON.parse(localStorage.getItem('kivun_short') || '[]') || []).length; return n ? ` <span class="kv-nav-n">${n}</span>` : ''; } catch (e) { return ''; } })()}</a>
      <div class="kv-dd${inTools ? ' cur' : ''}"><button type="button" aria-expanded="false" aria-controls="kvMenu">כל הכלים</button>
        <div class="kv-menu" id="kvMenu">${TOOLS.map(t => `<a href="${t[0]}"${cur(t[0])} style="--mc:${t[3]};--mi:${t[4]}"><span class="mi">${LI(t[5])}</span>${t[1]}<small>${t[2]}</small></a>`).join('')}</div></div>
    </nav>
    <a class="kv-cta" href="index.html#quiz">לשאלון הקצר</a></div>`;
  { const dd = h.querySelector('.kv-dd'), db = dd.querySelector('button');
    const setDD = o => { dd.classList.toggle('open', o); db.setAttribute('aria-expanded', o); };
    db.addEventListener('click', e => { e.stopPropagation(); setDD(!dd.classList.contains('open')); });
    document.addEventListener('click', e => { if (!e.target.closest('.kv-dd')) setDD(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && dd.classList.contains('open')) { setDD(false); db.focus(); } }); }
  // שכבת התנועה של העיצוב (v4)
  { const sc = document.createElement('script'); sc.src = (document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/nav\.js.*$/, '') : 'assets/') + 'motion.js'; sc.defer = true; document.head.appendChild(sc); }
  const old = document.querySelector('header.top');
  if (old) old.before(h); else document.body.prepend(h);
  if (!document.querySelector('a.skip')) {
    const m = document.querySelector('main');
    if (m) {
      if (!m.id) m.id = 'main';
      if (!m.hasAttribute('tabindex')) m.setAttribute('tabindex', '-1');
      const sk = document.createElement('a');
      sk.className = 'skip'; sk.href = '#' + m.id; sk.textContent = 'דילוג לתוכן';
      document.body.prepend(sk);
    }
  }
  // ===== שורת משפטי בתחתית כל עמוד + פרטי קשר =====
  // CONTACT: כתובת מייל לפניות (ריק = עדיין לא פורסמה)
  const CONTACT = '';
  { const f = document.createElement('footer'); f.className = 'kv-foot';
    const more = [['curricula.html', 'תוכניות לימודים'], ['combos.html', 'שילובי תארים'], ['transit.html', 'זמני נסיעה'], ['finance.html', 'כמה זה עולה'], ['grad.html', 'תואר שני'], ['checklist.html', 'לפני שמתחילים ללמוד']];
    const about = [['about.html', 'מי אנחנו'], ['faq.html', 'איך זה עובד'], ['privacy.html', 'מדיניות פרטיות'], ['terms.html', 'תנאי שימוש'], ['accessibility.html', 'הצהרת נגישות']];
    f.innerHTML = '<nav aria-label="עוד באתר"><b>עוד באתר</b>' + more.map(x => '<a href="' + x[0] + '">' + x[1] + '</a>').join('') + '</nav>'
      + '<nav aria-label="על האתר"><b>על האתר</b>' + about.map(x => '<a href="' + x[0] + '">' + x[1] + '</a>').join('') + (CONTACT ? '<a href="mailto:' + CONTACT + '">יצירת קשר</a>' : '') + '</nav>'
      + '<p>כיוון הוא אתר עצמאי, וההמלצות לא מושפעות מתשלום של מוסדות. הנתונים מפרסומי המוסדות, המל״ג, הלמ״ס ומשרד העבודה, ונועדו להכוונה בלבד – לפני החלטה כדאי לוודא מול המוסד. © 2026 כיוון</p>';
    const go = () => { document.body.appendChild(f); document.querySelectorAll('.kv-contact').forEach(el => { if (CONTACT) el.innerHTML = '<a href="mailto:' + CONTACT + '">' + CONTACT + '</a>'; }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go(); }
  // ===== מסגרת העמוד (עיצוב v2): פאנל, מספר מסך ואייקון =====
  const ICONS = {
    finance: '<svg viewBox="0 0 70 34"><path d="M2 17h14M54 17h14" stroke="#E8761A" stroke-width="2.4" stroke-linecap="round"/><circle cx="35" cy="17" r="14" fill="none" stroke="#E8761A" stroke-width="2.4"/><text x="35" y="22.5" text-anchor="middle" font-size="15" font-weight="800" fill="#E8761A" font-family="Arial">₪</text></svg>',
    transit: '<svg viewBox="0 0 70 34"><circle cx="12" cy="17" r="5" fill="#1F7A4D"/><path d="M20 17h28" stroke="#E8761A" stroke-width="3" stroke-linecap="round"/><circle cx="56" cy="17" r="6" fill="currentColor"/></svg>',
    curricula: '<svg viewBox="0 0 40 30"><rect x="1.5" y="1.5" width="37" height="27" rx="5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M9 9h22M9 15h22M9 21h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    combos: '<svg viewBox="0 0 54 30"><circle cx="18" cy="15" r="12.5" fill="#E8EFF7" stroke="currentColor" stroke-width="1.6"/><circle cx="36" cy="15" r="12.5" fill="#FFF0E3" fill-opacity=".85" stroke="#E8761A" stroke-width="1.6"/><path d="M24 15h6" stroke="#1F7A4D" stroke-width="2.6" stroke-linecap="round"/></svg>',
    grad: '<svg viewBox="0 0 64 36"><path d="M32 3L3 14l29 11 29-11z" fill="none" stroke="#1F7A4D" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 18.5V28c5 5 31 5 36 0v-9.5" fill="none" stroke="#1F7A4D" stroke-width="2.2"/></svg>',
    data: '<svg viewBox="0 0 46 34"><rect x="1.5" y="1.5" width="43" height="31" rx="4" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M1.5 11.5h43M1.5 22h43M16 11.5v21M30 11.5v21" stroke="currentColor" stroke-width="1.8"/></svg>'
  };
  ICONS.degree = ICONS.grad.replace(/#1F7A4D/g, 'currentColor');
  ICONS.compare = '<svg viewBox="0 0 40 34"><path d="M20 3v28M8 31h24M6 9h28" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M6 9l-4 10h8zM34 9l-4 10h8z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>';
  ICONS.legal = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>';
  ICONS.gear = ICONS.checklist0 || '';
  ICONS.checklist = '<svg viewBox="0 0 36 36"><rect x="3" y="3" width="30" height="30" rx="6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M9 13l3 3 5-6M9 24l3 3 5-6M21 13h7M21 24h7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  ICONS.plan = '<svg viewBox="0 0 36 36"><path d="M18 4l4.2 8.6 9.4 1.4-6.8 6.6 1.6 9.4L18 25.6 9.6 30l1.6-9.4L4.4 14l9.4-1.4z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>';
  window.KIVUN_ICONS = ICONS;
  const PAGES = { 'index.html': ['index', '01'], 'finance.html': ['finance', '02'], 'transit.html': ['transit', '03'], 'curricula.html': ['curricula', '04'], 'combos.html': ['combos', '05'], 'grad.html': ['grad', '06'], 'data.html': ['data', '07'], 'degree.html': ['degree', '08'], 'compare.html': ['compare', '09'], 'checklist.html': ['checklist', '10'], 'plan.html': ['plan', '11'], 'gear.html': ['gear', '12'], 'privacy.html': ['legal', '13'], 'terms.html': ['legal', '14'], 'accessibility.html': ['legal', '15'], 'faq.html': ['legal', '16'] };
  const pg = PAGES[here];
  const main = document.querySelector('main');
  if (pg) document.body.classList.add('kv-p-' + pg[0]);
  if (pg && main) {
    main.classList.add('kv-panel');
    if (pg[0] !== 'index') {
      const h1 = main.querySelector('h1') || document.querySelector('h1.kv-dh1');
      if (h1) {
        const ph = document.createElement('div');
        ph.className = 'kv-phead';
        const t = document.createElement('div');
        t.className = 'kv-ptitle';
        const sub0 = h1.nextElementSibling;
        const holder = h1.parentElement;
        t.appendChild(h1);
        if (sub0 && sub0.tagName === 'P') { sub0.classList.add('kv-psub'); t.appendChild(sub0); }
        else if (pg[0] === 'data') { const p = document.createElement('p'); p.className = 'kv-psub'; p.textContent = 'תארים · מוסדות · מלגות · מחיה · אנשי קשר'; t.appendChild(p); }
        ph.appendChild(t);
        const mk = document.createElement('div');
        mk.className = 'kv-pmark';
        mk.innerHTML = `<span class="kv-pnum" aria-hidden="true">${pg[1]}</span><span class="kv-picon" aria-hidden="true">${ICONS[pg[0]] || ''}</span>`;
        ph.appendChild(mk);
        main.prepend(ph);
        if (holder && holder !== main && !holder.children.length && !holder.textContent.trim()) holder.remove();
        if (pg[0] === 'data') { const tabs = document.querySelector('nav.tabs'); if (tabs) ph.after(tabs); }
      }
    }
  }
  const burger = h.querySelector('.kv-burger');
  burger.addEventListener('click', () => { const o = h.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && h.classList.contains('open')) { h.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.focus(); } });
  // בדף הבית: כפתור השאלון בכותרת מוסתר כשהכפתור הראשי של הדף נראה על המסך, כדי שלא יהיו שניים
  { const cta = h.querySelector('.kv-cta'), hero = document.getElementById('startBtn');
    if (cta && hero && 'IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => cta.classList.toggle('kv-cta-off', e.isIntersecting))).observe(hero); }

  // ===== חיפוש סלחני: מקפים, ה' הידיעה, אותיות סופיות, מילים נרדפות ושגיאת הקלדה אחת =====
  const FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  const norm = s => String(s || '').toLowerCase()
    .replace(/[֑-ׇ]/g, '')
    .replace(/[ךםןףץ]/g, c => FIN[c])
    .replace(/[-–—_/\\.,:;()"'״׳`’”„]+/g, ' ')
    .replace(/\s+/g, ' ').trim()
    .split(' ').map(w => w.length > 3 && w[0] === 'ה' ? w.slice(1) : w).join(' ');
  // ביטויים שמוחלפים לפני הפיצול למילים (מפתח מנורמל → מה שמחפשים במקום)
  const PHRASE = [['עורכ דינ', 'משפטים'], ['עו ד', 'משפטים'], ['רואה חשבונ', 'חשבונאות'], ['רו ח', 'חשבונאות'], ['ב ג', 'בנ גוריונ'], ['ת א', 'תל אביב'], ['מדעי מחשב', 'מדעי המחשב'], ['high tech', 'הייטק']];
  const SYN = {
    'רופא': ['רפואה'], 'רופאה': ['רפואה'], 'אחות': ['סיעוד'], 'אח': ['סיעוד'], 'מהנדס': ['הנדסה'], 'מהנדסת': ['הנדסה'],
    'מתכנת': ['מדעי המחשב', 'תוכנה'], 'מתכנתת': ['מדעי המחשב', 'תוכנה'], 'הייטק': ['מדעי המחשב', 'תוכנה', 'מערכות מידע'], 'תכנות': ['מדעי המחשב', 'תוכנה'],
    'מחשב': ['מחשבים', 'מדעי המחשב'], 'מחשבים': ['מדעי המחשב', 'מחשבים'], 'cs': ['מדעי המחשב'], 'computer': ['מדעי המחשב'],
    'פסיכולוג': ['פסיכולוגיה'], 'פסיכולוגית': ['פסיכולוגיה'], 'מורה': ['חינוכ', 'הוראה'], 'גננת': ['גיל הרכ'], 'עוס': ['עבודה סוציאלית'],
    'וטרינר': ['וטרינרית'], 'אדריכל': ['אדריכלות'], 'ארכיטקטורה': ['אדריכלות'], 'מנהל עסקים': ['ניהול'], 'עסקים': ['ניהול', 'עסקים'],
    'טכניונ': ['טכניונ'], 'עברית': ['עברית', 'ירושלימ'], 'ירושלים': ['ירושלימ']
  };
  const lev = (a, b) => { if (Math.abs(a.length - b.length) > 1) return 2; const m = a.length, n = b.length; let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; } return prev[n]; };
  const prepQ = q => { let s = ' ' + norm(q) + ' '; PHRASE.forEach(([k, v]) => { s = s.split(' ' + k + ' ').join(' ' + norm(v) + ' '); }); return s.trim().split(' ').filter(Boolean); };
  const tokOk = (tok, T, words) => {
    if (T.includes(tok)) return true;
    const syn = SYN[tok]; if (syn && syn.some(x => T.includes(norm(x)))) return true;
    if (tok.length >= 4) return words.some(w => w.length >= 3 && lev(w, tok) <= 1);
    return false;
  };
  window.KivunSearch = {
    norm,
    match(text, q) { const toks = prepQ(q); if (!toks.length) return true; const T = norm(text); const words = T.split(' '); return toks.every(t => tokOk(t, T, words)); },
    // הצעה לתיקון: המונח הקרוב ביותר מתוך רשימה (או null)
    suggest(q, list) { const nq = norm(q); if (nq.length < 4) return null; let best = null, bd = 9;
      list.forEach(x => { const nx = norm(x); const d = nx.includes(nq) ? 0 : Math.min(lev(nx, nq), ...nx.split(' ').map(w => lev(w, nq))); if (d < bd) { bd = d; best = x; } });
      return bd <= 1 ? best : null; }
  };

  // מונה "התוכנית שלי" בתפריט – מתעדכן מיד כשמוסיפים או מסירים
  window.kvPlanCount = () => { try { const n = (JSON.parse(localStorage.getItem('kivun_short') || '[]') || []).length; const a = h.querySelector('a[href="plan.html"]'); if (!a) return; let s = a.querySelector('.kv-nav-n'); if (!n) { if (s) s.remove(); return; } if (!s) { s = document.createElement('span'); s.className = 'kv-nav-n'; a.append(' ', s); } s.textContent = n; } catch (e) {} };
  // הודעה קצרה עם אפשרות ביטול
  window.kvToast = (msg, actLabel, act) => { let el = document.getElementById('kvToast'); if (!el) { el = document.createElement('div'); el.id = 'kvToast'; el.className = 'kv-toast'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); }
    el.innerHTML = ''; el.append(msg); if (act) { const b = document.createElement('button'); b.type = 'button'; b.textContent = actLabel || 'ביטול'; b.onclick = () => { act(); el.classList.remove('on'); }; el.append(' ', b); }
    el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 6500); };

  // בדיקת טווח לכל שדה מספר באתר: ערך מחוץ לטווח מסומן בגבול אדום ובהודעה מתחת לשדה
  (() => {
    const fmt = n => Number(n).toLocaleString('he-IL');
    const box = el => { let s = el._kvErr; if (!s) { s = document.createElement('small'); s.className = 'kv-err'; s.setAttribute('role', 'alert'); s.id = (el.id || 'f' + Math.random().toString(36).slice(2, 7)) + '-err'; const host = el.closest('label') || el; host.insertAdjacentElement('afterend', s); el._kvErr = s; } return s; };
    const check = el => {
      if (!el.matches('input[type=number][min][max]') || el.hasAttribute('data-own-err') || el.closest('#wizard')) return;
      const v = el.value.trim(), min = Number(el.min), max = Number(el.max);
      const n = Number(v), bad = v !== '' && (!isFinite(n) || n < min || n > max || (el.step === '1' && !Number.isInteger(n)));
      el.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if (bad) { const s = box(el); s.textContent = el.dataset.err || `הערך צריך להיות בין ${fmt(min)} ל-${fmt(max)}${el.step === '1' ? ', במספר שלם' : ''}.`; el.setAttribute('aria-describedby', s.id); }
      else if (el._kvErr) el._kvErr.textContent = '';
    };
    document.addEventListener('input', e => check(e.target), true);
    document.addEventListener('change', e => check(e.target), true);
  })();
  const SKEY = 'kivun_profile_v1';
  window.KivunState = {
    get() {
      try {
        const s = JSON.parse(localStorage.getItem(SKEY) || '{}') || {};
        if (!s.home) { const h0 = localStorage.getItem('kivun-home'); if (h0) s.home = h0; }
        return s;
      } catch (e) { return {}; }
    },
    set(patch) {
      try {
        const cur = this.get();
        const next = Object.assign({}, cur, patch);
        localStorage.setItem(SKEY, JSON.stringify(next));
        if (patch && patch.home) localStorage.setItem('kivun-home', patch.home);
      } catch (e) {}
    }
  };

  // מילון מונחי קבלה: <button class="kv-term" data-term="sekhem">?</button> פותח הסבר קצר
  const TERMS = {
    sekhem: ['סכם (ציון משוקלל)', 'מספר אחד שמשלב את ממוצע הבגרות והפסיכומטרי לפי נוסחה של המוסד. כל מוסד מחשב אותו אחרת, ולכן אותם ציונים נותנים סכם שונה במקומות שונים.'],
    thr: ['סף משוקלל', 'הסכם הנמוך ביותר שהתקבל לתואר בשנה שעברה. זה לא מבטיח קבלה השנה: הסף משתנה כל שנה לפי מספר המועמדים והמקומות.'],
    avg: ['ממוצע בגרות משוקלל', 'ממוצע ציוני הבגרות אחרי בונוסים על מקצועות ברמה גבוהה (4–5 יח״ל). מופיע בגיליון הציונים, או שהאתר יחשב אותו מהציונים שתזינו.'],
    direct: ['קבלה ישירה', 'מסלול שבו מתקבלים לפי ציון אחד בלבד – בגרות או פסיכומטרי – אם הוא גבוה מספיק, בלי לחשב סכם.'],
    mechina: ['מכינה', 'שנת לימודים (או סמסטר) לפני התואר שמשלימה ידע או מעלה ציונים. במקומות מסוימים סיום מכינה בהצלחה מחליף חלק מתנאי הקבלה.'],
  };
  let pop = null;
  const closePop = () => { if (pop) { pop.remove(); pop = null; } };
  document.addEventListener('click', e => {
    const b = e.target.closest('.kv-term');
    if (!b) { if (pop && !e.target.closest('.kv-term-pop')) closePop(); return; }
    e.preventDefault(); e.stopPropagation();
    const was = pop && pop.dataset.for === b.dataset.term; closePop(); if (was) return;
    const t = TERMS[b.dataset.term]; if (!t) return;
    pop = document.createElement('div'); pop.className = 'kv-term-pop'; pop.setAttribute('role', 'tooltip'); pop.dataset.for = b.dataset.term;
    const h = document.createElement('b'); h.textContent = t[0]; const pp = document.createElement('p'); pp.textContent = t[1];
    pop.append(h, pp); document.body.appendChild(pop);
    const r = b.getBoundingClientRect(), w = Math.min(300, innerWidth - 24);
    pop.style.width = w + 'px';
    pop.style.top = (scrollY + r.bottom + 8) + 'px';
    pop.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + 'px';
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closePop(); });
  addEventListener('resize', closePop);
})();
