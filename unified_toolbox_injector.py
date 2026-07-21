import os
import re
from bs4 import BeautifulSoup

dir_path = r"c:\Users\72671\Desktop\קורסי עבר\מודלים חישוביים\סיכום"

new_tools = {
    'module_2_automata.html': """
    <div class="bg-indigo-50 border-r-4 border-indigo-500 p-4 rounded-lg">
        <h4 class="font-bold text-indigo-800 mb-2">המרה מביטוי רגולרי לאוטומט (פרקטיקה)</h4>
        <p class="text-sm text-indigo-900 mb-2">הדרך הפורמלית (בניית תומפסון) עלולה לייצר אוטומט מנופח עם מסלולי אפסילון. במבחנים, לרוב עדיף:</p>
        <ul class="list-disc list-inside space-y-1 text-sm text-indigo-900">
            <li><b>בנייה אינטואיטיבית:</b> ציירו NFA פשוט על בסיס הבנת השפה.</li>
            <li><b>איחוד (&cup;):</b> מצב התחלתי חדש עם מעברי אפסילון למכונות הפנימיות.</li>
            <li><b>כוכב קליני (*):</b> מצב התחלתי חדש (ומקבל), ומעברי חזרה מהמצבים המקבלים לתחילת הלולאה.</li>
            <li><b>המרה ל-DFA:</b> זכרו להוסיף <b>מצב פח</b> לכל האותיות ללא מעבר!</li>
        </ul>
    </div>
    """,
    'module_3_context_free.html': """
    <div class="bg-indigo-50 border-r-4 border-indigo-500 p-4 rounded-lg mb-4">
        <h4 class="font-bold text-indigo-800 mb-2">המרה לצורת נורמל חומסקי (CNF) - סדר הפעולות</h4>
        <ol class="list-decimal list-inside space-y-1 text-sm text-indigo-900">
            <li><b>סילוק כללי &epsilon;:</b> מצאו יצרני &epsilon; והוסיפו כללים בלעדיהם.</li>
            <li><b>סילוק כללי יחידה:</b> <code class="bg-white px-1">A &rarr; B</code>. העתיקו את הגזירות של B אל A.</li>
            <li><b>סילוק מיותרים:</b> מחקו משתנים ש<b>אינם נגזרים טרמינלית</b> ואז את אלו ש<b>אינם ישיגים</b>.</li>
            <li><b>CNF סופי:</b> החליפו טרמינלים ופצלו שרשראות ארוכות.</li>
        </ol>
    </div>
    <div class="bg-emerald-50 border-r-4 border-emerald-500 p-4 rounded-lg">
        <h4 class="font-bold text-emerald-800 mb-2">טיפ ללמת הניפוח ל-CFL</h4>
        <ul class="list-disc list-inside space-y-1 text-sm text-emerald-900">
            <li>השתמשו באילוץ <code class="bg-white px-1">|vwx| &le; p</code>. האילוץ קובע ש-<code class="bg-white px-1">vwx</code> יכול לגעת לכל היותר ב<b>שני סוגי אותיות</b> סמוכים במחרוזת בעלת 3 גושים.</li>
            <li>ציינו במפורש: "מכיוון ש-<code class="bg-white px-1">|vwx| &le; p</code>, המחרוזת לא יכולה להכיל את כל סוגי האותיות".</li>
        </ul>
    </div>
    """,
    'module_4_turing.html': """
    <div class="bg-indigo-50 border-r-4 border-indigo-500 p-4 rounded-lg">
        <h4 class="font-bold text-indigo-800 mb-2">כתיבת תיאור רמה גבוהה (High-Level) למכונת טיורינג</h4>
        <ul class="list-disc list-inside space-y-1 text-sm text-indigo-900">
            <li><b>שלבים ברורים:</b> התחילו ב-"על קלט $w$:" ומספרו שלבים.</li>
            <li><b>פעולות מותרות:</b> "סרוק משמאל לימין", "סמן ב-X", "חזור לתחילה", "העתק את المحרוזת".</li>
            <li><b>ניחוש:</b> במכונות לא-דטרמיניסטיות, כתבו "נחש...".</li>
            <li><b>מונים (Enumerators):</b> בנו לולאה שמייצרת מחרוזת מילונית, רצה עליה כסאברוטינה, ומדפיסה אם התקבלה.</li>
        </ul>
    </div>
    """,
    'module_6_reductions.html': """
    <div class="bg-indigo-50 border-r-4 border-indigo-500 p-4 rounded-lg mb-4">
        <h4 class="font-bold text-indigo-800 mb-2">איך להוכיח נכון בעזרת משפט רייס</h4>
        <ol class="list-decimal list-inside space-y-1 text-sm text-indigo-900">
            <li>הגדירו את התכונה כ<b>תכונה של שפות RE</b> במפורש.</li>
            <li>הציגו מכונה $M_{yes}$ (שמזהה שפה שמקיימת את התכונה) ומכונה $M_{no}$ (שמזהה שפה שלא).</li>
            <li>סכמו תמיד את המשפט המלא כדי לא לאבד נקודות פורמליות.</li>
        </ol>
    </div>
    <div class="bg-emerald-50 border-r-4 border-emerald-500 p-4 rounded-lg">
        <h4 class="font-bold text-emerald-800 mb-2">תבנית לרדוקציית מיפוי</h4>
        <p class="text-sm text-emerald-900">"על קלט $x$, הפונקציה $f$ מחשבת פלט כדלקמן..." $\\rightarrow$ "נניח $x \\in A$ אז $f(x) \\in B$" $\\rightarrow$ "נניח $x \\notin A$ אז $f(x) \\notin B$".</p>
    </div>
    """,
    'module_7_complexity.html': """
    <div class="bg-indigo-50 border-r-4 border-indigo-500 p-4 rounded-lg">
        <h4 class="font-bold text-indigo-800 mb-2">הוכחות שייכות ל-NP</h4>
        <ul class="list-disc list-inside space-y-1 text-sm text-indigo-900">
            <li>העדיפו שימוש ב"עד" (Certificate) ומאמת במקום בניית מכונה לא דטרמיניסטית.</li>
            <li>הגדירו בדיוק מהו ה"עד".</li>
            <li><b>חובה:</b> ציינו שהעד הוא ב<b>גודל פולינומי</b> ביחס לקלט והסבירו בקצרה למה.</li>
            <li>תארו מאמת שקורא את הקלט ואת העד, וודאו שזמן הבדיקה פולינומי.</li>
        </ul>
    </div>
    """
}

