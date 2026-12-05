/* כיוון – שכבת התנועה של עיצוב v4.
   חשיפה בגלילה, מונים שמתגלגלים, נטייה של המעטפה אחרי העכבר.
   רק transform ו-opacity. אם המכשיר מבקש הפחתת תנועה – לא מזיזים כלום. */
(function () {
  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('kv4');

  // ---------- חשיפה בגלילה ----------
  const SEL = [
    'main .card', 'main .kv-card', 'main .kpi', 'main .v2-rec', 'main .v2-tools > a', 'main .kv4-desk', 'main .kv4-sec > h2',
    'main .q-scale', 'main .q-pair', 'main .q-rate', 'main details.prof', 'main .res-filters', 'main .kv-details',
    'main section > h2', 'main .tablewrap', 'main article', 'main .row', 'main .g-card', 'main .faq details', 'main .ck-sec'
  ].join(',');
  if (!RM && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('kv-in'); io.unobserve(e.target);
    }), { rootMargin: '0px 0px -6% 0px', threshold: .05 });
    const seen = new WeakSet();
    const scan = root => {
      const els = (root || document).querySelectorAll(SEL);
      let i = 0;
      els.forEach(el => {
        if (seen.has(el) || el.closest('.kv4-hero') || el.closest('.kv-phead') || el.closest('.kv-menu')) return;
        seen.add(el);
        const r = el.getBoundingClientRect();
        if (r.top < innerHeight * .92 && r.bottom > 0) return;   // כבר על המסך: לא מסתירים
        el.style.setProperty('--d', (Math.min(i++, 6) * 0.06) + 's');
        el.classList.add('kv-rv'); io.observe(el);
      });
    };
    const go = () => {
      scan();
      // תוכן שנבנה אחר כך (תוצאות, טבלאות, שאלון) מקבל את אותה חשיפה
      let t = 0;
      new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => scan(), 120); }).observe(document.querySelector('main') || document.body, { childList: true, subtree: true });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }

  // ---------- מונה מתגלגל למספרים בדף הבית ----------
  const odometer = el => {
    if (el.dataset.kvOd) return;
    const target = el.textContent.trim();
    if (!/\d/.test(target) || /₪/.test(target)) return;
    el.dataset.kvOd = target;
    el.setAttribute('aria-label', target);
    const wrap = document.createElement('span');
    wrap.className = 'kv4-od'; wrap.setAttribute('aria-hidden', 'true');
    const cols = [];
    [...target].forEach(ch => {
      if (/\d/.test(ch)) {
        const c = document.createElement('span'); c.className = 'c';
        const s = document.createElement('span');
        for (let n = 0; n < 10; n++) { const d = document.createElement('span'); d.textContent = n; s.appendChild(d); }
        c.appendChild(s); wrap.appendChild(c); cols.push([s, +ch]);
      } else { const t = document.createElement('span'); t.textContent = ch; wrap.appendChild(t); }
    });
    el.textContent = ''; el.appendChild(wrap);
    const roll = () => cols.forEach(([s, d], i) => { s.style.transitionDelay = (i * .12) + 's'; s.style.transform = `translateY(-${d}em)`; });
    if (RM) { cols.forEach(([s, d]) => { s.style.transform = `translateY(-${d}em)`; }); return; }
    requestAnimationFrame(() => requestAnimationFrame(roll));
  };
  const startOdo = () => {
    const els = document.querySelectorAll('.kv4-stats b');
    if (!els.length) return;
    // המספרים מתעדכנים מהמאגר (למשל מספר היישובים); מחכים רגע ואז מגלגלים
    const run = () => els.forEach(odometer);
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); setTimeout(run, 700); } });
      io.observe(els[0]);
    } else run();
    // אם קוד אחר מחליף את המספר אחרי הגלגול – מגלגלים מחדש לערך החדש
    els.forEach(el => new MutationObserver(() => {
      if (!el.dataset.kvOd) return;
      const txt = el.textContent.trim();
      if (txt && el.querySelector('.kv4-od') === null && /\d/.test(txt)) { delete el.dataset.kvOd; odometer(el); }
    }).observe(el, { childList: true, characterData: true, subtree: true }));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startOdo); else startOdo();

  // ---------- המעטפה נוטה אחרי העכבר, והאור על הנייר זז איתה ----------
  const env = document.querySelector('.kv4-tilt');
  if (env && !RM && matchMedia('(hover: hover)').matches) {
    const host = env.closest('.kv4-env');
    host.addEventListener('pointermove', e => {
      const r = host.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      env.style.setProperty('--rx', (x * 12).toFixed(2) + 'deg'); env.style.setProperty('--ry', (y * -9).toFixed(2) + 'deg');
      env.style.setProperty('--gx', (50 + x * 80).toFixed(1) + '%'); env.style.setProperty('--gy', (50 + y * 80).toFixed(1) + '%');
    });
    host.addEventListener('pointerleave', () => { ['--rx', '--ry'].forEach(p => env.style.setProperty(p, '0deg')); });
  }
})();

/* מספרים שמשתנים (סימולטור, תוכנית): המספר "נספר" מהערך הקודם לחדש, עם הבהוב קטן */
(function () {
  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (RM || !('MutationObserver' in window)) return;
  const num = t => { const m = String(t).replace(/[,\s]/g, '').match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : null; };
  const watch = el => {
    if (el._kvw) return; el._kvw = 1; let last = el.textContent, busy = false;
    new MutationObserver(() => {
      if (busy) return; const now = el.textContent; if (now === last) return;
      const a = num(last), b = num(now); last = now;
      el.classList.remove('kv-tick'); void el.offsetWidth; el.classList.add('kv-tick');
      if (a == null || b == null || a === b || !/\d/.test(now) || Math.abs(b - a) < 2) return;
      const tpl = now, t0 = performance.now(), D = 600, neg = b < 0;
      const fmtN = v => Math.round(Math.abs(v)).toLocaleString('he-IL');
      const step = t => { const u = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - u, 3), v = a + (b - a) * e;
        busy = true; el.textContent = tpl.replace(/-?[\d,]+(\.\d+)?/, (neg || v < 0 ? '-' : '') + fmtN(v)); busy = false;
        if (u < 1) requestAnimationFrame(step); else { busy = true; el.textContent = tpl; busy = false; last = tpl; } };
      requestAnimationFrame(step);
    }).observe(el, { childList: true, characterData: true, subtree: true });
  };
  const scan = () => document.querySelectorAll('.kpi b, .kv-live-num').forEach(watch);
  const go = () => { scan(); new MutationObserver(scan).observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
