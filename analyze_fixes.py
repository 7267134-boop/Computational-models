import glob
import os
import ast

d = r"c:\Users\72671\Desktop\קורסי עבר\מודלים חישוביים"
scripts = sorted(glob.glob(os.path.join(d, "fix*.py"))) + sorted(glob.glob(os.path.join(d, "final_fix*.py"))) + sorted(glob.glob(os.path.join(d, "edit*.py")))

print("Found scripts:", [os.path.basename(s) for s in scripts])

for script in scripts:
    with open(script, 'r', encoding='utf-8') as f:
        content = f.read()
        print(f"\n--- {os.path.basename(script)} ---")
        # Extract replace() calls or just print the first 100 chars of string literals
        for node in ast.walk(ast.parse(content)):
            if isinstance(node, ast.Assign) and isinstance(node.value, ast.Constant) and isinstance(node.value.value, str):
                val = node.value.value.strip()
                if len(val) > 20:
                    print(f"STRING: {val[:100]}...")
