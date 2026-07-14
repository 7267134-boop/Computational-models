import os
import re

html_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "סיכום", "index.html")

print("Reading HTML file...")
with open(html_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Remove the checkered background (body::before)
print("Removing background image...")
content = re.sub(r'body::before\s*\{[^}]*background-image:[^}]*\}', '', content, flags=re.DOTALL)

# 2. Remove the arrows
print("Removing arrows...")
content = re.sub(r'animPath\.setAttribute\("marker-end", "url\(#arrow\)"\);\s*', '', content)
content = re.sub(r'<defs>\s*<marker id="arrow".*?</marker>\s*</defs>', '', content, flags=re.DOTALL)

# 3. Fix the circleHTML missing closing div
print("Fixing node layout...")
bad_html = """<span class="font-mono font-bold ${fontSizeClass} ${isAccept ? 'text-emerald-600' : 'text-indigo-600'}">
                                ${node.q}
                            </span>"""
good_html = """<span class="font-mono font-bold ${fontSizeClass} ${isAccept ? 'text-emerald-600' : 'text-indigo-600'}">
                                ${node.q}
                            </span>
                        </div>"""

if bad_html in content and good_html not in content:
    content = content.replace(bad_html, good_html)

# Let's also make sure to remove any remaining marker-end references just in case
content = re.sub(r'marker-end="url\(#arrow\)"', '', content)

with open(html_path, "w", encoding="utf-8") as f:
    f.write(content)

print("Done! Removed checkered background, removed arrows, and fixed node layout.")
