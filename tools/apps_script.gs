/**
 * כיוון – קליטת תשובות לגוגל שיטס
 * התקנה (פעם אחת):
 * 1. פותחים גיליון חדש ב-Google Sheets בשם "כיוון – תשובות".
 * 2. תוספים ← Apps Script. מוחקים את מה שיש ומדביקים את הקובץ הזה. שומרים.
 * 3. פריסה (Deploy) ← פריסה חדשה ← סוג: אפליקציית אינטרנט.
 *    "הרצה בתור": אני. "למי יש גישה": כל אחד. ← פריסה ← מאשרים הרשאות.
 * 4. מעתיקים את הכתובת שמסתיימת ב-/exec ושולחים ל-Claude (היא נכנסת ל-TRACK_URL באתר).
 * הגיליון עצמו נשאר פרטי – רק בעל החשבון רואה אותו.
 */
const SHEETS = {
  start:   ['זמן', 'מזהה', 'גרסה', 'מכשיר'],
  result:  ['זמן', 'מזהה', 'גרסה', 'מסלול', 'מספר תשובות', 'תחום 1', 'תחום 2', 'תחום 3', 'תחום 4', 'תחום 5', 'טווח בגרות', 'טווח פסיכומטרי', 'תשובות (JSON)'],
  details: ['זמן', 'מזהה', 'שם פרטי', 'שנת לידה', 'יישוב', 'שלב', 'לומד בפועל', 'יצירת קשר', 'מסכים לעדכונים', 'תחומים שיצאו'],
};
function sheet_(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(SHEETS[name]); sh.setFrozenRows(1); sh.setRightToLeft(true); }
  return sh;
}
const cut = (v, n) => String(v == null ? '' : v).slice(0, n || 200);
function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    const now = new Date();
    if (d.t === 'start') sheet_('start').appendRow([now, cut(d.id, 40), cut(d.v, 20), cut(d.dev, 20)]);
    else if (d.t === 'result') {
      const top = (d.top || []).slice(0, 5).map(x => cut(x, 60));
      while (top.length < 5) top.push('');
      sheet_('result').appendRow([now, cut(d.id, 40), cut(d.v, 20), cut(d.mode, 20), Number(d.n) || 0].concat(top, [cut(d.avg, 20), cut(d.psy, 20), cut(JSON.stringify(d.a || {}), 4000)]));
    } else if (d.t === 'details') {
      if (!d.consent) return out_('no-consent');
      sheet_('details').appendRow([now, cut(d.id, 40), cut(d.name, 40), cut(d.year, 6), cut(d.city, 60), cut(d.stage, 40), cut(d.studying, 80), cut(d.contact, 80), d.updates ? 'כן' : 'לא', cut((d.top || []).join(', '), 300)]);
    }
    return out_('ok');
  } catch (err) { return out_('error'); }
}
function doGet() { return out_('kivun ok'); }
function out_(s) { return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.TEXT); }
