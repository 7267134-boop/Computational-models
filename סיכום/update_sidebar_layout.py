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
                
                for wrapper in sidebar_container.find_all('div', class_=lambda c: c and 'flex' in c and 'gap-2' in c and 'items-stretch' in c):
                    nav_btn = wrapper.find('button', class_=lambda c: c and 'nav-btn' in c)
                    if not nav_btn:
                        continue
                    
                    q_btn = wrapper.find('button', onclick=lambda o: o and 'openModal' in o and 'openToolboxModal' not in o)
                    tb_btn = wrapper.find('button', onclick=lambda o: o and 'openToolboxModal' in o)
                    
                    if not q_btn:
                        continue
                    
                    wrapper['class'] = ['flex', 'flex-col', 'mb-4', 'mt-4']
                    
                    # Ensure nav-btn doesn't have bottom borders or radiuses
                    nav_btn['style'] = "border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important; border-bottom: 0 !important;"
                    nav_classes = [c for c in nav_btn.get('class', []) if c != 'flex-1']
                    if 'w-full' not in nav_classes:
                        nav_classes.append('w-full')
                    nav_btn['class'] = nav_classes
                    
                    # Create bottom container
                    bottom_div = soup.new_tag('div')
                    bottom_div['class'] = "flex h-10 w-full"
                    
                    # Extract buttons
                    q_btn.extract()
                    if tb_btn:
                        tb_btn.extract()
                    
                    q_btn.string = "❓ תרגול שאלות"
                    if tb_btn:
                        tb_btn.string = "🛠️ ארגז כלים"
                    
                    if tb_btn:
                        q_btn['class'] = "flex-1 bg-slate-50 hover:bg-rose-50 transition-colors text-rose-600 font-bold text-sm border border-slate-300 border-t-0 flex items-center justify-center cursor-pointer shadow-sm"
                        q_btn['style'] = "border-bottom-right-radius: 0.5rem; border-bottom-left-radius: 0;"
                        
                        tb_btn['class'] = "flex-1 bg-slate-50 hover:bg-indigo-50 transition-colors text-indigo-600 font-bold text-sm border border-slate-300 border-t-0 border-r-0 flex items-center justify-center cursor-pointer shadow-sm"
                        tb_btn['style'] = "border-bottom-left-radius: 0.5rem; border-bottom-right-radius: 0;"
                        
                        bottom_div.append(q_btn)
                        bottom_div.append(tb_btn)
                    else:
                        q_btn['class'] = "flex-1 bg-slate-50 hover:bg-rose-50 transition-colors text-rose-600 font-bold text-sm border border-slate-300 border-t-0 flex items-center justify-center cursor-pointer shadow-sm"
                        q_btn['style'] = "border-bottom-right-radius: 0.5rem; border-bottom-left-radius: 0.5rem;"
                        bottom_div.append(q_btn)
                    
                    wrapper.append(bottom_div)

            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(str(soup))
            print(f"Processed {file}")

print("Layout update complete!")
