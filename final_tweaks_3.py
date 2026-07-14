import os
import re

html_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "סיכום", "index.html")

with open(html_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Move q_prep and q_sum even more to the right (x: 28 instead of 22)
content = content.replace('pos: { x: 22, y: 65 }', 'pos: { x: 28, y: 65 }')
content = content.replace('pos: { x: 22, y: 82 }', 'pos: { x: 28, y: 82 }')

# 2. Remove floating animations from the nodes so they sit perfectly on the paths
node_container_regex = r"const floatClasses = \['float-slow', 'float-medium', 'float-fast'\];\s*const floatClass = floatClasses\[index % floatClasses\.length\];\s*nodeEl\.className = `node-container absolute flex flex-col items-center justify-center outline-none group cursor-pointer \$\{floatClass\}`;"
new_node_container = 'nodeEl.className = "node-container absolute flex flex-col items-center justify-center outline-none group cursor-pointer";'

content = re.sub(node_container_regex, new_node_container, content)

with open(html_path, "w", encoding="utf-8") as f:
    f.write(content)

print("Applied fix 3: Removed floating animation and centered the final nodes more to the right.")
