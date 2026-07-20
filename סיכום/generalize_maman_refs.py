import os

filepath = r"c:\Users\72671\Desktop\קורסי עבר\מודלים חישוביים\סיכום\module_5_decidability.html"

with open(filepath, 'r', encoding='utf-8') as f:
    html = f.read()

# Replace specific Maman 06 references
html = html.replace('(כמו ממ"ן 06, שאלה 1)', '(כפי שמופיע לעיתים קרובות במבחנים ומטלות)')
html = html.replace('🛠️ ארגז כלים: שינויים בשיטת האלכסון (ממ"ן 06)', '🛠️ ארגז כלים: שינויים בשיטת האלכסון (שאלות מתקדמות)')
html = html.replace('טריק 1: שינוי הקלט ל-$H$ (שאלה 2)', 'טריק 1: שינוי קלט הבסיס (התאמת שאלת העצירה)')
html = html.replace('טריק 2: הוכחת אי-כריעות ישירות באמצעות האלכסון (שאלה 3)', 'טריק 2: הוכחת אי-כריעות ישירות באמצעות האלכסון')

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(html)

print("Generalized Maman references in module_5_decidability.html")
