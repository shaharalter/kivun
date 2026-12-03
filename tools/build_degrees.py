#!/usr/bin/env python3
"""כיוון – בונה עמוד HTML סטטי לכל תואר (d/<מוסד>-<מזהה>.html) ומעדכן את sitemap.xml.

העמודים קיימים כדי שמנועי חיפוש יוכלו למצוא כל תואר ("סף קבלה מדעי המחשב טכניון").
הם מציגים את עיקרי הנתונים ומקשרים לדף התואר המלא (degree.html), שבו כל הכלים.
מריצים אחרי כל שינוי ב-data.json:  python tools/build_degrees.py
"""
import hashlib
import html
import json
import os
import re
import datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://shaharalter.github.io/kivun/'
OUT = os.path.join(ROOT, 'd')


def esc(v):
    return html.escape('' if v is None else str(v), quote=True)


def slug(inst, name):
    return f"{inst}-{hashlib.sha1(name.encode('utf-8')).hexdigest()[:8]}"


def fmt(v):
    try:
        f = float(v)
        return f"{int(f):,}" if f == int(f) else f"{f:,}"
    except (TypeError, ValueError):
        return esc(v)


UNK = 'לא ידוע. יש לוודא ולבדוק'


def b_(n):
    """ב + שם מוסד: 'הטכניון' → 'בטכניון'"""
    return 'ב' + (n[1:] if n.startswith('ה') else n)


def page(d, inst):
    name, iname = d['תחום לימוד'], (inst.get('שם המוסד') or d.get('מוסד') or '')
    city = inst.get('עיר') or ''
    thr = d.get('סף משוקלל')
    tu = d.get('שכר לימוד שנתי (₪)')
    years = d.get('משך (שנים)')
    title = f"{name} {b_(iname)} – תנאי קבלה, סף ושכר לימוד | כיוון"
    desc_bits = [f"{name} {b_(iname)}{' (' + city + ')' if city else ''}:"]
    if thr:
        desc_bits.append(f"סף קבלה {thr}.")
    if d.get('דרישות בגרות'):
        desc_bits.append(f"דרישות: {str(d['דרישות בגרות'])[:90]}.")
    if tu:
        desc_bits.append(f"שכר לימוד כ-{fmt(tu)} ₪ לשנה.")
    desc = ' '.join(desc_bits)[:300]
    full = f"degree.html?inst={esc(d['מזהה מוסד'])}&amp;deg={esc(name)}"
    url = f"{BASE}d/{slug(d['מזהה מוסד'], name)}.html"
    ld = {
        '@context': 'https://schema.org', '@type': 'EducationalOccupationalProgram',
        'name': f"{name} – {iname}", 'educationalCredentialAwarded': 'תואר ראשון',
        'provider': {'@type': 'CollegeOrUniversity', 'name': iname, **({'address': city} if city else {})},
        'url': url, 'inLanguage': 'he',
    }
    if years:
        try:
            ld['timeToComplete'] = f"P{int(float(years))}Y"
        except ValueError:
            pass
    if tu:
        ld['offers'] = {'@type': 'Offer', 'price': tu, 'priceCurrency': 'ILS', 'category': 'שכר לימוד שנתי'}
    rows = [
        ('סף משוקלל (שנה קודמת)', esc(thr) if thr else UNK),
        ('קבלה לפי בגרות בלבד', esc(d.get('קבלה ישירה: בגרות')) if d.get('קבלה ישירה: בגרות') is not None else UNK),
        ('קבלה לפי פסיכומטרי בלבד', esc(d.get('קבלה ישירה: פסיכומטרי')) if d.get('קבלה ישירה: פסיכומטרי') is not None else UNK),
        ('דרישות בגרות', esc(d.get('דרישות בגרות')) or UNK),
        ('ערוצי קבלה', esc(d.get('ערוצי קבלה')) or UNK),
        ('משך הלימודים', f"{esc(years)} שנים" if years else UNK),
        ('שכר לימוד לשנה', f"{fmt(tu)} ₪" if tu else UNK),
    ]
    src = d.get('מקור (קישור)')
    src_html = f'<a href="{esc(src)}" rel="noopener" target="_blank">אתר המוסד ↗</a>' if src and str(src).startswith('http') else UNK
    checked = esc(d.get('תאריך בדיקה')) or UNK
    return f"""<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:title" content="{esc(name)} {esc(b_(iname))} – כיוון">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:type" content="website"><meta property="og:locale" content="he_IL">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}assets/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FFC93C">
<base href="{BASE}">
<link rel="preload" href="assets/fonts/heebo.woff" as="font" type="font/woff" crossorigin>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<style>
*,*::before,*::after{{box-sizing:border-box}}
body{{margin:0;font-size:16px;line-height:1.7}}
.wrap{{max-width:860px;margin:0 auto;padding:0 16px}}
.st-kv{{width:100%;border-collapse:collapse;margin:14px 0;background:var(--surface);border:var(--bw,2px) solid var(--line);border-radius:14px;overflow:hidden}}
.st-kv th,.st-kv td{{text-align:start;padding:10px 14px;border-bottom:1px solid var(--line-2,#ddd);vertical-align:top}}
.st-kv th{{width:34%;font-weight:700;background:var(--field)}}
.st-cta{{display:inline-flex;margin:8px 0 18px}}
.st-src{{font-size:.9rem;color:var(--muted)}}
</style>
<link rel="stylesheet" href="assets/kivun.css">
<script src="assets/nav.js" defer></script>
</head>
<body>
<main class="wrap" id="main">
<p class="st-src"><a href="data.html">מאגר התארים</a> › {esc(iname)}</p>
<h1>{esc(name)}</h1>
<p>{esc(iname)}{' · ' + esc(city) if city else ''}{' · בשם הרשמי: ' + esc(d.get('שם רשמי')) if d.get('שם רשמי') else ''}{' · ' + esc(d.get('קטגוריה')) if d.get('קטגוריה') else ''}</p>
<a class="kv-btn-o st-cta" href="{full}">לדף התואר המלא: הסיכוי שלך, תוכנית לימודים, עלות והגעה</a>
<table class="st-kv"><tbody>
{''.join(f'<tr><th scope="row">{k}</th><td>{v}</td></tr>' for k, v in rows)}
</tbody></table>
<p class="st-src">מקור: {src_html} · נבדק: {checked}. הספים משתנים משנה לשנה – לפני הרשמה כדאי לבדוק באתר המוסד.</p>
</main>
</body>
</html>
"""


