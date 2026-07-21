import os
import re

dir_path = r"c:\Users\72671\Desktop\קורסי עבר\מודלים חישוביים\סיכום"

# 1. Generalize existing Maman references in Module 5
mod5_path = os.path.join(dir_path, 'module_5_decidability.html')
if os.path.exists(mod5_path):
    with open(mod5_path, 'r', encoding='utf-8') as f:
        mod5_html = f.read()

    mod5_html = mod5_html.replace('במבחנים ובממ"נים (כמו ממ"ן 06, שאלה 1)', 'במבחנים ומטלות מתקדמות')
    mod5_html = mod5_html.replace('🛠️ ארגז כלים: שינויים בשיטת האלכסון (ממ"ן 06)', '🛠️ ארגז כלים: שינויים בשיטת האלכסון')
    mod5_html = mod5_html.replace('טריק 1: שינוי הקלט ל-$H$ (שאלה 2)', 'טריק 1: שינוי קלט הבסיס למכונת העצירה')
    mod5_html = mod5_html.replace('טריק 2: הוכחת אי-כריעות ישירות באמצעות האלכסון (שאלה 3)', 'טריק 2: הוכחת אי-כריעות ישירות באמצעות האלכסון')

    with open(mod5_path, 'w', encoding='utf-8') as f:
        f.write(mod5_html)
    print("Generalized Maman references in Module 5")

