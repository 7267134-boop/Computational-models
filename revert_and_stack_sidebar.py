import os
import re
from bs4 import BeautifulSoup

dir_path = r"c:\Users\72671\Desktop\קורסי עבר\מודלים חישוביים\סיכום"

for i in range(1, 9):
    filename = f"module_{i}"
    for file in os.listdir(dir_path):
        if file.startswith(filename) and file.endswith('.html'):
            filepath = os.path.join(dir_path, file)
            with open(filepath, 'r', encoding='utf-8') as f:
                html_content = f.read()

            soup = BeautifulSoup(html_content, 'html.parser')
            
            sidebar_containers = soup.find_all('div', class_=lambda c: c and 'nav-group-title' in c)
            for sidebar_title in sidebar_containers:
                sidebar_container = sidebar_title.parent
                if not sidebar_container:
                    continue
                
                # Find the wrapper (currently 'flex flex-col mb-4')
                for wrapper in sidebar_container.find_all('div', class_=lambda c: c and 'flex-col' in c and 'mb-4' in c):
                    nav_btn = wrapper.find('button', class_=lambda c: c and 'nav-btn' in c)
                    if not nav_btn:
                        continue
                    
                    bottom_div = wrapper.find('div', class_=lambda c: c and 'flex h-10' in c)
                    if not bottom_div:
                        continue
                        
                    q_btn = bottom_div.find('button', onclick=lambda o: o and 'openModal' in o and 'openToolboxModal' not in o)
                    
                    if not q_btn:
                        continue
                        
                    # Extract section ID from q_btn
                    match = re.search(r"openModal\('([^']+)'\)", q_btn.get('onclick', ''))
                    section_id = match.group(1) if match else f"{i}_1"
                    
                    # Redesign wrapper
                    wrapper['class'] = ['flex', 'border', 'border-slate-300', 'rounded-xl', 'mb-3', 'overflow-hidden', 'shadow-sm', 'h-20', 'bg-white']
                    wrapper.clear() # removes all contents
                    
                    # 1. Re-add nav-btn
                    nav_btn_classes = [c for c in nav_btn.get('class', []) if c not in ['w-full']]
                    if 'flex-1' not in nav_btn_classes:
                        nav_btn_classes.append('flex-1')
                    nav_btn_classes.extend(['h-full', 'flex', 'items-center', 'justify-start', 'text-right', 'pr-4'])
                    nav_btn['class'] = nav_btn_classes
                    nav_btn['style'] = "border: 0 !important; border-radius: 0 !important;" # override existing borders/radius
                    wrapper.append(nav_btn)
                    
                    # 2. Separator
                    separator = soup.new_tag('div')
                    separator['class'] = "w-px bg-slate-200 shrink-0"
                    wrapper.append(separator)
                    
                    # 3. Left Container (Two stacked squares)
                    left_container = soup.new_tag('div')
                    left_container['class'] = "flex flex-col w-12 shrink-0" # 48px width
                    
                    # Top button (Question)
                    new_q_btn = soup.new_tag('button')
                    new_q_btn['class'] = "flex-1 flex items-center justify-center bg-slate-50 hover:bg-rose-50 text-rose-600 transition-colors border-b border-slate-200"
                    new_q_btn['onclick'] = f"openModal('{section_id}')"
                    new_q_btn['title'] = "תרגול שאלות"
                    span_q = soup.new_tag('span')
                    span_q['class'] = "font-bold text-xl"
                    span_q.string = "?"
                    new_q_btn.append(span_q)
                    
                    # Bottom button (Toolbox)
                    new_tb_btn = soup.new_tag('button')
                    new_tb_btn['class'] = "flex-1 flex items-center justify-center bg-slate-50 hover:bg-indigo-50 text-indigo-600 transition-colors"
                    new_tb_btn['onclick'] = f"openToolboxModal('{section_id}')"
                    new_tb_btn['title'] = "ארגז כלים"
                    span_tb = soup.new_tag('span')
                    span_tb['class'] = "font-bold text-xl"
                    span_tb.string = "🛠️"
                    new_tb_btn.append(span_tb)
                    
                    left_container.append(new_q_btn)
                    left_container.append(new_tb_btn)
                    
                    wrapper.append(left_container)

            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(str(soup))
            print(f"Processed {file}")

print("Layout update complete!")
