/* כיוון – זמני נסיעה בתחבורה ציבורית מחושבים מלוח הזמנים הרשמי (GTFS של משרד התחבורה) */
(function () {
  'use strict';
  const BASE = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/transit\.js.*$/, '') : 'transit/';
  const K = { cities: null, campus: null, byCity: {} };
  const norm = s => String(s || '').replace(/קריית/g, 'קרית').replace(/[\s\-–'"״׳`.,()]/g, '').replace(/יי/g, 'י').replace(/וו/g, 'ו');
  async function loadCities() {
    if (!K.cities) K.cities = fetch(BASE + 'cities.json').then(r => r.json());
    return K.cities;
  }
  async function loadCampus() {
    if (!K.campus) K.campus = fetch(BASE + 'campus.json').then(r => r.json());
    return K.campus;
  }
  async function findCity(name) {
    const list = await loadCities(); const n = norm(name);
    if (!n) return null;
    let i = list.findIndex(c => norm(c[0]) === n);
    const pl = i < 0 ? await loadPlaces() : null;
    let m = pl ? pl.missing.find(x => norm(x[0]) === n) : null;
    if (i < 0 && !m) {
      i = list.findIndex(c => norm(c[0]).startsWith(n) && n.length >= 3);
      if (i < 0) i = list.findIndex(c => n.startsWith(norm(c[0])) && norm(c[0]).length >= 4 && n.length - norm(c[0]).length <= 2);
      if (i < 0 && pl && n.length >= 3) m = pl.missing.find(x => norm(x[0]).startsWith(n));
    }
    if (i >= 0) return { idx: i, name: list[i][0], lat: list[i][1], lon: list[i][2] };
    if (!m || m[3] == null) return null;
    const j = m[3];
    return { idx: j, name: list[j][0], lat: list[j][1], lon: list[j][2], asked: m[0], council: m[1], proxy: true };
  }
  async function loadPlaces() {
    if (!K.places) K.places = fetch(BASE + 'places.json').then(r => r.json()).catch(() => null);
    return K.places;
  }
  // מידע על יישוב שאין לו נתונים: לאיזו מועצה ונפה הוא שייך
  async function placeInfo(name) {
    const pl = await loadPlaces(); if (!pl) return null; const n = norm(name);
    const m = pl.missing.find(x => norm(x[0]) === n); if (!m) return null;
    return { name: m[0], council: m[1], nafa: m[2], hasProxy: m[3] != null };
  }
  async function allPlaceNames() {
    const [list, pl] = await Promise.all([loadCities(), loadPlaces()]);
    return [...new Set([...list.map(c => c[0]), ...((pl && pl.missing) || []).map(x => x[0])])].sort((a, b) => a.localeCompare(b, 'he'));
  }
  function proxyNote(c) {
    return c && c.proxy ? `<p class="tr-note tr-proxy">ⓘ אין לנו נתוני תחבורה ציבורית ל„${esc(c.asked)}”. היישוב שייך למועצה האזורית ${esc(c.council)}, ולכן מוצגים זמני הנסיעה מ„${esc(c.name)}” – היישוב הקרוב באותה מועצה שיש לו תחנות. הזמנים בפועל עשויים להיות שונים.</p>` : '';
  }
  async function forCity(name) {
    const c = await findCity(name); if (!c) return null;
    if (!K.byCity[c.idx]) K.byCity[c.idx] = fetch(BASE + 'o/' + c.idx + '.json').then(r => r.json());
    return { city: c, data: await K.byCity[c.idx] };
  }
  const hm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  const ICON = { bus: '<svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M8 6v6M15 6v6M2 12h19.6M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/></svg>', rail: '<svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect width="16" height="16" x="4" y="3" rx="2"/><path d="M4 11h16M12 3v8M8 19l-2 3M18 22l-2-3M8 15h.01M16 15h.01"/></svg>', lrt: '<svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect width="16" height="16" x="4" y="3" rx="2"/><path d="M4 11h16M12 3v8M8 19l-2 3M18 22l-2-3M8 15h.01M16 15h.01"/></svg>', metro: '<svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect width="16" height="16" x="4" y="3" rx="2"/><path d="M4 11h16M12 3v8M8 19l-2 3M18 22l-2-3M8 15h.01M16 15h.01"/></svg>', cable: '<svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 4l18 4M12 6v5"/><rect x="6" y="11" width="12" height="9" rx="2"/><path d="M6 15h12"/></svg>' };
  const MODEN = { bus: 'אוטובוס', rail: 'רכבת', lrt: 'רכבת קלה', metro: 'מטרו', cable: 'רכבל' };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function lineName(m, num, ag) {
    if (m === 'rail') return 'רכבת ישראל';
    if (m === 'cable' && !num) return 'רכבל';
    return `${MODEN[m] || 'קו'} ${num}${ag ? ` (${ag})` : ''}`;
  }
  // אפשרות נסיעה: [הגעה, יציאה מהבית, הליכה בהתחלה, מקטעים, הליכה בסוף]
  function summary(opt) {
    if (!opt) return null;
    const [arr, leave, w0, legs] = opt;
    return { arr, leave, dur: arr - leave, transfers: Math.max(0, legs.length - 1), walkOnly: !legs.length };
  }
  function best(entry) {
    if (!entry || !entry.o || !entry.o.length) return null;
    return entry.o.map(summary).sort((a, b) => a.arr - b.arr || a.transfers - b.transfers)[0];
  }
  function shortText(entry) {
    const b = best(entry); if (!b) return null;
    if (b.walkOnly) return `ברגל מהמרכז של היישוב (כ-${b.dur} דק׳)`;
    return `כ-${b.dur} דק׳ בתחבורה ציבורית (${b.transfers ? (b.transfers === 1 ? 'החלפה אחת' : b.transfers + ' החלפות') : 'בלי החלפות'}; יציאה ${hm(b.leave)}, הגעה ${hm(b.arr)})`;
  }
  function optionHtml(opt, i, badge) {
    const [arr, leave, w0, legs, w1] = opt; const s = summary(opt);
    if (!legs.length) return `<div class="tr-opt"><div class="tr-head"><b>הליכה</b><span>כ-${s.dur} דק׳</span></div></div>`;
    const tag = s.transfers === 0 ? 'ישיר' : s.transfers === 1 ? 'החלפה אחת' : `${s.transfers} החלפות`;
    let h = `<div class="tr-opt"><div class="tr-head"><b>אפשרות ${i + 1} · ${tag}${badge ? ` · <span class="tr-badge">${badge}</span>` : ''}</b><span>יציאה ${hm(leave)} ← הגעה ${hm(arr)} · <b>${s.dur} דק׳</b></span></div><ol class="tr-legs">`;
    if (w0 > 0) h += `<li class="walk"><svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="13" cy="4" r="2"/><path d="m9 20 3-6 3 3v4M7 12l3-4 4 2 3 3"/></svg> הליכה ${w0} דק׳ לתחנה</li>`;
    legs.forEach((l, j) => {
      const [m, num, ag, hs, from, to, dep, ar] = l;
      if (j > 0) { const wait = dep - legs[j - 1][7]; h += `<li class="walk"><svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg> החלפה${wait > 0 ? ` (המתנה/הליכה ${wait} דק׳)` : ''}</li>`; }
      h += `<li><span class="tr-ico">${ICON[m] || '<svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M8 6v6M15 6v6M2 12h19.6M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/></svg>'}</span><button type="button" class="tr-showline" data-line="${esc(m + '|' + num + '|' + ag)}" title="הצגת הקו במפה"><b>${esc(lineName(m, num, ag))}</b> <svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M14.1 5.9 9 3 3 6v15l6-3 6 3 6-3V3z"/><path d="M9 3v15M15 6v15"/></svg></button>${hs ? ` <small>לכיוון ${esc(hs)}</small>` : ''}<br><small>עולים ב<b>${esc(from)}</b> ${hm(dep)} ← יורדים ב<b>${esc(to)}</b> ${hm(ar)} (${ar - dep} דק׳)</small></li>`;
    });
    if (w1 > 0) h += `<li class="walk"><svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="13" cy="4" r="2"/><path d="m9 20 3-6 3 3v4M7 12l3-4 4 2 3 3"/></svg> הליכה ${w1} דק׳ לקמפוס</li>`;
    return h + '</ol></div>';
  }

  // ===== מסלול בתלת־ממד: מפה מוטה שעליה המסלול המהיר מצטייר מקטע אחרי מקטע =====
  const MCOL = { walk: '#8A9890', wait: '#F5B62C', bus: '#2FAE72', rail: '#3B8FE0', lrt: '#E5484D', metro: '#E5484D', cable: '#F07A2B' };
  function route3d(opt, city, ll, instName) {
    const [arr, leave, w0, legs, w1] = opt; const tot = Math.max(1, arr - leave);
    // כיוון אמיתי מהבית לקמפוס (מזרח = ימינה במפה, צפון = למעלה)
    let vx = 1, vy = 0;
    if (city && ll) { const dx = (ll[1] - city.lon) * Math.cos(city.lat * Math.PI / 180), dy = (ll[0] - city.lat); const n = Math.hypot(dx, dy) || 1; vx = dx / n; vy = -dy / n; }
    const R = Math.min(400 / Math.max(Math.abs(vx), .2), 150 / Math.max(Math.abs(vy), .2), 400);
    const A = [500 - vx * R, 200 - vy * R], B = [500 + vx * R, 200 + vy * R], Cc = [500 - vy * 90, 200 + vx * 90];
    const pts = []; for (let i = 0; i <= 120; i++) { const t = i / 120, u = 1 - t; pts.push([u * u * A[0] + 2 * u * t * Cc[0] + t * t * B[0], u * u * A[1] + 2 * u * t * Cc[1] + t * t * B[1]]); }
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const L = cum[cum.length - 1];
    const at = f => { const d = f * L; let i = cum.findIndex(c => c >= d); if (i <= 0) return pts[0]; const k = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]; };
    const seg = (f0, f1) => { const out = [at(f0)]; pts.forEach((p, i) => { const f = cum[i] / L; if (f > f0 && f < f1) out.push(p); }); out.push(at(f1)); return 'M' + out.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L'); };
    // מקטעים לפי זמן
    const S = []; let t = leave;
    if (w0 > 0) { S.push(['walk', t, t + w0, 'הליכה']); t += w0; }
    legs.forEach((l, j) => { const [m, num, ag, hs, from, to, dep, ar] = l; if (dep > t) S.push(['wait', t, dep, 'המתנה']); S.push([m, dep, ar, lineName(m, num, ag), from, to]); t = ar; });
    if (arr > t) S.push(['walk', t, arr, 'הליכה']);
    let svg = '', marks = '', chips = '', delay = .5;
    S.forEach((g, i) => {
      const f0 = (g[1] - leave) / tot, f1 = (g[2] - leave) / tot, d = Math.max(.25, (f1 - f0) * 3.2);
      const dash = g[0] === 'walk' ? ' stroke-dasharray="2 14"' : g[0] === 'wait' ? ' stroke-dasharray="1 10"' : '';
      svg += `<path class="tr3d-seg${dash ? ' dot' : ''}" d="${seg(f0, f1)}" stroke="${MCOL[g[0]] || MCOL.bus}" style="--d:${delay.toFixed(2)}s;--t:${d.toFixed(2)}s"${dash}/>`;
      if (g[4] && g[0] !== 'walk' && g[0] !== 'wait') { const p = at(f0); marks += `<span class="tr3d-flag" style="left:${p[0] / 10}%;top:${p[1] / 4}%;--d:${delay.toFixed(2)}s"><i style="background:${MCOL[g[0]] || MCOL.bus}"></i><b>${esc(g[4])}</b></span>`; }
      chips += `<li style="--c:${MCOL[g[0]] || MCOL.bus};--d:${(delay + .2).toFixed(2)}s"><b>${esc(g[3])}</b><span>${g[2] - g[1]} דק׳</span></li>`;
      delay += d;
    });
    const full = seg(0, 1);
    return `<figure class="tr3d" aria-label="המסלול המהיר ממרכז היישוב אל ${esc(instName || 'הקמפוס')}: ${tot} דק׳">
      <div class="tr3d-stage"><div class="tr3d-plane">
        <svg viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true"><path class="tr3d-base" d="${full}"/>${svg}
          <circle r="9" class="tr3d-car"><animateMotion dur="${Math.max(4, delay).toFixed(1)}s" begin="${(delay + .3).toFixed(1)}s" repeatCount="indefinite" path="${full}"/></circle></svg>
        ${marks}
        <span class="tr3d-pin home" style="left:${A[0] / 10}%;top:${A[1] / 4}%"><i></i><b>${esc(city ? city.name : 'הבית')}</b></span>
        <span class="tr3d-pin campus" style="left:${B[0] / 10}%;top:${B[1] / 4}%;--d:${delay.toFixed(2)}s"><i></i><b>${esc(instName || 'הקמפוס')}</b></span>
      </div></div>
      <figcaption><span class="tr3d-total"><b>${tot}</b> דק׳ · יציאה ${hm(leave)} · הגעה ${hm(arr)}</span><ol>${chips}</ol></figcaption></figure>`;
  }
  function carEstimate(city, ll) {
    if (!city || !ll) return null;
    const R = 6371, rad = x => x * Math.PI / 180, dLa = rad(ll[0] - city.lat), dLo = rad(ll[1] - city.lon);
    const a = Math.sin(dLa / 2) ** 2 + Math.cos(rad(city.lat)) * Math.cos(rad(ll[0])) * Math.sin(dLo / 2) ** 2;
    const air = 2 * R * Math.asin(Math.sqrt(a)), road = air * 1.3;
    const v = road < 15 ? 30 : road < 50 ? 55 : 70;
    return { km: Math.round(road), min: Math.round(road / v * 60 + 5) };
  }
  // בלוק מלא למוסד אחד
  async function fullHtml(homeName, instId, instName) {
    const [r, cp] = await Promise.all([forCity(homeName).catch(() => null), loadCampus().catch(() => null)]);
    const C = cp && cp.campus[instId];
    let h = '<div class="tr-box">'; let routeKey = '', homeLL = '';
    if (!r) { const pi = homeName ? await placeInfo(homeName) : null; const sg = homeName && !pi ? await suggestCity(homeName).catch(() => null) : null; h += `<p class="tr-note">לא מצאנו את „${esc(homeName || '')}” בלוח הזמנים של התחבורה הציבורית.${sg ? ` אולי התכוונתם ל„${esc(sg)}”?` : ''}${pi ? ` היישוב שייך ${pi.council ? 'למועצה האזורית ' + esc(pi.council) : 'לנפת ' + esc(pi.nafa)}.` : ''} זמני הנסיעה: לא ידוע. יש לוודא ולבדוק – אפשר להשתמש בקישורים למטה.</p>`; }
    else {
      h += proxyNote(r.city); homeLL = r.city.lat + ',' + r.city.lon;
      const e = r.data[instId];
      h += `<h3><svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M8 6v6M15 6v6M2 12h19.6M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/></svg> איך מגיעים מ${esc(r.city.name)}</h3><p class="tr-note">מחושב מלוח הזמנים הרשמי של משרד התחבורה (GTFS, עודכן ${cp ? cp.feed : ''}), ליום חול רגיל – יציאה מאמצע ${esc(r.city.name)} מ-7:00 בבוקר. זמנים בפועל משתנים לפי פקקים ושינויי קווים.</p>`;
      if (['huji', 'bgu', 'haifa', 'open'].includes(instId)) h += `<p class="tr-note">ⓘ הזמנים מחושבים לקמפוס הראשי של המוסד. אם החוג שלכם בקמפוס אחר, מומלץ לבדוק גם בגוגל מפות או במוביט.</p>`;
      if (!e || !e.o.length) h += `<p class="tr-note">לא נמצאה נסיעה בתחבורה ציבורית שמגיעה עד 11:00 בבוקר (עד 3 החלפות).</p>`;
      else {
        const os = [...e.o].sort((x, y) => x[0] - y[0]);
        const minT = Math.min(...os.map(o => o[3].length));
        const lg = os[0][3]; if (lg && lg.length) { const z = lg[lg.length - 1]; routeKey = z[0] + '|' + z[1] + '|' + z[2]; }
        if (os[0][3].length) { try { h += route3d(os[0], r.city, C && C.ll, instName); } catch (er) {} }
        h += os.map((o, i) => optionHtml(o, i, i === 0 ? 'הכי מהיר' : (o[3].length === minT ? 'הכי פחות החלפות' : ''))).join('');
      }
      if (e && e.d && e.d.length) {
        h += `<h4>קווים ישירים מ${esc(r.city.name)} (יציאות בין 6:00 ל-9:30)</h4><table class="tr-tab"><thead><tr><th>קו</th><th>יציאות</th><th>ראשונה–אחרונה</th><th>זמן נסיעה</th></tr></thead><tbody>` +
          e.d.map(d => `<tr><td>${ICON[d[0]] || ''} <button type="button" class="tr-showline" data-line="${esc(d[0] + '|' + d[1] + '|' + d[2])}" title="הצגת הקו במפה">${esc(lineName(d[0], d[1], d[2]))} <svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M14.1 5.9 9 3 3 6v15l6-3 6 3 6-3V3z"/><path d="M9 3v15M15 6v15"/></svg></button></td><td>${d[5]}</td><td>${hm(d[3])}–${hm(d[4])}</td><td>${d[6]} דק׳</td></tr>`).join('') + '</tbody></table>';
      }
      const car = C && carEstimate(r.city, C.ll);
      if (car) h += `<p class="tr-note"><svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M19 17h2v-4l-2-5H5l-2 5v4h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M9 17h6"/></svg> ברכב: כ-${car.km} ק״מ, בערך ${car.min} דק׳ בלי פקקים (הערכה לפי מרחק, לא מסלול אמיתי).</p>`;
    }
    if (C) {
      const L = C.lines.filter(l => l[0] === 'bus');
      if (C.rail.length || C.lrt.length || C.cable.length) {
        h += '<h4>תחנות רכבת ליד הקמפוס</h4><ul class="tr-st">' +
          C.rail.map(s => `<li><svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect width="16" height="16" x="4" y="3" rx="2"/><path d="M4 11h16M12 3v8M8 19l-2 3M18 22l-2-3M8 15h.01M16 15h.01"/></svg> ${esc(s[0])} – ${s[1] < 1000 ? s[1] + ' מ׳' : (s[1] / 1000).toFixed(1) + ' ק״מ'} (כ-${Math.round(s[1] / 75)} דק׳ הליכה)</li>`).join('') +
          C.lrt.map(s => `<li><svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect width="16" height="16" x="4" y="3" rx="2"/><path d="M4 11h16M12 3v8M8 19l-2 3M18 22l-2-3M8 15h.01M16 15h.01"/></svg> ${esc(s[0])} – ${s[1]} מ׳</li>`).join('') +
          C.cable.map(s => `<li><svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 4l18 4M12 6v5"/><rect x="6" y="11" width="12" height="9" rx="2"/><path d="M6 15h12"/></svg> ${esc(s[0])} – ${s[1]} מ׳</li>`).join('') + '</ul>';
      }
      if (L.length) h += `<h4>קווי אוטובוס שעוצרים ליד הקמפוס (${L.length})</h4><div class="tr-lines">` +
        L.map(l => `<span title="${esc(l[3])} · ${l[4]} נסיעות בבוקר">${esc(l[1])} <small>${esc(l[2])}</small></span>`).join('') + `</div><p class="tr-note">מספר הנסיעות בבוקר (6:00–12:00) מופיע כשמצביעים על הקו.</p>`;
      if (C.approx) h += `<p class="tr-note">ⓘ מיקום הקמפוס של ${esc(instName || '')} במפה משוער – יש לוודא את הכתובת המדויקת.</p>`;
    }
    h += `<h4><svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M14.1 5.9 9 3 3 6v15l6-3 6 3 6-3V3z"/><path d="M9 3v15M15 6v15"/></svg> מפה: קווי אוטובוס, רכבת ותחנות</h4><p class="tr-note">לחצו על קו כדי לראות את כל המסלול והתחנות שלו. לחיצה על תחנה מציגה פרטים.</p><div class="tr-mapbox" data-inst="${esc(instId)}" data-home="${esc(homeLL)}" data-homename="${esc(r ? r.city.name : '')}" data-route="${esc(routeKey)}"><div class="tr-map"></div><div class="tr-map-side"><div class="tr-map-tools"><span></span><button type="button" class="tr-clear">ניקוי המפה</button></div><div class="tr-map-lines">טוען…</div></div></div>`;
    h += `<section class="tr-pkbox" data-inst="${esc(instId)}" aria-label="חניה ליד הקמפוס"><h4>🅿️ חניה ליד הקמפוס</h4><p class="tr-note">חניונים בטווח של עד כ-1.3 ק״מ מהקמפוס, לפי גוגל מפות. מחירים ושעות: לא ידוע. יש לוודא ולבדוק מול החניון.</p><div class="tr-pkgrid"><div class="tr-pkmap"></div><ol class="tr-pklist"><li class="tr-note">טוען…</li></ol></div></section>`;
    const dest = encodeURIComponent((instName || '') + (homeName ? '' : ''));
    h += `<div class="tr-links"><a href="https://www.google.com/maps/dir/?api=1${homeName ? '&origin=' + encodeURIComponent(homeName) : ''}&destination=${C ? C.ll.join(',') : dest}&travelmode=transit" target="_blank" rel="noopener">מסלול בזמן אמת בגוגל מפות ↗</a><a href="https://moovitapp.com/tripplan/israel-1/poi/he?tll=${C ? C.ll.join('_') : ''}" target="_blank" rel="noopener">מוביט ↗</a></div>`;
    return h + '</div>';
  }
  // ===== מפה אינטראקטיבית (Leaflet + OpenStreetMap) =====
  let LP = null;
  function loadLeaflet() {
    if (window.L) return Promise.resolve(window.L);
    if (LP) return LP;
    LP = new Promise((res, rej) => {
      const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(css);
      const sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'; sc.onload = () => res(window.L); sc.onerror = rej; document.head.appendChild(sc);
    });
    return LP;
  }
  function decodePoly(str) {
    let i = 0, lat = 0, lng = 0; const out = [];
    while (i < str.length) {
      for (const k of [0, 1]) {
        let b, shift = 0, result = 0;
        do { b = str.charCodeAt(i++) - 63; result |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
        const d = (result & 1) ? ~(result >> 1) : (result >> 1);
        if (k === 0) lat += d; else lng += d;
      }
      out.push([lat / 1e5, lng / 1e5]);
    }
    return out;
  }
  const COLORS = ['#1F4D3F', '#C2603F', '#5B6FB5', '#B8860B', '#8E44AD', '#16A085', '#D35400', '#2C3E50', '#C0392B', '#27AE60'];
  async function initMap(box) {
    if (!box || box.dataset.ready) return; box.dataset.ready = '1';
    const inst = box.dataset.inst;
    let M, L;
    const pkSec = box.parentElement && box.parentElement.querySelector(`.tr-pkbox[data-inst="${inst}"]`);
    try { M = await fetch(BASE + 'map/' + inst + '.json').then(r => r.json()); }
    catch (e) { box.querySelector('.tr-map-lines').textContent = 'לא ניתן היה לטעון את המפה כרגע.'; return; }
    try { L = await loadLeaflet(); }
    catch (e) { box.querySelector('.tr-map-lines').textContent = 'לא ניתן היה לטעון את המפה כרגע.'; initParking(pkSec, M, null); return; }
    const map = L.map(box.querySelector('.tr-map'), { scrollWheelZoom: false }).setView(M.ll, 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
    L.marker(M.ll, { title: 'הקמפוס' }).addTo(map).bindPopup('<b>🎓 הקמפוס</b>');
    initParking(pkSec, M, L);
    const active = new Map(); let ci = 0;
    function toggle(idx) {
      const ln = M.lines[idx]; if (!ln) return;
      const btn = box.querySelector(`.tr-lbtn[data-i="${idx}"]`);
      if (active.has(idx)) { map.removeLayer(active.get(idx)); active.delete(idx); if (btn) { btn.setAttribute('aria-pressed', 'false'); btn.style.borderColor = ''; } return; }
      const col = COLORS[ci++ % COLORS.length];
      const g = L.layerGroup();
      const line = L.polyline(decodePoly(ln.p), { color: col, weight: 5, opacity: .85 }).addTo(g);
      ln.s.forEach((st, j) => L.circleMarker([st[1], st[2]], { radius: j === 0 || j === ln.s.length - 1 ? 6 : 4, color: col, weight: 2, fillColor: '#fff', fillOpacity: 1 })
        .bindPopup(`<b>${esc(st[0])}</b><br>${esc(lineName(ln.m, ln.n, ln.a))} לכיוון ${esc(ln.h)}<br>בנסיעה לדוגמה: ${hm(st[3])}`).addTo(g));
      g.addTo(map); active.set(idx, g);
      map.fitBounds(line.getBounds(), { padding: [20, 20] });
      if (btn) { btn.setAttribute('aria-pressed', 'true'); btn.style.borderColor = col; }
    }
    const lb = box.querySelector('.tr-map-lines');
    lb.innerHTML = M.lines.length ? M.lines.map((ln, i) => `<button type="button" class="tr-lbtn" data-i="${i}" aria-pressed="false"><b>${ICON[ln.m] || '<svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M8 6v6M15 6v6M2 12h19.6M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/></svg>'} ${esc(ln.n || MODEN[ln.m])}</b> <small>${esc(ln.a)} · לכיוון ${esc(ln.h)} · ${ln.c} נסיעות בבוקר</small></button>`).join('') : '<p class="tr-note">לא נמצאו קווים ליד הקמפוס.</p>';
    lb.addEventListener('click', e => { const b = e.target.closest('.tr-lbtn'); if (b) toggle(+b.dataset.i); });
    box.querySelector('.tr-clear').onclick = () => { [...active.keys()].forEach(toggle); map.setView(M.ll, 15); };
    box._showLine = key => {
      const [m, n, a] = key.split('|'); const idx = M.lines.findIndex(l => l.m === m && String(l.n) === n && l.a === a);
      if (idx < 0) { alertNote(box, 'הקו הזה לא עובר ליד הקמפוס, ולכן אין לנו את המסלול שלו במפה. אפשר לראות אותו במוביט.'); return; }
      if (!active.has(idx)) toggle(idx); else map.fitBounds(active.get(idx).getLayers()[0].getBounds(), { padding: [20, 20] });
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    // מסלול: הבית, הקמפוס והקו האחרון במסלול המהיר ביותר
    if (box.dataset.home) {
      const hl = box.dataset.home.split(',').map(Number);
      if (hl.length === 2 && !isNaN(hl[0])) {
        L.marker(hl, { title: 'נקודת היציאה', icon: L.divIcon({ className: 'tr-campus-ic', html: '🏠', iconSize: [30, 30] }) }).addTo(map).bindPopup(`<b>🏠 ${esc(box.dataset.homename || 'נקודת היציאה')}</b><br>אמצע היישוב, נקודת היציאה בחישוב`);
        const ri = box.dataset.route ? M.lines.findIndex(l => (l.m + '|' + l.n + '|' + l.a) === box.dataset.route) : -1;
        if (ri >= 0 && !active.has(ri)) toggle(ri);
        const pts = [hl, M.ll]; if (ri >= 0) active.get(ri).getLayers().forEach(x => { if (x.getBounds) { const b = x.getBounds(); pts.push(b.getSouthWest(), b.getNorthEast()); } });
        const fit = () => { map.stop(); map.invalidateSize(); map.fitBounds(L.latLngBounds(pts), { padding: [30, 30], animate: false }); };
        fit(); setTimeout(fit, 400);
        alertNote(box, ri >= 0 ? 'במפה: נקודת היציאה (🏠), הקמפוס, והקו האחרון במסלול המהיר ביותר. קווים קודמים במסלול מופיעים בפירוט הנסיעה למעלה.' : 'במפה: נקודת היציאה (🏠) והקמפוס. הקווים במסלול לא עוברים ליד הקמפוס, ולכן הם מופיעים רק בפירוט הנסיעה.');
      }
    }
  }
  function initParking(sec, M, L) {
    if (!sec || sec.dataset.ready) return; sec.dataset.ready = '1';
    const P = M.parking || [];
    const list = sec.querySelector('.tr-pklist');
    if (!P.length) { list.innerHTML = '<li class="tr-note">מידע על חניונים ליד הקמפוס: לא ידוע. יש לוודא ולבדוק.</li>'; sec.querySelector('.tr-pkmap').remove(); sec.querySelector('.tr-pkgrid').style.display = 'block'; return; }
    list.innerHTML = P.map((p, i) => `<li><button type="button" data-i="${i}"><b>${esc(p[0])}</b><small>כ-${p[3]} מ׳ · ${Math.max(1, Math.round(p[3] / 75))} דק׳ הליכה</small></button> <a href="https://www.google.com/maps/dir/?api=1&destination=${p[1]},${p[2]}" target="_blank" rel="noopener">ניווט ↗</a></li>`).join('');
    if (!L) { sec.querySelector('.tr-pkmap').remove(); sec.querySelector('.tr-pkgrid').style.display = 'block'; return; }
    const map = L.map(sec.querySelector('.tr-pkmap'), { scrollWheelZoom: false }).setView(M.ll, 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
    L.marker(M.ll, { title: 'הקמפוס', icon: L.divIcon({ className: 'tr-campus-ic', html: '🎓', iconSize: [30, 30] }) }).addTo(map).bindPopup('<b>🎓 הקמפוס</b>');
    const mk = [];
    P.forEach((p, i) => {
      const m = L.marker([p[1], p[2]], { title: p[0], icon: L.divIcon({ className: 'tr-pk-ic', html: `<span>P</span><small>${i + 1}</small>`, iconSize: [30, 30], iconAnchor: [15, 15] }) })
        .bindPopup(`<b><svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></svg> ${esc(p[0])}</b><br>כ-${p[3]} מ׳ מהקמפוס (כ-${Math.max(1, Math.round(p[3] / 75))} דק׳ הליכה)<br><a href="https://www.google.com/maps/dir/?api=1&destination=${p[1]},${p[2]}" target="_blank" rel="noopener">ניווט לחניון ↗</a>`).addTo(map);
      mk.push(m);
    });
    map.fitBounds(L.latLngBounds([M.ll, ...P.map(p => [p[1], p[2]])]), { padding: [30, 30] });
    list.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (!b) return; const m = mk[+b.dataset.i]; map.setView(m.getLatLng(), 17); m.openPopup(); });
  }
  (function css() {
    if (document.getElementById('kv-tr-pk-css')) return;
    const st = document.createElement('style'); st.id = 'kv-tr-pk-css';
    st.textContent = `.tr-pkbox{margin:18px 0 6px;padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--surface)}
.tr-pkgrid{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:12px}@media (max-width:760px){.tr-pkgrid{grid-template-columns:minmax(0,1fr)}}
.tr-pkmap{height:340px;border-radius:10px;border:1px solid var(--line);z-index:0}
.tr-pklist{margin:0;padding:0 18px 0 0;max-height:340px;overflow:auto;font-size:.92rem}.tr-pklist li{margin:0 0 8px}
.tr-pklist button{border:0;background:none;padding:0;font:inherit;color:var(--ink);cursor:pointer;text-align:start}.tr-pklist button b{display:block;color:var(--pine)}.tr-pklist small{color:var(--muted)}
.tr-pk-ic span{display:grid;place-items:center;width:30px;height:30px;border-radius:7px;background:#1D4E89;color:#fff;font:700 18px Arial,sans-serif;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4)}
.tr-pk-ic small{position:absolute;top:-8px;inset-inline-end:-8px;background:#CF600C;color:#fff;border-radius:99px;font:700 11px Arial,sans-serif;padding:1px 5px}
.tr-campus-ic{font-size:24px;line-height:30px;text-align:center;filter:drop-shadow(0 1px 2px rgba(0,0,0,.5))}`;
    document.head.appendChild(st);
  })();
  function alertNote(box, t) { let n = box.querySelector('.tr-map-msg'); if (!n) { n = document.createElement('p'); n.className = 'tr-note tr-map-msg'; box.querySelector('.tr-map-side').prepend(n); } n.textContent = t; }
  async function mount(el, homeName, instId, instName, extraHtml) {
    el.innerHTML = await fullHtml(homeName, instId, instName) + (extraHtml || '');
    const box = el.querySelector('.tr-mapbox'); initMap(box);
    el.addEventListener('click', e => { const b = e.target.closest('.tr-showline'); if (b && box && box._showLine) box._showLine(b.dataset.line); });
  }
  // הצעה ליישוב קרוב בכתיב ("אלקנא" → "אלקנה"): מרחק אותיות עד 2, אחרי השוואת א/ה בסוף מילה
  async function suggestCity(name) {
    const list = await loadCities(); const pl = await loadPlaces().catch(() => null);
    const names = list.map(c => c[0]).concat(pl && pl.missing ? pl.missing.map(x => x[0]) : []);
    const k = s => norm(s).replace(/[אה]$/, 'ה');
    const n = k(name); if (n.length < 3) return null;
    const lev = (a, b) => { if (Math.abs(a.length - b.length) > 2) return 9; let p = Array.from({ length: b.length + 1 }, (_, j) => j);
      for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; };
    let best = null, bd = 9; names.forEach(x => { const d = lev(n, k(x)); if (d < bd) { bd = d; best = x; } });
    return bd <= (n.length >= 5 ? 2 : 1) ? best : null;
  }
  window.KivunTransit = { suggestCity, mount, initMap, loadCities, loadCampus, loadPlaces, placeInfo, allPlaceNames, proxyNote, findCity, forCity, best, shortText, fullHtml, optionHtml, carEstimate, hm, norm };
})();
