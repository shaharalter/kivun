/* כיוון – חישוב סכם וסיכויי קבלה (משותף לדף הבית ולמאגר) */
(function () {
  const sekhemScale = v => v > 0 && v < 200 ? ', בסולם של המוסד' : '';
  function sekhemFor(instId, method, b, p) {
    method = method || '';
    // טכניון (נבדק 2/12/2026 באתר הרישום הרשמי): S = 0.5·בגרות מיטבית + 0.075·פסיכומטרי − 19, חוץ מארכיטקטורה ואדריכלות נוף
    if (instId === 'technion' && /סכם טכניון/.test(method) && !/ארכיטקטורה|אדריכלות/.test(method)) return Math.round((0.5 * b + 0.075 * p - 19) * 100) / 100;
    // בר-אילן, שקלול כללי (לא מדעים והנדסה): נגזר מהמחשבון הרשמי ב-3/12/2026 מ-4 נקודות, סטייה של עד 0.2
    if (instId === 'biu' && /שקלול בר-אילן כללי/.test(method)) return Math.round((0.80783 * b + 0.086567 * p - 62.93) * 100) / 100;
    if (instId === 'haifa') return Math.round(2.5 * b + 0.75 * p - 82.5);
    if (instId === 'tau' && !/ניהול|אדריכלות/.test(method)) return Math.round(5.0024 * Math.min(b, 117) + 0.52 * p - 225.05);
    if (instId === 'bgu' && /סכם כללי/.test(method)) return Math.round(5 * Math.min(b, 120) + 0.5 * p - 165);
    if (instId === 'ariel' || instId === 'hadassah') return Math.round((Math.min(b, 120) * 6.666 + p) / 2);
    if (instId === 'jct') return Math.round((0.35 * Math.min(b, 120) + 0.02 * p + 35.7) * 100) / 100;
    if (instId === 'orot') return Math.round(3.63 * Math.min(b, 120) + 0.5 * p - 58.4);
    return null;
  }
  function evaluateAdmission(deg, bag, psy) {
    if (bag && bag.byInst && bag.byInst[deg['מזהה מוסד']]) bag = Object.assign({}, bag, { finalAvg: bag.byInst[deg['מזהה מוסד']] });
    const bagOnly = Number(deg['קבלה ישירה: בגרות']) || 0;
    const psyOnly = Number(deg['קבלה ישירה: פסיכומטרי']) || 0;
    const sekhemThresh = Number(deg['סף משוקלל']) || 0;
    const instId = deg['מזהה מוסד'];
    const reqBagText = (deg['דרישות בגרות'] || '') + ' ' + (deg['ערוצי קבלה'] || '');

    const notes = [];
    let needsMechina = false;
    if (deg['סטטוס'] === 'מאומת חלקית') {
      return { status: 'none', label: 'יש לוודא – תנאים דינמיים ומשתנים', notes, needsMechina };
    }
    if (/פיזיקה\s*5/.test(reqBagText) && !bag.hasPhysics5) {
      needsMechina = true;
      notes.push('חסרה פיזיקה 5 יח״ל – תידרש מכינת השלמה בפיזיקה');
    }
    if (/מתמטיקה\s*5/.test(reqBagText) && bag.mathU < 5) {
      needsMechina = true;
      notes.push('נדרשת מתמטיקה 5 יח״ל (או מבחן סיווג/מכינה)');
    }

    if ((deg['ערוצי קבלה'] || '').includes('קבלה פתוחה')) {
      return { status: 'good', label: 'קבלה פתוחה (ללא סף)', notes, needsMechina };
    }
    if (bagOnly && bag.finalAvg >= bagOnly && !needsMechina) {
      return { status: 'good', label: `עומד/ת בסף בגרות בלבד (${bagOnly})`, notes, needsMechina };
    }
    if (psyOnly && psy >= psyOnly && !needsMechina) {
      return { status: 'good', label: `עומד/ת בסף פסיכומטרי (${psyOnly})`, notes, needsMechina };
    }

    let userSekhem = 0;
    if (bag.finalAvg && psy) {
      const method = deg['שיטת חישוב'] || '';
      userSekhem = sekhemFor(instId, method, bag.finalAvg, psy) || 0;
      if (instId === 'zefat' && /סכ"ם צפת/.test(method)) {
        // המכללה מפרסמת נוסחה [(בגרות×10)−310]+פסיכומטרי, אך התוצאה שלה לא תואמת את הסף שהיא עצמה מפרסמת,
        // לכן בודקים את תנאי הסף של כל רכיב בנפרד ולא מחשבים ציון
        const ch = deg['ערוצי קבלה'] || '';
        const m1 = ch.match(/מינימום בגרות(?: בציון)?\s*(\d+)\s*ו?(?:לא פחות מ\s*)?(?:פסיכומטרי\s*)?(\d{3})/) || ch.match(/בגרות\s*(\d+)\s*\+\s*פסיכומטרי\s*(\d{3})/);
        if (m1) {
          const minB = Number(m1[1]), minP = Number(m1[2]);
          const isMin = /מינימום/.test(m1[0]);
          if (bag.finalAvg >= minB && psy >= minP) return isMin
            ? { status: 'mid', label: `עומד/ת במינימום לסכ"ם (בגרות ${minB}, פסיכומטרי ${minP}); הקבלה לפי ציון סכ"ם ${sekhemThresh} וראיון`, notes, needsMechina }
            : { status: needsMechina ? 'mid' : 'good', label: `עומד/ת בתנאי הקבלה (בגרות ${minB}+, פסיכומטרי ${minP}+)`, notes, needsMechina };
          return { status: 'hard', label: `נדרשים בגרות ${minB} ופסיכומטרי ${minP} לפחות`, notes, needsMechina };
        }
      }
      if (instId === 'hadassah' && /נדרש פסיכומטרי\s*(\d+)/.test(method)) {
        const minPsy = Number(method.match(/נדרש פסיכומטרי\s*(\d+)/)[1]);
        if (psy < minPsy) return { status: 'hard', label: `נדרש פסיכומטרי ${minPsy} לפחות (יש לך ${psy})`, notes, needsMechina };
      }
    }

    const rejectThresh = Number(deg['סף דחייה']) || 0;
    if (sekhemThresh && userSekhem && rejectThresh && rejectThresh < sekhemThresh) {
      // המוסד מפרסם טווח: מעל סף הקבלה – מתקבלים, בין סף הדחייה לסף הקבלה – גבולי, מתחת לסף הדחייה – לא מתקבלים
      if (userSekhem >= sekhemThresh) return { status: needsMechina ? 'mid' : 'good', label: needsMechina ? `עומד/ת בסכם (${userSekhem}) + מכינה` : `מעל סף הקבלה של השנה שעברה (סכם ${userSekhem} מול ${sekhemThresh}${sekhemScale(sekhemThresh)})`, notes, needsMechina };
      if (userSekhem >= rejectThresh) return { status: 'mid', label: `גבולי – בין סף הדחייה (${rejectThresh}) לסף הקבלה (${sekhemThresh}); המוסד מחליט לפי מקומות פנויים`, notes, needsMechina };
      return { status: 'hard', label: `מתחת לסף הדחייה (סכם ${userSekhem} מול ${rejectThresh}${sekhemScale(sekhemThresh)})`, notes, needsMechina };
    }
    if (sekhemThresh && userSekhem) {
      if (userSekhem >= sekhemThresh) {
        // סף של שנה קודמת: מרווח קטן מעל הסף הוא עדיין גבולי
        const tight = (userSekhem - sekhemThresh) < (sekhemThresh <= 150 ? 2 : 20);
        return {
          status: needsMechina || tight ? 'mid' : 'good',
          label: needsMechina ? `עומד/ת בסכם (${userSekhem}) + מכינה` : tight ? `בסף – גבולי (סכם ${userSekhem} מול סף ${sekhemThresh}${sekhemScale(sekhemThresh)} בשנה שעברה)` : `מעל הסף של השנה שעברה (סכם ${userSekhem} מול ${sekhemThresh}${sekhemScale(sekhemThresh)})`,
          notes, needsMechina
        };
      }
      if (userSekhem >= sekhemThresh - (sekhemThresh <= 150 ? 3 : 25)) {
        return { status: 'mid', label: `גבולי (סכם ${userSekhem} מול סף ${sekhemThresh}${sekhemScale(sekhemThresh)})`, notes, needsMechina };
      }
      return { status: 'hard', label: `מתחת לסף (סכם ${userSekhem} מול סף ${sekhemThresh}${sekhemScale(sekhemThresh)})`, notes, needsMechina };
    }

    if (bagOnly && bag.finalAvg) {
      const diff = bag.finalAvg - bagOnly;
      if (diff >= 0) return { status: 'mid', label: `עומד/ת בממוצע (${bag.finalAvg}), בכפוף למקצועות`, notes, needsMechina };
      if (diff >= -4) return { status: 'mid', label: `גבולי בבגרות (${bag.finalAvg} מול ${bagOnly})`, notes, needsMechina };
      return { status: 'hard', label: `חסרות ${(bagOnly - bag.finalAvg).toFixed(1)} נק׳ בממוצע`, notes, needsMechina };
    }

    if (sekhemThresh && psy && bag.finalAvg && !userSekhem) {
      return { status: 'none', label: 'עוד אין לנו את נוסחת הסכם של המוסד הזה, אז אי אפשר לחשב סיכוי. אפשר לבדוק במחשבון הרשמי של המוסד', notes, needsMechina, noFormula: true };
    }
    if (!psy && (sekhemThresh || psyOnly)) {
      notes.push('אפשר לבדוק אם יש מסלול קבלה ללא פסיכומטרי (מכינה, בגרות בלבד או מסלול הוכחת יכולת)');
      return { status: 'none', label: sekhemThresh ? `נדרש ציון פסיכומטרי (סף הסכם בשנה שעברה: ${sekhemThresh})` : `נדרש ציון פסיכומטרי (${psyOnly} ומעלה)`, notes, needsMechina };
    }
    return { status: 'none', label: 'לא ידוע. יש לוודא ולבדוק', notes, needsMechina };
  }

  window.KivunAdmit = { sekhemFor, evaluateAdmission, sekhemScale };
})();
