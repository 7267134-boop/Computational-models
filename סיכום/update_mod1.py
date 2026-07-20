import os
import re

dir_path = r'c:\Users\72671\Desktop\קורסי עבר\מודלים חישוביים\סיכום'
mod1_path = os.path.join(dir_path, 'module_1_foundations.html')
mod2_path = os.path.join(dir_path, 'module_2_automata.html')
q1_path = os.path.join(dir_path, 'questions_module_1.js')
q2_path = os.path.join(dir_path, 'questions_module_2.js')

with open(mod1_path, 'r', encoding='utf-8') as f:
    mod1 = f.read()

with open(mod2_path, 'r', encoding='utf-8') as f:
    mod2 = f.read()

# 1. Extract Modal HTML from mod2
modal_html_match = re.search(r'<!-- Modal Background and Container for American Questions -->(.*?)<!-- Application Scripts -->', mod2, re.DOTALL)
modal_html = modal_html_match.group(0)

# Replace in mod1
mod1 = re.sub(r'<!-- Questions Modal -->.*?<script>', modal_html + '\n    <script>', mod1, flags=re.DOTALL)

# 2. Extract Modal JS from mod2
# From `let currentSectionId = '';` to end of `prevQuestion() { ... }`
modal_js_match = re.search(r'(let currentSectionId = \'\';.*?function prevQuestion\(\) \{.*?\n        \})', mod2, re.DOTALL)
modal_js = modal_js_match.group(1)

# Replace Modal JS in mod1
mod1 = re.sub(r'// --- Modal Logic ---.*?function closeModal\(\) \{.*?\n        \}', '// --- Modal Logic ---\n        ' + modal_js, mod1, flags=re.DOTALL)

# 3. Update openModal calls in mod1
# <button onclick="openModal('1_1', '1.1 אלפבית, מחרוזות ושפות')" -> <button onclick="openModal('1_1')"
mod1 = re.sub(r'onclick="openModal\(\'(1_[1-3])\',\s*\'[^\']+\'\)"', r'onclick="openModal(\'\1\')"', mod1)

# 4. Integrate questionsData
# I'll create a python script that just writes the modified HTML back for now. Let's make sure step 1-3 work.

with open(mod1_path, 'w', encoding='utf-8') as f:
    f.write(mod1)

print("Updated module 1 modal logic to match module 2.")
