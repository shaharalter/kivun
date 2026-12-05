#!/usr/bin/env python3
"""מחיל תיקונים מבדיקת המאגר על data.json.

שימוש: python3 tools/audit_apply.py patch.json
patch.json הוא רשימה של:
  {"id": "ariel", "field": "מדעי המחשב", "set": {...}, "log": "מה נבדק / מה תוקן",
   "source": "https://...", "status": "מאומת"}
- "set": שדות להחלפה ברשומה (null מוחק ערך).
- "log": נכנס לשדה "יומן בדיקה" (בראש), עם תאריך הבדיקה.
- "source": אם ניתן – מחליף את "מקור (קישור)".
- רשומה חדשה: "new": true ו-"record" מלא.
כל רשומה שנגעו בה מקבלת "תאריך בדיקה" של היום.
בסוף נוספת שורה ל-tools/audit-changes.md (לדוח).
"""
import json, sys, datetime, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / 'data.json'
LOG = ROOT / 'tools' / 'audit-changes.md'
TODAY = datetime.date.today().strftime('%d/%m/%Y')


def main(path):
    d = json.loads(DATA.read_text(encoding='utf-8'))
    patches = json.loads(pathlib.Path(path).read_text(encoding='utf-8'))
    lines = []
    for p in patches:
        coll = d[p.get('sheet', 'תארים')]
        if p.get('new'):
            rec = p['record']
            rec.setdefault('תאריך בדיקה', TODAY)
            coll.append(rec)
            lines.append(f"- {TODAY} · נוסף · {rec.get('מוסד', rec.get('שם', ''))} – {rec.get('תחום לימוד', rec.get('מסלול', ''))}: {p.get('log', '')}")
            continue
        hits = [r for r in coll if r.get('מזהה מוסד') == p['id'] and r.get('תחום לימוד') == p['field']]
        if len(hits) != 1:
            sys.exit(f"לא נמצאה רשומה יחידה: {p['id']} / {p['field']} ({len(hits)})")
        r = hits[0]
        changed = []
        for k, v in p.get('set', {}).items():
            if r.get(k) != v:
                changed.append(k)
                r[k] = v
        if p.get('source') and r.get('מקור (קישור)') != p['source']:
            r['מקור (קישור)'] = p['source']
            changed.append('מקור (קישור)')
        if p.get('status') and r.get('סטטוס') != p['status']:
            r['סטטוס'] = p['status']
            changed.append('סטטוס')
        r['תאריך בדיקה'] = TODAY
        entry = f"{TODAY}: {p['log']}"
        old = r.get('יומן בדיקה')
        r['יומן בדיקה'] = entry if not old else f"{entry} | {old}"
        kind = 'תוקן' if changed else 'אומת'
        lines.append(f"- {TODAY} · {kind} · {r['מוסד']} – {r['תחום לימוד']}"
                     + (f" ({', '.join(changed)})" if changed else '') + f": {p['log']}")
    DATA.write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    with LOG.open('a', encoding='utf-8') as f:
        f.write('\n'.join(lines) + '\n')
    print('\n'.join(lines))


if __name__ == '__main__':
    main(sys.argv[1])
