import glob
import subprocess
import re

print("=== Checking Module 5 JS files syntax ===")
js_files = glob.glob('simulations/sim5_*.js') + ['questions_module_5.js']
for f in js_files:
    res = subprocess.run(['node', '-c', f], capture_output=True, text=True, shell=True)
    if res.returncode != 0:
        print(f"SYNTAX ERROR in {f}:\n{res.stderr}\n")
    else:
        print(f"OK JS: {f}")

print("\n=== Checking module_5_decidability.html HTML tags ===")
with open('module_5_decidability.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Let's check div balances and unclosed script tags, comments, etc.
div_open = len(re.findall(r'<div\b', html, re.IGNORECASE))
div_close = len(re.findall(r'</div>', html, re.IGNORECASE))
print(f"div open: {div_open}, div close: {div_close}, diff: {div_open - div_close}")

script_open = len(re.findall(r'<script\b', html, re.IGNORECASE))
script_close = len(re.findall(r'</script>', html, re.IGNORECASE))
print(f"script open: {script_open}, script close: {script_close}, diff: {script_open - script_close}")

# Check inline script tags syntax in module_5_decidability.html
inline_scripts = re.findall(r'<script\b[^>]*>(.*?)</script>', html, re.DOTALL | re.IGNORECASE)
print(f"Found {len(inline_scripts)} inline script tags")
for idx, s in enumerate(inline_scripts):
    if s.strip():
        with open(f'_temp_inline_{idx}.js', 'w', encoding='utf-8') as tmp:
            tmp.write(s)
        res = subprocess.run(['node', '-c', f'_temp_inline_{idx}.js'], capture_output=True, text=True, shell=True)
        if res.returncode != 0:
            print(f"SYNTAX ERROR in inline script #{idx}:\n{res.stderr}\n")
        else:
            print(f"OK inline script #{idx}")
