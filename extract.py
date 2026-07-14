import os
import re

html_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "סיכום", "index.html")

print("Reading HTML file...")
with open(html_path, "r", encoding="utf-8") as f:
    content = f.read()

# Extract script content
match = re.search(r'<script>(.*?)</script>', content, flags=re.DOTALL)
if match:
    with open(os.path.join(os.path.dirname(html_path), "script.js"), "w", encoding="utf-8") as f:
        f.write(match.group(1))
    print("Extracted JS to script.js")
else:
    print("Could not find script block")
