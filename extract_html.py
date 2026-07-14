import os
import re

html_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "סיכום", "index.html")
b64_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bg_base64.txt")

print("Reading HTML file...")
with open(html_path, "r", encoding="utf-8") as f:
    content = f.read()

# Find the base64 string
match = re.search(r"url\('data:image/[a-zA-Z0-9]+;base64,([^']+)'\)", content)
if match:
    b64_str = match.group(1)
    print("Found base64 string. Saving to bg_base64.txt...")
    with open(b64_path, "w", encoding="utf-8") as f:
        f.write(b64_str)
    
    # Replace with placeholder
    new_content = content.replace(b64_str, "__BASE64_PLACEHOLDER__")
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(new_content)
    print("Successfully extracted base64 image! index.html is now small and can be edited.")
else:
    print("Base64 image not found in index.html.")
