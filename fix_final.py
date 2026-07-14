import os
import re
import sys
import base64
import subprocess

def install_pillow():
    try:
        from PIL import Image
    except ImportError:
        print("Pillow not found, installing...")
        subprocess.check_call([sys.executable, "-m", "pip", "install", "Pillow"])

install_pillow()
from PIL import Image
from io import BytesIO

# Paths
dir_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "סיכום")
backup_path = os.path.join(dir_path, "‏‏index - עותק.html")
html_path = os.path.join(dir_path, "index.html")
img_path = os.path.join(dir_path, "Gemini_Generated_Image_.png")

print("Compressing image...")
img = Image.open(img_path)
img = img.convert("RGB") # Convert to JPEG for better compression
# Resize to max 1920x1080 while keeping aspect ratio
img.thumbnail((1920, 1080))
buffer = BytesIO()
img.save(buffer, format="JPEG", quality=40)
img_b64 = base64.b64encode(buffer.getvalue()).decode("utf-8")
base64_str = f"data:image/jpeg;base64,{img_b64}"

print("Reading backup HTML...")
with open(backup_path, "r", encoding="utf-8") as f:
    content = f.read()

# 3. Add the background image to CSS
bg_css = f"""
        body::before {{
            content: "";
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-image: url('{base64_str}');
            background-size: cover;
            background-position: center;
            opacity: 0.15; /* Optional: makes text readable */
            z-index: -1;
            pointer-events: none;
        }}
"""
content = content.replace("</style>", bg_css + "\n    </style>")

# 4. Fix graph-container height
target = '<div id="graph-container" class="relative w-full h-full max-w-[1280px] rounded-[2rem] border border-white/60 bg-white/40 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] overflow-hidden">'
replacement = '<div id="graph-container" class="relative w-full h-[calc(100vh-8rem)] min-h-[600px] max-w-[1280px] rounded-[2rem] border border-white/60 bg-white/40 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] overflow-hidden">'
content = content.replace(target, replacement)

# 5. Split q7 into q_prep and q_sum in autoNodes
old_nodes = """{ id: "q6", q: "q6", title: "מכונות טיורינג", icon: "cpu", desc: "המודל החישובי האולטימטיבי! סרט אינסופי עם ראש קורא/כותב. כל מה שמחשב מודרני יכול לעשות - מכונת טיורינג מסוגלת לעשות.", topics: ["אדריכלות המכונה", "תזת צ'רץ'-טיורינג", "שפות כריעות וניתנות למניה"], pos: { x: 45, y: 85 } },
            { id: "q7", q: "q_acc", title: "כריעות וסיבוכיות (P/NP)", icon: "infinity", desc: "קצה גבול היכולת האנושית - אילו בעיות מחשב לא יוכל לפתור לעולם? מה ההבדל בין בעיה שקל לפתור לבעיה שרק קל לבדוק את הפתרון שלה?", topics: ["בעיית העצירה", "רדוקציות", "מחלקות הסיבוכיות P ו-NP"], pos: { x: 20, y: 75 } },"""

new_nodes = """{ id: "q6", q: "q6", title: "מכונות טיורינג", icon: "cpu", desc: "המודל החישובי האולטימטיבי! סרט אינסופי עם ראש קורא/כותב. כל מה שמחשב מודרני יכול לעשות - מכונת טיורינג מסוגלת לעשות.", topics: ["אדריכלות המכונה", "תזת צ'רץ'-טיורינג", "שפות כריעות וניתנות למניה"], pos: { x: 45, y: 85 } },
            { id: "q_prep", q: "הכנה למבחן", title: "הכנה למבחן", icon: "pen-tool", desc: "תרגול מסכם, פתרון מבחנים משנים קודמות ואסטרטגיות פתרון.", topics: ["פתרון מבחנים"], pos: { x: 15, y: 70 }, color: "#fde047" },
            { id: "q_sum", q: "סיכום", title: "סיכום הקורס", icon: "award", desc: "חזרה על הנושאים המרכזיים בקורס, תמונת המצב המלאה של היררכיית חומסקי ומחלקות הסיבוכיות.", topics: ["סיכום והיררכיית חומסקי"], pos: { x: 15, y: 95 }, color: "#cbd5e1" },"""
content = content.replace(old_nodes, new_nodes)

# 6. Update connections for q_prep and q_sum
old_conns = """{ from: "q5", to: "q6", label: "R, L", curve: 30 },
            { from: "q6", to: "q7", label: "Halt", curve: 20 }"""
new_conns = """{ from: "q5", to: "q6", label: "R, L", curve: 30 },
            { from: "q6", to: "q_prep", label: "Exam", curve: 25, color: "#fde047" },
            { from: "q6", to: "q_sum", label: "Halt", curve: -25, color: "#cbd5e1" }"""
content = content.replace(old_conns, new_conns)

# 7. Update isAccept logic
content = content.replace("const isAccept = node.id === 'q7';", "const isAccept = node.id === 'q_sum' || node.id === 'q_prep';")

# 8. Update isAcceptEdge logic
content = content.replace("const isAcceptEdge = conn.to === 'q7';", "const isAcceptEdge = conn.to === 'q_sum' || conn.to === 'q_prep';")

# 9. Update nodeColor assignment
content = content.replace("const nodeColor = pastelColors[index % pastelColors.length];", "const nodeColor = node.color || pastelColors[index % pastelColors.length];")

# 10. Update path stroke assignment
old_stroke = """animPath.setAttribute("stroke", pastelColors[index % pastelColors.length]);"""
new_stroke = """if (conn.color) {
                    animPath.setAttribute("stroke", conn.color);
                    animPath.style.animation = "none";
                } else {
                    animPath.setAttribute("stroke", pastelColors[index % pastelColors.length]);
                }"""
content = content.replace(old_stroke, new_stroke)

# 11. Remove arrows completely
content = content.replace('startPath.setAttribute("marker-end", "url(#arrow)");', '')
content = content.replace('animPath.setAttribute("marker-end", isAcceptEdge ? "url(#arrow-accept)" : "url(#arrow)");', '')

# 12. Adjust font size for longer texts (e.g., הכנה למבחן)
old_span = """<span class="font-mono text-sm md:text-base font-bold ${isAccept ? 'text-emerald-600' : 'text-indigo-600'}">
                                ${node.q}
                            </span>"""
new_span = """<span class="font-mono font-bold ${isAccept ? 'text-emerald-600' : 'text-indigo-600'} ${node.q.length > 5 ? 'text-[11px] leading-[1.1] text-center px-1' : 'text-sm md:text-base'}">
                                ${node.q}
                            </span>"""
content = content.replace(old_span, new_span)

# 13. Fix border animation for custom colors
old_border = """<div class="absolute inset-0 rounded-full border-[3.5px] pointer-events-none flowing-border z-50" style="border-color: ${nodeColor};"></div>"""
new_border = """<div class="absolute inset-0 rounded-full border-[3.5px] pointer-events-none flowing-border z-50" style="border-color: ${nodeColor}; ${node.color ? 'animation: none;' : ''}"></div>"""
content = content.replace(old_border, new_border)

print("Writing to index.html...")
with open(html_path, "w", encoding="utf-8") as f:
    f.write(content)

print("HTML successfully generated and fixed!")
