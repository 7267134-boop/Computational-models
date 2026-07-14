import os
import re

html_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "סיכום", "index.html")

print("Reading HTML file...")
with open(html_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Remove elements before Main Graph Area (Glass button, Hero Section, Nav Bar)
pattern_to_remove = r'<!-- Top Left Glass Button for Other Courses -->.*?<!-- Main Graph Area -->'
if re.search(pattern_to_remove, content, flags=re.DOTALL):
    content = re.sub(pattern_to_remove, '<!-- Main Graph Area -->', content, flags=re.DOTALL)
    print("Removed top navigation and extra UI elements.")
else:
    print("Could not find the UI elements to remove. Maybe they are already gone?")

# 2. Update <main> and <div id="graph-container">
main_pattern = r'<main class="[^"]+">\s*<!-- Graph Container -->\s*<div id="graph-container" class="[^"]+">'
main_replacement = '''<main class="relative w-full h-screen z-10 flex items-center justify-center">
        
        <!-- Graph Container -->
        <div id="graph-container" class="relative w-full h-full overflow-hidden">'''

if re.search(main_pattern, content, flags=re.DOTALL):
    content = re.sub(main_pattern, main_replacement, content, flags=re.DOTALL)
    print("Updated graph container to full screen without background.")
else:
    print("Could not find the exact graph container string to update.")

with open(html_path, "w", encoding="utf-8") as f:
    f.write(content)

print("Done! Refresh the HTML page to see the full screen automaton.")