def main():
    with open(os.path.join(ROOT, 'data.json'), encoding='utf-8') as f:
        D = json.load(f)
    inst = {i['מזהה']: i for i in D['מוסדות']}
    degs = [d for d in D['תארים'] if d.get('סטטוס') != 'לא קיים במוסד']
    os.makedirs(OUT, exist_ok=True)
    keep = set()
    for d in degs:
        fn = slug(d['מזהה מוסד'], d['תחום לימוד']) + '.html'
        keep.add(fn)
        p = os.path.join(OUT, fn)
        txt = page(d, inst.get(d['מזהה מוסד'], {}))
        old = open(p, encoding='utf-8').read() if os.path.exists(p) else None
        if old != txt:
            with open(p, 'w', encoding='utf-8') as f:
                f.write(txt)
    for fn in os.listdir(OUT):
        if fn.endswith('.html') and fn not in keep:
            os.remove(os.path.join(OUT, fn))
    # sitemap: העמודים הראשיים + כל דפי התארים
    today = datetime.date.today().isoformat()
    main_pages = ['', 'data.html', 'compare.html', 'plan.html', 'curricula.html', 'combos.html', 'grad.html',
                  'finance.html', 'transit.html', 'checklist.html', 'faq.html', 'about.html', 'privacy.html',
                  'terms.html', 'accessibility.html']
    urls = [f"{BASE}{p}" for p in main_pages] + [f"{BASE}d/{fn}" for fn in sorted(keep)]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + \
         ''.join(f"  <url><loc>{u}</loc><lastmod>{today}</lastmod></url>\n" for u in urls) + '</urlset>\n'
    with open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8') as f:
        f.write(sm)
    print(f"{len(keep)} דפי תואר, {len(urls)} כתובות ב-sitemap")


if __name__ == '__main__':
    main()
