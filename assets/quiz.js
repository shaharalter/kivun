/* כיוון – השאלון, התוצאות והכלים של דף הבית (הועבר מ-index.html כדי שיישמר במטמון) */
(function(){
  const $ = id => document.getElementById(id);
  const qs = (sel, el=document) => el.querySelector(sel);
  const qsa = (sel, el=document) => [...el.querySelectorAll(sel)];
  const esc = v => v == null ? '' : String(v).replace(/[&<>"'`]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[c]));
  // ערך שמגיע מהמשתמש או מקישור שיתוף – מנקים תגיות ומגבילים אורך
  const sekhemScale = v => v > 0 && v < 200 ? ', בסולם של המוסד' : '';
  const cleanStr = (v, max = 120) => String(v == null ? '' : v).replace(/[<>`]/g, '').slice(0, max);

  // --- תנועת מצפן ---
  const ticks = $('ticks');
  if (ticks) {
    for (let i = 0; i < 36; i++) {
      const a = i * 10 * Math.PI / 180;
      const r1 = i % 3 === 0 ? 80 : 84, r2 = 88;
      const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      l.setAttribute('x1', 100 + r1 * Math.cos(a)); l.setAttribute('y1', 100 + r1 * Math.sin(a));
      l.setAttribute('x2', 100 + r2 * Math.cos(a)); l.setAttribute('y2', 100 + r2 * Math.sin(a));
      l.setAttribute('class', 'tick'); ticks.appendChild(l);
    }
    setInterval(() => {
      const n = $('needle');
      if (n) n.style.transform = `rotate(${Math.round(Math.random()*360)}deg)`;
    }, 3200);
  }

  // --- מאגר ערים ויישובים קטנים מכל הארץ + מנגנון זיהוי שגיאות כתיב ---
  let ALL_PLACES = null;
  const ISRAEL_SETTLEMENTS = [
    'ירושלים','תל אביב-יפו','חיפה','ראשון לציון','פתח תקווה','אשדוד','נתניה','באר שבע','בני ברק','חולון',
    'רמת גן','אשקלון','רחובות','בת ים','בית שמש','כפר סבא','הרצליה','חדרה','מודיעין-מכבים-רעות','לוד',
    'רמלה','רעננה','מודיעין עילית','רהט','הוד השרון','גבעתיים','קריית אתא','נהריה','ביתר עילית','אום אל-פחם',
    'קריית גת','אילת','ראש העין','עפולה','נס ציונה','עכו','אלעד','רמת השרון','כרמיאל','טבריה',
    'קריית מוצקין','קריית ים','קריית ביאליק','קריית אונו','יבנה','אור יהודה','צפת','נתיבות','דימונה','טמרה',
    'שדרות','מעלה אדומים','אריאל','גבעת שמואל','מבשרת ציון','קריית שמונה','יקנעם עילית','כפר יונה','טירת כרמל','מגדל העמק',
    'ערד','אופקים','נשר','קריית מלאכי','גן יבנה','גדרה','זכרון יעקב','בנימינה-גבעת עדה','פרדס חנה-כרכור','אבן יהודה',
    'תל מונד','קדימה-צורן','שוהם','מזכרת בתיה','קריית עקרון','כפר ורדים','שלומי','מעלות-תרשיחא','חצור הגלילית','קצרין',
    'מטולה','ראש פינה','יסוד המעלה','בית שאן','עין חרוד','דגניה','כפר תבור','אילניה','גבעת אבני','שמשית',
    'תמרת','כפר יהושע','נהלל','רמת ישי','טבעון','עוספיא','דאלית אל-כרמל','קיסריה','עתלית','מעגן מיכאל',
    'כפר ויתקין','בית יצחק','אליכין','כפר סירקין','גני תקווה','סביון','אזור','כפר חב״ד','בית דגן','באר יעקב',
    'עומר','להבים','מיתר','ירוחם','מצפה רמון','שדה בוקר','ערבה','עין גדי','אלקנה','עץ אפרים',
    'שערי תקווה','אורנית','קרני שומרון','קדומים','עמנואל','יצהר','איתמר','אלון מורה','ברכה','עלי',
    'שילה','עפרה','בית אל','כוכב השחר','רימונים','פסגות','גבע בנימין','כפר אדומים','מצפה יריחו','תקוע',
    'נוקדים','אפרת','אלון שבות','כפר עציון','ראש צורים','נווה דניאל','גוש עציון','קריית ארבע','סוסיא','עתניאל'
  ];

  function levenshtein(a, b) {
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        dp[i][j] = a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
    return dp[m][n];
  }

  function validateHomeCity() {
    const inp = $('homeCity');
    const box = $('cityValidationBox');
    const raw = inp.value.trim();
    if (!raw) { box.classList.add('hidden'); return; }

    const norm = raw.replace(/[-״"']/g, ' ').replace(/\s+/g, ' ').trim();
    const PL = ALL_PLACES || ISRAEL_SETTLEMENTS;
    const exact = PL.find(c => c === raw || c.replace(/[-״"']/g, ' ') === norm);
    box.classList.remove('hidden');

    if (exact) {
      box.className = 'summary';
      box.innerHTML = `✓ זוהה יישוב: <strong>${esc(exact)}</strong>`;
      if (window.KivunTransit) KivunTransit.findCity(exact).then(c => {
        if ($('homeCity').value.trim() !== raw) return;
        if (c && c.proxy) box.innerHTML += ` – שייך למועצה האזורית <strong>${c.council}</strong>. אין לנו נתוני תחבורה ציבורית ליישוב עצמו, ולכן זמני הנסיעה יחושבו מ„${c.name}” – היישוב הקרוב באותה מועצה.`;
        else if (!c) KivunTransit.placeInfo(exact).then(pi => { if (pi && $('homeCity').value.trim() === raw) box.innerHTML += ` – שייך ${pi.council ? 'למועצה האזורית <strong>' + pi.council + '</strong>' : 'לנפת ' + pi.nafa}. אין לנו נתוני תחבורה ציבורית ליישוב הזה – זמני הנסיעה: לא ידוע. יש לוודא ולבדוק.`; });
      }).catch(() => {});
      return;
    }

    // חיפוש שגיאת כתיב קרובה
    let best = null, bestDist = 99;
    for (const city of PL) {
      const dist = levenshtein(norm, city.replace(/[-״"']/g, ' '));
      if (dist < bestDist) { bestDist = dist; best = city; }
    }

    if (best && bestDist <= 2 && raw.length >= 3) {
      box.className = 'summary warn';
      box.innerHTML = `<svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/></svg> לא מצאנו „${esc(raw)}” – האם התכוונת ל: <button type="button" class="link" id="fixCityBtn"><strong>${esc(best)}</strong></button>? (לחצו לתיקון או השאירו אם זה יישוב קטן/מושב)`;
      $('fixCityBtn').addEventListener('click', () => {
        inp.value = best;
        validateHomeCity();
      });
    } else if (/^[א-ת\s\-״"']{2,30}$/.test(raw)) {
      box.className = 'summary warn';
      box.innerHTML = `📍 „${esc(raw)}” לא נמצא ברשימת היישובים שלנו, ולכן לא נוכל לחשב לו זמן נסיעה. כדאי לבחור מהרשימה את היישוב או את העיר הקרובה אליכם.`;
    } else {
      box.className = 'summary warn';
      box.innerHTML = `⚠️ השם שהוזן לא נראה כמו שם יישוב תקין בעברית. אנא בדקו שאין שגיאת הקלדה.`;
    }
  }
  // --- פרופילי צביון, שכונות (שקט מול חיי חברה ותחב"צ) ---
  const INST_VIBE = {
    biu: {
      tag: 'דתי-לאומי מעורב', rel: 'religious_mix',
      desc: 'אוניברסיטה בעלת זיקה דתית-לאומית עם רוב חילוני-מסורתי וציבור דתי גדול. אווירה מכבדת, כשרות מלאה ושיעורי יסוד ביהדות.',
      hoods: [
        { name: 'רמת אילן וגבעת שמואל (צמוד לקמפוס)', vibe: 'שקטה + קהילתית-דתית', transit: '0–8 דק׳ הליכה לשערי הקמפוס, קווים תדירים לת״א ופ״ת', rentFactor: 1.05 },
        { name: 'קריית אונו הוותיקה / פסגת אונו', vibe: 'שקטה וירוקה ללמידה', transit: '10–15 דק׳ באוטובוס (קווים 55, 68, 168)', rentFactor: 0.95 },
        { name: 'מרכז רמת גן / אזור ביאליק-אלוף שדה', vibe: 'חיי חברה, בתי קפה ומסעדות', transit: '12–18 דק׳ באוטובוס + גישה לרכבת הקלה', rentFactor: 1.0 }
      ]
    },
    ariel: {
      tag: 'דתי-לאומי מעורב', rel: 'religious_mix',
      desc: 'אווירה דתית-לאומית ומסורתית חמה לצד סטודנטים חילונים רבים. קהילה סטודנטיאלית מגובשת.',
      hoods: [
        { name: 'מעונות הסטודנטים בתוך הקמפוס', vibe: 'חיי חברה סטודנטיאליים 24/7', transit: '0 דק׳ הליכה לכיתות, סופר ומרכז ספורט', rentFactor: 0.65 },
        { name: 'שכונת המכללה / שכונת הגפן (אריאל)', vibe: 'שקטה ונגישה לשותפים', transit: '5–12 דק׳ הליכה או שאטל פנימי', rentFactor: 0.85 }
      ]
    },
    tau: {
      tag: 'חילוני / פלורליסטי', rel: 'secular',
      desc: 'אוניברסיטת מחקר גדולה ותוססת בצפון ת״א. אווירה חילונית-ליברלית פתוחה, לצד תאים דתיים ובית חב״ד בקמפוס.',
      hoods: [
        { name: 'רמת אביב ונווה אביבים', vibe: 'שקטה, ירוקה וצמודה לקמפוס', transit: '3–10 דק׳ הליכה, סמוך לתחנת רכבת ת״א אוניברסיטה', rentFactor: 1.15 },
        { name: 'מרכז תל אביב / אבן גבירול / פלורנטין', vibe: 'חיי חברה, ברים, תרבות ואקשן', transit: '20–30 דק׳ באוטובוס ישיר (קווים 24, 25, 274) או אופניים', rentFactor: 1.25 },
        { name: 'רמת גן (אזור הבורסה / הרצל)', vibe: 'מאוזנת ומשתלמת יותר כלכלית', transit: '15–20 דק׳ ברכבת או אוטובוס ישיר', rentFactor: 0.9 }
      ]
    },
    huji: {
      tag: 'חילוני / פלורליסטי', rel: 'secular',
      desc: 'אוניברסיטת מחקר מובילה בירושלים. אווירה פלורליסטית ומגוונת – סטודנטים חילונים, דתיים ובינלאומיים לומדים יחד.',
      hoods: [
        { name: 'רחביה, נחלאות ומרכז העיר', vibe: 'חיי חברה תוססים, שוק מחנה יהודה ובתי קפה', transit: '15 דק׳ הליכה/אוטובוס לגבעת רם; רכבת קלה להר הצופים', rentFactor: 1.05 },
        { name: 'בית הכרם (ליד גבעת רם) / הגבעה הצרפתית (ליד הר הצופים)', vibe: 'שקטה ונוחה מאוד ללמידה', transit: '5–10 דק׳ הליכה לקמפוס + רכבת קלה', rentFactor: 0.95 },
        { name: 'קטמון הישנה / בקעה', vibe: 'קהילתית, שקטה ומגוונת (דתיים וחילונים)', transit: '15–25 דק׳ באוטובוס', rentFactor: 1.0 }
      ]
    },
    bgu: {
      tag: 'חילוני / חיי קמפוס תוססים', rel: 'secular',
      desc: 'אוניברסיטה עם חיי חברה וקהילה סטודנטיאלית מהחזקים בארץ. רוב חילוני-מסורתי פתוח וקהילה דתית פעילה בשכונות הסמוכות.',
      hoods: [
        { name: 'שכונה ב׳ ושכונה ג׳ (צמוד לשערים)', vibe: 'מרכז חיי החברה והברים של הסטודנטים', transit: '2–8 דק׳ הליכה לכיתות ולתחנת רכבת ב״ש צפון', rentFactor: 0.95 },
        { name: 'שכונה ד׳ (אזור רינגלבלום)', vibe: 'חברתית וזולה מאוד לשותפים', transit: '3–10 דק׳ הליכה לקמפוס', rentFactor: 0.85 },
        { name: 'שכונת רמות', vibe: 'שקטה, חדשה ומרווחת יותר', transit: '12–18 דק׳ הליכה או אוטובוס פנימי', rentFactor: 1.05 }
      ]
    },
    technion: {
      tag: 'חילוני / פלורליסטי', rel: 'secular',
      desc: 'מוסד מחקר טכנולוגי מוביל בחיפה. אווירה עניינית ופתוחה, עם מעונות גדולים בתוך הקמפוס וקהילה דתית מגובשת.',
      hoods: [
        { name: 'נווה שאנן ומרכז זיו', vibe: 'חיי חברה סטודנטיאליים, אוכל וחנויות', transit: '5–12 דק׳ הליכה משער נווה שאנן, תחב״צ לכל העיר', rentFactor: 0.95 },
        { name: 'רמות רמז', vibe: 'שקטה וירוקה ללמידה', transit: '5–10 דק׳ הליכה משער נשר / רמז', rentFactor: 0.9 }
      ]
    },
    haifa: {
      tag: 'חילוני / רב-תרבותי', rel: 'secular',
      desc: 'אוניברסיטה על הכרמל עם גיוון תרבותי וחברתי רחב, נגישות נוחה ברכבלית מהמפרץ.',
      hoods: [
        { name: 'רמות אלון ורוממה', vibe: 'שקטה וקרובה לקמפוס', transit: '8–12 דק׳ באוטובוס', rentFactor: 1.0 },
        { name: 'נווה שאנן / מרכז זיו', vibe: 'חיי חברה ומחירים נוחים', transit: '10 דק׳ ברכבלית (רכבל חיפה) ישירות לאוניברסיטה!', rentFactor: 0.9 }
      ]
    },
    jct: {
      tag: 'דתי-תורני בהפרדה', rel: 'religious_strict',
      desc: 'אקדמיה תורנית-טכנולוגית ברמה גבוהה עם הפרדה מגדרית מלאה (קמפוס לב לגברים, קמפוס טל לנשים).',
      hoods: [
        { name: 'גבעת מרדכי ובית וגן (ירושלים)', vibe: 'שקטה, תורנית וקהילתית', transit: '0–10 דק׳ הליכה לקמפוס לב / טל', rentFactor: 1.0 }
      ]
    }
  };

  function getVibeForInst(inst) {
    if (!inst) return { tag: 'מעורב / כללי', rel: 'secular', desc: 'מוסד אקדמי הפתוח לכלל הסטודנטים.', hoods: [] };
    const id = inst['מזהה'];
    if (INST_VIBE[id]) return INST_VIBE[id];
    const city = inst['עיר'] || 'אזור הקמפוס';
    const isRel = /אורות|הרצוג|אמונה|מכללה ירושלים|חמדת|שאנן|שערי מדע|וושינגטון/.test(inst['מוסד'] || '');
    return {
      tag: isRel ? 'דתי-לאומי' : 'חילוני / מעורב',
      rel: isRel ? 'religious_strict' : 'secular',
      desc: isRel
        ? `מוסד בעל צביון דתי-לאומי ב${city}, עם אווירה קהילתית והתאמה מלאה לשומרי מצוות.`
        : `אווירה סטודנטיאלית פתוחה ומגוונת ב${city}, מתאימה לכלל הסטודנטים.`,
      hoods: [
        { name: `סביבת הקמפוס (${city})`, vibe: 'נגישה ונוחה ללמידה', transit: 'מרחק הליכה קצר או קו אוטובוס יחיד', rentFactor: 0.95 },
        { name: `מרכז העיר (${city})`, vibe: 'חיי חברה, בתי קפה ותחב״צ מרכזית', transit: '10–20 דק׳ בתחבורה ציבורית', rentFactor: 1.05 }
      ]
    };
  }

  // --- טעינת נתונים מ-data-lite.json ---
  let DB = { degrees: [], institutions: [], living: [], scholarships: [], dorms: [] };

  async function loadDB() {
    try {
      // גרסה קלה של המאגר (tools/build_lite.py), ואם חסרה – המאגר המלא
      let raw = null;
      try { const r = await fetch('data-lite.json'); if (r.ok) raw = await r.json(); } catch (e) {}
      if (!raw || !Array.isArray(raw['תארים']) || !raw['תארים'].length) raw = await (await fetch('data.json')).json();
      if (raw) {
        DB.degrees = (raw['תארים'] || []).filter(d => d['סטטוס'] !== 'לא קיים במוסד');
        DB.institutions = raw['מוסדות'] || [];
        DB.living = raw['עלויות מחיה'] || [];
        DB.scholarships = raw['מלגות'] || [];
        DB.dorms = raw['מעונות'] || [];
        if ($('stInst')) $('stInst').textContent = new Set(DB.degrees.map(d => d['מזהה מוסד'])).size || 57; // מוסדות שיש בהם תארים פעילים
        if ($('stTown')) fetch('transit/cities.json').then(r => r.json()).then(c => { if (Array.isArray(c) && c.length) $('stTown').textContent = c.length.toLocaleString('he-IL'); }).catch(() => {});
        if ($('stDeg')) $('stDeg').textContent = DB.degrees.length || 502;
        try { const ro = await fetch('outcomes/outcomes.json'); if (ro.ok) DB.out = (await ro.json()).fields; } catch (e) {}
        const progs = [...new Set(DB.degrees.map(d => d['תחום לימוד']))].sort();
        if ($('stProg')) $('stProg').textContent = progs.length || 72;
        $('progList').innerHTML = progs.map(p => `<option value="${p}">`).join('');
      }
    } catch (e) { console.warn('טעינת מאגר מ-data.html נכשלה:', e); }

    let allCities = [...new Set([...ISRAEL_SETTLEMENTS, ...DB.living.map(c => c['עיר'])])].sort((a, b) => a.localeCompare(b, 'he'));
    $('cityList').innerHTML = allCities.map(c => `<option value="${c}">`).join('');
    if (window.KivunTransit && KivunTransit.allPlaceNames) KivunTransit.allPlaceNames().then(n => { allCities = [...new Set([...allCities, ...n])].sort((a, b) => a.localeCompare(b, 'he')); ALL_PLACES = allCities; $('cityList').innerHTML = allCities.map(c => `<option value="${c}">`).join(''); }).catch(() => {});
  }
  const DB_READY = loadDB();
  DB_READY.then(() => setTimeout(() => { try { const st0 = window.KivunState && KivunState.get(); if (st0 && st0.home && $('homeCity') && !$('homeCity').value) $('homeCity').value = st0.home; if ($('homeCity')) $('homeCity').addEventListener('change', () => { if (window.KivunState && $('homeCity').value.trim()) KivunState.set({ home: $('homeCity').value.trim() }); }); if (!restoreFromHash() && /^#(quiz|step-\d|results|detail)$/.test(location.hash)) routeTo(location.hash); } catch (e) { console.warn(e); } }, 0));

  $('homeCity').addEventListener('input', validateHomeCity);

  // --- מקצועות חובה ומגמות ---
  const MANDATORY_SUBJECTS = [
    { id: 'math', name: 'מתמטיקה', tag: 'חובה (3 / 4 / 5 יח״ל)', options: [3, 4, 5], defaultU: 4, grade: '' },
    { id: 'eng', name: 'אנגלית', tag: 'חובה (3 / 4 / 5 יח״ל)', options: [3, 4, 5], defaultU: 5, grade: '' },
    { id: 'heb', name: 'עברית (הבעה ולשון)', tag: 'חובה (2 יח״ל)', options: [2, 5], defaultU: 2, grade: '' },
    { id: 'civ', name: 'אזרחות', tag: 'חובה (2 יח״ל)', options: [2, 5], defaultU: 2, grade: '' },
    { id: 'hist', name: 'היסטוריה', tag: 'חובה (2 יח״ל, או 5 מורחב)', options: [2, 5], defaultU: 2, grade: '' },
    { id: 'bible', name: 'תנ״ך', tag: 'חובה (2 / 3 / 5 יח״ל – כללי ודתי)', options: [2, 3, 5], defaultU: 2, grade: '' },
    { id: 'lit', name: 'ספרות', tag: 'חובה (2 יח״ל, או 5 מורחב)', options: [2, 5], defaultU: 2, grade: '' }
  ];

  const ALL_ELECTIVES_AB = [
    'אדריכלות', 'אלקטרוניקה ומחשבים', 'אמנות חזותית', 'ביולוגיה', 'ביוטכנולוגיה',
    'גאוגרפיה', 'גמרא / תלמוד', 'דיפלומטיה ותקשורת בינלאומית', 'הנדסת תוכנה',
    'חינוך גופני', 'כימיה', 'כלכלה', 'מדעי החברה (פסיכולוגיה-סוציולוגיה)',
    'מדעי המחשב', 'מדעי הסביבה', 'מדע המדינה', 'מוזיקה', 'מחשבת ישראל',
    'מערכות מידע', 'משפט עברי', 'ניהול עסקי', 'סוציולוגיה', 'ערבית',
    'פיזיקה', 'פילוסופיה', 'פסיכולוגיה', 'צרפתית', 'קולנוע ותקשורת',
    'רובוטיקה', 'תושב״ע (תורה שבעל פה)', 'תיאטרון', 'תקשורת'
  ].sort((a, b) => a.localeCompare(b, 'he'));

  const QUICK_MAJORS = ['פיזיקה', 'כימיה', 'ביולוגיה', 'מדעי המחשב', 'תושב״ע (תורה שבעל פה)', 'גמרא / תלמוד', 'ערבית'];
  $('majorList').innerHTML = ALL_ELECTIVES_AB.map(m => `<option value="${m}">`).join('');

  const POPULAR_SCHOLARSHIPS = [
    { id: 'mimadim', name: 'ממדים ללימודים (משרד הביטחון)', annual: 12203, amount: 'עד 12,203 ₪ לשנה (100% שכ״ל אוניברסיטאי)', vol: 'ללא התנדבות', desc: 'מיועד ללוחמים/ות משוחררים ולאוכלוסיות זכאיות. ניתן לשלב גם עם מיל-GO.' },
    { id: 'milgo', name: 'מיל-GO (מלגת משרד החינוך)', annual: 7500, amount: '5,000 – 12,480 ₪ לשנה', vol: 'ללא התנדבות', desc: 'מלגה סוציו-אקונומית ארצית לסטודנטים לתואר ראשון ולתלמידי מכינות.' },
    { id: 'perach', name: 'פר״ח – פרויקט חונכות', annual: 8500, amount: '7,000 – 10,000 ₪ לשנה', vol: 'דורש התנדבות: 3 שעות חונכות בשבוע', desc: 'ליווי וחונכות אישית או קבוצתית לתלמידים. ניתנת לשילוב עם רוב המלגות.' },
    { id: 'impact', name: 'קרן IMPACT! (ידידי צה״ל)', annual: 12500, amount: '15,000 – 60,000 ₪ לכל התואר', vol: 'דורש התנדבות: כ-130 שעות בשנה', desc: 'מיועדת ללוחמים ותומכי לחימה משוחררים על בסיס מצב סוציו-אקונומי.' },
    { id: 'periphery', name: 'לומדים בפריפריה (הקרן לחיילים משוחררים)', annual: 12017, amount: 'עד 12,017 ₪ לשנה', vol: 'ללא התנדבות', desc: 'למשוחררי שירות צבאי/לאומי הלומדים במוסד בפריפריה (צפון/דרום/אריאל) או תושבי פריפריה.' },
    { id: 'miluim', name: 'מלגות משרתי מילואים / משפיעים בלימודים', annual: 12000, amount: '12,000 – 18,000 ₪ לשנה', vol: 'ללא התנדבות (לפי ימי מילואים)', desc: 'הנחות בשכר לימוד ומענקים ייעודיים למשרתי מילואים פעילים.' }
  ];

  const STATE = {
    step: 0,
    answers: {},
    interests: new Set(),
    chosenProgs: new Set(),
    bagMode: 'known',
    mathU: 4, engU: 5,
    mandatory: MANDATORY_SUBJECTS.map(s => ({ ...s, units: s.defaultU, grade: '' })),
    majors: [],
    relLevel: 'secular',
    relWeight: 0,
    type: 'any',
    budgetWeight: 2,
    housing: 'parents',
    locWeight: 1,
    selectedSch: new Set(),
    mate: 'mix',
    os: 'any'
  };

  // רשימה שמורה ("מעניין") ותחומים שהוסתרו ("לא בשבילי") – בדפדפן הזה בלבד
  const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return Array.isArray(v) ? v : d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const SHORT_KEY = 'kivun_short', EXCL_KEY = 'kivun_excl';
  // --- שאלון ההתאמה ---
  // ===== שאלון התאמה (גרסה 3): שאלות ישירות שמצביעות על משפחות תחומים – בלי טיפוסי אישיות =====
  // כל תשובה מוסיפה נקודות למשפחות תחומים לפי משקל. התחום מקבל ציון לפי המשפחות שהוא שייך אליהן.
  // ===== שאלון ההתאמה v4 =====
  // עיקרון: שואלים על יום עבודה, לא על סקרנות. "מעניין אותי איך אנשים חושבים" ≠ "אני רוצה לטפל באנשים כל יום".
  // כל תשובה מוסיפה ניקוד ל"ממדים" (סוגי עבודה), ולכל תחום יש פרופיל ממדים משלו. הרציונל המלא במסמך הפנימי.
  const DIMS = {
    care: { n: 'טיפול ישיר באנשים', c: '#E5484D' }, move: { n: 'תנועה, שיקום וספורט', c: '#F06C1C' }, counsel: { n: 'הקשבה וליווי רגשי', c: '#F76B15' }, teach: { n: 'הוראה והדרכה', c: '#F5A524' }, kids: { n: 'עבודה עם ילדים קטנים', c: '#E6A100' },
    persuade: { n: 'שכנוע וטיעון', c: '#1B4FB8' }, lead: { n: 'ניהול והובלה', c: '#2F9E44' }, insight: { n: 'הבנת אנשים לצורך החלטות', c: '#8E4EC6' },
    code: { n: 'פיתוח תוכנה', c: '#4B3FE0' }, elec: { n: 'חשמל ואלקטרוניקה', c: '#0091FF' }, mech: { n: 'מכונות ותנועה', c: '#0E7C86' },
    build: { n: 'מבנים ותשתיות', c: '#A1523A' }, process: { n: 'ייעול מערכות ותהליכים', c: '#12A594' }, data: { n: 'נתונים וניתוח', c: '#3E63DD' },
    bio: { n: 'גוף האדם ורפואה', c: '#CE2C31' }, life: { n: 'מדעי החיים', c: '#30A46C' }, lab: { n: 'מחקר מדעי ומעבדה', c: '#0D74CE' }, math: { n: 'מתמטיקה ובעיות מופשטות', c: '#5B5BD6' },
    money: { n: 'כסף ועסקים', c: '#2B9A66' }, audit: { n: 'בקרה, דיוק וכללים', c: '#5C7C2F' }, rules: { n: 'חוק ומסמכים', c: '#1D4E89' }, words: { n: 'כתיבה, שפה ורעיונות', c: '#AB4ABA' },
    visual: { n: 'עיצוב ואסתטיקה', c: '#E93D82' }, stage: { n: 'תוכן ומדיה', c: '#D6409F' }, perform: { n: 'מוזיקה, במה ומחול', c: '#C2298A' }, society: { n: 'חברה ומדיניות', c: '#29A383' },
    nature: { n: 'טבע וסביבה', c: '#46A758' }
  };
  // חלק 1: יום עבודה (1–5). כל משפט מתאר משימה שעושים שוב ושוב בעבודה, לא נושא שמעניין לקרוא עליו.
  const SC_WORK = ['בכלל לא בשבילי', 'בדיוק בשבילי'];
  const QUIZ_A = [
    { id: 'w1', q: 'לפתח פיצ׳ר באפליקציה: לכתוב קוד, להריץ, למצוא את הבאג ולתקן', w: { code: 1 } },
    { id: 'w2', q: 'לתכנן מעגל אלקטרוני או מערכת תקשורת, ולבדוק אותם עם מכשירי מדידה', w: { elec: 1, math: .2 } },
    { id: 'w3', q: 'לתכנן חלק מכני או מנוע בתוכנת תלת־ממד, לבנות אב־טיפוס ולבדוק שהוא עומד בעומס', w: { mech: 1 } },
    { id: 'w4', q: 'לתכנן בניין, גשר או כביש, ולפקח על הביצוע באתר', w: { build: 1, mech: .2 } },
    { id: 'w5', q: 'למצוא איפה תהליך בארגון נתקע (מפעל, בית חולים, חברת משלוחים) ולבנות מודל שמייעל אותו', w: { process: 1, data: .3 } },
    { id: 'w6', q: 'לשבת על טבלאות נתונים גדולות ולמצוא דפוס שאף אחד לא שם לב אליו', w: { data: 1, math: .3 } },
    { id: 'w7', q: 'לבדוק מטופל, להבין מה יש לו ולהחליט על טיפול', w: { bio: 1, care: .5 } },
    { id: 'w8', q: 'לטפל באנשים פיזית: לשקם, לתרגל, לחבוש, לעזור לחזור לתפקד', w: { care: 1, bio: .3 } },
    { id: 'w27', q: 'לבנות לאדם תוכנית תרגול ולראות אותו חוזר ללכת, לרוץ או להשתמש ביד אחרי פציעה', w: { move: 1, care: .4 } },
    { id: 'w9', q: 'לשבת שעה מול אדם שקשה לו, להקשיב ולעזור לו להתמודד', w: { counsel: 1 } },
    { id: 'w10', q: 'ללמד קבוצה של תלמידים לאורך שנה ולראות אותם מתקדמים', w: { teach: 1 } },
    { id: 'w11', q: 'לבנות טיעון מתוך חוקים ופסקי דין ולהציג אותו מול הצד השני', w: { rules: 1, persuade: .5 } },
    { id: 'w28', q: 'לנסח חוזה או מסמך משפטי מדויק שמגן על הלקוח, ולנהל עליו משא ומתן', w: { rules: 1, persuade: .3, audit: .2 } },
    { id: 'w12', q: 'לנהל משא ומתן ולשכנע לקוח או שותף לסגור עסקה', w: { persuade: 1, money: .4 } },
    { id: 'w13', q: 'לנהל צוות ותקציב, ולהיות אחראי/ת שהפרויקט עומד ביעדים', w: { lead: 1, money: .2 } },
    { id: 'w14', q: 'לנתח דוחות כספיים ולהחליט איפה כדאי להשקיע', w: { money: 1, data: .3 } },
    { id: 'w15', q: 'לחקור למה אנשים מתנהגים כמו שהם מתנהגים (למשל למה לקוחות עוזבים) ולהפוך את זה להמלצה למנהלים', w: { insight: 1, data: .3 } },
    { id: 'w16', q: 'לתכנן ניסוי במעבדה, להריץ אותו ולהסיק מסקנות', w: { lab: 1, bio: .3 } },
    { id: 'w26', q: 'לחקור איך עובדים תאים, גנים, המוח או יצורים חיים', w: { life: 1, lab: .3 } },
    { id: 'w17', q: 'לפתור בעיה מתמטית או פיזיקלית קשה שעוד אין לה פתרון ידוע', w: { math: 1, lab: .3 } },
    { id: 'w18', q: 'לחקור ולכתוב: תחקיר, מאמר, מחקר היסטורי או ניתוח של רעיון', w: { words: 1 } },
    { id: 'w19', q: 'לעצב משהו שאנשים יראו או ישתמשו בו: מסך באפליקציה, מוצר, לוגו או חלל', w: { visual: 1 } },
    { id: 'w20', q: 'ליצור ולהפיק תוכן: סרטון, פודקאסט, כתבה או קמפיין ברשתות', w: { stage: 1, persuade: .2 } },
    { id: 'w23', q: 'לנגן, לשיר, לשחק או לרקוד – ולהופיע מול קהל', w: { perform: 1 } },
    { id: 'w24', q: 'לעבור על דוחות ומסמכים בדיוק, לוודא שהכול לפי הכללים ולמצוא טעויות', w: { audit: 1, money: .4 } },
    { id: 'w25', q: 'להקים מיזם: לבנות תוכנית עסקית, לגייס כסף ולהוביל אנשים', w: { lead: .8, money: .6, persuade: .4 } },
    { id: 'w21', q: 'לקדם מדיניות או פרויקט חברתי שמשנה חיים של קהילה', w: { society: 1, lead: .2 } },
    { id: 'w22', q: 'לעבוד בשטח עם צמחים, בעלי חיים, מים או סביבה', w: { nature: 1, lab: .2 } }
  ].map(x => ({ ...x, kind: 'scale', ends: SC_WORK }));
  // חלק 2: בין שתי עבודות (1 = ממש הימנית, 5 = ממש השמאלית). זוגות של תחומים "שכנים" שקשה להפריד ביניהם.
  const QUIZ_B = [
    { id: 'p1', a: 'לתכנן את החשמל, החיישנים והבקר של רובוט', b: 'לתכנן את הגוף, המפרקים והתנועה של אותו רובוט', wa: { elec: 1 }, wb: { mech: 1 } },
    { id: 'p2', a: 'לכתוב את התוכנה שמפעילה מכשיר', b: 'לתכנן את החומרה של המכשיר', wa: { code: 1 }, wb: { elec: .6, mech: .5 } },
    { id: 'p3', a: 'להבין למה אדם מתנהג כך – כדי לעזור לו באופן אישי', b: 'להבין למה אנשים מתנהגים כך – כדי לקבל החלטה עסקית או ניהולית', wa: { counsel: 1, care: .3 }, wb: { insight: 1, lead: .3 } },
    { id: 'p4', a: 'לטפל לעומק באדם אחד בכל פעם', b: 'לשנות מערכת שמשפיעה על אלפי אנשים', wa: { care: .7, counsel: .7 }, wb: { society: .8, lead: .5, process: .3 } },
    { id: 'p5', a: 'רוב היום עם אנשים: שיחות, פגישות, צוות', b: 'רוב היום בריכוז: מול מחשב, חומר או מכשיר', wa: { care: .4, counsel: .4, teach: .4, persuade: .4, lead: .4 }, wb: { code: .4, elec: .3, mech: .3, data: .4, lab: .3, math: .3 } },
    { id: 'p6', a: 'עבודה שיש בה תשובה נכונה ואפשר לבדוק אותה', b: 'עבודה של פרשנות: לשכנע, להתווכח, לנסח', wa: { math: .5, code: .4, elec: .3, mech: .3, data: .3, lab: .3 }, wb: { rules: .6, persuade: .5, words: .5 } },
    { id: 'p7', a: 'שבסוף רואים משהו מוחשי שבניתי', b: 'שבסוף יש החלטה, תוכנית או מסמך שהשפיעו', wa: { build: .6, mech: .6, visual: .4, elec: .3 }, wb: { lead: .4, rules: .4, words: .3, money: .3, society: .3 } },
    { id: 'p9', a: 'ללמד ולטפח ילדים קטנים (גן, כיתות א׳–ג׳)', b: 'ללמד בני נוער או מבוגרים תחום דעת לעומק', wa: { kids: 1 }, wb: { teach: .3, words: .4 } },
    { id: 'p8', a: 'בית חולים או קליניקה', b: 'חברת הייטק או משרד', wa: { bio: .6, care: .6 }, wb: { code: .4, money: .3, data: .3, lead: .2 } }
  ].map(x => ({ ...x, kind: 'pair' }));
  // חלק 3: במה אני חזק/ה (1–5). יכולת לא שווה עניין, אבל היא מנבאת הצלחה ונשירה בתואר.
  const SC_ABIL = ['חלש בזה', 'חזק מאוד'];
  const QUIZ_D = [
    { id: 'a1', q: 'מתמטיקה: תרגילים קשים, הוכחות, חשבון', w: { math: 1, elec: .6, mech: .5, code: .4, data: .5, lab: .4, process: .3 } },
    { id: 'a2', q: 'הבנה טכנית: איך מכשיר עובד, לדמיין דברים בתלת־ממד', w: { mech: .8, elec: .6, build: .7, visual: .3 } },
    { id: 'a3', q: 'חשיבה לוגית ותכנות', w: { code: 1, data: .5, math: .3 } },
    { id: 'a4', q: 'לשנן ולזכור כמות גדולה של חומר', w: { bio: .7, rules: .6, lab: .2 } },
    { id: 'a5', q: 'כתיבה וניסוח, וקריאה של טקסטים ארוכים', w: { words: 1, rules: .7, insight: .2 } },
    { id: 'a6', q: 'להבין אנשים ולגרום להם להרגיש בנוח', w: { counsel: .8, care: .6, teach: .5, insight: .5, lead: .3 } },
    { id: 'a7', q: 'לדבר מול קהל ולשכנע', w: { persuade: 1, teach: .5, lead: .5, stage: .4 } },
    { id: 'a8', q: 'חוש אסתטי: עיצוב, ציור, צבע וקומפוזיציה', w: { visual: 1, stage: .3, build: .2 } },
    { id: 'a9', q: 'כישרון אומנותי: נגינה, שירה, משחק או ריקוד', w: { perform: 1, stage: .3 } }
  ].map(x => ({ ...x, kind: 'scale', ends: SC_ABIL }));
  // חלק 4: מה חשוב לי בעבודה (1–5). לא משנה את סוג העבודה – רק מכוונן בין תחומים קרובים.
  const SC_VAL = ['לא חשוב לי', 'חשוב לי מאוד'];
  const QUIZ_V = [
    { id: 'v1', q: 'שכר גבוה', ends: SC_VAL },
    { id: 'v2', q: 'שהעבודה תעזור לאנשים באופן ישיר', ends: SC_VAL },
    { id: 'v3', q: 'מקום ליצירתיות ולרעיונות שלי', ends: SC_VAL },
    { id: 'v4', q: 'ביטחון תעסוקתי: שתמיד תהיה לי עבודה', ends: SC_VAL },
    { id: 'v5', q: 'גמישות: לעבוד מהבית, לבחור שעות', ends: SC_VAL }
  ].map(x => ({ ...x, kind: 'scale', w: {} }));
  // חלק 5: סינונים – מה ממש לא מתאים
  const QUIZ_C = [
    { id: 'c1', q: 'עבודה יומיומית עם ילדים או בני נוער (הוראה, חינוך, טיפול):', opts: [['מאוד מדבר אליי', 'yes'], ['אפשרי', 'mid'], ['פחות מתאים לי', 'no']] },
    { id: 'c2', q: 'מגע פיזי עם מטופלים או חשיפה לדם ולמצבים רפואיים:', opts: [['מרגיש לי טבעי', 'yes'], ['תלוי בתחום', 'mid'], ['לא בשבילי', 'no']] },
    { id: 'c3', q: 'מתמטיקה ברמה גבוהה ותכנות כחלק מרכזי מהתואר:', opts: [['אוהבים', 'yes'], ['ברמה בסיסית', 'mid'], ['מעדיפים להתרחק', 'no']] },
    { id: 'c4', q: 'קריאת טקסטים ארוכים וכתיבת עבודות:', opts: [['אוהבים', 'yes'], ['במידה סבירה', 'mid'], ['פחות מתחברים', 'no']] },
    { id: 'c5', q: 'לימודים ארוכים של 5–7 שנים (כמו רפואה, וטרינריה או אדריכלות):', opts: [['אין בעיה', 'yes'], ['אם זה שווה את זה', 'mid'], ['מעדיפ/ה תואר של 3–4 שנים', 'no']] }
  ];
  // שאלון קצר: 10 תחומי עבודה רחבים. אחריהם שאלות המשך רק על 2–3 התחומים שסומנו הכי גבוה.
  const QUIZ_G = [
    { id: 'g1', q: 'לעבוד עם מחשבים: לפתח תוכנה, לנתח נתונים, לבנות מערכות', w: { code: .8, data: .7 } },
    { id: 'g2', q: 'לתכנן ולבנות דברים פיזיים: מכונות, מעגלים חשמליים, מבנים', w: { mech: .7, elec: .7, build: .7 } },
    { id: 'g3', q: 'לטפל באנשים בגוף ובבריאות: לאבחן, לשקם, לסעוד', w: { bio: .7, care: .8, move: .5 } },
    { id: 'g4', q: 'לעבוד עם אנשים בשיחה: להקשיב, לייעץ, ללמד', w: { counsel: .8, teach: .8, kids: .4 } },
    { id: 'g5', q: 'עסקים: לנהל, למכור, לעבוד עם כסף, לייעל ארגון', w: { money: .7, lead: .7, persuade: .5, audit: .4, process: .5 } },
    { id: 'g6', q: 'חוק וחברה: לנסח, לטעון, לשנות מדיניות', w: { rules: .8, persuade: .5, society: .7 } },
    { id: 'g7', q: 'מחקר מדעי: ניסויים, מעבדה, מתמטיקה', w: { lab: .8, life: .6, math: .7 } },
    { id: 'g8', q: 'לכתוב, לקרוא ולחשוב: רעיונות, היסטוריה, למה אנשים מתנהגים כך', w: { words: .8, insight: .6 } },
    { id: 'g9', q: 'ליצור: עיצוב, אמנות, וידאו, מוזיקה או במה', w: { visual: .7, stage: .7, perform: .6 } },
    { id: 'g10', q: 'לעבוד בטבע ובשטח: צמחים, בעלי חיים, מים וסביבה', w: { nature: .9 } }
  ].map(x => ({ ...x, kind: 'scale', ends: SC_WORK }));
  // שאלות ההמשך לכל תחום רחב, לפי הסדר: הראשונות מבחינות הכי טוב בין התחומים שבתוכו
  const FOLLOW = { g1: ['w1', 'w6', 'p2', 'w5'], g2: ['w2', 'w3', 'w4', 'p1'], g3: ['w7', 'w27', 'w8', 'p8'], g4: ['w9', 'w10', 'p9', 'p3'],
    g5: ['w14', 'w13', 'w24', 'w12'], g6: ['w11', 'w21', 'w28', 'p6'], g7: ['w16', 'w26', 'w17'], g8: ['w18', 'w15', 'p3'], g9: ['w19', 'w20', 'w23'], g10: ['w22', 'w26'] };
  // שתי שאלות שמבחינות בין הרבה תחומים בבת אחת – לכולם
  const FOLLOW_ALL = ['p6', 'a1'];
  // פרופיל ממדים לכל תחום באתר (1 = הממד המרכזי, משקל נמוך = ממד משני)
  const FIELD_DIMS = {
    'מדעי המחשב': { code: 1, math: .4, data: .3 }, 'הנדסת תוכנה': { code: 1, process: .2, elec: .2 }, 'הנדסאי תוכנה': { code: 1 },
    'מדעי הנתונים': { data: 1, code: .6, math: .3 }, 'מערכות מידע': { code: .7, process: .5, money: .3, data: .3 },
    'הנדסת חשמל ואלקטרוניקה': { elec: 1, math: .4, code: .2 }, 'הנדסאי חשמל ואלקטרוניקה': { elec: 1 },
    'הנדסת מכונות': { mech: 1, math: .3, build: .2 }, 'הנדסאי מכונות': { mech: 1 }, 'הנדסת אווירונאוטיקה וחלל': { mech: 1, math: .5, elec: .2 },
    'הנדסה אזרחית': { build: 1, mech: .3, math: .2 }, 'הנדסאי בניין': { build: 1 }, 'הנדסת תעשייה וניהול': { process: 1, data: .5, lead: .3, money: .2 },
    'הנדסה כימית': { lab: .8, mech: .5, process: .4, math: .3 }, 'הנדסת חומרים': { lab: .8, mech: .6, math: .3 },
    'הנדסה ביו-רפואית': { elec: .7, mech: .6, life: .5, bio: .4, code: .2 },
    'אדריכלות': { visual: .8, build: .8 }, 'הנדסאי אדריכלות ועיצוב פנים': { visual: .8, build: .6 }, 'עיצוב פנים': { visual: 1, build: .4 },
    'רפואה': { bio: 1, care: .5, lab: .2 }, 'רפואת שיניים': { bio: .9, care: .5, mech: .2 }, 'סיעוד': { care: 1, bio: .6, counsel: .2 },
    'רפואת חירום (פרמדיק)': { care: 1, bio: .6 }, 'פיזיותרפיה': { move: 1, care: .7, bio: .4 }, 'ריפוי בעיסוק': { care: .9, counsel: .4, move: .4, teach: .2 },
    'הפרעות בתקשורת': { care: .8, teach: .4, counsel: .3, words: .2 }, 'רוקחות': { bio: .7, lab: .6, audit: .4, care: .2 }, 'מדעי המעבדה הרפואית': { lab: .9, bio: .5, life: .4 },
    'אופטומטריה': { bio: .7, care: .5, elec: .2 }, 'תזונה': { bio: .5, counsel: .5, care: .4, life: .3 },
    'פסיכולוגיה': { counsel: 1, insight: .6, lab: .3, data: .1 }, 'מדעי ההתנהגות': { insight: .8, counsel: .4, lab: .2 }, 'עבודה סוציאלית': { counsel: 1, society: .6 },
    'קרימינולוגיה': { society: .7, rules: .5, insight: .4 }, 'סוציולוגיה ואנתרופולוגיה': { society: .8, insight: .6, words: .3 },
    'חינוך ולמידה': { teach: 1, counsel: .3 }, 'הוראה בחטיבה ובתיכון': { teach: 1, words: .3 }, 'הוראה בבית הספר היסודי': { teach: 1, kids: .5, counsel: .2 },
    'חינוך לגיל הרך': { teach: 1, kids: .9, care: .3 }, 'חינוך מיוחד': { teach: .9, care: .5, counsel: .4 }, 'חינוך גופני וספורט': { teach: .8, move: .8 },
    'משפטים': { rules: 1, persuade: .5, words: .3 }, 'מדע המדינה ויחסים בינלאומיים': { society: .8, persuade: .4, words: .4 },
    'מנהל ומדיניות ציבורית': { society: .7, lead: .6, process: .3 },
    'כלכלה': { money: .8, data: .6, math: .4, society: .2 }, 'מנהל עסקים': { lead: .8, money: .7, insight: .5, persuade: .4 }, 'חשבונאות': { money: .8, audit: .8 },
    'תקשורת': { stage: 1, persuade: .5, words: .4, insight: .3 },
    'מתמטיקה': { math: 1, data: .3 }, 'פיזיקה': { math: .8, lab: .8 }, 'כימיה': { lab: 1, math: .2 }, 'ביולוגיה': { life: 1, lab: .6, nature: .2 },
    'ביוטכנולוגיה': { life: .8, lab: .8, process: .2 }, 'מדעי המוח': { life: .9, lab: .5, insight: .3, data: .3 },
    'מדעי הסביבה וכדור הארץ': { nature: 1, lab: .5 }, 'חקלאות ומדעי הצמח': { nature: 1, lab: .4 },
    'היסטוריה': { words: 1, teach: .2 }, 'פילוסופיה': { words: 1, math: .2 }, 'ספרות': { words: 1 }, 'ספרות ושפה אנגלית': { words: 1, teach: .2 },
    'שפה וספרות ערבית': { words: .9, teach: .3 }, 'מדעי היהדות, תנ״ך ותלמוד': { words: 1, teach: .3 }, 'מזרח תיכון ואסלאם': { words: .8, society: .5 },
    'גאוגרפיה': { society: .6, nature: .6, data: .3 },
    'אמנות': { visual: 1, stage: .3 }, 'תקשורת חזותית': { visual: 1, stage: .3, code: .1 }, 'עיצוב תעשייתי': { visual: .9, mech: .4 }, 'עיצוב אופנה': { visual: 1 },
    'קולנוע וטלוויזיה': { stage: 1, visual: .5, perform: .3 }, 'תיאטרון': { perform: 1, stage: .3 }, 'מוזיקה': { perform: 1 }, 'מחול': { perform: 1, care: .1 }
  };
  const fieldDims = f => FIELD_DIMS[f] || {};
  const famOfField = fieldDims; // תאימות לקוד ישן
  // ציון לכל ממד (0–100) + הסיבות. 1–5 ממורכז סביב 3 וגם סביב הממוצע של המשתמש, כדי שמי שעונה 4 על הכול לא יקבל הכול.
  function famProfile() {
    const raw = {}, max = {}, why = {};
    Object.keys(DIMS).forEach(k => { raw[k] = 0; max[k] = 0; why[k] = []; });
    // משקל בריבוע: משימה שהממד מרכזי בה קובעת; משימה שהוא רק משני בה כמעט לא מזיזה אותו
    const add = (w, v, mx, text, sq = true) => Object.entries(w).forEach(([k, x]) => { const q = sq ? x * x : x; raw[k] += q * v; max[k] += q * mx; if (text && v > .4 && x >= .5) why[k].push([x * v, text]); });
    const num = id => { const v = Number(STATE.answers[id]); return v >= 1 && v <= 5 ? v : null; };
    let answered = 0;
    const gVals = QUIZ_G.map(x => num(x.id)).filter(v => v != null);
    const gMean = gVals.length ? gVals.reduce((a, b) => a + b, 0) / gVals.length : 3;
    QUIZ_G.forEach(x => { const v = num(x.id); if (v == null) return; answered++;
      add(x.w, .55 * (v - 3) + .45 * (v - gMean), 2, v >= 4 ? `סימנתם ${v} מתוך 5 ל„${x.q}”` : null); });
    const aVals = QUIZ_A.map(x => num(x.id)).filter(v => v != null);
    const mean = aVals.length ? aVals.reduce((a, b) => a + b, 0) / aVals.length : 3;
    QUIZ_A.forEach(x => { const v = num(x.id); const mx = 2; if (v == null) return; answered++; // שאלה שדילגו עליה לא נספרת בכלל
      add(x.w, .55 * (v - 3) + .45 * (v - mean), mx, v >= 4 ? `סימנתם ${v} מתוך 5 ל„${x.q}”` : null); });
    QUIZ_B.forEach(x => { const v = num(x.id); if (v == null) return; add(x.wa, 0, 2.4, null, false); add(x.wb, 0, 2.4, null, false); answered++;
      const s = (3 - v) * 1.2; // חיובי = ימין (a)
      add(x.wa, s, 0, s >= 1.2 ? `העדפתם „${x.a}” על פני „${x.b}”` : null, false); add(x.wb, -s, 0, -s >= 1.2 ? `העדפתם „${x.b}” על פני „${x.a}”` : null, false); });
    QUIZ_D.forEach(x => { const v = num(x.id); if (v == null) return; add(x.w, 0, 1); answered++;
      add(x.w, (v - 3) * .3, 0, v >= 4 ? `ציינתם שאתם חזקים ב: ${x.q.split(':')[0]}` : null); });
    // ממד שאף שאלה שנענתה לא בודקת אותו = לא ידוע (null), ולא 0
    const pct = {}; Object.keys(DIMS).forEach(k => { pct[k] = max[k] ? Math.max(0, Math.min(100, Math.round(100 * raw[k] / (max[k] + .8)))) : null; }); // +0.8: ממד שנבדק בשאלה אחת בלבד לא קופץ ל-100 מתשובה אחת;
    Object.keys(why).forEach(k => why[k].sort((a, b) => b[0] - a[0]));
    const top = Object.keys(DIMS).filter(k => (pct[k] || 0) > 0).sort((a, b) => pct[b] - pct[a]).slice(0, 3);
    const sdOf = arr => { const m = arr.reduce((a, b) => a + b, 0) / arr.length; return Math.sqrt(arr.reduce((a, v) => a + (v - m) ** 2, 0) / arr.length); };
    const sd = aVals.length > 5 ? sdOf(aVals) : gVals.length > 5 ? sdOf(gVals) : 9;
    return { pct, why, top, answered, dims: true, flat: sd < .6 };
  }
  // התאמה של תחום (0–100): ממוצע משוקלל של הממדים שלו, כשהממד המרכזי שוקל יותר
  function fieldFit(f, prof) {
    const w0 = fieldDims(f); const w = {}; Object.keys(w0).forEach(k => { if (prof.pct[k] != null) w[k] = w0[k]; });
    const ks = Object.keys(w); if (!ks.length) return 0;
    const tot = ks.reduce((a, k) => a + w[k] * w[k], 0);
    let fit = ks.reduce((a, k) => a + w[k] * w[k] * prof.pct[k], 0) / tot;
    // דמיון בצורה: תחום שחסרים בו ממדים שהמשתמש חזק בהם מקבל פחות (למשל אדריכלות מול עיצוב אופנה למי שגם אוהב בנייה)
    const U = Object.keys(DIMS).map(k => prof.pct[k] || 0), F = Object.keys(DIMS).map(k => w[k] || 0);
    const nu = Math.hypot(...U), nf = Math.hypot(...F);
    const cos = nu && nf ? U.reduce((a, u, i) => a + u * F[i], 0) / (nu * nf) : 0;
    fit = fit * (.4 + .6 * cos * cos);
    // ערכים: מכווננים בין תחומים קרובים, עד ±8 נקודות
    const val = id => { const v = Number(STATE.answers[id]); return v >= 1 && v <= 5 ? v - 3 : 0; };
    const has = k => (w[k] || 0) >= .5;
    if (has('care') || has('counsel') || has('teach') || has('society')) fit += val('v2') * 2;
    if (has('visual') || has('stage') || has('words')) fit += val('v3') * 2;
    if (has('code') || has('data') || has('visual')) fit += val('v5') * 1.5;
    const o = DB.out && DB.out[f]; if (o && o.emp) fit += val('v4') * (o.emp >= 92 ? 1.5 : o.emp < 80 ? -1.5 : 0);
    return Math.max(0, Math.min(100, Math.round(fit)));
  }
  function fieldWhy(f, prof) {
    const w = fieldDims(f); const main = Object.keys(w).sort((a, b) => w[b] - w[a])[0];
    return main ? prof.why[main].slice(0, 2).map(x => x[1]) : [];
  }
  // שוק העבודה: תוספת לתחומים ששכר הבוגרים בהם גבוה (עבודאטה – משרד העבודה, נתוני למ"ס 2023).
  // ניתנת רק כשיש התאמה בסיסית לתחום, כדי שלא יומלץ תחום רק בגלל השכר.
  function marketBoost(f, fit) {
    const o = DB.out && DB.out[f]; if (!o || !o.sal) return 0;
    // ממוצע של השכר אחרי 5–6 ו-9–10 שנים, כדי לא להעניש תחומים עם התמחות ארוכה (רפואה)
    const late = o.series && o.series[4] ? (o.sal + o.series[4]) / 2 : o.sal;
    const base = Math.max(0, Math.min(1, (late - 16000) / 24000)) * 12;
    const gate = fit >= 30 ? 1 : fit >= 18 ? .5 : 0;
    const v1 = Number(STATE.answers.v1) || 0; // כמה חשוב שכר גבוה (1–5); בלי תשובה = 1
    const mult = v1 ? [0, .3, .6, 1, 1.4, 1.8][v1] : 1;
    return Math.round(base * gate * mult);
  }
  function marketWhy(f) {
    const o = DB.out && DB.out[f]; if (!o || !o.sal || o.sal < 20000) return '';
    return `שוק העבודה: בוגרי התחום מרוויחים בממוצע כ-${o.sal.toLocaleString('he-IL')} ₪ בחודש 5–6 שנים אחרי התואר${o.emp ? `, ו-${o.emp}% מועסקים` : ''} (עבודאטה)`;
  }
  function updateQuizCounters() {
    const n = arr => arr.filter(x => STATE.answers[x.id]).length;
    refreshFollow();
    const fol = qsa('#quizFollow .q').map(q => q.dataset.qid);
    if ($('quizCount0')) $('quizCount0').textContent = `עניתם על ${n(QUIZ_G) + fol.filter(id => STATE.answers[id]).length} מתוך ${QUIZ_G.length + fol.length}.`;
    if ($('quizCount1')) $('quizCount1').textContent = `עניתם על ${n(QUIZ_B)} מתוך ${QUIZ_B.length} זוגות.`;
    if ($('quizCountD')) $('quizCountD').textContent = `עניתם על ${n(QUIZ_D)} מתוך ${QUIZ_D.length}.`;
  }
  // סולם 1–5: חמישה כפתורים עם תוויות בקצוות. זוג: התווית הימנית = 1, השמאלית = 5.
  function scaleHtml(item) {
    if (item.kind === 'pair') return `<div class="q q-pair" data-qid="${item.id}"><div class="pr-ends"><span>${item.a}</span><span>${item.b}</span></div>
      <div class="opts sc-opts pr-opts" role="group" aria-label="${esc(item.a)} או ${esc(item.b)} – חיצים לבחירה">${[1, 2, 3, 4, 5].map(v => `<button type="button" class="opt pr-${v}" data-val="${v}" aria-pressed="false" tabindex="${v === 3 ? 0 : -1}" aria-label="${[`ממש ${esc(item.a)}`, `קצת יותר ${esc(item.a)}`, 'שתיהן באותה מידה', `קצת יותר ${esc(item.b)}`, `ממש ${esc(item.b)}`][v - 1]}">${v === 3 ? '=' : ''}</button>`).join('')}</div>
      <div class="pr-lbl" aria-hidden="true"><span>ממש זה</span><span>קצת</span><span>שניהם</span><span>קצת</span><span>ממש זה</span></div></div>`;
    if (item.kind === 'scale') return `<div class="q q-scale" data-qid="${item.id}"><p>${item.q}</p><div class="sc-row"><span class="sc-end">${item.ends[0]}</span>
      <div class="opts sc-opts" role="group" aria-label="${esc(item.q)} – דרגו מ-1 (${esc(item.ends[0])}) עד 5 (${esc(item.ends[1])}); חיצים לבחירה">${[1, 2, 3, 4, 5].map(v => `<button type="button" class="opt" data-val="${v}" aria-pressed="false" tabindex="${v === 1 ? 0 : -1}" aria-label="${v} מתוך 5${v === 1 ? ' – ' + esc(item.ends[0]) : v === 5 ? ' – ' + esc(item.ends[1]) : ''}">${v}</button>`).join('')}</div><span class="sc-end">${item.ends[1]}</span></div></div>`;
    return `<div class="q" data-qid="${item.id}"><p>${item.q}</p><div class="opts">${item.opts.map(([txt, val]) => `<button type="button" class="opt" data-val="${val}" aria-pressed="false">${txt}</button>`).join('')}</div></div>`;
  }
  function renderQuizBlock(containerId, items) {
    const box = $(containerId); if (!box) return;
    box.innerHTML = items.map(scaleHtml).join('');
    qsa('.opt', box).forEach(btn => {
      btn.addEventListener('click', () => {
        const parent = btn.closest('.q'); const qid = parent.dataset.qid;
        if (btn.getAttribute('aria-pressed') === 'true') { // לחיצה חוזרת מבטלת
          btn.setAttribute('aria-pressed', 'false'); delete STATE.answers[qid];
        } else {
          qsa('.opt', parent).forEach(b => b.setAttribute('aria-pressed', 'false'));
          btn.setAttribute('aria-pressed', 'true');
          STATE.answers[qid] = btn.dataset.val;
        }
        updateQuizCounters(); scRove(parent);
      });
    });
  }
  // מקלדת בסולם 1–5: Tab נכנס פעם אחת לשורה, חיצים זזים בין הדרגות
  function scRove(q) { const bs = qsa('.sc-opts .opt', q); if (!bs.length) return; const on = bs.find(b => b.getAttribute('aria-pressed') === 'true') || (q.classList.contains('q-pair') ? bs[2] : bs[0]); bs.forEach(b => b.tabIndex = b === on ? 0 : -1); }
  document.addEventListener('keydown', e => {
    const b = e.target.closest && e.target.closest('.sc-opts .opt'); if (!b) return;
    const bs = qsa('.opt', b.parentElement); let i = bs.indexOf(b);
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') i = Math.min(bs.length - 1, i + 1);
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') i = Math.max(0, i - 1);
    else if (e.key === 'Home') i = 0; else if (e.key === 'End') i = bs.length - 1; else return;
    e.preventDefault(); bs.forEach(x => x.tabIndex = -1); bs[i].tabIndex = 0; bs[i].focus();
  });
  renderQuizBlock('quizG', QUIZ_G);
  renderQuizBlock('quizA', QUIZ_A);
  renderQuizBlock('quizB', QUIZ_B);
  renderQuizBlock('quizD', QUIZ_D);
  renderQuizBlock('quizV', QUIZ_V);
  renderQuizBlock('quizC', QUIZ_C);
  // מעבירים לשאלות ההמשך את הפריטים של התחומים שסומנו הכי גבוה (אותו אלמנט, כדי שהתשובה תישמר במקום אחד)
  function refreshFollow() {
    const box = $('quizFollow'); if (!box) return;
    const gv = QUIZ_G.map(x => [x.id, Number(STATE.answers[x.id]) || 0]);
    const nAns = gv.filter(x => x[1]).length;
    const top = gv.filter(x => x[1] >= 3).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
    const want = [];
    top.forEach(g => FOLLOW[g].forEach(id => { if (!want.includes(id) && want.length < 9) want.push(id); }));
    if (top.length) FOLLOW_ALL.forEach(id => { if (!want.includes(id)) want.push(id); });
    const home = id => id[0] === 'p' ? [$('quizB'), QUIZ_B] : id[0] === 'a' ? [$('quizD'), QUIZ_D] : [$('quizA'), QUIZ_A];
    let dropped = 0;
    qsa('.q', box).forEach(q => {
      const id = q.dataset.qid; if (want.includes(id)) return;
      // שאלת המשך שנענתה כשהתחום שלה סומן גבוה, והתחום כבר לא בין המובילים: התשובה כבר לא רלוונטית ולא נספרת
      if (STATE.answers[id] && FOLLOW_ALL.includes(id)) return;
      if (STATE.answers[id]) { delete STATE.answers[id]; qsa('.opt', q).forEach(b => b.setAttribute('aria-pressed', 'false')); scRove(q); dropped++; }
      const [h, arr] = home(id), idx = arr.findIndex(x => x.id === id);
      const after = qsa('.q', h).find(o => arr.findIndex(x => x.id === o.dataset.qid) > idx);
      h.insertBefore(q, after || null);
    });
    want.forEach(id => { const q = document.querySelector(`.q[data-qid="${id}"]`); if (q) box.appendChild(q); });
    if (dropped && window.kvToast) kvToast(dropped === 1 ? 'שאלת המשך אחת הוסרה, כי התחום שלה כבר לא מסומן גבוה.' : `${dropped} שאלות המשך הוסרו, כי התחומים שלהן כבר לא מסומנים גבוה.`);
    $('followWrap').classList.toggle('hidden', nAns < 6 || !box.children.length);
    $('shortNext').classList.toggle('hidden', nAns < 6);
  }
  refreshFollow();

  const CATS = ['מחשבים', 'הנדסה', 'בריאות', 'טיפול', 'עסקים', 'משפטים', 'חברה', 'חינוך', 'מדעים', 'רוח', 'אמנויות'];
  $('interests').innerHTML = CATS.map(c => `<button type="button" class="chip" data-cat="${c}" aria-pressed="false">${c}</button>`).join('');
  qsa('#interests .chip').forEach(ch => ch.addEventListener('click', () => {
    const on = ch.getAttribute('aria-pressed') === 'true';
    ch.setAttribute('aria-pressed', String(!on));
    on ? STATE.interests.delete(ch.dataset.cat) : STATE.interests.add(ch.dataset.cat);
  }));

  $('addProg').addEventListener('click', () => {
    const v = $('progInput').value.trim();
    if (!v) return;
    STATE.chosenProgs.add(v);
    $('progInput').value = '';
    renderChosenProgs();
  });
  function renderChosenProgs() {
    $('chosenProgs').innerHTML = [...STATE.chosenProgs].map(p =>
      `<button type="button" class="chip" aria-pressed="true" data-p="${esc(p)}">${esc(p)} &times;</button>`
    ).join('');
    qsa('#chosenProgs .chip').forEach(b => b.addEventListener('click', () => {
      STATE.chosenProgs.delete(b.dataset.p);
      renderChosenProgs();
    }));
  }

  qsa('.seg').forEach(seg => {
    const grp = seg.dataset.group;
    qsa('button', seg).forEach(btn => {
      btn.addEventListener('click', () => {
        qsa('button', seg).forEach(b => b.setAttribute('aria-pressed', 'false'));
        btn.setAttribute('aria-pressed', 'true');
        const v = btn.dataset.v;
        if (['mathU', 'engU', 'relWeight', 'budgetWeight', 'locWeight'].includes(grp)) {
          STATE[grp] = Number(v);
        } else {
          STATE[grp] = v;
        }
        if (grp === 'bagMode') {
          $('knownModeWrap').classList.toggle('hidden', v !== 'known');
          $('calcModeWrap').classList.toggle('hidden', v !== 'calc');
        }
        $('err').textContent = '';
        updateBagrutSummary();
      });
    });
  });

  function renderMandatoryList() {
    $('mandatoryList').innerHTML = STATE.mandatory.map((s, idx) => {
      const g = Number(s.grade) || 0;
      const bonus = (g >= 60) ? (s.units === 5 ? (s.id === 'math' ? 35 : 25) : s.units === 4 ? 12.5 : 0) : 0;
      return `
        <div class="subj fixed" data-midx="${idx}">
          <div class="s-title">${s.name} ${bonus ? `<span class="bonus-pill">+${bonus} בונוס</span>` : ''}<span class="s-tag">${s.tag}</span></div>
          <select class="mand-u" aria-label="יחידות לימוד – ${s.name}">
            ${s.options.map(u => `<option value="${u}" ${s.units == u ? 'selected' : ''}>${u} יח״ל</option>`).join('')}
          </select>
          <input type="number" min="0" max="100" step="1" inputmode="numeric" value="${s.grade}" placeholder="ציון" class="mand-g" aria-label="ציון – ${s.name}">
          <span></span>
        </div>
      `;
    }).join('');

    qsa('#mandatoryList .subj').forEach(row => {
      const idx = Number(row.dataset.midx);
      qs('.mand-u', row).addEventListener('change', e => {
        STATE.mandatory[idx].units = Number(e.target.value);
        renderMandatoryList();
        updateBagrutSummary();
      });
      qs('.mand-g', row).addEventListener('input', e => {
        STATE.mandatory[idx].grade = e.target.value === '' ? '' : Number(e.target.value);
        const s = STATE.mandatory[idx];
        const g = Number(s.grade) || 0;
        const bonus = (g >= 60) ? (s.units === 5 ? (s.id === 'math' ? 35 : 25) : s.units === 4 ? 12.5 : 0) : 0;
        qs('.s-title', row).innerHTML = `${s.name} ${bonus ? `<span class="bonus-pill">+${bonus} בונוס</span>` : ''}<span class="s-tag">${s.tag}</span>`;
        $('err').textContent = '';
        updateBagrutSummary();
      });
    });
  }

  function renderQuickMajors() {
    $('quickMajors').innerHTML = QUICK_MAJORS.map(name => {
      const exists = STATE.majors.some(m => m.name.trim() === name);
      return `<button type="button" class="chip quick ${exists ? 'added' : ''}" data-mname="${name}">${exists ? '✓ ' + name : '+ ' + name}</button>`;
    }).join('');
    qsa('#quickMajors .chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const name = btn.dataset.mname;
        const idx = STATE.majors.findIndex(m => m.name.trim() === name);
        if (idx >= 0) STATE.majors.splice(idx, 1);
        else STATE.majors.push({ name, units: 5, grade: '' });
        renderMajors();
        renderQuickMajors();
        updateBagrutSummary();
      });
    });
  }

  function renderMajors() {
    $('majors').innerHTML = STATE.majors.map((m, i) => `
      <div class="subj" data-idx="${i}">
        <input type="text" list="majorList" value="${esc(m.name)}" placeholder="בחר מרשימה (א׳–ב׳) או הקלד..." class="m-name">
        <select class="m-units" aria-label="יחידות לימוד במגמה">
          <option value="5" ${m.units == 5 ? 'selected' : ''}>5 יח״ל</option>
          <option value="4" ${m.units == 4 ? 'selected' : ''}>4 יח״ל</option>
          <option value="3" ${m.units == 3 ? 'selected' : ''}>3 יח״ל</option>
          <option value="2" ${m.units == 2 ? 'selected' : ''}>2 יח״ל</option>
        </select>
        <input type="number" min="0" max="100" step="1" inputmode="numeric" value="${esc(m.grade)}" placeholder="ציון" class="m-grade">
        <button type="button" class="x" title="הסרה">&times;</button>
      </div>
    `).join('');

    qsa('#majors .subj').forEach(row => {
      const idx = Number(row.dataset.idx);
      qs('.m-name', row).addEventListener('input', e => {
        STATE.majors[idx].name = e.target.value;
        renderQuickMajors();
        updateBagrutSummary();
      });
      qs('.m-units', row).addEventListener('change', e => {
        STATE.majors[idx].units = Number(e.target.value);
        updateBagrutSummary();
      });
      qs('.m-grade', row).addEventListener('input', e => {
        STATE.majors[idx].grade = e.target.value === '' ? '' : Number(e.target.value);
        updateBagrutSummary();
      });
      qs('.x', row).addEventListener('click', () => {
        STATE.majors.splice(idx, 1);
        renderMajors();
        renderQuickMajors();
        updateBagrutSummary();
      });
    });
  }

  $('addMajor').addEventListener('click', () => {
    STATE.majors.push({ name: '', units: 5, grade: '' });
    renderMajors();
    updateBagrutSummary();
  });

  ['avg', 'mathG', 'engG'].forEach(id => $(id).addEventListener('input', () => {
    $('err').textContent = '';
    updateBagrutSummary();
  }));

  function getComputedBagrut() {
    let mathU = STATE.mathU, mathG = Number($('mathG').value) || 0;
    let engU = STATE.engU, engG = Number($('engG').value) || 0;

    if (STATE.bagMode === 'calc') {
      const mObj = STATE.mandatory.find(s => s.id === 'math');
      const eObj = STATE.mandatory.find(s => s.id === 'eng');
      mathU = mObj ? mObj.units : 4;
      mathG = mObj ? (Number(mObj.grade) || 0) : 0;
      engU = eObj ? eObj.units : 5;
      engG = eObj ? (Number(eObj.grade) || 0) : 0;
    }

    const hasPhysics5 = STATE.majors.some(m => m.name.includes('פיזיק') && Number(m.units) === 5 && ((Number(m.grade) || 0) >= 60 || m.grade === ''));
    let finalAvg = 0, totalUnits = 0, droppedSubjects = [];

    const byInst = {};
    if (STATE.bagMode === 'known') {
      finalAvg = Number($('avg').value) || 0;
    } else {
      const r = computeBagAvg('generic');
      finalAvg = r.avg; totalUnits = r.units; droppedSubjects = r.dropped;
      // כללי בונוס רשמיים לפי מוסד (אומתו מול אתרי המוסדות)
      ['tau', 'haifa', 'huji', 'technion', 'bgu', 'biu'].forEach(k => { const x = computeBagAvg(k); if (x.avg) byInst[k] = k === 'bgu' ? Math.min(120, x.avg) : x.avg; });
    }
    return { finalAvg, totalUnits, droppedSubjects, mathU, mathG, engU, engG, hasPhysics5, byInst };
  }

  // בונוס לציון בגרות לפי כללי המוסד.
  // tau – go.tau.ac.il/he/ba/how-to-calculate ; haifa – admissions.haifa.ac.il/score-calculation
  // huji – info.huji.ac.il/reception-components/Bagrut ; bgu – ידיעון למועמדים תשפ"ז (מבוא), עמ' 10 ; technion – admissions.technion.ac.il/calculation-of-the-median-grade
  // generic – הערכה כללית למוסדות שכללי הבונוס שלהם לא אומתו
  function bagBonus(rule, id, name, units, g, ctx) {
    if (!(g >= 60) || units < 4) return 0;
    if (rule === 'huji') {
      const isMath = id === 'math' || /מתמטיקה/.test(name);
      const huCore = ['eng', 'hist', 'civ', 'lit', 'bible'].includes(id) || /אנגלית|מדעי המחשב|פיזיק|ביולוגי|כימי|היסטורי|ערבית|אזרחות|ספרות|תנ|מחשבת ישראל/.test(name);
      if (isMath) return units >= 5 ? 35 : 15;
      if (huCore) return units >= 5 ? 25 : 15;
      return units >= 5 ? 20 : 10;
    }
    if (rule === 'biu') { // biu.ac.il – "שיטת חישוב ממוצע בגרות ומקצועות המקבלים בונוס"
      const isMath = id === 'math' || /מתמטיקה/.test(name);
      if (isMath) return units >= 5 ? 35 : 15;
      if (['eng', 'hist', 'civ', 'lit', 'bible'].includes(id) || /אנגלית|תנ|תלמוד|תושב|מחשבת ישראל|היסטורי|אזרחות|ספרות|כימי|ביולוגי|פיזיק|פיסיק|מדעי המחשב/.test(name)) return units >= 5 ? 25 : 12.5;
      return units >= 5 ? 20 : 10;
    }
    if (rule === 'bgu') { // ידיעון בן-גוריון תשפ"ז, "ממוצע ציוני תעודת הבגרות והבונוסים"
      const isMath = id === 'math' || /מתמטיקה/.test(name);
      const isEng = id === 'eng' || /אנגלית/.test(name);
      if (isMath) return units >= 5 ? 35 : 20;
      if (isEng) return units >= 5 ? 25 : 15;
      if (units >= 5 && (['lit', 'bible', 'hist'].includes(id) || /פיזיק|כימי|ספרות|תנ|היסטורי|ערבית|מדעי המחשב|ביולוגי/.test(name))) return 25;
      return units >= 5 ? 20 : 10;
    }
    if (rule === 'technion') {
      const isMath = id === 'math' || /מתמטיקה/.test(name);
      if (isMath) return units >= 5 ? 30 : 0; // 4 יח"ל מתמטיקה: בלי בונוס, אבל משקל כפול
      if (units < 5) return 10;
      const sci = /פיזיק|מדעי המחשב|ביולוגי|כימי/.test(name);
      if (sci) return (ctx && ctx.cluster && /פיזיק|מדעי המחשב/.test(name)) ? 30 : 25;
      if (['eng', 'lit', 'bible', 'hist'].includes(id) || /אנגלית|ספרות|תנ|היסטורי|ערבית/.test(name)) return 25;
      return 20;
    }
    const isMath = id === 'math' || /מתמטיקה/.test(name);
    const isEng = id === 'eng' || /אנגלית/.test(name);
    const core = ['lit', 'hist', 'bible'].includes(id) || /פיזיק|כימי|ביולוגי|ערבית|ספרות|היסטורי|תנ/.test(name);
    if (rule === 'tau') {
      if (isMath) return units >= 5 ? 35 : 12.5;
      if (isEng) return units >= 5 ? 25 : 12.5;
      return units >= 5 ? (core ? 25 : 20) : 10;
    }
    if (rule === 'haifa') {
      if (isMath) return units >= 5 ? 35 : 20;
      if (isEng || core) return units >= 5 ? 25 : 20;
      return units >= 5 ? 20 : 10;
    }
    return units >= 5 ? (isMath ? 35 : 25) : 12.5;
  }

  function computeBagAvg(rule) {
    const items = [];
    // טכניון: מתמטיקה 5 יח"ל + שני מקצועות מדעיים/טכנולוגיים ב-5 יח"ל = בונוס מוגדל
    const math5 = STATE.mandatory.some(s => s.id === 'math' && s.units >= 5 && Number(s.grade) >= 60);
    const sci5 = STATE.majors.filter(m => m.units >= 5 && Number(m.grade) >= 60 && /פיזיק|מדעי המחשב|ביולוגי|כימי|אלקטרוניקה|הנדסת תוכנה/.test(m.name)).length;
    const ctx = { cluster: rule === 'technion' && math5 && sci5 >= 2 };
    STATE.mandatory.forEach(s => {
      const g = Number(s.grade);
      if (s.grade !== '' && !isNaN(g) && g > 0) {
        const w = rule === 'technion' && s.id === 'math' ? s.units * 2 : s.units; // בטכניון מתמטיקה נספרת במשקל כפול
        items.push({ name: s.name, units: w, weighted: g + bagBonus(rule, s.id, s.name, s.units, g, ctx), canDrop: (rule === 'tau' || rule === 'huji' || rule === 'bgu' || rule === 'biu') && (s.id === 'bible' || s.id === 'lit') });
      }
    });
    STATE.majors.forEach(m => {
      const g = Number(m.grade);
      if (m.name.trim() && m.grade !== '' && !isNaN(g) && g > 0) {
        items.push({ name: m.name.trim(), units: m.units, weighted: g + bagBonus(rule, '', m.name, m.units, g, ctx), canDrop: rule === 'huji' ? /ספרות|מחשבת ישראל|תנ/.test(m.name) : true });
      }
    });
    if (!items.length) return { avg: 0, units: 0, dropped: [] };
    let sumW = items.reduce((a, x) => a + x.weighted * x.units, 0);
    let sumU = items.reduce((a, x) => a + x.units, 0);
    let avg = sumW / sumU; const dropped = [];
    items.filter(x => x.canDrop).sort((a, b) => a.weighted - b.weighted).forEach(d => {
      if (sumU - d.units >= 20 && d.weighted < avg) { sumW -= d.weighted * d.units; sumU -= d.units; avg = sumW / sumU; dropped.push(d.name); }
    });
    return { avg: Math.round(avg * 100) / 100, units: sumU, dropped };
  }

  // ===== בדיקת קלט בשדות ציונים: רק ספרות, ובטווח החוקי =====
  const FIELD_NAMES = { psyG: 'ציון פסיכומטרי', psyQ: 'ציון פסיכומטרי', psyV: 'ציון פסיכומטרי', secE: 'ציון בתחום', secV: 'ציון בתחום', secQ: 'ציון בתחום', avg: 'ממוצע הבגרות', mathG: 'ציון בגרות', engG: 'ציון בגרות', svcMon: 'חודשי שירות', mechAvg: 'ממוצע מכינה' };
  function fieldMsg(el, text) {
    let tip = el.parentElement.querySelector(':scope > .inval');
    if (!text) { el.removeAttribute('aria-invalid'); if (tip) tip.remove(); return; }
    el.setAttribute('aria-invalid', 'true');
    if (!tip) { tip = document.createElement('span'); tip.className = 'inval'; tip.setAttribute('role', 'alert'); el.insertAdjacentElement('afterend', tip); }
    tip.textContent = text;
  }
  function gradeName(el) { return FIELD_NAMES[el.id] || (el.classList.contains('mand-g') || el.classList.contains('m-grade') ? 'ציון בגרות' : 'הערך'); }
  function checkNumField(el, final) {
    if (el.type !== 'number' || el.value === '') { fieldMsg(el, ''); return true; }
    const min = el.min !== '' ? Number(el.min) : -Infinity, max = el.max !== '' ? Number(el.max) : Infinity;
    const intOnly = el.step === '1';
    let v = Number(el.value);
    if (!isFinite(v)) { el.value = ''; fieldMsg(el, 'אפשר להזין רק מספרים'); return false; }
    if (intOnly && !Number.isInteger(v)) { v = Math.round(v); el.value = v; }
    if (v > max) { if (!/^(avg|psy[GQV]|sec[EVQ])$/.test(el.id)) el.value = max; fieldMsg(el, `${gradeName(el)} לא יכול להיות יותר מ-${max}. תקנו את המספר כדי להמשיך.`); return false; }
    if (v < 0) { el.value = ''; fieldMsg(el, 'אפשר להזין רק מספר חיובי'); return false; }
    if (final && v < min) { fieldMsg(el, `${gradeName(el)} מתחיל ב-${min}. בדקו את המספר.`); return false; }
    fieldMsg(el, ''); return true;
  }
  $('wizard').addEventListener('keydown', e => {
    const el = e.target;
    if (el.tagName === 'INPUT' && el.type === 'number' && ['e', 'E', '+', '-'].includes(e.key)) e.preventDefault();
    if (el.tagName === 'INPUT' && el.type === 'number' && el.step === '1' && (e.key === '.' || e.key === ',')) e.preventDefault();
  });
  $('wizard').addEventListener('input', e => { if (e.target.type === 'number') checkNumField(e.target, false); }, true);
  $('wizard').addEventListener('change', e => { if (e.target.type === 'number') checkNumField(e.target, true); }, true);
  $('wizard').addEventListener('paste', e => {
    const el = e.target; if (el.type !== 'number') return;
    const t = (e.clipboardData || window.clipboardData).getData('text');
    if (!/^\s*\d+([.,]\d+)?\s*$/.test(t)) { e.preventDefault(); fieldMsg(el, 'אפשר להדביק רק מספר'); }
  });

  // ===== בדיקת סבירות: האם הממוצע מסתדר עם מתמטיקה ואנגלית =====
  function bagPlausibility() {
    const w = [];
    if (STATE.bagMode !== 'known') return w;
    const avg = Number($('avg').value) || 0;
    if (!avg) return w;
    const mu = STATE.mathU, eu = STATE.engU;
    const mg = $('mathG').value !== '' ? Number($('mathG').value) : 100;
    const eg = $('engG').value !== '' ? Number($('engG').value) : 100;
    const bonus = (subj, u, g) => g < 60 ? 0 : (u >= 5 ? (subj === 'math' ? 35 : 25) : u === 4 ? 12.5 : 0);
    // הכי טוב שאפשר: 100 בכל מקצועות החובה (כ-10 יח״ל בלי בונוס) ושלוש מגמות 5 יח״ל ב-100 (125 עם בונוס)
    const sum = 10 * 100 + 15 * 125 + mu * (mg + bonus('math', mu, mg)) + eu * (eg + bonus('eng', eu, eg));
    const maxAvg = Math.round(sum / (10 + 15 + mu + eu) * 10) / 10;
    if (avg > maxAvg + 1.5) {
      const parts = [`מתמטיקה ${mu} יח״ל${$('mathG').value !== '' ? ` בציון ${mg}` : ''}`, `אנגלית ${eu} יח״ל${$('engG').value !== '' ? ` בציון ${eg}` : ''}`];
      w.push(`ממוצע ${avg} לא מסתדר עם ${parts.join(' ועם ')}. גם עם 100 בכל שאר המקצועות ושלוש מגמות מוגברות, הממוצע המקסימלי הוא בערך <b>${maxAvg}</b>. בדקו שהזנתם נכון את הממוצע, את היחידות ואת הציונים.`);
    }
    if (avg > 121) w.push(`ממוצע ${avg} גבוה מאוד ונדיר. ממוצעים משוקללים מעל 120 כמעט לא קיימים – כדאי לבדוק בתעודה.`);
    if (avg >= 110 && (mg < 70 || eg < 70) && ($('mathG').value !== '' || $('engG').value !== '')) w.push(`ממוצע ${avg} עם ציון נמוך מ-70 במתמטיקה או באנגלית הוא חריג. ודאו שהציונים נכונים.`);
    return w;
  }
  function psyPlausibility() {
    const w = [];
    const g = Number($('psyG').value) || 0, q = Number($('psyQ').value) || 0, v = Number($('psyV').value) || 0;
    const E = Number($('secE').value) || 0, V = Number($('secV').value) || 0, Q = Number($('secQ').value) || 0;
    if (g && E && V && Q) {
      // הערכה גסה: הציון הרב-תחומי נגזר מ-2 מילולי + 2 כמותי + 1 אנגלית, בסולם 50–150 → 200–800
      const est = Math.round(200 + ((2 * V + 2 * Q + E) / 5 - 50) * 6);
      if (Math.abs(est - g) > 110) w.push(`ציון רב-תחומי ${g} לא תואם לציוני התחומים שהזנתם (לפיהם הוא אמור להיות בערך ${est}). בדקו את המספרים בגיליון הציונים.`);
    }
    if (g && q && Math.abs(q - g) > 140) w.push(`פער של יותר מ-140 נקודות בין הרב-תחומי (${g}) לבדגש כמותי (${q}) נדיר. ודאו שהזנתם נכון.`);
    if (g && v && Math.abs(v - g) > 140) w.push(`פער של יותר מ-140 נקודות בין הרב-תחומי (${g}) לבדגש מילולי (${v}) נדיר. ודאו שהזנתם נכון.`);
    return w;
  }

  function updateBagrutSummary() {
    const b = getComputedBagrut();
    const box = $('bagSummary');
    if (STATE.bagMode === 'known' && b.finalAvg && (b.finalAvg < 40 || b.finalAvg > 127)) {
      box.className = 'summary';
      box.textContent = `הממוצע שהזנתם (${b.finalAvg}) מחוץ לטווח האפשרי (40–127). תקנו אותו כדי להמשיך.`;
      return;
    }
    if (!b.finalAvg) {
      box.className = 'summary';
      box.textContent = STATE.bagMode === 'known'
        ? 'יש להזין ממוצע בגרות משוקלל (40–127) כדי להמשיך.'
        : 'יש להזין ציונים במקצועות החובה ובמגמות כדי לחשב ממוצע ולהמשיך.';
      return;
    }

    if (STATE.bagMode !== 'known') {
      const miss = STATE.mandatory.filter(s => s.grade === '' || s.grade == null).map(s => s.name);
      if (miss.length && miss.length < STATE.mandatory.length) { box.className = 'summary warn'; box.textContent = `חסר ציון ב${miss.join(', ')}. הממוצע יחושב אחרי שכל מקצועות החובה ימולאו.`; return; }
    }
    const low = STATE.bagMode !== 'known' ? [...STATE.mandatory.map(s => [s.name, s.grade]), ...(STATE.majors || []).map(m => [m.name, m.grade])].filter(([, g]) => g !== '' && g != null && Number(g) < 55).map(([n]) => n) : [];
    let html = `<strong>ממוצע בגרות משוקלל לחישוב סכם: ${b.finalAvg}</strong>` +
      (STATE.bagMode === 'known' ? ' (נשמר כפי שהזנת, ללא שינוי)' : ` (מחושב על בסיס ${b.totalUnits} יח״ל כולל בונוסים)`);

    if (b.byInst && (b.byInst.tau || b.byInst.haifa || b.byInst.huji || b.byInst.technion || b.byInst.bgu || b.byInst.biu)) {
      html += `<br><small><svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg> לפי כללי הבונוס הרשמיים של כל מוסד: אוניברסיטת ת״א – ${b.byInst.tau || '—'}${b.byInst.tau > 117 ? ' (בחישוב הסכם נלקח 117, התקרה של ת״א)' : ''}, אוניברסיטת חיפה – ${b.byInst.haifa || '—'}, האוניברסיטה העברית – ${b.byInst.huji || '—'}, הטכניון – ${b.byInst.technion || '—'}, בן-גוריון – ${b.byInst.bgu || '—'}, בר-אילן – ${b.byInst.biu || '—'}. במוסדות אחרים מוצגת הערכה כללית לפי בונוס אחיד.</small>`;
    }
    if (b.droppedSubjects.length) {
      html += `<br><small>✨ ממוצע אופטימלי: ${b.droppedSubjects.join(', ')} הושמטו מהשקלול כי הורידו את הממוצע ונשארו לפחות 20 יח״ל. מקצועות החובה של משרד החינוך נשארים תמיד בחישוב.</small>`;
    }
    if (!b.hasPhysics5) {
      box.className = 'summary warn';
      html += `<br><small><svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5M9 18h6M10 22h4"/></svg> שימו לב: לא הוזנה פיזיקה 5 יח״ל. בחלק ממסלולי ההנדסה יידרש קורס השלמה / מכינה בפיזיקה לפני הלימודים.</small>`;
    } else {
      box.className = 'summary';
      html += `<br><small>✓ יש לכם פיזיקה 5 יח״ל – פטור ממכינת פיזיקה בהנדסה ובמדעים.</small>`;
    }
    if (low.length) { box.className = 'summary warn'; html += `<div class="plaus">⚠️ ציון מתחת ל-55 ב${low.join(', ')} עלול לפגוע בזכאות לבגרות. כדאי לבדוק.</div>`; }
    const pw = bagPlausibility();
    if (pw.length) { box.className = 'summary warn'; html += pw.map(t => `<div class="plaus">⚠️ ${t}</div>`).join(''); }
    box.innerHTML = html;
  }

  renderMandatoryList();
  renderQuickMajors();
  renderMajors();

  // --- רמות אנגלית בפסיכומטרי (כולל טרום בסיסי מתחת ל-85 ותוספת לשכר לימוד) ---
  function getEnglishPlacement() {
    if ($('noPsy').checked) return { level: 'לא הוזן', courses: 0, extraCost: 0 };
    const e = Number($('secE').value) || 0;
    if (!e || e < 50) return { level: 'לא הוזן', courses: 0, extraCost: 0 };
    if (e >= 134) return { level: 'פטור מלא מאנגלית', courses: 0, extraCost: 0 };
    if (e >= 120) return { level: 'מתקדמים ב׳', courses: 1, extraCost: 0 };
    if (e >= 100) return { level: 'מתקדמים א׳', courses: 2, extraCost: 1800 };
    if (e >= 85) return { level: 'בסיסי', courses: 3, extraCost: 3600 };
    return { level: 'טרום בסיסי (מתחת ל-85)', courses: 4, extraCost: 5400 };
  }

  $('noPsy').addEventListener('change', e => {
    $('psyFields').classList.toggle('hidden', e.target.checked);
    $('err').textContent = '';
    updatePsySummary();
  });
  $('mech').addEventListener('change', e => $('mechRow').classList.toggle('hidden', !e.target.checked));
  ['psyG', 'psyQ', 'psyV', 'secE'].forEach(id => $(id).addEventListener('input', () => {
    $('err').textContent = '';
    updatePsySummary();
  }));

  function updatePsySummary() {
    const e = Number($('secE').value) || 0;
    qsa('#engLevelsTable tbody tr').forEach(tr => {
      const min = Number(tr.dataset.min), max = Number(tr.dataset.max);
      tr.classList.toggle('active-lvl', !$('noPsy').checked && e >= min && e <= max);
    });

    if ($('noPsy').checked) {
      $('psySummary').className = 'summary';
      $('psySummary').textContent = '✓ סומן שעוד לא נבחנתם – נציג לכם מסלולי קבלה על סמך בגרות בלבד, מכינה או הצעות לשיפור.';
      return;
    }
    const g = Number($('psyG').value) || Number($('psyQ').value) || Number($('psyV').value) || 0;
    if (!g) {
      $('psySummary').className = 'summary';
      $('psySummary').textContent = 'יש להזין ציון פסיכומטרי (200–800) או לסמן שעוד לא נבחנתם.';
      return;
    }
    const badP = ['psyG', 'psyQ', 'psyV'].map(id => Number($(id).value)).filter(v => v && (v < 200 || v > 800));
    if (badP.length) { $('psySummary').className = 'summary'; $('psySummary').textContent = 'ציון פסיכומטרי הוא בין 200 ל-800. בדקו את הציון שהזנתם.'; return; }
    const eng = getEnglishPlacement();
    let html = `✓ ציון פסיכומטרי <strong>${g}</strong> נקלט בהצלחה.`;
    if (e >= 50) {
      html += `<br>רמת אנגלית: <strong>${eng.level}</strong> (${eng.courses} קורסים עד לפטור` +
        (eng.extraCost > 0 ? ` • תוספת מוערכת של <strong>${eng.extraCost.toLocaleString()} ₪</strong> לשכר הלימוד הכולל).` : ` • ללא תוספת עלות).`);
    }
    const pw = psyPlausibility();
    if (pw.length) html += pw.map(t => `<div class="plaus">⚠️ ${t}</div>`).join('');
    $('psySummary').className = eng.extraCost >= 3600 || pw.length ? 'summary warn' : 'summary';
    $('psySummary').innerHTML = html;
  }

  // --- שירות צבאי ומלגות מוכרות ---
  // סדר המלגות: קודם אלה שמתאימות לפי השירות, אחר כך ללא התנדבות, ואז לפי הסכום
  function schFit(s) {
    const svc = ($('svc') || {}).value || '';
    const fit = { mimadim: svc === 'combat' ? 2 : 0, impact: svc === 'combat' || svc === 'support' ? 2 : 0, periphery: svc ? 2 : 0, miluim: 0, milgo: 1, perach: 1 }[s.id];
    const why = { mimadim: 'מתאים ללוחמים משוחררים', impact: 'מתאים ללוחמים ותומכי לחימה', periphery: 'מתאים למשוחררי שירות', milgo: 'פתוחה לכל הסטודנטים (לפי מצב סוציו-אקונומי)', perach: 'פתוחה לכל הסטודנטים' }[s.id];
    return { fit: fit || 0, why: fit ? why : '' };
  }
  function renderScholarships() {
    const svc = ($('svc') || {}).value || '';
    const ordered = [...POPULAR_SCHOLARSHIPS].map(s => ({ s, f: schFit(s) })).sort((a, b) =>
      (b.f.fit - a.f.fit) || ((/^ללא/.test(b.s.vol) ? 1 : 0) - (/^ללא/.test(a.s.vol) ? 1 : 0)) || (b.s.annual - a.s.annual));
    $('schCards').innerHTML = ordered.map(({ s, f }) => {
      const checked = STATE.selectedSch.has(s.id);
      return `
        <label class="sch-card ${checked ? 'on' : ''}">
          <input type="checkbox" data-sid="${s.id}" ${checked ? 'checked' : ''}>
          <div>
            <b>${s.name}</b>
            <small>${s.desc}</small>
            <span class="sch-pill"><svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18M7 6h1v4M16.71 13.88l.7.71-2.82 2.82"/></svg> ${s.amount}</span>
            <span class="sch-pill">🤝 ${s.vol}</span>
            ${f.fit ? `<span class="sch-pill fit">✓ ${f.why}</span>` : ''}
          </div>
        </label>
      `;
    }).join('');

    qsa('#schCards input[type=checkbox]').forEach(chk => {
      chk.addEventListener('change', () => {
        const sid = chk.dataset.sid;
        if (chk.checked) STATE.selectedSch.add(sid);
        else STATE.selectedSch.delete(sid);
        chk.closest('.sch-card').classList.toggle('on', chk.checked);
      });
    });
  }
  renderScholarships();

  function updateArmyCalc() {
    const svc = $('svc').value;
    const mon = Number($('svcMon').value) || 0;
    const box = $('armyCalcBox');
    if (!svc || mon <= 0) {
      box.classList.add('hidden');
      return;
    }
    const depRate = svc === 'combat' ? 995.35 : svc === 'support' ? 829.46 : svc === 'rear' ? 663.57 : 0;
    const grantRate = svc === 'combat' ? 688.26 : svc === 'support' ? 575.86 : svc === 'rear' ? 460.19 : 0;
    const dep = Math.round(depRate * mon);
    const grant = Math.round(grantRate * mon);
    box.classList.remove('hidden');
    box.innerHTML = `🎖️ <strong>זכאויות צבאיות משוערות (${mon} חודשי שירות):</strong><br>
      פיקדון אישי ללימודים: <strong>${dep.toLocaleString()} ₪</strong> • מענק שחרור: <strong>${grant.toLocaleString()} ₪</strong>` +
      (svc === 'combat' ? '<br><small>✓ כלוחמים אתם זכאים אוטומטית גם למלגת „ממדים ללימודים” (100% שכ״ל אוניברסיטאי)!</small>' : '');

    if (svc === 'combat' && !STATE.selectedSch.has('mimadim')) {
      STATE.selectedSch.add('mimadim');
      renderScholarships();
    }
  }
  $('svc').addEventListener('change', () => { updateArmyCalc(); renderScholarships(); });
  $('svcMon').addEventListener('input', updateArmyCalc);

  // --- בדיקת חובה (Validation) בשלבי הבגרות והפסיכומטרי ---
  function validateCurrentStep() {
    if (STATE.step === 3) {
      const b = getComputedBagrut();
      if (!b.finalAvg || b.finalAvg < 40 || b.finalAvg > 127) {
        $('err').textContent = '⚠️ חובה להזין ממוצע בגרות משוקלל (40–127) או להזין ציונים במקצועות החובה כדי להמשיך.';
        return false;
      }
    }
    if (STATE.step === 4) {
      const noPsy = $('noPsy').checked;
      const psyVal = Number($('psyG').value) || Number($('psyQ').value) || Number($('psyV').value) || 0;
      if (!noPsy && (psyVal < 200 || psyVal > 800)) {
        $('err').textContent = '⚠️ חובה להזין ציון פסיכומטרי (200–800) או לסמן את התיבה „עוד לא נבחנתי בפסיכומטרי” כדי להמשיך.';
        return false;
      }
    }
    $('err').textContent = '';
    return true;
  }

  // --- ניווט באשף ---
  const steps = qsa('.step');
  const TOTAL_STEPS = steps.length;
  $('progress').innerHTML = steps.map((_, i) => i ? `<span data-s="${i}" title="שלב ${i} מתוך ${steps.length - 1}"></span>` : '').join('');
  qsa('#progress span').forEach(sp => sp.addEventListener('click', () => {
    const target = Number(sp.dataset.s);
    if (target > STATE.step && !validateCurrentStep()) return;
    showStep(target);
  }));

  function showStep(n) {
    STATE.step = Math.max(0, Math.min(TOTAL_STEPS - 1, n));
    steps.forEach((el, i) => el.classList.toggle('hidden', i !== STATE.step));
    qsa('#progress span').forEach(sp => sp.classList.toggle('on', Number(sp.dataset.s) <= STATE.step));
    // השאלון הקצר הוא שלב אחד ואז תוצאות; שאר השלבים הם "לדייק" ולא חובה
    $('stepnum').textContent = STATE.step === 0 ? 'השאלון הקצר · אחרי השלב הזה רואים תוצאות' : `לדייק את ההתאמה (לא חובה) · שלב ${STATE.step} מתוך ${TOTAL_STEPS - 1}`;
    $('progress').classList.toggle('hidden', STATE.step === 0);
    $('backBtn').style.visibility = STATE.step === 0 ? 'hidden' : 'visible';
    $('nextBtn').textContent = STATE.step === TOTAL_STEPS - 1 || STATE.step === 4 ? 'לתוצאות' : 'המשך לשלב הבא';
    if ($('morePrefs')) $('morePrefs').classList.toggle('hidden', STATE.step !== 4);
    $('err').textContent = '';
    if (!$('wizard').classList.contains('hidden')) navPush('#step-' + (STATE.step + 1));
    window.scrollTo({ top: Math.max(0, $('wizard').getBoundingClientRect().top + window.scrollY - 70), behavior: 'smooth' });
  }

  // ===== מסך פתיחה לשאלון + שמירת טיוטה בדפדפן =====
  const DRAFT_KEY = 'kivun_draft_v1';
  function readDraft() { try { const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); return d && d.snap ? d : null; } catch (e) { return null; } }
  function showIntro() {
    if (!readDraft()) { track({ t: 'start', dev: innerWidth < 700 ? 'mobile' : 'desktop' }); startWizard(0); navPush('#quiz'); return; }
    ['home', 'wizard', 'results', 'detailView'].forEach(id => $(id).classList.add('hidden'));
    $('quizIntro').classList.remove('hidden');
    const d = readDraft();
    $('qiResume').classList.toggle('hidden', !d);
    $('qiReset').classList.toggle('hidden', !d);
    $('qiStart').textContent = d ? 'להתחיל שאלון חדש' : 'להתחיל את השאלון';
    $('qiDraftNote').textContent = d ? `התחלתם שאלון ב-${new Date(d.t).toLocaleDateString('he-IL')} בשעה ${new Date(d.t).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}. אפשר להמשיך מאותה נקודה.` : '';
    navPush('#quiz');
    window.scrollTo({ top: 0 });
  }
  $('startBtn').addEventListener('click', showIntro);
  $('qiStart').addEventListener('click', () => { track({ t: 'start', dev: innerWidth < 700 ? 'mobile' : 'desktop' }); startWizard(); });
  $('qiResume').addEventListener('click', () => { const d = readDraft(); if (d) { applySnap(d.snap); startWizard(d.step || 0); } });
  $('qiReset').addEventListener('click', () => { try { sessionStorage.setItem('kvDraftBak', localStorage.getItem(DRAFT_KEY) || ''); localStorage.removeItem(DRAFT_KEY); } catch (e) {} location.href = location.pathname + '#quiz'; location.reload(); });
  // ביטול מחיקה: אחרי טעינה מחדש מציגים "נמחק · ביטול" לכמה שניות
  try { const bak = sessionStorage.getItem('kvDraftBak'); if (bak) { sessionStorage.removeItem('kvDraftBak'); const show = () => window.kvToast ? kvToast('התשובות השמורות נמחקו.', 'ביטול', () => { try { localStorage.setItem(DRAFT_KEY, bak); } catch (e) {} location.reload(); }) : setTimeout(show, 200); show(); } } catch (e) {}
  let draftTimer = null;
  const saveDraft = () => { clearTimeout(draftTimer); draftTimer = setTimeout(() => { try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ snap: snapshotState(), step: STATE.step || 0, t: Date.now() })); } catch (e) {} }, 400); };
  ['input', 'change', 'click'].forEach(ev => $('wizard').addEventListener(ev, saveDraft));
  function startWizard(step) {
    $('quizIntro').classList.add('hidden');
    $('home').classList.add('hidden');
    $('results').classList.add('hidden');
    $('detailView').classList.add('hidden');
    $('wizard').classList.remove('hidden');
    wizTouched = true;
    showStep(typeof step === 'number' ? step : 0);
  }
  // ===== ניווט עם כפתור "חזור" של הדפדפן (B04) ושחזור מסך אחרי רענון (B08) =====
  let navSilent = false, wizTouched = false;
  function navPush(h) {
    if (navSilent) return;
    const cur = location.hash;
    if (cur === h || (!h && (cur === '' || cur === '#'))) return;
    try { history.pushState(null, '', h || (location.pathname + location.search)); } catch (e) {}
  }
  function showHome() {
    ['quizIntro', 'wizard', 'results', 'detailView'].forEach(id => $(id).classList.add('hidden'));
    $('home').classList.remove('hidden');
  }
  function routeTo(hash) {
    navSilent = true;
    try {
      const m = hash.match(/^#step-(\d)$/);
      if (!hash || hash === '#') showHome();
      else if (hash === '#quiz') showIntro();
      else if (m) {
        if (!wizTouched) { const d = readDraft(); if (d) applySnap(d.snap); wizTouched = true; }
        startWizard(Math.max(0, Math.min(TOTAL_STEPS - 1, Number(m[1]) - 1)));
      }
      else if (hash === '#results' || hash === '#detail') {
        if ($('results').innerHTML.trim() && wizTouched) {
          ['home', 'quizIntro', 'wizard', 'detailView'].forEach(id => $(id).classList.add('hidden'));
          $('results').classList.remove('hidden');
          window.scrollTo({ top: 0 });
        } else {
          const d = readDraft();
          if (d) { applySnap(d.snap); wizTouched = true; buildResults(); } else showIntro();
        }
      }
      else if (/^#[rz]=/.test(hash)) restoreFromHash();
    } finally { navSilent = false; }
  }
  window.addEventListener('popstate', () => routeTo(location.hash));

  $('homeLink').addEventListener('click', e => {
    e.preventDefault();
    $('quizIntro').classList.add('hidden');
    $('wizard').classList.add('hidden');
    $('results').classList.add('hidden');
    $('detailView').classList.add('hidden');
    $('home').classList.remove('hidden');
    navPush('');
  });

  $('backBtn').addEventListener('click', () => showStep(STATE.step - 1));
  $('nextBtn').addEventListener('click', () => {
    if (!validateCurrentStep()) return;
    if (STATE.step < TOTAL_STEPS - 1 && STATE.step !== 4) showStep(STATE.step + 1);
    else buildResults();
  });

  function tryFinishNow() {
    // "סיים" תמיד עובד. חוסמים רק אם הוקלד ערך לא תקין (לא כשהשדה ריק) – בלי ציונים מוצגות תוצאות בלי סיכויי קבלה
    const typed = qsa('.step[data-step="' + STATE.step + '"] input[type=number], .step[data-step="' + STATE.step + '"] input[type=text]').some(el => el.value.trim() !== '');
    if ((STATE.step === 3 || STATE.step === 4) && typed && !validateCurrentStep()) return;
    buildResults();
  }
  $('finishNowTop').addEventListener('click', tryFinishNow);
  $('finishNowBottom').addEventListener('click', tryFinishNow);
  $('shortResults').addEventListener('click', tryFinishNow);
  $('shortRefine').addEventListener('click', () => showStep(1));
  $('morePrefs').addEventListener('click', () => { if (validateCurrentStep()) showStep(5); });

  // --- מנוע התאמה ותוצאות ---
  const CUR_AVAIL = {"haifa": ["אמנות", "ביולוגיה", "גאוגרפיה", "היסטוריה", "הפרעות בתקשורת", "חינוך ולמידה", "חינוך מיוחד", "כלכלה", "מדעי היהדות, תנ״ך ותלמוד", "מדעי המחשב", "מדעי הנתונים", "מוזיקה", "מזרח תיכון ואסלאם", "מנהל עסקים", "מערכות מידע", "מתמטיקה", "סוציולוגיה ואנתרופולוגיה", "סיעוד", "ספרות", "ספרות ושפה אנגלית", "עבודה סוציאלית", "פיזיותרפיה", "פילוסופיה", "פסיכולוגיה", "קרימינולוגיה", "ריפוי בעיסוק", "שפה וספרות ערבית", "תקשורת"], "technion": ["אדריכלות", "ביוטכנולוגיה", "ביולוגיה", "הוראה בחטיבה ובתיכון", "הנדסה אזרחית", "הנדסה ביו-רפואית", "הנדסה כימית", "הנדסת אווירונאוטיקה וחלל", "הנדסת חומרים", "הנדסת חשמל ואלקטרוניקה", "הנדסת מכונות", "הנדסת תוכנה", "הנדסת תעשייה וניהול", "כימיה", "מדעי המחשב", "מדעי הנתונים", "מערכות מידע", "מתמטיקה", "פיזיקה", "רפואה"], "bgu": ["ביוטכנולוגיה", "ביולוגיה", "גאוגרפיה", "היסטוריה", "הנדסה אזרחית", "הנדסה ביו-רפואית", "הנדסה כימית", "הנדסת חומרים", "הנדסת חשמל ואלקטרוניקה", "הנדסת מכונות", "הנדסת תוכנה", "הנדסת תעשייה וניהול", "חינוך ולמידה", "חשבונאות", "כימיה", "כלכלה", "מדע המדינה ויחסים בינלאומיים", "מדעי ההתנהגות", "מדעי היהדות, תנ״ך ותלמוד", "מדעי המחשב", "מדעי הנתונים", "מדעי הסביבה וכדור הארץ", "מזרח תיכון ואסלאם", "מנהל עסקים", "מערכות מידע", "מתמטיקה", "סוציולוגיה ואנתרופולוגיה", "ספרות", "ספרות ושפה אנגלית", "עבודה סוציאלית", "פיזיותרפיה", "פיזיקה", "פילוסופיה", "פסיכולוגיה", "רוקחות", "רפואת חירום (פרמדיק)", "תקשורת"], "tau": ["אדריכלות", "אמנות", "ביולוגיה", "היסטוריה", "הנדסה ביו-רפואית", "הנדסת חומרים", "הנדסת חשמל ואלקטרוניקה", "הנדסת מכונות", "הנדסת תעשייה וניהול", "הפרעות בתקשורת", "חינוך ולמידה", "חשבונאות", "כימיה", "כלכלה", "מדע המדינה ויחסים בינלאומיים", "מדעי היהדות, תנ״ך ותלמוד", "מדעי המוח", "מדעי המחשב", "מדעי הנתונים", "מדעי הסביבה וכדור הארץ", "מוזיקה", "מזרח תיכון ואסלאם", "מנהל עסקים", "משפטים", "מתמטיקה", "סוציולוגיה ואנתרופולוגיה", "סיעוד", "ספרות", "ספרות ושפה אנגלית", "עבודה סוציאלית", "פיזיותרפיה", "פיזיקה", "פילוסופיה", "פסיכולוגיה", "קולנוע וטלוויזיה", "ריפוי בעיסוק", "רפואה", "רפואת שיניים", "שפה וספרות ערבית", "תיאטרון"], "huji": ["ביולוגיה", "גאוגרפיה", "היסטוריה", "הנדסת חשמל ואלקטרוניקה", "חינוך ולמידה", "חקלאות ומדעי הצמח", "חשבונאות", "כימיה", "כלכלה", "מדע המדינה ויחסים בינלאומיים", "מדעי היהדות, תנ״ך ותלמוד", "מדעי המוח", "מדעי המחשב", "מדעי הנתונים", "מדעי הסביבה וכדור הארץ", "מזרח תיכון ואסלאם", "מנהל עסקים", "משפטים", "מתמטיקה", "סוציולוגיה ואנתרופולוגיה", "סיעוד", "ספרות", "ספרות ושפה אנגלית", "עבודה סוציאלית", "פיזיקה", "פילוסופיה", "פסיכולוגיה", "קרימינולוגיה", "רוקחות", "ריפוי בעיסוק", "רפואה", "רפואת שיניים", "שפה וספרות ערבית", "תזונה", "תקשורת"]};


  // ===== השוואת מוסדות =====
  const CMP = new Map();
  const cmpKey = d => d['מזהה מוסד'] + '|' + d['תחום לימוד'];
  const UNK = 'לא ידוע. יש לוודא ולבדוק';
  function ensureCmpUi() {
    if ($('cmpBar')) return;
    const bar = document.createElement('div');
    bar.id = 'cmpBar'; bar.className = 'hidden'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'השוואת מוסדות');
    bar.innerHTML = '<span class="grow" id="cmpCount"></span><button type="button" class="btn" id="cmpOpen">השוו עכשיו</button><button type="button" class="clear" id="cmpClear">ניקוי</button>';
    document.body.appendChild(bar);
    const modal = document.createElement('div');
    modal.id = 'cmpModal'; modal.className = 'hidden'; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-labelledby', 'cmpTitle');
    modal.innerHTML = '<div class="box"><button type="button" class="x" id="cmpClose" aria-label="סגירה">&times;</button><h2 id="cmpTitle">השוואה בין מוסדות</h2><div id="cmpBody"></div></div>';
    document.body.appendChild(modal);
    $('cmpOpen').addEventListener('click', openCmp);
    $('cmpClear').addEventListener('click', () => { CMP.clear(); qsa('.cmp-box').forEach(b => b.checked = false); updateCmpBar(); });
    $('cmpClose').addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', e => { if (e.target === modal) modal.classList.add('hidden'); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') modal.classList.add('hidden'); });
  }
  function updateCmpBar() {
    ensureCmpUi();
    const n = CMP.size;
    $('cmpBar').classList.toggle('hidden', n === 0);
    document.body.classList.toggle('cmp-on', n > 0);
    $('cmpCount').textContent = n === 1 ? 'נבחר מוסד אחד – בחרו עוד אחד לפחות' : `נבחרו ${n} מוסדות להשוואה`;
    $('cmpOpen').disabled = n < 2;
  }
  function openCmp() {
    const items = [...CMP.values()];
    if (items.length < 2) return;
    const rentFor = inst => {
      const c = (inst && inst['עיר']) || '';
      const row = DB.living.find(x => x['עיר'] === c) || DB.living.find(x => (x['מוסדות'] || '').split(/,\s*/).includes(inst && inst['מזהה']));
      return row && row['שכ"ד'] ? { v: Number(row['שכ"ד']), t: `${Number(row['שכ"ד']).toLocaleString()} ₪ לחודש <small>(${row['עיר']}, ${row['סוג'] || ''})</small>` } : { v: null, t: UNK };
    };
    const tuit = it => { const v = Number(it.d['שכר לימוד שנתי (₪)']) || 0; return { v: v || null, t: v ? v.toLocaleString() + ' ₪' : UNK }; };
    const chan = it => !it.d['ערוצי קבלה'] ? UNK : it.d['סטטוס'] === 'מאומת חלקית' ? `יש לוודא – תנאים דינמיים ומשתנים <small>(נתון קודם: ${it.d['ערוצי קבלה']})</small>` : it.d['ערוצי קבלה'];
    const thr = it => it.d['סטטוס'] === 'מאומת חלקית' || !it.d['סף משוקלל'] ? UNK : `${it.d['סף משוקלל']}${sekhemScale(Number(it.d['סף משוקלל']))} <small>${it.d['שיטת חישוב'] || ''}</small>`;
    const links = it => {
      const a = [];
      if (it.inst && it.inst['הרשמה – קישור']) a.push(`<a href="${it.inst['הרשמה – קישור']}" target="_blank" rel="noopener">להרשמה ↗</a>`);
      if (it.d['מקור (קישור)']) a.push(`<a href="${it.d['מקור (קישור)']}" target="_blank" rel="noopener">אתר התואר ↗</a>`);
      if ((CUR_AVAIL[it.d['מזהה מוסד']] || []).includes(it.d['תחום לימוד'])) a.push(`<a href="curricula.html?inst=${encodeURIComponent(it.d['מזהה מוסד'])}&deg=${encodeURIComponent(it.d['תחום לימוד'])}" target="_blank" rel="noopener">תוכנית לימודים ↗</a>`);
      return a.length ? a.join('<br>') : UNK;
    };
    const tuitions = items.map(tuit), rents = items.map(it => rentFor(it.inst));
    const minOf = arr => { const v = arr.map(x => x.v).filter(x => x != null); return v.length > 1 ? Math.min(...v) : null; };
    const minT = minOf(tuitions), minR = minOf(rents);
    const rows = [
      ['תחום', items.map(it => it.d['תחום לימוד'])],
      ['עיר', items.map(it => (it.inst && it.inst['עיר']) || UNK)],
      ['הסיכוי שלך', items.map(it => `<span class="badge ${it.adm.status}">${it.adm.label}</span>`)],
      ['ערוצי קבלה', items.map(chan)],
      ['סף משוקלל<button type="button" class="kv-term" data-term="thr" aria-label="מה זה סף משוקלל?">?</button>', items.map(thr)],
      ['שכר לימוד שנתי', tuitions.map(x => ({ t: x.t, best: minT != null && x.v === minT }))],
      ['שכר דירה ממוצע בעיר', rents.map(x => ({ t: x.t, best: minR != null && x.v === minR }))],
      ['צביון', items.map(it => it.vibe ? it.vibe.tag : UNK)],
      ['משך התואר', items.map(it => it.d['משך (שנים)'] ? it.d['משך (שנים)'] + ' שנים' : UNK)],
      ['מועדי הרשמה', items.map(it => (it.inst && it.inst['הרשמה – מועדים']) || UNK)],
      ['ייעוץ ורישום', items.map(it => it.d['קשר: טלפון'] ? `${it.d['קשר: יחידה / איש קשר'] || ''} – ${it.d['קשר: טלפון']}` : UNK)],
      ['קישורים', items.map(links)],
    ];
    const cell = c => typeof c === 'object' && c !== null ? `<td class="${c.best ? 'best' : ''}">${c.t}${c.best ? ' ✓' : ''}</td>` : `<td>${c}</td>`;
    $('cmpBody').innerHTML = `
      <div class="cmp-wrap"><table class="cmp-table" style="min-width:${84 + items.length * 150}px">
        <thead><tr><th scope="col"></th>${items.map(it => `<th scope="col">${it.d['מוסד']}</th>`).join('')}</tr></thead>
        <tbody>${rows.map(([h, cells]) => `<tr><th scope="row">${h}</th>${cells.map(cell).join('')}</tr>`).join('')}</tbody>
      </table></div>
      ${(() => { const cu = items.filter(it => (CUR_AVAIL[it.d['מזהה מוסד']] || []).includes(it.d['תחום לימוד'])); return cu.length >= 2 ? `<p style="margin-top:12px"><a class="btn small" href="curricula.html?cmp=${encodeURIComponent(cu.slice(0, 3).map(it => it.d['מזהה מוסד'] + '::' + it.d['תחום לימוד']).join('|'))}" target="_blank" rel="noopener">📚 השוואת תוכניות הלימודים זו לצד זו ↗</a></p>` : ''; })()}
      <p class="note" style="margin-top:12px">✓ = הזול ביותר מבין המוסדות שנבחרו. שכר הדירה הוא ממוצע עירוני (למ"ס) ולא מחיר דירה ספציפית. הנתונים להכוונה בלבד – יש לוודא מול המוסד.</p>`;
    $('cmpModal').classList.remove('hidden');
    $('cmpClose').focus();
  }

  // נוסחאות הסכם הרשמיות לפי מוסד (null = אין נוסחה מאומתת)
  const sekhemFor = window.KivunAdmit.sekhemFor;
  const BAG_CAP = { tau: 117 };
  // מועדים ועלויות לשיפור (מקורות: nite.org.il – לוח מבחנים 2027; משרד החינוך – תקנון נבחנים אקסטרניים, מהדורה 29)
  const PSY_SESSIONS = [
    { test: '2026-12-04', label: '4 ו-6 בדצמבר 2026', reg: '2026-10-14', scores: '20.1.2027' },
    { test: '2027-04-18', label: '18–19 באפריל 2027', reg: '2027-02-10' },
    { test: '2027-07-01', label: '1 ביולי 2027', reg: '2027-05-13' },
    { test: '2027-09-06', label: '6–7 בספטמבר 2027', reg: '2027-07-12' },
    { test: '2027-12-24', label: '24 ו-26 בדצמבר 2027', reg: '2027-10-25' }
  ];
  const PSY_FEE = 495;
  function nextPsySession() {
    const today = new Date().toISOString().slice(0, 10);
    return PSY_SESSIONS.find(x => x.reg >= today) || null;
  }
  function nextBagrutSession() {
    // מועד חורף (ינואר–פברואר; הרשמה ספטמבר עד 20 בנובמבר), מועד קיץ (מאי–יולי; הרשמה 1 בפברואר עד 20 במרץ)
    const d = new Date(), y = d.getFullYear(), md = (d.getMonth() + 1) * 100 + d.getDate();
    if (md <= 1120 && md >= 901) return { label: `מועד חורף ${y + 1} (ינואר–פברואר)`, reg: `עד 20.11.${y}` };
    if (md <= 320) return { label: `מועד קיץ ${y} (מאי–יולי)`, reg: `1.2–20.3.${y}` };
    if (md < 901) return { label: `מועד חורף ${y + 1} (ינואר–פברואר)`, reg: `ספטמבר–20.11.${y}` };
    return { label: `מועד קיץ ${y + 1} (מאי–יולי)`, reg: `1.2–20.3.${y + 1}` };
  }
  // מחשבון שיפורים: מה צריך כדי להגיע לסף – בבגרות לבד או בפסיכומטרי לבד
  function improvementPlan(deg, b, p) {
    const instId = deg['מזהה מוסד'], method = deg['שיטת חישוב'] || '';
    const T = Number(deg['סף משוקלל']) || 0;
    const bagOnly = Number(deg['קבלה ישירה: בגרות']) || 0;
    const psyOnly = Number(deg['קבלה ישירה: פסיכומטרי']) || 0;
    const out = [];
    if (T && b && sekhemFor(instId, method, b, p || 200) !== null) {
      const cur = p ? sekhemFor(instId, method, b, p) : null;
      if (cur === null || cur < T) {
        let needP = null;
        for (let q = Math.max(200, p || 200); q <= 800; q++) if (sekhemFor(instId, method, b, q) >= T) { needP = q; break; }
        let needB = null; const cap = Math.min(BAG_CAP[instId] || 120, 127);
        if (p) for (let x = Math.round(b * 10); x <= cap * 10; x++) if (sekhemFor(instId, method, x / 10, p) >= T) { needB = x / 10; break; }
        let comboP = null;
        if (p && needP === null && needB === null) for (let q = p; q <= 800; q++) if (sekhemFor(instId, method, cap, q) >= T) { comboP = q; break; }
        out.push({ kind: 'sekhem', T, cur, needP, needB, cap, comboP });
      }
    }
    if (bagOnly && b && b < bagOnly) out.push({ kind: 'bagOnly', need: bagOnly, gap: Math.round((bagOnly - b) * 100) / 100 });
    if (psyOnly && (!p || p < psyOnly)) out.push({ kind: 'psyOnly', need: psyOnly, gap: psyOnly - (p || 0) });
    return out;
  }
  // ===== איך מעלים את ממוצע הבגרות: לפי מקצוע, או מקצוע מוגבר נוסף =====
  function bagSubjectsList() {
    const out = [];
    if (STATE.bagMode === 'calc') {
      STATE.mandatory.forEach(sb => { const g = Number(sb.grade); if (sb.units && g) out.push({ name: sb.name || sb.id, u: Number(sb.units), g }); });
      STATE.majors.forEach(m => { const g = Number(m.grade); if (m.name && m.units && g) out.push({ name: m.name, u: Number(m.units), g }); });
    } else {
      const mg = Number($('mathG').value), eg = Number($('engG').value);
      if (mg) out.push({ name: 'מתמטיקה', u: STATE.mathU, g: mg });
      if (eg) out.push({ name: 'אנגלית', u: STATE.engU, g: eg });
    }
    return out;
  }
  function bagWaysHtml(dx, b, units) {
    const U = Math.max(units || 0, 21);
    const subj = bagSubjectsList().map(x => ({ ...x, dg: Math.ceil(dx * U / x.u) })).filter(x => x.g + x.dg <= 100).sort((a, c) => a.dg - c.dg).slice(0, 4);
    const ways = subj.map(x => `שיפור ב<b>${x.name}</b> (${x.u} יח״ל) מ-${x.g} ל-<b>${x.g + x.dg}</b>`);
    // מקצוע מוגבר חדש של 5 יח״ל (בונוס 25 בדרך כלל)
    const G = Math.ceil(((b + dx) * (U + 5) - b * U) / 5 - 25);
    if (G <= 100) ways.push(`הוספת מקצוע מוגבר חדש של 5 יח״ל בציון <b>${Math.max(G, 60)}</b> לפחות (עם בונוס של 25 נק׳ – בדקו את כללי הבונוס של המוסד)`);
    if (!ways.length) return `<li>אין שיפור במקצוע בודד שמביא לכך – צריך לשפר כמה מקצועות יחד${STATE.bagMode === 'known' ? ' (הזינו ציונים לפי מקצוע כדי לקבל פירוט)' : ''}.</li>`;
    return `<li>דרכים להעלות את הממוצע ב-${dx}: <ul>${ways.map(w => `<li>${w}</li>`).join('')}</ul>${STATE.bagMode === 'known' ? '<small>להמלצה מדויקת לפי כל המקצועות – הזינו את הבגרות לפי מקצוע.</small>' : ''}</li>`;
  }
  function betterPathHtml(x, b, p, instId, method) {
    // השוואה: כמה תורמת נקודה אחת בכל רכיב לסכם, ומה החלק היחסי של הפער מהטווח שנותר
    const dP = p ? (sekhemFor(instId, method, b, Math.min(800, p + 10)) - sekhemFor(instId, method, b, p)) : null;
    const dB = p ? (sekhemFor(instId, method, Math.min(127, b + 1), p) - sekhemFor(instId, method, b, p)) : null;
    const rows = [];
    if (dP !== null && dB !== null) rows.push(`בנוסחה של המוסד: כל 10 נק׳ בפסיכומטרי מוסיפות כ-<b>${(Math.round(dP * 10) / 10)}</b> לסכם, וכל נקודה בממוצע הבגרות מוסיפה כ-<b>${(Math.round(dB * 10) / 10)}</b>.`);
    let rec = '';
    if (x.needP && x.needB && p) {
      const rp = (x.needP - p) / Math.max(1, 800 - p), rb = (x.needB - b) / Math.max(0.1, x.cap - b);
      rec = rp <= rb ? 'פסיכומטרי' : 'בגרות';
      rows.push(`הפער בפסיכומטרי הוא ${Math.round(rp * 100)}% מהטווח שנשאר לך לשפר, ובבגרות ${Math.round(rb * 100)}%. לכן <b>נראה שקל יותר לשפר ${rec}</b>.`);
    } else if (x.needP && !x.needB) { rec = 'פסיכומטרי'; rows.push('רק שיפור בפסיכומטרי מביא לסף – בבגרות לבד זה לא אפשרי.'); }
    else if (!x.needP && x.needB) { rec = 'בגרות'; rows.push('רק שיפור בבגרות מביא לסף – בפסיכומטרי לבד זה לא אפשרי.'); }
    else if (!p && x.needP) { rec = 'פסיכומטרי'; }
    else if (x.comboP) { rec = 'שילוב של שניהם'; rows.push(`אף אחד לבד לא מספיק – צריך גם להעלות את ממוצע הבגרות ל-${x.cap} וגם פסיכומטרי ${x.comboP}. זה יעד ארוך טווח; כדאי לשקול גם את המסלולים החלופיים למטה.`); }
    rows.push('שיקולים: ציון פסיכומטרי תקף 7 שנים ומשמש בכל המוסדות; שיפור בגרות משפר גם קבלה על סמך בגרות בלבד ובמוסדות שלא דורשים פסיכומטרי. אם מתוכנן שירות צבאי – יש זמן לשני המסלולים.');
    return `<div class="eff"><strong><svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/></svg> מה עדיף לך?</strong>${rec ? ` <span class="tr-badge">המלצה: ${rec}</span>` : ''}<ul>${rows.map(t => `<li>${t}</li>`).join('')}</ul></div>`;
  }
  const ALT_PATHS = `<div class="eff"><strong>🛤️ מסלולים חלופיים</strong><ul>
    <li><b>מכינה קדם-אקדמית</b> – במוסדות רבים הציון במכינה מחליף את ממוצע הבגרות (למשוחררים יש מימון). תנאי הקבלה דרכה: לא ידוע. יש לוודא ולבדוק מול המוסד.</li>
    <li><b>לימודים באוניברסיטה הפתוחה ומעבר</b> – לימודים ללא תנאי קבלה, ומעבר אחרי צבירת קורסים בממוצע מסוים. כמה קורסים ובאיזה ממוצע: משתנה בין מוסדות – יש לוודא ולבדוק.</li>
    <li><b>התחלה בתואר קרוב ומעבר פנימי</b> – בחלק מהמוסדות אפשר לעבור תואר אחרי שנה א׳ בממוצע גבוה. התנאים: יש לוודא ולבדוק.</li>
    <li><b>מכללה עם סף נמוך יותר</b> באותו תחום – ראו את שאר האפשרויות בכרטיס.</li></ul></div>`;
  function improvementHtml(plan, b, p, units, deg, open) {
    if (!plan || !plan.length) return '';
    const li = [];
    const eff = [];
    const extra = [];
    plan.forEach(x => {
      if (x.kind === 'sekhem') {
        if (!p) li.push(x.needP ? `עם ממוצע הבגרות שלך (${b}) נדרש פסיכומטרי <strong>${x.needP}</strong> לפחות כדי להגיע לסף הסכם (${x.T}).` : `עם ממוצע הבגרות הנוכחי גם פסיכומטרי 800 לא מספיק לסף הסכם (${x.T}) – צריך לשפר גם את הבגרות.`);
        else {
          li.push(x.needP ? `פסיכומטרי <strong>${x.needP}</strong> (+${x.needP - p}) עם הבגרות הנוכחית מביא לסף הסכם (${x.T}).` : `שיפור הפסיכומטרי לבדו לא מספיק לסף (${x.T}), גם בציון 800.`);
          if (x.comboP) li.push(`שילוב: גם עם ממוצע בגרות ${x.cap} נדרש פסיכומטרי <strong>${x.comboP}</strong> לפחות.`);
          else if (x.needP === null && x.needB === null) li.push(`גם שיפור מרבי בשניהם לא מגיע לסף של השנה האחרונה – כדאי לשקול מסלול אחר או מוסד אחר.`);
          li.push(x.needB ? `או: ממוצע בגרות <strong>${x.needB}</strong> (+${Math.round((x.needB - b) * 100) / 100}) עם הפסיכומטרי הנוכחי.` : `שיפור הבגרות לבדו לא מספיק לסף${x.cap < 120 ? ` (המוסד מגביל את הממוצע ל-${x.cap})` : ''}.`);
          if (x.needB) li.push(bagWaysHtml(Math.round((x.needB - b) * 100) / 100, b, units));
        }
        if (deg) extra.push(betterPathHtml(x, b, p, deg['מזהה מוסד'], deg['שיטת חישוב'] || ''));
      }
      if (x.kind === 'sekhem' && (x.needP || x.needB)) {
        const ps = nextPsySession(), bs = nextBagrutSession();
        if (x.needP) eff.push(`<strong>פסיכומטרי:</strong> המועד הקרוב שעוד אפשר להירשם אליו – ${ps ? `${ps.label} (הרשמה עד ${ps.reg.split('-').reverse().join('.')})` : 'לא ידוע. יש לוודא ולבדוק'}. עלות בחינה: ${PSY_FEE} ₪ (לא כולל קורס הכנה, שמחירו משתנה).`);
        if (x.needB && p) {
          const dx = Math.round((x.needB - b) * 100) / 100, U = Math.max(units || 20, 20);
          const per5 = Math.round(dx * U / 5);
          eff.push(`<strong>בגרות:</strong> העלאת הממוצע ב-${dx} שקולה, למשל, לשיפור של כ-${per5} נקודות בציון מקצוע אחד של 5 יח״ל${per5 > 30 ? ' – כנראה לא ריאלי במקצוע אחד, צריך לשפר כמה מקצועות' : ''}. המועד הקרוב: ${bs.label}, הרשמה ${bs.reg}. אגרת הבחינה: לא ידוע. יש לוודא ולבדוק מול משרד החינוך.`);
        }
      }
      if (x.kind === 'bagOnly') { li.push(`קבלה על סמך בגרות בלבד: נדרש ממוצע <strong>${x.need}</strong> (חסרות ${x.gap} נק׳).`); li.push(bagWaysHtml(x.gap, b, units)); }
      if (x.kind === 'psyOnly') li.push(`קבלה על סמך פסיכומטרי בלבד: נדרש <strong>${x.need}</strong>${p ? ` (חסרות ${x.gap} נק׳)` : ''}.`);
    });
    return `<details class="improve"${open ? ' open' : ''}><summary>📈 מה צריך כדי להתקבל?</summary><ul>${li.map(t => `<li>${t}</li>`).join('')}</ul>${extra.join('')}${eff.length ? `<div class="eff"><strong>⏱️ המסלול היעיל – זמן ועלות</strong><ul>${eff.map(t => `<li>${t}</li>`).join('')}</ul></div>` : ''}${ALT_PATHS}<small>החישוב לפי הנוסחה והסף של השנה האחרונה. הספים משתנים משנה לשנה – יש לוודא מול המוסד.</small></details>`;
  }

  const evaluateAdmission = window.KivunAdmit.evaluateAdmission;

  // קואורדינטות משוערות של יישובים (למרחק בקו אווירי בלבד)
  const CITY_LL = {'תל אביב':[32.08,34.78],'ירושלים':[31.78,35.21],'חיפה':[32.79,34.99],'באר שבע':[31.25,34.79],'רמת גן':[32.07,34.82],'ראשון לציון':[31.96,34.80],'רחובות':[31.89,34.81],'הרצליה':[32.16,34.84],'חולון':[32.01,34.78],'נתניה':[32.32,34.86],'אריאל':[32.10,35.17],'אשקלון':[31.67,34.57],'אשדוד':[31.80,34.65],'עכו':[32.93,35.08],'כרמיאל':[32.92,35.30],'צפת':[32.96,35.50],'קצרין':[32.99,35.69],'קריית שמונה':[33.21,35.57],'קריית טבעון':[32.72,35.13],'עמק יזרעאל':[32.61,35.27],'עמק הירדן':[32.71,35.59],'עמק חפר':[32.34,34.91],'נתיבות':[31.42,34.59],'שדרות':[31.52,34.60],'שער הנגב':[31.50,34.60],'קריית מלאכי':[31.73,34.75],'כפר סבא':[32.18,34.91],'קריית אונו':[32.06,34.86],'רעננה':[32.18,34.87],'הוד השרון':[32.15,34.89],'סכנין':[32.86,35.30],'באקה אל-גרביה':[32.42,35.04],'אלון שבות':[31.65,35.13],'אלקנה':[32.11,35.03],'גבעת וושינגטון':[31.79,34.70],'עפולה':[32.61,35.29],'נצרת':[32.70,35.30],'נוף הגליל':[32.71,35.33],'טבריה':[32.79,35.53],'נהריה':[33.01,35.10],'קריית גת':[31.61,34.77],'דימונה':[31.07,35.03],'אילת':[29.56,34.95],'פתח תקווה':[32.09,34.89],'בני ברק':[32.08,34.83],'בת ים':[32.02,34.75],'גבעתיים':[32.07,34.81],'רמלה':[31.93,34.87],'לוד':[31.95,34.90],'מודיעין':[31.90,35.01],'מודיעין-מכבים-רעות':[31.90,35.01],'בית שמש':[31.75,34.99],'מעלה אדומים':[31.78,35.30],'אופקים':[31.31,34.62],'ערד':[31.26,35.21],'יבנה':[31.88,34.74],'נס ציונה':[31.93,34.80],'גדרה':[31.81,34.78],'קריית ביאליק':[32.84,35.09],'קריית אתא':[32.81,35.10],'קריית מוצקין':[32.84,35.08],'קריית ים':[32.85,35.07],'נשר':[32.77,35.04],'טירת כרמל':[32.76,34.97],'זכרון יעקב':[32.57,34.95],'חדרה':[32.44,34.92],'אור עקיבא':[32.51,34.92],'פרדס חנה-כרכור':[32.47,34.97],'עפרה':[31.95,35.26],'עלי':[32.06,35.26],'קדומים':[32.21,35.16],'בית אל':[31.94,35.22],'קרני שומרון':[32.17,35.10],'עמנואל':[32.16,35.14],'אפרת':[31.65,35.15],'קריית ארבע':[31.53,35.12],'שילה':[32.05,35.29],'יקנעם עילית':[32.66,35.11],'מגדל העמק':[32.68,35.24],'בית שאן':[32.50,35.50],'מעלות-תרשיחא':[33.02,35.27],'רהט':[31.39,34.75],'אום אל-פחם':[32.52,35.15],'טייבה':[32.27,35.01],'טירה':[32.23,34.95],'שפרעם':[32.81,35.17],'ראש העין':[32.10,34.96],'אלעד':[32.05,34.95],'יהוד':[32.03,34.89],'יהוד-מונוסון':[32.03,34.89],'אור יהודה':[32.03,34.85],'כפר יונה':[32.32,34.94],'אבן יהודה':[32.27,34.89],'תל מונד':[32.25,34.92],'שוהם':[31.99,34.95],'גני תקווה':[32.06,34.87],'ראש פינה':[32.97,35.54],'מבשרת ציון':[31.80,35.15],'גבעת שמואל':[32.08,34.85],'ביתר עילית':[31.70,35.12],'מודיעין עילית':[31.93,35.04],'כפר קאסם':[32.11,34.98],'קלנסווה':[32.29,34.98],'עראבה':[32.85,35.34],'טמרה':[32.85,35.20],'מגאר':[32.89,35.41],'ירוחם':[30.99,34.93],'מצפה רמון':[30.61,34.80],'שלומי':[33.08,35.14],'מטולה':[33.28,35.58],'כוכב יאיר':[32.22,34.99],'צור הדסה':[31.72,35.10],'גוש עציון':[31.65,35.12],'קריית עקרון':[31.86,34.82],'מזכרת בתיה':[31.85,34.84],'באר יעקב':[31.94,34.84],'קיסריה':[32.50,34.90],'בנימינה':[32.52,34.95],'עתלית':[32.69,34.94],'רמת ישי':[32.70,35.17],'סביון':[32.05,34.88],'כפר ורדים':[32.99,35.27],'חריש':[32.46,35.04],'נוף איילון':[31.87,34.99],'כפר חב״ד':[31.99,34.85]};
  const INST_LL = { tau:[32.113,34.804], huji:[31.794,35.243], technion:[32.777,35.023], bgu:[31.262,34.801], biu:[32.068,34.843], haifa:[32.761,35.019], ariel:[32.104,35.205] };
  function cityLL(name) { if (!name) return null; name = String(name).trim(); if (CITY_LL[name]) return CITY_LL[name]; const k = Object.keys(CITY_LL).find(c => name.startsWith(c) || name.includes(c)); return k ? CITY_LL[k] : null; }
  function instDistanceKm(inst) {
    const h = cityLL($('homeCity').value), i = (inst && (INST_LL[inst['מזהה']] || cityLL(inst['עיר'])));
    if (!h || !i) return null;
    const R = 6371, rad = x => x * Math.PI / 180, dLa = rad(i[0] - h[0]), dLo = rad(i[1] - h[1]);
    const a = Math.sin(dLa / 2) ** 2 + Math.cos(rad(h[0])) * Math.cos(rad(i[0])) * Math.sin(dLo / 2) ** 2;
    return Math.round(2 * R * Math.asin(Math.sqrt(a)));
  }

  // ===== זמני נסיעה אמיתיים (לוח הזמנים של משרד התחבורה) =====
  let TRANSIT = { home: null, data: null, city: null, loading: false };
  function ensureTransit() {
    const home = $('homeCity').value.trim();
    if (!home || !window.KivunTransit || TRANSIT.home === home) return;
    TRANSIT = { home, data: null, city: null, loading: true };
    KivunTransit.forCity(home).then(r => {
      if (TRANSIT.home !== home) return;
      TRANSIT = { home, data: r ? r.data : null, city: r ? r.city : null, loading: false };
      if (r && !$('results').classList.contains('hidden') && $('detailView').classList.contains('hidden')) buildResults();
    }).catch(() => { TRANSIT.loading = false; });
  }
  function transitBest(inst) { return TRANSIT.data && inst ? KivunTransit.best(TRANSIT.data[inst['מזהה']]) : null; }

  function scoreInstitutionPreference(inst, vibe, tuition) {
    let bonus = 0;
    if (STATE.relWeight > 0) {
      const matchRel =
        (STATE.relLevel === 'religious' && (vibe.rel === 'religious_strict' || vibe.rel === 'religious_mix')) ||
        (STATE.relLevel === 'haredi' && (vibe.rel === 'haredi_mix' || vibe.rel === 'religious_strict')) ||
        (STATE.relLevel === 'traditional' && (vibe.rel === 'religious_mix' || vibe.rel === 'secular')) ||
        (STATE.relLevel === 'secular' && vibe.rel === 'secular');
      if (matchRel) bonus += STATE.relWeight * 15;
    }
    if (STATE.budgetWeight > 0 && tuition > 0 && tuition <= 13000) bonus += STATE.budgetWeight * 12;
    if ($('sep') && $('sep').checked && inst && inst['הפרדה מגדרית'] === 'כן') bonus += 30;
    const home = $('homeCity').value.trim();
    const km = instDistanceKm(inst), tb = transitBest(inst);
    if (STATE.locWeight > 0 && tb) bonus += STATE.locWeight * Math.max(0, 20 - Math.max(0, tb.dur - 15) / 5);
    else if (STATE.locWeight > 0 && km != null) bonus += STATE.locWeight * Math.max(0, 20 - km / 5);
    else if (STATE.locWeight > 0 && home && (inst['עיר'] || '').includes(home)) bonus += STATE.locWeight * 20;
    return bonus;
  }

  // ===== דף תואר מלא בלשוניות =====
  const esc2 = v => String(v == null ? '' : v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let HOUSING = null;
  const loadHousing = () => HOUSING || (HOUSING = fetch('housing/housing.json').then(r => r.ok ? r.json() : {}).catch(() => ({})));
  let COMBOS = null;
  const loadCombos = () => COMBOS || (COMBOS = fetch('combos/combos.json').then(r => r.json()).catch(() => ({})));
  const CUR_CACHE = {};
  const loadCur = id => CUR_CACHE[id] || (CUR_CACHE[id] = fetch('curricula/data/' + id + '.json').then(r => r.ok ? r.json() : {}).catch(() => ({})));
  const DTABS = [['over', 'סקירה'], ['adm', 'קבלה'], ['study', 'תוכנית לימודים'], ['combo', 'שילובים'], ['go', 'הגעה וחניה'], ['home', 'מגורים'], ['money', 'כסף']];
  let DCTX = null;

  function openHousingAndMapPlanner(deg, inst, adm, entry) { openDegreePage(entry || { d: deg, inst, adm, vibe: getVibeForInst(inst) }); }
  function openDegreePage(entry, tab) {
    const { d, inst, adm } = entry;
    if (window.KivunState) KivunState.set({ inst: d['מזהה מוסד'], deg: d['תחום לימוד'] });
    DCTX = { entry, done: {} };
    const instName = d['מוסד'];
    $('detailView').innerHTML = `
      <div class="dp-top"><button type="button" class="btn ghost small" id="backToResultsBtn">→ חזרה לתוצאות</button><span class="badge ${adm.status}">${adm.label}</span></div>
      <h2 class="dp-title">${esc2(d['תחום לימוד'])}<span>${esc2(instName)}${inst['עיר'] ? ', ' + esc2(inst['עיר']) : ''}</span></h2>
      <div class="dp-tabs" role="tablist" aria-label="פרטי התואר">${DTABS.map(([k, n], i) => `<button type="button" role="tab" id="dpt-${k}" aria-controls="dpp-${k}" aria-selected="${i === 0}" data-k="${k}">${n}</button>`).join('')}</div>
      ${DTABS.map(([k], i) => `<section class="dp-pane" role="tabpanel" id="dpp-${k}" aria-labelledby="dpt-${k}" ${i ? 'hidden' : ''}></section>`).join('')}`;
    $('results').classList.add('hidden');
    $('detailView').classList.remove('hidden');
    navPush('#detail');
    const tabs = qsa('.dp-tabs button', $('detailView'));
    tabs.forEach(b => b.addEventListener('click', () => showDTab(b.dataset.k)));
    $('detailView').querySelector('.dp-tabs').addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      const i = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
      const n = tabs[(i + (e.key === 'ArrowLeft' ? 1 : -1) + tabs.length) % tabs.length]; n.focus(); showDTab(n.dataset.k);
    });
    $('backToResultsBtn').addEventListener('click', () => { if (location.hash === '#detail') { history.back(); return; } $('detailView').classList.add('hidden'); $('results').classList.remove('hidden'); window.scrollTo({ top: 0, behavior: 'smooth' }); });
    showDTab(tab || 'over');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function showDTab(k) {
    qsa('.dp-tabs button', $('detailView')).forEach(b => b.setAttribute('aria-selected', String(b.dataset.k === k)));
    qsa('.dp-pane', $('detailView')).forEach(p => { p.hidden = p.id !== 'dpp-' + k; });
    if (DCTX.done[k]) return; DCTX.done[k] = 1;
    const pane = $('dpp-' + k);
    const r = DTAB_RENDER[k](DCTX.entry, pane);
    if (r && r.then) { pane.innerHTML = '<p class="hint">טוען…</p>'; r.then(h => { if (typeof h === 'string') pane.innerHTML = h; }); }
    else if (typeof r === 'string') pane.innerHTML = r;
  }
  const DTAB_RENDER = {
    over(e) {
      const { d, inst, vibe } = e; const w = e.why || { pos: [], neg: [] };
      return `${(w.pos.length || w.neg.length) ? `<div class="why-box"><strong>למה זה מופיע לך</strong><ul>${w.pos.map(x => `<li>✓ ${x}</li>`).join('')}${w.neg.map(x => `<li class="neg">✗ ${x}</li>`).join('')}</ul></div>` : ''}
      <dl class="dp-facts">
        <div><dt>משך התואר</dt><dd>${d['משך (שנים)'] ? d['משך (שנים)'] + ' שנים' : UNK}</dd></div>
        <div><dt>צביון ואופי</dt><dd><b>${esc2(vibe.tag)}</b> – ${esc2(vibe.desc)}</dd></div>
        <div><dt>מועדי הרשמה</dt><dd>${esc2(inst['הרשמה – מועדים'] || UNK)}${inst['הרשמה – מקור'] ? ` <a href="${inst['הרשמה – מקור']}" target="_blank" rel="noopener">(מקור)</a>` : ''}</dd></div>
        <div><dt>ייעוץ ורישום</dt><dd>${esc2(d['קשר: יחידה / איש קשר'] || '')}${d['קשר: טלפון'] ? ' – ' + esc2(d['קשר: טלפון']) : (d['קשר: יחידה / איש קשר'] ? '' : UNK)}</dd></div>
      </dl>
      <div class="dp-actions"><a href="degree.html?inst=${encodeURIComponent(d['מזהה מוסד'])}&deg=${encodeURIComponent(d['תחום לימוד'])}" class="btn small">דף התואר המלא</a>${inst['הרשמה – קישור'] ? `<a href="${inst['הרשמה – קישור']}" target="_blank" rel="noopener" class="btn small sun">להרשמה ↗</a>` : ''}${d['מקור (קישור)'] ? `<a href="${d['מקור (קישור)']}" target="_blank" rel="noopener" class="btn ghost small">לאתר התואר ↗</a>` : ''}</div>`;
    },
    adm(e) {
      const { d, adm } = e;
      return `<dl class="dp-facts"><div><dt>ערוצי קבלה</dt><dd>${!d['ערוצי קבלה'] ? UNK : d['סטטוס'] === 'מאומת חלקית' ? `יש לוודא – תנאי הקבלה במוסד זה דינמיים ומשתנים ואינם מפורסמים באתר <small>(נתון ממקור קודם, לא מאומת: ${esc2(d['ערוצי קבלה'])})</small>` : esc2(d['ערוצי קבלה'])}</dd></div>
        <div><dt>שנת הנתונים</dt><dd>ספי מחזור הקבלה האחרון שהמוסד פרסם (ברוב המוסדות תשפ"ז)${d['תאריך בדיקה'] ? `, נבדקו ב-${esc2(d['תאריך בדיקה'])}` : ''}. הספים משתנים משנה לשנה.</dd></div>
        ${d['דרישות בגרות'] ? `<div><dt>דרישות בגרות</dt><dd>${esc2(d['דרישות בגרות'])}</dd></div>` : ''}
        ${d['ראיון / מבחן'] ? `<div><dt>ראיון / מבחן</dt><dd>${esc2(d['ראיון / מבחן'])}</dd></div>` : ''}
        ${d['דרישות נוספות'] ? `<div><dt>דרישות נוספות</dt><dd>${esc2(d['דרישות נוספות'])}</dd></div>` : ''}
        <div><dt>מקור</dt><dd>${d['מקור (קישור)'] ? `<a href="${d['מקור (קישור)']}" target="_blank" rel="noopener">אתר המוסד ↗</a>` : UNK} ${d['תאריך בדיקה'] ? `<small>(נבדק ${esc2(d['תאריך בדיקה'])})</small>` : ''}</dd></div></dl>
        ${adm.notes.map(n => `<div class="note">⚠️ ${n}</div>`).join('')}
        ${adm.improve || (adm.status === 'good' ? '<p class="hint">לפי הנתונים שהזנתם אתם עומדים בתנאי הקבלה.</p>' : '')}`;
    },
    async study(e) {
      const { d } = e; const id = d['מזהה מוסד']; const deg = d['תחום לימוד'];
      const C = await loadCur(id); const p = C[deg];
      const disc = '<p class="note">ⓘ תוכנית הלימודים מבוססת על השנתון האחרון שפורסם (לפעמים של שנים קודמות). היא לא מחייבת לשנים הבאות ומשתנה עם הזמן, אבל נותנת תמונה טובה של מה לומדים.</p>';
      if (!p) return `<p>${UNK}.</p>${d['מקור (קישור)'] ? `<p><a href="${d['מקור (קישור)']}" target="_blank" rel="noopener">לאתר התואר ↗</a></p>` : ''}${disc}`;
      if (p.mode === 'link') return `<p>לתואר הזה עוד אין פירוט קורסים אצלנו. תוכנית הלימודים הרשמית: <a href="${esc2(p.url)}" target="_blank" rel="noopener">באתר המוסד ↗</a></p>${p.years ? `<p>משך: ${p.years} שנים</p>` : ''}${disc}`;
      let courses = [];
      if (Array.isArray(p.years) && p.years[0]) (p.years[0].groups || []).forEach(g => (g.c || []).forEach(c => courses.push(c)));
      else if (Array.isArray(p.sems)) [p.sems[0], p.sems[1]].filter(Boolean).forEach(sm => (sm.c || sm.courses || (Array.isArray(sm) ? sm : [])).forEach(c => courses.push(c)));
      courses = courses.slice(0, 12);
      return `<p><b>${esc2(p.title || deg)}</b>${p.deg ? ' – ' + esc2(p.deg) : ''}${p.total ? ` · ${esc2(p.total)} ${esc2(p.unit || 'נ"ז')}` : ''}${p.years_n ? ` · ${p.years_n} שנים` : ''}${p.fac ? ' · ' + esc2(p.fac) : ''}</p>
        ${courses.length ? `<h3 class="dp-h3">כמה מהקורסים בשנה א'</h3><ul class="dp-cols">${courses.map(c => `<li>${esc2(Array.isArray(c) ? c[1] || c[0] : (c.n || c.name || c))}</li>`).join('')}</ul>` : ''}
        <p><a class="btn small" href="curricula.html?inst=${encodeURIComponent(id)}&deg=${encodeURIComponent(deg)}" target="_blank" rel="noopener">לתוכנית המלאה לפי שנים ↗</a></p>${disc}`;
    },
    async combo(e) {
      const { d } = e; const id = d['מזהה מוסד']; const q = d['תחום לימוד'];
      const C = await loadCombos(); const I = C[id];
      if (!I) return `<p>שילובי החוגים במוסד הזה: ${UNK}. עדיין לא מיפינו אותם.</p>`;
      const base = n => n.split(',')[0].trim();
      let f = I.tracks.findIndex(t => base(t[1]) === q && t[2] === 'D');
      if (f < 0) f = I.tracks.findIndex(t => t[1] === q + ' - דו חוגי' || t[1] === q + ' דו מחלקתי' || t[1] === q + ' דו-מחלקתי');
      if (f < 0) f = I.tracks.findIndex(t => base(t[1]) === q);
      if (f < 0) f = I.tracks.findIndex(t => t[1].includes(q));
      const link = `<p><a class="btn small" href="combos.html?inst=${encodeURIComponent(id)}&q=${encodeURIComponent(q)}" target="_blank" rel="noopener">לכל השילובים ותנאי הקבלה ↗</a></p>`;
      if (f < 0) return `<p>לא מצאנו את התואר הזה ברשימת השילובים של המוסד.</p>${I.rule ? `<p class="note">ⓘ ${esc2(I.rule)}</p>` : ''}${link}`;
      const L = I.links[f] || []; const t = I.tracks[f];
      const pop = (I.pop && I.pop[f]) || [];
      return `<p><b>${esc2(t[1])}</b></p>${I.rule ? `<p class="note">ⓘ ${esc2(I.rule)}</p>` : ''}
        ${pop.length ? `<p><b>שילובים פופולריים:</b> ${pop.map(j => esc2(I.tracks[j][1])).join(' · ')}</p>` : ''}
        ${L.length ? `<p>אפשר לשלב עם <b>${L.length}</b> חוגים, למשל: ${L.slice(0, 12).map(j => esc2(I.tracks[j][1])).join(' · ')}${L.length > 12 ? '…' : ''}</p>` : (t[2] === 'S' ? '<p>זה מסלול חד-חוגי – לומדים אותו לבד.</p>' : `<p>${esc2(I.unknownMsg || 'הצירופים למסלול הזה: ' + UNK)}</p>`)}${link}`;
    },
    go(e, pane) {
      const { d, inst } = e; const home = $('homeCity').value.trim(); const instName = d['מוסד'];
      pane.innerHTML = `<div id="trDetail" class="tr-box"><p class="tr-note">טוען זמני נסיעה, קווים ותחנות…</p></div>
        <p class="meta"><strong>חניה בקמפוס (לפי המוסד):</strong> ${inst['חניה'] && !/^לבדיקה/.test(inst['חניה']) ? esc2(inst['חניה']) : UNK}</p>`;
      if (window.KivunTransit) KivunTransit.mount($('trDetail'), home, inst['מזהה'], instName, `<p class="tr-note"><a href="transit.html?home=${encodeURIComponent(home)}&inst=${encodeURIComponent(inst['מזהה'] || '')}" target="_blank" rel="noopener">זמני הנסיעה מ${esc2(home || 'הבית')} לכל המוסדות ↗</a></p>`).catch(() => { $('trDetail').innerHTML = `<p class="tr-note">זמני הנסיעה: ${UNK}.</p>`; });
    },
    async home(e) {
      const { d, inst, vibe } = e; const id = inst['מזהה']; const H = (await loadHousing())[id] || {};
      const cityRent = Number(inst['שכ"ד ממוצע בעיר (₪/חודש)']) || null;
      const dorms = H.dorms || DB.dorms.filter(x => x['מזהה'] === id).map(x => ({ name: x['סוג יחידה'], min: x['מחיר מינימלי (₪)'], max: x['מחיר מקסימלי (₪)'], note: x['מה כלול'] || x['הערות'], src: x['מקור'] }));
      const hoods = H.hoods || [];
      const price = x => x.min ? (x.max && x.max !== x.min ? `${Number(x.min).toLocaleString()}–${Number(x.max).toLocaleString()} ₪` : `${Number(x.min).toLocaleString()} ₪`) + ' לחודש' : UNK;
      return `<h3 class="dp-h3"><svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 10l9-7 9 7v10a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2z"/></svg> מעונות סטודנטים</h3>
        ${H.dormInfo ? `<p>${esc2(H.dormInfo)}</p>` : ''}
        ${dorms.length ? `<ul class="dp-list">${dorms.map(x => `<li><b>${esc2(x.name)}</b> – ${price(x)}${x.note ? `<br><small>${esc2(x.note)}</small>` : ''}${x.src ? `<br><small class="muted">מקור: ${esc2(x.src)}</small>` : ''}</li>`).join('')}</ul>` : `<p>מחירי המעונות: ${UNK}.</p>`}
        ${H.dormUrl ? `<p><a href="${esc2(H.dormUrl)}" target="_blank" rel="noopener">לאתר המעונות ↗</a></p>` : ''}
        <h3 class="dp-h3">🏘️ שכונות מסביב לקמפוס</h3>
        ${hoods.length ? `<ul class="dp-list">${hoods.map(h => `<li><b>${esc2(h.name)}</b>${h.dist ? ` – ${esc2(h.dist)}` : ''}${h.rent ? `<br>חדר בדירת שותפים: ${esc2(h.rent)}` : ''}${h.vibe ? `<br><small>${esc2(h.vibe)}</small>` : ''}</li>`).join('')}</ul>${H.hoodSrc ? `<p class="note">מקור: ${esc2(H.hoodSrc)}</p>` : ''}`
          : (vibe.hoods || []).length ? `<ul class="dp-list">${vibe.hoods.map(h => `<li><b>${esc2(h.name)}</b><br><small>${esc2(h.vibe)} · ${esc2(h.transit)}</small></li>`).join('')}</ul>` : `<p>${UNK}.</p>`}
        <p class="meta">שכר דירה ממוצע בעיר (דירה שלמה, למ"ס): ${cityRent ? cityRent.toLocaleString() + ' ₪ לחודש' : UNK}. השכונות והמרחקים הם הערכה כללית; שכר דירה לחדר בכל שכונה: לא ידוע. יש לוודא ולבדוק מול מודעות עדכניות.</p>`;
    },
    money(e) {
      const { d } = e; const t = Number(d['שכר לימוד שנתי (₪)']) || 0; const eng = getEnglishPlacement();
      const sch = POPULAR_SCHOLARSHIPS.filter(s => STATE.selectedSch.has(s.id));
      return `<dl class="dp-facts"><div><dt>שכר לימוד שנתי</dt><dd>${t ? t.toLocaleString() + ' ₪' : UNK}${eng.extraCost > 0 ? ` + כ-${eng.extraCost.toLocaleString()} ₪ קורסי אנגלית (${eng.level})` : ''}${STATE.selectedSch.has('mimadim') && t && t <= 13000 ? ' (מכוסה במלגת ממדים ללימודים)' : ''}</dd></div>
        ${sch.length ? `<div><dt>מלגות שסימנת</dt><dd>${sch.map(s => esc2(s.name)).join(' · ')}</dd></div>` : ''}</dl>
        <p><a class="btn small" href="finance.html?inst=${encodeURIComponent(d['מזהה מוסד'])}&deg=${encodeURIComponent(d['תחום לימוד'])}" target="_blank" rel="noopener">לסימולציה פיננסית מלאה ↗</a></p>`;
    },
  };

  // ===== מצב בדיקה (?test=1): בודקים אמיתיים מסמנים מה הם לומדים בפועל ושולחים קוד =====
  try { if (new URLSearchParams(location.search).get('test') === '1') sessionStorage.setItem('kvTest', '1'); } catch (e) {}
  // ===== מעקב: כתובת ה-Apps Script (ריק = לא נשלח כלום) =====
  const TRACK_URL = '';
  const uid = (() => { try { let u = localStorage.getItem('kivun_uid'); if (!u) { u = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); localStorage.setItem('kivun_uid', u); } return u; } catch (e) { return 'na'; } })();
  const track = d => { if (!TRACK_URL || isTestMode()) return; try { fetch(TRACK_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ id: uid, v: 'v4' }, d)), keepalive: true }); } catch (e) {} };
  const band = (v, step, lo, hi) => { v = Number(v); if (!v) return ''; const b = Math.max(lo, Math.min(hi, Math.floor(v / step) * step)); return `${b}–${b + step - 1}`; };
  if (TRACK_URL && $('qiPrivacy')) $('qiPrivacy').classList.remove('hidden');
  // מספר וואטסאפ לקבלת משוב מכל המשתמשים (בפורמט בינלאומי, למשל 9725xxxxxxxx). ריק = ההזמנה למשוב לא מוצגת
  const FEEDBACK_WA = '';
  const isTestMode = () => { try { return sessionStorage.getItem('kvTest') === '1'; } catch (e) { return false; } };
  function renderTestPanel() {
    if (!isTestMode() || !$('results')) return;
    const old = $('kvTestPanel'); if (old) old.remove();
    const rank = (window.KV_LAST_RANK || []).map(x => x[0]);
    const fields = Object.keys(FIELD_DIMS).sort((a, b) => a.localeCompare(b, 'he'));
    const box = document.createElement('section'); box.id = 'kvTestPanel'; box.className = 'kv-test';
    box.innerHTML = `<h2>מצב בדיקה: תודה שאתם עוזרים!</h2>
      <p>שלוש שאלות קצרות, ואז שולחים לשחר בוואטסאפ. לא נשלחים ציונים או פרטים אישיים – רק התשובות לשאלון.</p>
      <label>מה אתם לומדים בפועל (או למדת)?<select id="tfField"><option value="">— בחירה —</option>${fields.map(f => `<option>${esc(f)}</option>`).join('')}<option value="אחר">תחום אחר</option><option value="לא לומד">עוד לא לומד/ת</option></select></label>
      <label>אם הייתם בוחרים היום מחדש – הייתם לומדים את אותו תחום?<select id="tfAgain"><option value="">— בחירה —</option><option value="yes">כן</option><option value="maybe">לא בטוח/ה</option><option value="no">לא</option></select></label>
      <label>עד כמה התוצאות מרגישות לך נכונות? (1–5)<select id="tfScore"><option value="">— בחירה —</option>${[1, 2, 3, 4, 5].map(v => `<option>${v}</option>`).join('')}</select></label>
      <label>שאלה שהייתה לא ברורה, או משהו שהפריע (לא חובה)<textarea id="tfNote" maxlength="300" rows="2"></textarea></label>
      <p id="tfRank" class="kv-test-rank" role="status"></p>
      <div class="kv-test-actions"><a class="kv-btn-o" id="tfWa" href="#" target="_blank" rel="noopener">שליחה לשחר בוואטסאפ</a><button type="button" class="kv-btn-n" id="tfCopy">העתקת ההודעה</button></div>`;
    $('results').prepend(box);
    const ids = [...QUIZ_A, ...QUIZ_B, ...QUIZ_D, ...QUIZ_V, ...QUIZ_C].map(x => x.id);
    const msg = () => {
      const a = {}; ids.forEach(id => { if (STATE.answers[id]) a[id] = STATE.answers[id]; });
      const payload = { v: 4, f: $('tfField').value, g: $('tfAgain').value, s: $('tfScore').value, n: $('tfNote').value.trim().slice(0, 300), a, r: rank.slice(0, 5) };
      const code = 'KV4:' + b64urlEncode(JSON.stringify(payload));
      return `בדיקת שאלון כיוון\nתחום בפועל: ${payload.f || '—'}\nהייתי בוחר שוב: ${({ yes: 'כן', maybe: 'לא בטוח', no: 'לא' })[payload.g] || '—'}\nהתוצאות נכונות: ${payload.s || '—'}/5\nיצא לי: ${rank.slice(0, 3).join(', ')}\n${payload.n ? 'הערה: ' + payload.n + '\n' : ''}קוד: ${code}`;
    };
    const upd = () => {
      const f = $('tfField').value, i = rank.indexOf(f);
      $('tfRank').textContent = !f || f === 'אחר' || f === 'לא לומד' ? '' : i >= 0 ? `התחום שלך יצא במקום ${i + 1} מתוך ${rank.length}.` : 'התחום שלך לא נמצא בדירוג.';
      $('tfWa').href = 'https://wa.me/' + (FEEDBACK_WA || '') + '?text=' + encodeURIComponent(msg());
    };
    ['tfField', 'tfAgain', 'tfScore', 'tfNote'].forEach(id => $(id).addEventListener('input', upd));
    $('tfCopy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(msg()); $('tfCopy').textContent = '✓ הועתק'; } catch (e) { prompt('העתיקו:', msg()); } });
    upd();
  }
  // ===== שמירה ושיתוף התוצאות בקישור =====
  function snapshotState() {
    const st = {};
    Object.entries(STATE).forEach(([k, v]) => { st[k] = v instanceof Set ? { __set: [...v] } : v; });
    const inputs = {};
    qsa('#wizard input[id], #wizard select[id], #wizard textarea[id]').forEach(el => {
      if (el.type === 'checkbox' || el.type === 'radio') { if (el.checked) inputs[el.id] = true; }
      else if (el.value !== '') inputs[el.id] = el.value;
    });
    return { v: 1, st, inputs };
  }
  function b64urlEncode(str) {
    const bytes = new TextEncoder().encode(str); let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64urlDecode(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
    const bin = atob(s); return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
  }
  // קישור שיתוף דחוס (deflate) – בערך פי 3 קצר יותר; דפדפן בלי תמיכה מקבל את הפורמט הישן
  const bytesB64 = u8 => { let bin = ''; u8.forEach(b => { bin += String.fromCharCode(b); }); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  async function shareUrl() {
    const json = JSON.stringify(snapshotState()), base = location.href.split('#')[0];
    if (window.CompressionStream) { try { const s = new Blob([json]).stream().pipeThrough(new CompressionStream('deflate-raw')); return base + '#z=' + bytesB64(new Uint8Array(await new Response(s).arrayBuffer())); } catch (e) {} }
    return base + '#r=' + b64urlEncode(json);
  }
  function waText() {
    const top = (window.__kvTop || []).slice(0, 2);
    const home = location.href.split('#')[0].replace(/index\.html$/, '');
    return (top.length ? `יצא לי שהכי מתאים לי ${top.join(' ו')} 🧭 ` : 'מצאתי אתר שעוזר להחליט מה ללמוד 🧭 ') + `תבדקו מה מתאים לכם: ${home}`;
  }
  async function shareResults() {
    const url = await shareUrl();
    try { history.replaceState(null, '', url); } catch (e) {}
    const msg = $('shareMsg');
    const show = t => { msg.innerHTML = t; msg.classList.remove('hidden'); };
    if (navigator.share && /Mobi|Android|iPhone/i.test(navigator.userAgent)) {
      try { await navigator.share({ title: 'התוכנית שלי ב"כיוון"', url }); show('✓ הקישור שותף. אפשר לחזור לתוצאות בכל זמן דרך הקישור.'); return; } catch (e) { /* בוטל – ממשיכים להעתקה */ }
    }
    try { await navigator.clipboard.writeText(url); show('✓ הקישור הועתק. הדביקו אותו בוואטסאפ, במייל או בשמורים – הוא יחזיר בדיוק את התשובות והתוצאות האלה.'); }
    catch (e) { show(`העתיקו את הקישור: <input type="text" readonly value="${url.replace(/"/g, '&quot;')}" style="width:100%" onclick="this.select()">`); }
  }
  function restoreFromHash() {
    const z = location.hash.match(/^#z=([A-Za-z0-9_-]+)/);
    if (z && window.DecompressionStream) {
      (async () => { try { let s = z[1].replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const u8 = Uint8Array.from(atob(s), c => c.charCodeAt(0));
        const txt = await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text(); const snap = JSON.parse(txt);
        if (snap && snap.st) { applySnap(snap); $('home').classList.add('hidden'); buildResults(); } } catch (e) { console.warn('קישור שיתוף לא תקין', e); } })();
      return true;
    }
    const m = location.hash.match(/^#r=([A-Za-z0-9_-]+)/);
    if (!m) return false;
    let snap;
    try { snap = JSON.parse(b64urlDecode(m[1])); } catch (e) { console.warn('קישור שיתוף לא תקין', e); return false; }
    if (!snap || !snap.st) return false;
    applySnap(snap);
    $('home').classList.add('hidden');
    buildResults();
    return true;
  }
  function sanitizeSnapVal(v, depth = 0) {
    if (depth > 4) return undefined;
    if (typeof v === 'string') return cleanStr(v, 200);
    if (typeof v === 'number' || typeof v === 'boolean' || v === null) return v;
    if (Array.isArray(v)) return v.slice(0, 200).map(x => sanitizeSnapVal(x, depth + 1));
    if (typeof v === 'object') { const o = {}; Object.keys(v).slice(0, 200).forEach(k => { o[cleanStr(k, 60)] = sanitizeSnapVal(v[k], depth + 1); }); return o; }
    return undefined;
  }
  function applySnap(snap) {
    snap = sanitizeSnapVal(snap) || {};
    if (!snap.st || typeof snap.st !== 'object') return;
    Object.entries(snap.st).forEach(([k, v]) => {
      if (!(k in STATE)) return;
      const cur = STATE[k];
      const val = (v && v.__set) ? new Set(Array.isArray(v.__set) ? v.__set : []) : v;
      if (cur instanceof Set && !(val instanceof Set)) return;
      if (Array.isArray(cur) && !Array.isArray(val)) return;
      if (cur !== null && typeof cur === 'object' && !(cur instanceof Set) && !Array.isArray(cur) && (typeof val !== 'object' || val === null || val instanceof Set || Array.isArray(val))) return;
      STATE[k] = val;
    });
    qsa('#wizard input[id], #wizard select[id], #wizard textarea[id]').forEach(el => {
      const v = (snap.inputs || {})[el.id];
      if (el.type === 'checkbox' || el.type === 'radio') el.checked = !!v;
      else if (v !== undefined) el.value = v;
    });
    qsa('.q[data-qid]').forEach(q => {
      const val = STATE.answers[q.dataset.qid];
      const list = q.classList.contains('q-multi') ? String(val || '').split(',') : null;
      qsa('.opt', q).forEach(b => b.setAttribute('aria-pressed', String(list ? list.includes(b.dataset.val) : b.dataset.val === val))); scRove(q);
    });
    updateQuizCounters();
    qsa('#interests .chip').forEach(c => c.setAttribute('aria-pressed', String(STATE.interests.has(c.dataset.cat))));
    try { renderMandatoryList(); renderMajors(); renderChosenProgs(); updateQuizCounters(); updateBagrutSummary(); } catch (e) { console.warn(e); }
  }

  // ===== מועדי הרשמה לקובץ יומן (ics) =====
  function downloadRegistrationIcs(registry) {
    const seen = new Set(), events = [];
    const today = new Date(); today.setHours(0, 0, 0, 0);
    (registry || []).forEach(entry => {
      const inst = entry && entry.inst; if (!inst || seen.has(inst['מזהה'])) return;
      seen.add(inst['מזהה']);
      const txt = inst['הרשמה – מועדים'] || '';
      const re = /(\d{1,2})\.(\d{1,2})\.(\d{4})/g; let mm;
      while ((mm = re.exec(txt))) {
        const d = new Date(+mm[3], +mm[2] - 1, +mm[1]);
        if (isNaN(d) || d < today) continue;
        const ctx = (txt.length <= 320 ? txt : txt.slice(Math.max(0, mm.index - 120), mm.index + 80)).replace(/\s+/g, ' ').trim();
        events.push({ d, title: `הרשמה – ${inst['שם המוסד']}`, desc: `${ctx}\nלפרטים והרשמה: ${inst['הרשמה – קישור'] || ''}\nמקור: ${inst['הרשמה – מקור'] || ''}\nיש לוודא את המועד באתר המוסד.` });
      }
    });
    // סגירת הרשמה לפסיכומטרי (שני המועדים הקרובים) – רלוונטי למי שעוד ניגש או משפר
    const psyG = Number(($('psyG') || {}).value) || 0;
    PSY_SESSIONS.filter(x => new Date(x.reg) >= today).slice(0, 2).forEach(x => {
      events.push({ d: new Date(x.reg), title: `סגירת הרשמה לפסיכומטרי – מועד ${x.label}`, desc: `${psyG ? 'אם תרצו לשפר את הציון' : 'אם עוד לא ניגשתם'} – זה היום האחרון להירשם למבחן של ${x.label} (בדמי רישום רגילים).\nהרשמה: https://www.nite.org.il/\nיש לוודא את המועד באתר מאל"ו.` });
    });
    events.sort((a, b) => a.d - b.d);
    const msg = $('shareMsg');
    if (!events.length) {
      msg.innerHTML = 'למוסדות שבתוצאות עדיין לא פורסמו מועדי הרשמה עתידיים עם תאריך מדויק. נעדכן כשיפורסמו – בינתיים כדאי לבדוק באתרי המוסדות.';
      msg.classList.remove('hidden'); return;
    }
    const pad = n => String(n).padStart(2, '0');
    const ymd = d => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
    const esc = t => String(t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//kivun//registration//HE', 'CALSCALE:GREGORIAN'];
    events.forEach((e, i) => {
      const end = new Date(e.d); end.setDate(end.getDate() + 1);
      lines.push('BEGIN:VEVENT', `UID:kivun-${ymd(e.d)}-${i}@shaharalter.github.io`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${ymd(e.d)}`, `DTEND;VALUE=DATE:${ymd(end)}`, `SUMMARY:${esc(e.title)}`, `DESCRIPTION:${esc(e.desc)}`,
        'BEGIN:VALARM', 'TRIGGER:-P3D', 'ACTION:DISPLAY', `DESCRIPTION:${esc(e.title)}`, 'END:VALARM', 'END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'kivun-registration.ics';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    msg.innerHTML = `✓ הורד קובץ יומן עם ${events.length} מועדי הרשמה (כולל תזכורת 3 ימים לפני). פתחו אותו כדי להוסיף ליומן בטלפון או במחשב.`;
    msg.classList.remove('hidden');
  }

  // ===== למה התואר/המוסד מופיע: משפטים לפי התשובות =====
  function whyReasons(entry, item, ctx) {
    const { d, inst, adm, vibe } = entry; const pos = [], neg = [];
    const f = d['תחום לימוד'];
    if (ctx.chosenFields.has(f) || STATE.chosenProgs.has(f)) pos.push('בחרת בתחום הזה בעצמך בשאלון');
    else if (STATE.interests.has(item.cat)) pos.push(`התחום שייך לתחום העניין „${item.cat}” שסימנת`);
    if (ctx.prof && ctx.prof.answered) fieldWhy(f, ctx.prof).forEach(t => pos.push(t));
    if (marketWhy(f)) pos.push(marketWhy(f));
    // קבלה
    const m = (adm.label || '').match(/סכם (\d+(?:\.\d+)?) מול (?:סף )?(\d+(?:\.\d+)?)/);
    if (m) { const diff = Math.round((+m[1] - +m[2]) * 10) / 10; if (diff >= 0 && adm.status === 'good') pos.push(`הציון המשוקלל שלך (${m[1]}) גבוה ב-${diff} נקודות מהסף של השנה שעברה (${m[2]}). הסף משתנה משנה לשנה`); else if (diff >= 0) neg.push(`הציון המשוקלל שלך (${m[1]}) גבוה רק ב-${diff} נקודות מהסף של השנה שעברה (${m[2]}) – גבולי, הסף משתנה משנה לשנה`); else neg.push(`הציון המשוקלל שלך (${m[1]}) נמוך מהסף (${m[2]}) ב-${Math.abs(diff)} נקודות`); }
    else if (adm.status === 'good') pos.push(`בגלל הציונים: ${adm.label}`);
    else if (adm.status === 'hard') neg.push(`בגלל הציונים: ${adm.label}`);
    else if (adm.status === 'mid') neg.push(`הקבלה גבולית: ${adm.label}`);
    // מרחק
    const km = instDistanceKm(inst); const home = $('homeCity').value.trim();
    const tb = transitBest(inst);
    if (tb) {
      const how = tb.walkOnly ? 'ברגל' : (tb.transfers === 0 ? 'בקו ישיר' : tb.transfers === 1 ? 'עם החלפה אחת' : `עם ${tb.transfers} החלפות`);
      const txt = `כ-${tb.dur} דק׳ בתחבורה ציבורית מ${esc(home)} ${how} (יציאה ${KivunTransit.hm(tb.leave)}, הגעה ${KivunTransit.hm(tb.arr)})`;
      if (tb.dur <= 50) pos.push(`${txt} – אפשר לנסוע מהבית כל יום`);
      else if (tb.dur <= 90) (STATE.housing === 'parents' ? neg : pos).push(`${txt} – נסיעה ארוכה${STATE.housing === 'parents' ? ', ואמרתם שאתם מעדיפים לנסוע מהבית' : ' או מגורים ליד הקמפוס'}`);
      else (STATE.housing === 'parents' ? neg : pos).push(`${txt} – ${STATE.housing === 'parents' ? 'רחוק לנסיעה יומית, כנראה יצריך מעבר דירה' : 'מתאים למי שמוכנים לעבור לגור ליד הלימודים'}`);
    } else if (TRANSIT.data && home && inst) {
      neg.push(`לא נמצאה נסיעה בתחבורה ציבורית מ${esc(home)} שמגיעה עד 11:00 – זמן הנסיעה לא ידוע. יש לוודא ולבדוק`);
    } else if (km != null) {
      if (km <= 5) pos.push(`המוסד ממש קרוב לבית – ב${inst['עיר'] || 'עיר שלך'}`);
      else if (km <= 35) pos.push(`כ-${km} ק״מ מ${esc(home)} בקו אווירי – אפשר לנסוע מהבית כל יום`);
      else if (km <= 70) (STATE.housing === 'parents' ? neg : pos).push(`כ-${km} ק״מ מ${esc(home)} בקו אווירי – נסיעה ארוכה${STATE.housing === 'parents' ? ', ואמרתם שאתם מעדיפים לנסוע מהבית' : ' או מגורים ליד הקמפוס'}`);
      else (STATE.housing === 'parents' ? neg : pos).push(`כ-${km} ק״מ מ${esc(home)} בקו אווירי – ${STATE.housing === 'parents' ? 'רחוק לנסיעה יומית, כנראה יצריך מעבר דירה' : 'מתאים למי שמוכנים לעבור לגור ליד הלימודים'}`);
    } else if (home && STATE.locWeight > 0) neg.push(`המרחק מ${esc(home)}: לא ידוע. יש לוודא ולבדוק`);
    // צביון
    if (STATE.relWeight > 0) {
      const ok = (STATE.relLevel === 'religious' && /religious/.test(vibe.rel)) || (STATE.relLevel === 'haredi' && /haredi|religious_strict/.test(vibe.rel)) || (STATE.relLevel === 'secular' && vibe.rel === 'secular') || STATE.relLevel === 'traditional';
      (ok ? pos : neg).push(ok ? `הצביון (${vibe.tag}) מתאים למה שביקשת` : `הצביון (${vibe.tag}) פחות מתאים למה שביקשת`);
    }
    if ($('sep') && $('sep').checked) (inst['הפרדה מגדרית'] === 'כן' ? pos : neg).push(inst['הפרדה מגדרית'] === 'כן' ? 'יש כיתות נפרדות לגברים ולנשים' : 'הפרדה מגדרית בכיתות: לא ידוע. יש לוודא ולבדוק');
    // תקציב
    const t = Number(d['שכר לימוד שנתי (₪)']) || 0;
    if (STATE.budgetWeight > 0) {
      if (!t) neg.push('שכר הלימוד: לא ידוע. יש לוודא ולבדוק');
      else if (t <= 13000) pos.push(`שכר לימוד מסובסד (${t.toLocaleString()} ₪ לשנה) – מתאים לתקציב${STATE.selectedSch.has('mimadim') ? ', וממדים ללימודים יכולה לכסות אותו' : ''}`);
      else neg.push(`שכר לימוד גבוה (${t.toLocaleString()} ₪ לשנה), ואמרת שהתקציב חשוב לך`);
    }
    if (STATE.type !== 'any') {
      const tp = inst['סוג'] || '';
      const want = { uni: 'אוניברסיטה', col: 'מכללה', hand: 'הנדסאים' }[STATE.type];
      if (want && tp.includes(want)) pos.push(`זה ${tp} – כמו שביקשת`);
    }
    (adm.notes || []).slice(0, 1).forEach(n => neg.push(n));
    return { pos, neg };
  }

  const COMBO_INST = ['huji', 'biu', 'tau', 'haifa', 'bgu', 'open', 'reichman', 'ariel']; // מוסדות שיש להם מיפוי שילובים בעמוד שילובי התארים
  // ===== סיכום עליון בתוצאות: התחומים הבולטים וטבעות התאמה =====
  let TECH_ALT = {};
  function resultsSummaryHtml(prof, noProfile, topCodes, recTop, reg) {
    const fams = Object.keys(DIMS).sort((a, b) => prof.pct[b] - prof.pct[a]).filter(k => prof.pct[k] > 0).slice(0, 6);
    const side = '';
    const COL = { good: 'var(--green)', mid: 'var(--orange)', none: 'var(--mustard)', hard: 'var(--hard)' };
    const PILL = { good: ['g', 'סיכוי קבלה גבוה'], mid: ['o', 'גבולי'], none: ['y', 'יש לבדוק תנאים'], hard: ['', 'מתחת לסף'] };
    const noGrades = !getComputedBagrut().finalAvg;
    const short = lsGet(SHORT_KEY, []);
    const cards = recTop.map(r => {
      const fit = noProfile ? null : r.fit;
      const top = recTop[0].fit || 1, rel = fit == null ? 0 : fit / top;
      // דרגה מוחלטת (ציון ההתאמה עצמו) ולא רק יחסית לתחום הראשון – כדי שלא כל הכרטיסים יקבלו „הכי מתאים”
      const tier = fit == null ? null : fit >= 70 && rel >= .85 ? ['הכי מתאים לך', 3] : fit >= 50 && rel >= .6 ? ['מתאים לך', 2] : ['כדאי לבדוק', 1];
      const st = r.best.adm.status, col = COL[st] || 'var(--navy)', pl = PILL[st] || ['', ''];
      const ci = reg.indexOf(r.best);
      const why = noProfile ? [] : fieldWhy(r.field, prof).concat(marketWhy(r.field) ? [marketWhy(r.field)] : []);
      return `<article class="v2-rec">
        ${noGrades ? '' : `<span class="kv-pill ${pl[0]}">${pl[1]}</span>`}<div class="v2-rec-body"><div><h3>${esc(r.field)}</h3><p class="v2-inst">${noGrades ? (n => `נלמד ב-${n === 1 ? 'מוסד אחד' : n + ' מוסדות'}`)(new Set(DB.degrees.filter(d => d['תחום לימוד'] === r.field).map(d => d['מזהה מוסד'])).size) : esc(r.best.d['מוסד'])}</p><p class="lbl">${fit == null ? 'התאמה: ענו על השאלון' : 'התאמה לתשובות שלך'}</p></div>${tier ? `<div class="v3-tier t${tier[1]}" title="ציון התאמה ${fit} (יחסית לתחום המוביל אצלך)"><span class="dots">${'●'.repeat(tier[1])}${'○'.repeat(3 - tier[1])}</span><b>${tier[0]}</b></div>` : ''}</div>
        ${why.length ? `<p class="v3-why1">${esc(why[0])}</p>` : ''}
        ${TECH_ALT[r.field] ? `<p class="v3-alt">יש גם מסלול הנדסאים, קצר יותר: <a href="data.html?q=${encodeURIComponent(TECH_ALT[r.field])}">${esc(TECH_ALT[r.field])}</a></p>` : ''}
        <div class="v2-rec-foot"><button type="button" class="plan-housing-btn" data-cidx="${ci}">תנאים, תוכנית לימודים ופרטים</button>
          <span class="v3-fb"><button type="button" class="v3-like" data-f="${esc(r.field)}" aria-pressed="${short.includes(r.field)}">${short.includes(r.field) ? '★ ברשימה שלי' : '☆ מעניין'}</button><button type="button" class="v3-nope" data-f="${esc(r.field)}">לא בשבילי</button></span></div></article>`;
    }).join('');
    if (!cards && !side) return '';
    return `<div class="v2-match" style="margin:18px 0 8px${side ? '' : ';grid-template-columns:1fr'}"><div><div class="v2-sec-h"><div><h2>מומלצים עבורך</h2><p>לפי התשובות שלך ונתוני הקבלה</p></div>${recTop.length > 1 ? `<a class="kv-btn-n v3-cmp-btn" href="compare.html?f=${encodeURIComponent(recTop.slice(0, 3).map(r => r.field).join('|'))}">השוואה בין התחומים ⚖️</a>` : ''}</div><div class="v2-recs">${cards}</div>
</div>${side}</div>`;
  }
  const noProfileTop = r => r.slice(0, 3).map(x => x.field);
  function buildResults() {
    ensureTransit();
    const prof = famProfile();
    const noProfile = prof.answered === 0; // לא נענתה אף שאלת התאמה
    const topCodes = noProfile ? [] : prof.top;
    const bag = getComputedBagrut();
    const psy = $('noPsy').checked ? 0 : (Number($('psyG').value) || Number($('psyQ').value) || Number($('psyV').value) || 0);
    const eng = getEnglishPlacement();

    const allFields = [...new Set(DB.degrees.map(d => d['תחום לימוד']))];
    const PROG_SYN = { 'מחשב': ['מדעי המחשב', 'הנדסת תוכנה', 'מערכות מידע'], 'תוכנה': ['הנדסת תוכנה', 'מדעי המחשב'], 'הייטק': ['מדעי המחשב', 'הנדסת תוכנה'], 'רופא': ['רפואה'], 'עורך דין': ['משפטים'], 'עו"ד': ['משפטים'], 'פסיכולוג': ['פסיכולוגיה'], 'מורה': ['הוראה', 'חינוך'], 'אחות': ['סיעוד'], 'אח ': ['סיעוד'], 'כלכל': ['כלכלה'], 'מנהל עסקים': ['מנהל עסקים'] };
    const chosenFields = new Set();
    [...STATE.chosenProgs].forEach(p => {
      const q = p.trim();
      allFields.forEach(f => { if (f === q || f.includes(q) || (q.length >= 4 && q.includes(f))) chosenFields.add(f); });
      Object.entries(PROG_SYN).forEach(([k, arr]) => { if (q.includes(k.trim())) allFields.forEach(f => { if (arr.some(a => f.includes(a))) chosenFields.add(f); }); });
    });
    const scoredFields = allFields.map(f => {
      const fit = noProfile ? 0 : fieldFit(f, prof);
      let score = fit + (noProfile ? 0 : marketBoost(f, fit));
      // שכיחות: תחום שנלמד בהרבה מוסדות מקבל תוספת קטנה (עד 4), כשיש התאמה. כך תחום נדיר לא עוקף תחום נפוץ ודומה רק בגלל פרט קטן
      if (!noProfile && fit >= 30) { const nProg = DB.degrees.filter(d => d['תחום לימוד'] === f && d['סטטוס'] !== 'לא קיים במוסד').length; score += Math.min(4, Math.log2(1 + nProg)); }
      const sample = DB.degrees.find(d => d['תחום לימוד'] === f);
      if (sample && STATE.interests.has(sample['קטגוריה'])) score += 20;
      if (STATE.chosenProgs.has(f) || chosenFields.has(f)) score += 35;
      // סינונים: מה שסימנתם שלא מתאים מוריד את התחום משמעותית
      if (STATE.answers.c1 === 'no' && /חינוך|הוראה/.test(f)) score -= 30;
      if (STATE.answers.c2 === 'no' && /^רפואה$|רפואת|סיעוד|פיזיותרפיה|ריפוי בעיסוק|אופטומטריה/.test(f)) score -= 30;
      if (STATE.answers.c2 === 'mid' && /^רפואה$|רפואת|סיעוד/.test(f)) score -= 8;
      if (STATE.answers.c3 === 'no' && /מתמטיקה|פיזיקה|הנדס|מדעי המחשב|מדעי הנתונים|הנדסאי/.test(f)) score -= 30;
      if (STATE.answers.c3 === 'mid' && /מתמטיקה|פיזיקה|הנדס(?!אי)|מדעי המחשב/.test(f)) score -= 8;
      if (STATE.answers.c4 === 'no' && /משפטים|היסטוריה|פילוסופיה|ספרות|יהדות|מדע המדינה|סוציולוגיה/.test(f)) score -= 20;
      if (STATE.answers.c5 === 'no' && /^רפואה$|רפואת שיניים|אדריכלות/.test(f)) score -= 25;
      return { field: f, score, fit, cat: sample ? sample['קטגוריה'] : '' };
    }).sort((a, b) => b.score - a.score);
    try { window.KV_LAST_RANK = scoredFields.map(x => [x.field, x.score, x.fit]); window.KV_LAST_PROF = prof; } catch (e) {}
    // מה שבחרתם במפורש תמיד יופיע: תחומים שהקלדתם, והתחום המוביל בכל תחום עניין שסימנתם
    const must = [];
    scoredFields.forEach(x => { if (chosenFields.has(x.field) && must.length < 4) must.push(x); });
    [...STATE.interests].forEach(cat => { const top = scoredFields.filter(x => x.cat === cat).slice(0, 3); top.forEach(x => { if (!must.includes(x) && must.length < 6) must.push(x); }); });
    must.sort((a, b) => b.score - a.score);
    const excl = lsGet(EXCL_KEY, []);
    // הנדסאים: כשההנדסה המקבילה גם ברשימה, ההנדסאים מופיעים בתוך הכרטיס שלה ולא כהמלצה נפרדת
    const TECH = { 'הנדסאי בניין': 'הנדסה אזרחית', 'הנדסאי מכונות': 'הנדסת מכונות', 'הנדסאי חשמל ואלקטרוניקה': 'הנדסת חשמל ואלקטרוניקה', 'הנדסאי תוכנה': 'הנדסת תוכנה', 'הנדסאי אדריכלות ועיצוב פנים': 'אדריכלות' };
    TECH_ALT = {};
    const ranked = [...must, ...scoredFields.filter(x => !must.includes(x))].filter(x => !excl.includes(x.field));
    window.__kvTop = noProfileTop(ranked);
    const head = ranked.slice(0, 10).map(x => x.field);
    const topFields = ranked.filter(x => { const t = TECH[x.field]; if (t && head.includes(t) && !chosenFields.has(x.field)) { TECH_ALT[t] = x.field; return false; } return true; }).slice(0, Math.max(6, must.length));
    scoredFields.length = 0; scoredFields.push(...topFields);

    const svc = $('svc').value;
    const svcMon = Number($('svcMon').value) || 0;
    const depRate = svc === 'combat' ? 995.35 : svc === 'support' ? 829.46 : svc === 'rear' ? 663.57 : 0;
    const grantRate = svc === 'combat' ? 688.26 : svc === 'support' ? 575.86 : svc === 'rear' ? 460.19 : 0;
    const depositTotal = Math.round(depRate * svcMon);
    const grantTotal = Math.round(grantRate * svcMon);
    const chosenSchNames = POPULAR_SCHOLARSHIPS.filter(s => STATE.selectedSch.has(s.id)).map(s => s.name);

    let html = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
        <h2>התוכנית האישית שלך</h2>
        <div class="res-actions">
          <button type="button" class="btn small" id="shareBtn"><svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg> שמירה ושיתוף</button>
          <a class="btn small wa" id="waBtn" href="#" target="_blank" rel="noopener">שליחה בוואטסאפ</a>
        </div>
      </div>
      <p class="share-msg hidden" id="shareMsg" role="status"></p>
      ${!noProfile && prof.flat ? `<div class="summary warn" role="status"><strong>סימנת כמעט אותו ציון לכל משימות העבודה.</strong> כך קשה לדעת מה באמת מתאים לך. כדאי לחזור לשלב 1 ולהשתמש בכל הסולם: 5 רק למה שהיית ממש רוצה לעשות כל יום, 1–2 למה שלא. <button type="button" class="link" id="flatEdit">חזרה לשלב 1</button></div>` : ''}
      ${noProfile ? `<div class="summary warn" role="status"><strong>עוד לא עניתם על שאלות ההתאמה.</strong> לכן התחומים כאן לא מדורגים לפי מה שמתאים לך. כדי לקבל המלצה אמיתית ענו לפחות על כמה שאלות: <button type="button" class="link" id="noProfileEdit">חזרה לשאלון</button></div>` : ''}
      <!--KVSUM-->
      ${!bag.finalAvg ? `<div class="kv-addgrades"><div><b>רוצים לדעת איפה תתקבלו?</b><p>מוסיפים ממוצע בגרות ופסיכומטרי (או „עוד לא נבחנתי”), ובכל תחום יופיע הסיכוי שלך בכל מוסד.</p></div><button type="button" class="btn sun" id="addGradesBtn">להוסיף ציונים</button></div>` : ''}
      ${chosenSchNames.length ? `<p class="meta">מלגות שסימנת לבדיקה: <strong>${chosenSchNames.join(' • ')}</strong></p>` : ''}
      <!--KVALL-->
    `;

    const cardRegistry = [];
    const whyCtx = { chosenFields, topCodes, prof };
    const recTop = [];

    scoredFields.forEach((item, idx) => {
      const allForField = DB.degrees.filter(d => d['תחום לימוד'] === item.field);
      let options = [...allForField];

      if (STATE.budgetWeight === 3) options = options.filter(d => { const v = Number(d['שכר לימוד שנתי (₪)']) || 0; return v > 0 && v <= 13000; });
      if (STATE.type !== 'any') {
        options = options.filter(d => {
          const inst = DB.institutions.find(x => x['מזהה'] === d['מזהה מוסד']);
          const t = inst ? inst['סוג'] : '';
          if (STATE.type === 'uni') return t === 'אוניברסיטה';
          if (STATE.type === 'col') return t.includes('מכללה');
          if (STATE.type === 'hand') return t.includes('הנדסאים');
          return true;
        });
      }
      if (STATE.relWeight === 3) {
        options = options.filter(d => {
          const inst = DB.institutions.find(x => x['מזהה'] === d['מזהה מוסד']);
          const vibe = getVibeForInst(inst);
          if (STATE.relLevel === 'religious' || STATE.relLevel === 'haredi') return vibe.rel.includes('religious') || vibe.rel.includes('haredi');
          if (STATE.relLevel === 'secular') return vibe.rel === 'secular';
          return true;
        });
      }

      if (STATE.locWeight === 3 && $('homeCity').value.trim()) {
        const near = options.filter(d => { const inst = DB.institutions.find(x => x['מזהה'] === d['מזהה מוסד']); const tb = transitBest(inst), km = instDistanceKm(inst);
          return tb ? tb.dur <= 75 : km != null ? km <= 45 : true; });
        options = near;
      }
      const rankItem = (d, isFallback = false) => {
        const inst = DB.institutions.find(x => x['מזהה'] === d['מזהה מוסד']) || {};
        const adm = evaluateAdmission(d, bag, psy);
        if (adm.status !== 'good' && d['סטטוס'] !== 'מאומת חלקית') {
          const bb = (bag.byInst && bag.byInst[d['מזהה מוסד']]) || bag.finalAvg;
          adm.improve = improvementHtml(improvementPlan(d, bb, psy), bb, psy, bag.totalUnits, d, isFallback === 'stretch');
        }
        const vibe = getVibeForInst(inst);
        const prefScore = scoreInstitutionPreference(inst, vibe, Number(d['שכר לימוד שנתי (₪)']) || 0);
        const admRank = { good: 100, mid: 60, none: 40, hard: 10 }[adm.status];
        return { d, inst, adm, vibe, totalScore: admRank + prefScore, isFallback };
      };

      const allRanked = options.map(d => rankItem(d, false)).sort((a, b) => b.totalScore - a.totalScore);
      let evaluated = allRanked.slice(0, 5);
      // 🎯 יעד שאפתני: המוסד שהכי מתאים להעדפות שלך אבל עוד לא מתקבלים אליו – מוצג גם אם הוא מחוץ לחמישייה
      const stretchCand = allRanked.filter(x => x.adm.status === 'hard' && !evaluated.includes(x)).sort((a, b) => (b.totalScore - 10) - (a.totalScore - 10))[0];
      if (stretchCand && evaluated.some(x => x.adm.status !== 'hard')) {
        const st = rankItem(stretchCand.d, 'stretch'); evaluated = [...evaluated, st];
      }

      let fallbackAdvice = '';
      if (evaluated.length === 0 && allForField.length > 0) {
        evaluated = allForField.map(d => rankItem(d, true))
          .sort((a, b) => b.totalScore - a.totalScore)
          .slice(0, 3);
        const reasons = [];
        if (STATE.relWeight === 3) reasons.push('להגמיש את דרישת הצביון מ„חובה” ל„שיקול מרכזי” (למשל בר-אילן או אריאל משלבים דתיים וחילונים)');
        if (STATE.budgetWeight === 3) reasons.push('לשקול מכללות מסובסדות בפריפריה או את האוניברסיטה הפתוחה');
        if (STATE.type !== 'any') reasons.push('להרחיב את החיפוש גם למכללות אקדמיות ולא רק לאוניברסיטאות');
        fallbackAdvice = reasons.length
          ? `לא נמצאה התאמה מדויקת לכל התנאים יחד, אך <strong>כדי שכן תוכלו ללמוד ${item.field}</strong>, כדאי לשקול: ${reasons.join(' • ')}. הנה האפשרויות הקרובות ביותר:`
          : `הנה האפשרויות הזמינות במאגר עבור ${item.field}:`;
      } else if (evaluated.length > 0 && evaluated.every(x => x.adm.status === 'hard')) {
        fallbackAdvice = `<svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5M9 18h6M10 22h4"/></svg> <strong>איך בכל זאת מתקבלים?</strong> לפי הציונים שהוזנו כרגע הספים מאתגרים. כדאי לשקול: <strong>מכינה קדם-אקדמית ייעודית</strong> (מחליפה את ממוצע הבגרות), <strong>אפיק מעבר דרך האוניברסיטה הפתוחה</strong> (ללא תנאי קבלה), או הרשמה למכללה מסובסדת שבה הסף גמיש יותר.`;
      }

      // תחום עם התאמה נמוכה מאוד לא נכנס לשלושת המומלצים, אלא אם אין מספיק אחרים
      if (recTop.length < 3 && !(noProfile === false && recTop.length >= 2 && item.fit < Math.min(25, (recTop[0].fit || 0) / 3))) { const best = evaluated.find(x => x.isFallback !== 'stretch') || evaluated[0]; if (best) recTop.push({ field: item.field, best, score: item.score, fit: item.fit }); }
      html += `
        <details class="prof">
          <summary class="prof-head"><span class="rank">#${idx + 1}</span><h3>${item.field}</h3><span class="prof-n">${(() => { const n = evaluated.length, tot = allRanked.length; return n === 1 ? 'מוסד אחד' : tot > n ? `${n} מוסדות מובילים מתוך ${tot}` : `${n} מוסדות`; })()}${(() => { const g = evaluated.filter(x => x.adm.status === 'good').length; return g ? `, ${g} עם סיכוי גבוה` : ''; })()}</span></summary>
          ${fallbackAdvice ? `<div class="tip-box">${fallbackAdvice}</div>` : `<p class="why">${allRanked.length > evaluated.length ? `${evaluated.length} המוסדות שהכי מתאימים לך מתוך ${allRanked.length} שמלמדים את התחום (<a href="data.html?q=${encodeURIComponent(item.field)}">לכל ${allRanked.length} המוסדות</a>)` : `${evaluated.length === 1 ? 'מוסד אחד שמתאים' : evaluated.length + ' מוסדות שמתאימים'} לך`}, לפי מה שעניתם. בכל מוסד: "לכל הפרטים" – קבלה, תוכנית לימודים, שילובים, הגעה, מגורים וכסף.</p>`}
          ${evaluated.map(entry => {
            const cIdx = cardRegistry.length;
            cardRegistry.push(entry);
            const { d, inst, adm, vibe, isFallback } = entry;
            const baseTuition = Number(d['שכר לימוד שנתי (₪)']) || 0;
            const engNote = eng.extraCost > 0 ? ` + ~${eng.extraCost.toLocaleString()} ₪ קורסי אנגלית (${eng.level})` : '';
            return `
            ${isFallback === 'stretch' ? '<div class="stretch-head"><svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg> יעד שאפתני – עוד לא מתקבלים, אבל אפשר להגיע. הנה מה שצריך:</div>' : ''}
            <div class="inst ${isFallback === 'stretch' ? 'stretch' : isFallback ? 'alt' : ''}">
              <div class="inst-top">
                <div><span class="inst-name">${d['מוסד']}</span> <span class="meta">(${inst['עיר'] || ''})</span></div>
                <span class="badge ${adm.status}">${adm.label}</span>
              </div>
              ${(() => { const w = whyReasons(entry, item, whyCtx); entry.why = w; const fieldLvl = new Set([...(prof.answered ? fieldWhy(item.field, prof) : []), marketWhy(item.field)]); const pos = w.pos.filter(x => !fieldLvl.has(x) && !/בחרת בתחום|שייך לתחום העניין/.test(x)).slice(0, 2), neg = w.neg.slice(0, 1); return (pos.length || neg.length) ? `<p class="why-line">${pos.length ? `<span class="ok">מתאים:</span> ${pos.join('; ')}.` : ''}${neg.length ? ` <span class="chk">לבדוק:</span> ${neg[0]}.` : ''}</p>` : ''; })()}
              <p class="inst-sum"><b>קבלה:</b> ${!d['ערוצי קבלה'] ? 'לא ידוע. יש לוודא ולבדוק' : d['סטטוס'] === 'מאומת חלקית' ? 'יש לוודא – תנאי הקבלה במוסד זה דינמיים ומשתנים ואינם מפורסמים באתר' : d['ערוצי קבלה']}</p>
              <div class="inst-actions">
                <button type="button" class="btn small sun plan-housing-btn" data-cidx="${cIdx}">לכל הפרטים על התואר</button>
                ${adm.improve ? `<button type="button" class="btn ghost small open-tab-btn" data-cidx="${cIdx}" data-tab="adm">מה צריך כדי להתקבל</button>` : ''}
                <label class="cmp-check"><input type="checkbox" class="cmp-box" data-cidx="${cIdx}" ${CMP.has(cmpKey(d)) ? 'checked' : ''}> <svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/></svg> להשוואה</label>
              </div>
            </div>
          `}).join('')}
        </details>
      `;
    });

    const segF = (grp, cur, opts) => `<div class="rf-seg" role="group">${opts.map(([v, t]) => `<button type="button" data-rf="${grp}" data-v="${v}" aria-pressed="${String(cur) === String(v)}">${t}</button>`).join('')}</div>`;
    const relCur = STATE.relWeight === 3 ? STATE.relLevel : 'any';
    const shortL = lsGet(SHORT_KEY, []), exclL = lsGet(EXCL_KEY, []);
    const filtersHtml = `<section class="res-filters" aria-label="סינון המוסדות">
      ${shortL.length ? `<div class="rf-short"><b>הרשימה שלי:</b> ${shortL.map(f => `<span class="kv-pill">${esc(f)}</span>`).join(' ')} ${shortL.length > 1 ? `<a class="kv-btn-n v3-cmp-btn" href="compare.html?f=${encodeURIComponent(shortL.slice(0, 3).join('|'))}">השוואה ⚖️</a>` : ''} <a class="kv-btn-n v3-cmp-btn" href="plan.html">לתוכנית שלי: סיכויים, עלות ומועדים</a></div>` : ''}
      ${exclL.length ? `<p class="rf-excl">הסתרת: ${exclL.map(f => `<button type="button" class="rf-unhide" data-f="${esc(f)}" title="להחזיר">${esc(f)} ↺</button>`).join(' ')}</p>` : ''}
      <details class="rf-d"${window.__rfOpen ? ' open' : ''}><summary>סינון המוסדות: צביון, סוג מוסד, שכר לימוד, מרחק</summary>
      <div class="rf-row"><span class="rf-l">צביון</span>${segF('rel', relCur, [['any', 'לא משנה'], ['secular', 'חילוני'], ['religious', 'דתי או מעורב'], ['haredi', 'מתאים לחרדים']])}</div>
      <div class="rf-row"><span class="rf-l">סוג מוסד</span>${segF('type', STATE.type, [['any', 'הכל'], ['uni', 'אוניברסיטה'], ['col', 'מכללה']])}</div>
      <div class="rf-row"><span class="rf-l">שכר לימוד</span>${segF('budget', STATE.budgetWeight === 3 ? 3 : 0, [['0', 'הכל'], ['3', 'רק מסובסד (כ-12,200 ₪ לשנה)']])}</div>
      <div class="rf-row"><span class="rf-l">מרחק</span>${segF('loc', STATE.locWeight >= 3 ? 3 : STATE.locWeight >= 2 ? 2 : 0, [['0', 'כל הארץ'], ['2', 'עדיפות לקרוב'], ['3', 'רק עד כשעה מהבית']])}
        <label class="rf-city">מאיפה יוצאים? <input type="text" id="rfCity" list="cityList" value="${esc($('homeCity').value)}" placeholder="למשל: אלקנה"></label></div>
      ${STATE.locWeight >= 2 && !$('homeCity').value.trim() ? '<p class="rf-note">כדי לסנן לפי מרחק צריך לכתוב מאיפה יוצאים.</p>' : ''}
      </details>
    </section>`;
    html = html.replace('<!--KVSUM-->', resultsSummaryHtml(prof, noProfile, topCodes, recTop, cardRegistry)).replace('<!--KVALL-->', filtersHtml + `<h2 class="res-all-h">כל התחומים והמוסדות</h2><p class="meta">לחצו על תחום כדי לראות את המוסדות, את הסיכוי שלך בכל אחד ומה צריך כדי להתקבל.</p>`);
    const anyData = bag.finalAvg || psy || eng.level !== 'לא הוזן' || depositTotal || grantTotal;
    html += `<div class="res-bottom">${anyData ? `<h3>הנתונים שהזנת</h3>
      <div class="stats">
        ${bag.finalAvg ? `<div class="stat"><span>ממוצע בגרות משוקלל</span><b>${bag.finalAvg}</b></div>` : ''}
        ${psy || $('noPsy').checked ? `<div class="stat"><span>פסיכומטרי</span><b>${psy || 'ללא פסיכומטרי'}</b></div>` : ''}
        ${eng.level !== 'לא הוזן' ? `<div class="stat"><span>רמת אנגלית</span><b>${eng.level} (${eng.courses} קורסים)</b></div>` : ''}
        ${depositTotal ? `<div class="stat"><span>פיקדון צבאי משוער</span><b>${depositTotal.toLocaleString()} ₪</b></div>` : ''}
        ${grantTotal ? `<div class="stat"><span>מענק שחרור משוער</span><b>${grantTotal.toLocaleString()} ₪</b></div>` : ''}
      </div>` : ''}
      <div class="res-actions">
          <button type="button" class="btn ghost small" id="icsBtn"><svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg> מועדי הרשמה ליומן</button>
          <button type="button" class="btn ghost small" id="printBtn"><svg class="kv-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg> הדפסה / PDF</button>
          <button type="button" class="btn ghost small" id="editQuizBtn">חזרה לשאלון ולציונים</button>
      </div>
      ${TRACK_URL && !noProfile && !isTestMode() ? `<form class="kv-details" id="kvDetails" novalidate><h3>רוצים לעזור לנו לדייק? (לא חובה)</h3>
        <p class="meta">כמה פרטים עליך עוזרים לנו לבדוק אם ההמלצות מתאימות לאנשים כמוך. אפשר לדלג.</p>
        <div class="kd-grid">
          <label>שם פרטי <input type="text" id="kdName" maxlength="40" autocomplete="given-name"></label>
          <label>שנת לידה <select id="kdYear"><option value="">—</option>${Array.from({ length: 30 }, (_, i) => 2011 - i).map(y => `<option>${y}</option>`).join('')}</select></label>
          <label>יישוב <input type="text" id="kdCity" list="cityList" maxlength="60"></label>
          <label>איפה אתם עכשיו? <select id="kdStage"><option value="">—</option><option>תיכון</option><option>שירות צבאי או לאומי</option><option>אחרי שירות</option><option>מכינה</option><option>סטודנט/ית</option><option>סיימתי תואר</option><option>אחר</option></select></label>
          <label>מה אתם לומדים בפועל? (אם כבר לומדים) <input type="text" id="kdStudy" list="progList" maxlength="80"></label>
          <label id="kdContactL">מייל או טלפון, אם רוצים תזכורות <input type="text" id="kdContact" maxlength="80" autocomplete="email"></label>
        </div>
        <label class="kd-chk"><input type="checkbox" id="kdUpd"> אפשר לשלוח לי תזכורות כשהרישום לתחומים שלי נפתח</label>
        <label class="kd-chk"><input type="checkbox" id="kdOk"> אני מסכים או מסכימה שהפרטים יישמרו לשיפור האתר, לפי <a href="privacy.html" target="_blank">מדיניות הפרטיות</a></label>
        <button type="submit" class="btn small">שליחה</button> <span id="kdMsg" role="status"></span></form>` : ''}
      ${isTestMode() || noProfile || !FEEDBACK_WA ? '' : `<div class="kv-fb-invite"><b>כבר לומדים תואר, או סיימתם?</b> ספרו לנו מה – כך נוכל לבדוק אם השאלון צדק ולשפר אותו. דקה אחת, בלי פרטים אישיים. <button type="button" class="btn ghost small" id="fbInvite">לעזור לדייק</button></div>`}</div>`;

    try { if (window.KivunState && bag.finalAvg) KivunState.set({ avg: bag.finalAvg, psy: psy || '', noPsy: $('noPsy').checked }); } catch (e) {}
    if (!noProfile) { const key = JSON.stringify(STATE.answers); if (key !== window.__kvSent) { window.__kvSent = key;
      track({ t: 'result', mode: Object.keys(STATE.answers).length > 30 ? 'full' : 'short', n: Object.keys(STATE.answers).length,
        top: (window.KV_LAST_RANK || []).slice(0, 5).map(x => x[0]), avg: band(bag.finalAvg, 10, 50, 120), psy: band(psy, 50, 200, 800), a: STATE.answers }); } }
    try { if (window.KivunState && !noProfile) KivunState.set({ fit: Object.fromEntries((window.KV_LAST_RANK || []).slice(0, 30).map(x => [x[0], x[2]])) }); } catch (e) {}
    ['wizard', 'detailView', 'home', 'quizIntro'].forEach(id => $(id).classList.add('hidden'));
    $('results').innerHTML = html;
    $('results').classList.remove('hidden');
    wizTouched = true;
    if (!/^#[rz]=/.test(location.hash)) navPush('#results');
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ snap: snapshotState(), step: STATE.step || 0, t: Date.now() })); } catch (e) {}

    // סינונים בתוצאות: מעדכנים את אותם כפתורים בשאלון (כדי שהמצב יישמר) ובונים מחדש
    const pressSeg = (grp, v) => { const b = document.querySelector(`.seg[data-group="${grp}"] button[data-v="${v}"]`); if (b) b.click(); };
    const keepY = () => { const y = window.scrollY; requestAnimationFrame(() => window.scrollTo(0, y)); };
    qsa('[data-rf]', $('results')).forEach(b => b.addEventListener('click', () => {
      const g = b.dataset.rf, v = b.dataset.v; window.__rfOpen = true;
      if (g === 'rel') { if (v === 'any') pressSeg('relWeight', '0'); else { pressSeg('relLevel', v); pressSeg('relWeight', '3'); } }
      if (g === 'type') pressSeg('type', v);
      if (g === 'budget') pressSeg('budgetWeight', v === '3' ? '3' : '0');
      if (g === 'loc') pressSeg('locWeight', v);
      buildResults(); keepY();
      if (g === 'loc' && v !== '0' && !$('homeCity').value.trim()) setTimeout(() => { const c = $('rfCity'); if (c) c.focus(); }, 60);
    }));
    if ($('rfCity')) $('rfCity').addEventListener('change', e => { window.__rfOpen = true; const h = $('homeCity'); h.value = e.target.value.trim(); h.dispatchEvent(new Event('input', { bubbles: true })); h.dispatchEvent(new Event('change', { bubbles: true })); buildResults(); keepY(); });
    qsa('.v3-like', $('results')).forEach(b => b.addEventListener('click', () => { const f = b.dataset.f; const L = lsGet(SHORT_KEY, []); lsSet(SHORT_KEY, L.includes(f) ? L.filter(x => x !== f) : [...L, f]); buildResults(); keepY(); if (window.kvPlanCount) kvPlanCount(); }));
    qsa('.v3-nope', $('results')).forEach(b => b.addEventListener('click', () => { const f = b.dataset.f; const L = lsGet(EXCL_KEY, []); const prevShort = lsGet(SHORT_KEY, []); if (!L.includes(f)) lsSet(EXCL_KEY, [...L, f]); lsSet(SHORT_KEY, prevShort.filter(x => x !== f)); buildResults(); keepY(); if (window.kvPlanCount) kvPlanCount();
      kvToast(`„${f}” הוסתר מהתוצאות.`, 'ביטול', () => { lsSet(EXCL_KEY, lsGet(EXCL_KEY, []).filter(x => x !== f)); lsSet(SHORT_KEY, prevShort); buildResults(); keepY(); if (window.kvPlanCount) kvPlanCount(); }); }));
    qsa('.rf-unhide', $('results')).forEach(b => b.addEventListener('click', () => { lsSet(EXCL_KEY, lsGet(EXCL_KEY, []).filter(x => x !== b.dataset.f)); buildResults(); keepY(); }));
    qsa('.cmp-box', $('results')).forEach(box => {
      box.addEventListener('change', () => {
        const entry = cardRegistry[Number(box.dataset.cidx)];
        if (!entry) return;
        const k = cmpKey(entry.d);
        if (box.checked) {
          if (CMP.size >= 4) { box.checked = false; alert('אפשר להשוות עד 4 מוסדות בבת אחת.'); return; }
          CMP.set(k, entry);
        } else CMP.delete(k);
        updateCmpBar();
      });
    });
    updateCmpBar();

    qsa('.plan-housing-btn, .open-tab-btn', $('results')).forEach(btn => {
      btn.addEventListener('click', () => {
        const entry = cardRegistry[Number(btn.dataset.cidx)];
        if (entry) openDegreePage(entry, btn.dataset.tab);
      });
    });

    $('shareBtn').addEventListener('click', shareResults);
    if ($('waBtn')) $('waBtn').href = 'https://wa.me/?text=' + encodeURIComponent(waText());
    renderTestPanel();
    $('icsBtn').addEventListener('click', () => downloadRegistrationIcs(cardRegistry));
    $('printBtn').addEventListener('click', () => window.print());
    if ($('addGradesBtn')) $('addGradesBtn').addEventListener('click', () => startWizard(3));
    if ($('kvDetails')) {
      const minor = () => { const y = Number($('kdYear').value); return y && (new Date().getFullYear() - y) < 18; };
      const sync = () => { const m = minor(); $('kdContactL').classList.toggle('hidden', m); $('kdUpd').closest('label').classList.toggle('hidden', m); if (m) { $('kdContact').value = ''; $('kdUpd').checked = false; } };
      $('kdYear').addEventListener('change', sync);
      $('kvDetails').addEventListener('submit', e => { e.preventDefault();
        if (!$('kdOk').checked) { $('kdMsg').textContent = 'כדי לשלוח צריך לסמן הסכמה.'; return; }
        track({ t: 'details', consent: true, name: $('kdName').value.trim(), year: $('kdYear').value, city: $('kdCity').value.trim(), stage: $('kdStage').value, studying: $('kdStudy').value.trim(), contact: minor() ? '' : $('kdContact').value.trim(), updates: !minor() && $('kdUpd').checked, top: (window.KV_LAST_RANK || []).slice(0, 5).map(x => x[0]) });
        $('kvDetails').innerHTML = '<p><b>תודה!</b> הפרטים נשלחו.</p>'; });
    }
    if ($('fbInvite')) $('fbInvite').addEventListener('click', () => { try { sessionStorage.setItem('kvTest', '1'); } catch (e) {} renderTestPanel(); const p = $('kvTestPanel'); if (p) p.scrollIntoView({ behavior: 'smooth' }); });
    $('editQuizBtn').addEventListener('click', () => {
      $('results').classList.add('hidden');
      $('wizard').classList.remove('hidden');
      showStep(STATE.step);
    });
    if ($('flatEdit')) $('flatEdit').addEventListener('click', () => { $('results').classList.add('hidden'); $('wizard').classList.remove('hidden'); showStep(0); });
    if ($('noProfileEdit')) $('noProfileEdit').addEventListener('click', () => {
      $('results').classList.add('hidden');
      $('wizard').classList.remove('hidden');
      showStep(0);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
})();