# 2. Inject new toolboxes to modules 2, 3, 4, 6, 7
toolboxes = {
    'module_2_automata.html': """
<div class="theory-box border-slate-300 mt-8 mb-8 bg-white shadow-sm">
    <h3 class="text-2xl font-bold text-slate-800 mb-4">🛠️ ארגז כלים: המרה מביטוי רגולרי לאוטומט (מעשי)</h3>
    <p class="mb-4 text-slate-700">בפתרון שאלות במבחנים או מטלות, לעיתים נדרש להמיר ביטוי רגולרי לאוטומט. הדרך הפורמלית (בניית תומפסון) עלולה לייצר אוטומט מנופח עם המון מסלולי אפסילון (&epsilon;) שמקשה מאוד על ההמשך (למשל אם צריך להפוך אותו אח"כ לדטרמיניסטי).</p>
    
    <div class="bg-indigo-50 border-r-4 border-indigo-500 p-4 rounded-lg mb-4">
        <h4 class="font-bold text-indigo-800 mb-2">איך לגשת לזה פרקטית?</h4>
        <ul class="list-disc list-inside space-y-2 mt-2 text-sm text-indigo-900">
            <li><b>בנייה אינטואיטיבית:</b> ברוב המקרים עדיף לעבור מהביטוי לאוטומט (NFA) לא בדרך הפורמלית. הבינו מה השפה אומרת וציירו NFA פשוט עם מעט מצבים.</li>
            <li><b>אופרטור איחוד (&cup;):</b> פשוט צרו מצב התחלתי עם מסלולי &epsilon; לשני אוטומטים קטנים (אחד לכל צד של האיחוד).</li>
            <li><b>אופרטור כוכב קליני (*):</b> זכרו להוסיף מסלול חזרה ממצבים מקבלים לתחילת הלולאה, וכמובן לוודא שהמצב ההתחלתי הוא גם מקבל (כדי לקבל את המילה הריקה).</li>
            <li><b>המרה ל-DFA:</b> אם נדרש DFA, קל הרבה יותר להמיר NFA מינימלי ואינטואיטיבי מאשר NFA רשמי ומסורבל. זכרו להוסיף <b>מצב מלכודת (פח)</b> לכל האותיות שאין להן מעבר מוגדר!</li>
        </ul>
    </div>
</div>
""",
    'module_3_context_free.html': """
<div class="theory-box border-slate-300 mt-8 mb-8 bg-white shadow-sm">
    <h3 class="text-2xl font-bold text-slate-800 mb-4">🛠️ ארגז כלים: שיטות עבודה לשפות חסרות הקשר</h3>
    
    <div class="bg-indigo-50 border-r-4 border-indigo-500 p-4 rounded-lg mb-4">
        <h4 class="font-bold text-indigo-800 mb-2">1. המרה לצורת נורמל חומסקי (CNF) - צ'קליסט מעשי</h4>
        <p class="text-sm text-indigo-900 mb-2">כדי לא להסתבך בהמרות ארוכות, עבדו תמיד לפי הסדר הבא (כל חריגה מהסדר תייצר טעויות):</p>
        <ol class="list-decimal list-inside space-y-2 mt-2 text-sm text-indigo-900">
            <li><b>סילוק כללי &epsilon;:</b> מצאו משתנים שיכולים לגזור &epsilon;. על כל הופעה שלהם בצד ימין, הוסיפו כלל חדש בלעדיהם. בסוף מחקו את כללי ה-&epsilon;.</li>
            <li><b>סילוק כללי יחידה (Unit Rules):</b> כללים מהצורה <code class="bg-white px-1">A &rarr; B</code>. אם <code class="bg-white px-1">B &rarr; x|y</code>, הוסיפו ישירות <code class="bg-white px-1">A &rarr; x|y</code> ומחקו את הכלל היחיד.</li>
            <li><b>סילוק סימנים מיותרים:</b> קודם מחקו משתנים ש<b>אינם ניתנים לגזירה טרמינלית</b>. רק לאחר מכן, מחקו משתנים ש<b>אינם ישיגים</b> מהמצב ההתחלתי.</li>
            <li><b>מעבר סופי ל-CNF:</b> החליפו כל טרמינל בתוך מחרוזת ארוכה במשתנה חדש, ופצלו כללים ארוכים לשרשרת כללים באורך 2.</li>
        </ol>
    </div>

    <div class="bg-emerald-50 border-r-4 border-emerald-500 p-4 rounded-lg mb-4">
        <h4 class="font-bold text-emerald-800 mb-2">2. למת הניפוח ל-CFL - איך לבחור חלוקה מנצחת?</h4>
        <p class="text-sm text-emerald-900 mb-2">כאשר מוכיחים ששפה אינה חופשית-הקשר, המפתח הוא ניתוח נכון של החלק המנופח <code class="bg-white px-1">vwx</code>:</p>
        <ul class="list-disc list-inside space-y-2 mt-2 text-sm text-emerald-900">
            <li>השתמשו באילוץ <code class="bg-white px-1">|vwx| &le; p</code>. אם המחרוזת מורכבת מגושים (למשל <code class="bg-white px-1">a^p b^p c^p</code>), האילוץ קובע ש-<code class="bg-white px-1">vwx</code> יכול לגעת לכל היותר ב<b>שני סוגי אותיות</b> סמוכים!</li>
            <li>זה אומר ש-<code class="bg-white px-1">v</code> ו-<code class="bg-white px-1">y</code> לא יכילו את סוג האותיות השלישי. ניפוח ($i=2$ או $i=0$) תמיד ישבור את האיזון במספר האותיות או בסדר.</li>
            <li><b>טיפ:</b> ציינו במפורש בהוכחה: "מכיוון ש-<code class="bg-white px-1">|vwx| &le; p</code>, המחרוזת לא יכולה להכיל גם x וגם y...". זה סוגר את הפינה הלוגית.</li>
        </ul>
    </div>
</div>
""",
    'module_4_turing.html': """
<div class="theory-box border-slate-300 mt-8 mb-8 bg-white shadow-sm">
    <h3 class="text-2xl font-bold text-slate-800 mb-4">🛠️ ארגז כלים: בניית מכונות טיורינג במבחנים</h3>
    <p class="mb-4 text-slate-700">כדי לתאר מכונת טיורינג בפתרון שאלות, כמעט לעולם לא נדרש ציור מפורט עם מצבים, אלא תיאור מילולי מדויק ברמה גבוהה.</p>
    
    <div class="bg-indigo-50 border-r-4 border-indigo-500 p-4 rounded-lg mb-4">
        <h4 class="font-bold text-indigo-800 mb-2">תיאור רמה גבוהה (High-Level Description)</h4>
        <ul class="list-disc list-inside space-y-2 mt-2 text-sm text-indigo-900">
            <li><b>שלבים ברורים וממוספרים:</b> כתבו תמיד בתחילת התיאור "על קלט $w$ המכונה פועלת כך:", ואז מספרו את השלבים במדויק (1, 2, 3...).</li>
            <li><b>פעולות סרט לגיטימיות לתיאור מילולי:</b> מותר לכתוב דברים כמו "סרוק את הסרט משמאל לימין", "סמן ב-X את האות", "חזור לתחילת הסרט", ואפילו "העתק את המחרוזת".</li>
            <li><b>מכונות לא דטרמיניסטיות:</b> השתמשו בפועל "נחש" (למשל: "נחש חלוקה של המחרוזת ל-3 חלקים"). זכרו שמספיק ניחוש מוצלח אחד לקבלה.</li>
            <li><b>מונים (Enumerators):</b> מונה לרוב מבוסס על לולאה. תארו איך המונה מייצר מחרוזת, בודק אותה בעזרת מכריע/מזהה, ואם היא מקיימת את התנאי - מדפיס אותה. חזור על הפעולה עבור המחרוזת הבאה בתור (בסדר מילוני).</li>
        </ul>
    </div>
</div>
""",
    'module_6_reductions.html': """
<div class="theory-box border-slate-300 mt-8 mb-8 bg-white shadow-sm">
    <h3 class="text-2xl font-bold text-slate-800 mb-4">🛠️ ארגז כלים: משפט רייס ורדוקציות - תבניות להצלחה</h3>
    
    <div class="bg-indigo-50 border-r-4 border-indigo-500 p-4 rounded-lg mb-4">
        <h4 class="font-bold text-indigo-800 mb-2">1. שימוש מדויק במשפט רייס</h4>
        <p class="text-sm text-indigo-900 mb-2">הוכחות בעזרת משפט רייס הן קצרות, אך קל לאבד בהן נקודות אם חסר שלב. חובה להראות את התנאים באופן מפורש:</p>
        <ol class="list-decimal list-inside space-y-2 mt-2 text-sm text-indigo-900">
            <li><b>הגדרה:</b> רשמו מפורשות "התכונה $P$ היא..." וציינו שהיא <b>תכונה של שפות RE</b> (תלויה רק בשפה שהמכונה מקבלת, ולא במכונה עצמה).</li>
            <li><b>לא טריוויאלית (דוגמאות נגדיות):</b> חובה לספק דוגמה למכונה $M_{yes}$ שהשפה שלה מקיימת את התכונה (למשל מכונה שמקבלת הכל), ומכונה $M_{no}$ שהשפה שלה לא מקיימת אותה (למשל מכונה שדוחה הכל).</li>
            <li><b>סיכום:</b> תמיד סיימו במשפט: "לפי משפט רייס, כל תכונה לא טריוויאלית של שפות RE אינה כריעה, ולכן השפה אינה כריעה".</li>
        </ol>
    </div>

    <div class="bg-emerald-50 border-r-4 border-emerald-500 p-4 rounded-lg mb-4">
        <h4 class="font-bold text-emerald-800 mb-2">2. מבנה קבוע לרדוקציית מיפוי (Mapping Reduction)</h4>
        <p class="text-sm text-emerald-900 mb-2">כשבונים רדוקציה $A \le_m B$, הקפידו על התבנית הקבועה הבאה למניעת בלבול:</p>
        <ul class="list-disc list-inside space-y-2 mt-2 text-sm text-emerald-900">
            <li>"על קלט $x$ לבעיה $A$, הפונקציה $f$ מחשבת פונקציה כדלקמן:"</li>
            <li>תארו את בניית הפלט $f(x)$ (לרוב מכונה חדשה $M'$ או קלט מותאם).</li>
            <li><b>הוכחת נכונות צד 1:</b> "נניח ש-$x \in A$..." והראו שזה גורר באופן ישיר ש-"$f(x) \in B$".</li>
            <li><b>הוכחת נכונות צד 2:</b> "נניח ש-$x \notin A$..." והראו שזה גורר "$f(x) \notin B$".</li>
        </ul>
    </div>
</div>
""",
    'module_7_complexity.html': """
<div class="theory-box border-slate-300 mt-8 mb-8 bg-white shadow-sm">
    <h3 class="text-2xl font-bold text-slate-800 mb-4">🛠️ ארגז כלים: הוכחות במחלקת NP</h3>
    <p class="mb-4 text-slate-700">בשאלות הדורשות להראות ששפה שייכת ל-NP, מומלץ להשתמש בגישת ה"עד" (Certificate) וה"מאמת" (Verifier), ולא בגישת הניחוש הלא דטרמיניסטי. זה הרבה יותר קל ופורמלי.</p>
    
    <div class="bg-indigo-50 border-r-4 border-indigo-500 p-4 rounded-lg mb-4">
        <h4 class="font-bold text-indigo-800 mb-2">תבנית להוכחת שייכות ל-NP</h4>
        <ul class="list-disc list-inside space-y-2 mt-2 text-sm text-indigo-900">
            <li><b>הגדרת העד:</b> תארו במדויק מהו העד. (למשל: בבעיית צביעת גרף, העד הוא צביעה של כל קודקוד בצבע ספציפי מתוך רשימת הצבעים).</li>
            <li><b>גודל פולינומי:</b> חובה לציין במפורש: "העד הוא בגודל פולינומי ביחס לאורך הקלט". סעיף זה קריטי! הסבירו בקצרה מדוע (למשל, הצביעה היא מערך באורך זהה למספר הקודקודים).</li>
            <li><b>בניית המאמת (Verifier):</b> תארו מאמת דטרמיניסטי שרץ בזמן פולינומי: "על קלט $w$ ועד $c$: המאמת סורק את $c$, בודק את התנאי הנדרש, ומקבל אם ורק אם הוא מתקיים".</li>
            <li><b>זמן ריצת המאמת:</b> הראו בקצרה שהבדיקות שהגדרתם פשוטות ולוקחות זמן פולינומי ($O(n^2)$ וכו').</li>
        </ul>
    </div>
</div>
"""
}

for filename, toolbox_html in toolboxes.items():
    filepath = os.path.join(dir_path, filename)
    if not os.path.exists(filepath):
        continue
        
    with open(filepath, 'r', encoding='utf-8') as f:
        html = f.read()
        
    # Check if toolbox is already injected
    if '🛠️ ארגז כלים' in toolbox_html and '🛠️ ארגז כלים' in html and filename != 'module_5_decidability.html':
        print(f"Skipping {filename} - toolbox might already be injected")
        continue

    # We want to inject before </main>
    if '</main>' in html:
        html = html.replace('</main>', toolbox_html + '\n</main>')
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(html)
        print(f"Injected toolbox into {filename}")
    else:
        print(f"Error: Could not find </main> in {filename}")

print("All tasks completed successfully.")