# Regex to clean maman references
def clean_text(text):
    text = re.sub(r'\(ממ"ן \d+.*?\)', '', text)
    text = re.sub(r'\(שאלה \d+\)', '', text)
    text = re.sub(r'\(כמו בממ"ן \d+\)', '(כפי שנפוץ במבחנים)', text)
    text = re.sub(r'במבחנים ובממ"נים.*?\(.*?\)', 'במבחנים ובמטלות', text)
    # Remove lingering empty brackets or specific leftovers
    text = re.sub(r'ממ"ן \d+', 'מבחנים ומטלות', text)
    return text

for i in range(1, 9):
    filename = f"module_{i}"
    # find exact filename
    for file in os.listdir(dir_path):
        if file.startswith(filename) and file.endswith('.html'):
            filepath = os.path.join(dir_path, file)
            with open(filepath, 'r', encoding='utf-8') as f:
                html_content = f.read()

            soup = BeautifulSoup(html_content, 'html.parser')
            
            toolboxes = []
            
            # Find existing toolboxes
            for div in soup.find_all('div', class_='theory-box'):
                h3 = div.find('h3')
                if h3 and 'ארגז כלים' in h3.text:
                    # Clean the inner elements
                    for tag in div.find_all(string=True):
                        if tag.parent.name not in ['script', 'style']:
                            cleaned = clean_text(tag.string)
                            tag.string.replace_with(cleaned)
                    
                    # Convert the h3 title into a smaller h4 title since it's going into a unified box
                    title_text = h3.text.replace('🛠️ ארגז כלים:', '').strip()
                    h3.name = 'h4'
                    h3['class'] = 'font-bold text-indigo-800 mb-2 border-b border-indigo-100 pb-1'
                    h3.string = title_text
                    
                    # Store the inner content (excluding the main wrapper which we will replace)
                    toolboxes.append(div.decode_contents())
                    
                    # Remove the original box from the document
                    div.decompose()
            
            # Check if there are new tools for this module
            if file in new_tools:
                toolboxes.append(new_tools[file])
                
            if len(toolboxes) > 0:
                # Create the unified toolbox HTML
                unified_box = f'''
                <!-- Unified Toolbox -->
                <div class="theory-box border-slate-300 mt-12 mb-12 bg-white shadow-xl rounded-2xl overflow-hidden">
                    <div class="bg-indigo-600 p-4 border-b border-indigo-700">
                        <h2 class="text-xl font-bold text-white flex items-center gap-2">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            ארגז כלים מרוכז: פרקטיקה וטכניקות עבודה
                        </h2>
                    </div>
                    <div class="p-6 flex flex-col gap-6 bg-slate-50">
                        {'<div class="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">' + '</div><div class="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">'.join(toolboxes) + '</div>'}
                    </div>
                </div>
                '''
                
                # Insert right before </main>
                main_tag = soup.find('main')
                if main_tag:
                    unified_soup = BeautifulSoup(unified_box, 'html.parser')
                    main_tag.append(unified_soup)
                    
                    # Write back to file
                    with open(filepath, 'w', encoding='utf-8') as f:
                        f.write(str(soup))
                    print(f"Processed and unified toolboxes for {file}")
                else:
                    print(f"Could not find <main> in {file}")

print("All toolboxes consolidated successfully!")
