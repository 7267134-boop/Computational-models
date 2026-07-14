import os

html_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "סיכום", "index.html")

with open(html_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Remove glow-ambient
content = content.replace('<div class="pointer-events-none absolute inset-0 glow-ambient z-0"></div>\n', '')
content = content.replace('<div class="pointer-events-none absolute inset-0 glow-ambient z-0"></div>', '')

# 2. Make graph-container transparent (remove border, bg, backdrop-blur, shadow)
target_container = 'class="relative w-11/12 max-w-6xl mx-auto h-[calc(100vh-8rem)] min-h-[550px] rounded-[2rem] border border-white/60 bg-white/40 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] overflow-hidden"'
new_container = 'class="relative w-11/12 max-w-6xl mx-auto h-[calc(100vh-8rem)] min-h-[550px] overflow-hidden"'
content = content.replace(target_container, new_container)

# 3. Move q_sum slightly up to prevent overflow
content = content.replace('pos: { x: 15, y: 95 }', 'pos: { x: 15, y: 88 }')
content = content.replace('pos: { x: 15, y: 90 }', 'pos: { x: 15, y: 88 }')

with open(html_path, "w", encoding="utf-8") as f:
    f.write(content)

print("Applied final tweaks: removed glow, made container transparent, adjusted q_sum position.")
