import os

html_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "index.html")

print("Reading HTML file...")
with open(html_path, "r", encoding="utf-8") as f:
    content = f.read()

target = '<div id="graph-container" class="relative w-full h-full max-w-[1280px] rounded-[2rem] border border-white/60 bg-white/40 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] overflow-hidden">'
replacement = '<div id="graph-container" class="relative w-full h-[calc(100vh-8rem)] min-h-[600px] max-w-[1280px] rounded-[2rem] border border-white/60 bg-white/40 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] overflow-hidden">'

if target in content:
    print("Found target, replacing...")
    content = content.replace(target, replacement)
    
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(content)
    print("Successfully fixed graph-container height!")
else:
    print("Could not find target string in index.html.")
