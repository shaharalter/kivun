// ניתוח תוצאות בדיקת השאלון עם אנשים אמיתיים.
// שימוש: מריצים שרת מקומי (python3 -m http.server 8765) ואז:
//   node tools/test_analyze.js responses.txt
// responses.txt = הודעות הוואטסאפ שהבודקים שלחו, כמו שהן (כל הודעה עם שורת "קוד: KV4:...").
// הסקריפט מריץ מחדש את השאלון הנוכחי על התשובות של כל בודק, ומדווח באיזה מקום יצא התחום שהוא לומד בפועל.
const { chromium } = require('playwright'); const fs = require('fs');
const txt = fs.readFileSync(process.argv[2], 'utf8');
const codes = [...txt.matchAll(/KV4:([A-Za-z0-9_-]+)/g)].map(m => JSON.parse(Buffer.from(m[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')));
(async () => {
  const b = await chromium.launch(); const rows = [];
  for (const [i, t] of codes.entries()) {
    const p = await (await b.newContext({ viewport: { width: 1300, height: 900 } })).newPage();
    await p.goto('http://localhost:8765/index.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(600);
    await p.click('#startBtn'); await p.click('#qiStart');
    await p.evaluate(a => { for (const [id, v] of Object.entries(a)) { const el = document.querySelector(`.q[data-qid="${id}"] .opt[data-val="${v}"]`); if (el) el.click(); } }, t.a);
    await p.click('#finishNowTop'); await p.waitForTimeout(1200);
    const rank = await p.evaluate(() => (window.KV_LAST_RANK || []).map(x => x[0]));
    const pos = rank.indexOf(t.f) + 1;
    rows.push({ i: i + 1, f: t.f, again: t.g, score: t.s, pos, nowTop: rank.slice(0, 3), sentTop: (t.r || []).slice(0, 3), note: t.n, answered: Object.keys(t.a).length });
    await p.close();
  }
  await b.close();
  const valid = rows.filter(r => r.pos > 0 && r.again !== 'no');
  const hit = k => valid.filter(r => r.pos <= k).length;
  console.log(`בודקים: ${rows.length} | נספרים (תחום מוכר ולא "לא הייתי בוחר שוב"): ${valid.length}`);
  if (valid.length) console.log(`ראשון: ${hit(1)}/${valid.length} | בשלושה הראשונים: ${hit(3)}/${valid.length} | בחמישה: ${hit(5)}/${valid.length}`);
  const sc = rows.map(r => +r.score).filter(Boolean); if (sc.length) console.log(`ממוצע "התוצאות נכונות": ${(sc.reduce((a, b) => a + b, 0) / sc.length).toFixed(1)}/5`);
  console.log('\n# | תחום בפועל | שוב? | מקום | 3 ראשונים עכשיו | ענה על | הערה');
  rows.forEach(r => console.log([r.i, r.f || '—', r.again || '—', r.pos || '—', r.nowTop.join(', '), r.answered, r.note || ''].join(' | ')));
})();
