import os
import re

html_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "סיכום", "index.html")

print("Reading HTML file...")
with open(html_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Remove the entire drawer HTML (from <!-- Side Drawer Overlay --> to </aside>)
drawer_html_pattern = r'<!-- Side Drawer Overlay -->.*?</aside>'
content = re.sub(drawer_html_pattern, '', content, flags=re.DOTALL)

# 2. Update autoNodes array
old_nodes_pattern = r'const autoNodes = \[.*?\];'
new_nodes = """const autoNodes = [
            { id: "q0", q: "q0", title: "יסודות ומבוא", icon: "book-open", desc: "היכרות עם מושגי יסוד: אלפבית, מילים, שפות פורמליות ופעולות על שפות.", url: "module_1_foundations.html", pos: { x: 12, y: 30 } },
            { id: "q1", q: "q1", title: "אוטומטים סופיים", icon: "circle-dot", desc: "אוטומטים דטרמיניסטים ולא-דטרמיניסטים (DFA/NFA), משפט קליני ולמה הניפוח לשפות רגולריות.", url: "module_2_automata.html", pos: { x: 30, y: 20 } },
            { id: "q2", q: "q2", title: "שפות חסרות הקשר", icon: "git-commit", desc: "דקדוקים חסרי הקשר, אוטומטי מחסנית (PDA) ולמת הניפוח לשפות חסרות הקשר.", url: "module_3_context_free.html", pos: { x: 50, y: 25 } },
            { id: "q3", q: "q3", title: "מכונות טיורינג", icon: "cpu", desc: "המודל החישובי האולטימטיבי: הגדרת מכונת טיורינג, וריאציות שונות והתזה של צ'רץ'-טיורינג.", url: "module_4_turing.html", pos: { x: 70, y: 35 } },
            { id: "q4", q: "q4", title: "כריעות וקבילות", icon: "infinity", desc: "אילו בעיות ניתנות לפתרון אלגוריתמי? בעיית העצירה, שפות כריעות ושפות קבילות (RE/R).", url: "module_5_decidability.html", pos: { x: 88, y: 55 } },
            { id: "q5", q: "q5", title: "רדוקציות", icon: "layers", desc: "הוכחת אי-כריעות באמצעות רדוקציות, משפט רייס ומיפוי בעיות חישוביות.", url: "module_6_reductions.html", pos: { x: 70, y: 80 } },
            { id: "q6", q: "q6", title: "סיבוכיות (P ו-NP)", icon: "bar-chart-2", desc: "מחלקות הסיבוכיות P ו-NP, רדוקציות פולינומיאליות, משפט קוק-לוין ובעיות NP-שלמות.", url: "module_7_complexity.html", pos: { x: 45, y: 85 } },
            { id: "q7", q: "q7", title: "סיכום ומבט לעתיד", icon: "graduation-cap", desc: "חזרה על הנושאים המרכזיים בקורס, תמונת המצב המלאה של היררכיית חומסקי ומחלקות הסיבוכיות.", url: "module_8_epilogue.html", pos: { x: 20, y: 75 } },
        ];"""
content = re.sub(old_nodes_pattern, new_nodes, content, flags=re.DOTALL)

# 3. Change onclick handler in node HTML
onclick_pattern = r'onclick="openDrawer\(\'\$\{node\.id\}\'\)"'
new_onclick = r'onclick="window.location.href=\'${node.url}\'"'
content = re.sub(onclick_pattern, new_onclick, content)

# 4. Remove drawer JS functions
js_functions_pattern = r'function openDrawer\(nodeId\) \{.*?// Initialize on load and redraw on resize'
new_js_functions = r'// Initialize on load and redraw on resize'
content = re.sub(js_functions_pattern, new_js_functions, content, flags=re.DOTALL)

with open(html_path, "w", encoding="utf-8") as f:
    f.write(content)

print("Done! Removed drawer and linked nodes to modules.")
