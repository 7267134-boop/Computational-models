import re

with open("module_7_complexity.html", "r", encoding="utf-8") as f:
    content = f.read()

pattern = r"if\(typeof initSim([^\s]+) === 'function'\) initSim\1\(\); openSingleSim\((.*?)\)"
replacement = r"openSingleSim(\2); setTimeout(function(){ if(typeof initSim\1 === 'function') initSim\1(); }, 100);"

new_content = re.sub(pattern, replacement, content)

with open("module_7_complexity.html", "w", encoding="utf-8") as f:
    f.write(new_content)

print("Replacement complete.")
