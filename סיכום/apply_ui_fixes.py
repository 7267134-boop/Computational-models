import os
import glob
import re

def update_modules():
    dir_path = r'c:\Users\72671\Desktop\קורסי עבר\מודלים חישוביים\סיכום'
    html_files = glob.glob(os.path.join(dir_path, 'module_*.html'))
    
    top_sidebar_insert = """            <a href="index.html" class="flex items-center gap-2 px-4 py-2 mb-6 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors border border-slate-700 w-full justify-center font-bold text-sm">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clip-rule="evenodd" />
                </svg>
                <span>בחזרה לתפריט הראשי</span>
            </a>"""

    for file in html_files:
        with open(file, 'r', encoding='utf-8') as f:
            content = f.read()
            
        # 1. Add "Back to main menu" button
        if "בחזרה לתפריט הראשי" not in content:
            # We look for the subtitle to insert the button right after it.
            pattern_top = r'(<p class="text-sm text-slate-400 mb-8 font-medium">למידה אינטראקטיבית</p>)'
            content = re.sub(pattern_top, r'\1\n' + top_sidebar_insert, content)

        # 2. Update bottom sidebar buttons
        sidebar_nav_pattern = r'<div class="mt-10 space-y-2">\s*(<a href="([^"]+)"[^>]*>(.*?)</a>)\s*(?:(<a href="([^"]+)"[^>]*>(.*?)</a>)\s*)?</div>'
        
        def repl_sidebar(m):
            prev_href = m.group(2)
            prev_text = m.group(3).strip()
            
            next_href = m.group(5) if m.group(4) else None
            next_text = m.group(6).strip() if m.group(6) else None
            
            res = '<div class="mt-10 space-y-3">\n'
            
            def make_btn(href, text):
                if "חזור" in text or "קודם" in text:
                    text = text.replace("חזור למודול", "חזרה לחלק").replace(" (", ": ").replace(")", "")
                    return f'                <a href="{href}" class="px-4 py-2 rounded-lg bg-slate-200 text-slate-700 font-bold hover:bg-slate-300 transition-colors shadow-sm flex items-center gap-2 text-sm justify-center w-full"><svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 rotate-180" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clip-rule="evenodd" /></svg><span>{text}</span></a>\n'
                else:
                    text = text.replace("המשך למודול", "המשך לחלק").replace(" (", ": ").replace(")", "")
                    return f'                <a href="{href}" class="px-4 py-2 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors shadow-sm flex items-center gap-2 text-sm justify-center w-full"><span>{text}</span><svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clip-rule="evenodd" /></svg></a>\n'

            if next_href is None:
                res += make_btn(prev_href, prev_text)
            else:
                res += make_btn(prev_href, prev_text)
                res += make_btn(next_href, next_text)
                
            res += '            </div>'
            return res
            
        content = re.sub(sidebar_nav_pattern, repl_sidebar, content)

        # 3. Update the inner Prev/Next buttons (like in module 6)
        # Prev button regex (find anything with הקודם and replace its class)
        # Handle cases where there might be only one button, but here we expect both in a container
        inner_buttons_pattern = r'<div class="mt-16 flex justify-between items-center pt-8 border-t[^>]*>.*?<button onclick="([^"]+)"[^>]*>.*?<span>הקודם</span>.*?</button>\s*<button onclick="([^"]+)"[^>]*>.*?<span>הבא</span>.*?</button>\s*</div>'
        
        def repl_inner_btns(m):
            prev_onclick = m.group(1)
            next_onclick = m.group(2)
            
            return f'''<div class="mt-16 flex justify-between items-center pt-8 border-t border-slate-200">
                    <button onclick="{prev_onclick}" class="px-6 py-2 rounded-xl bg-slate-200 text-slate-700 font-bold hover:bg-slate-300 transition-colors shadow-sm flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 rotate-180" viewBox="0 0 20 20" fill="currentColor">
                            <path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clip-rule="evenodd" />
                        </svg>
                        <span>הקודם</span>
                    </button>
                    <button onclick="{next_onclick}" class="px-6 py-2 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors shadow-sm flex items-center gap-2">
                        <span>הבא</span>
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clip-rule="evenodd" />
                        </svg>
                    </button>
                </div>'''
                
        content = re.sub(inner_buttons_pattern, repl_inner_btns, content, flags=re.DOTALL)
        
        with open(file, 'w', encoding='utf-8') as f:
            f.write(content)
            
    print("Done applying UI fixes.")

if __name__ == '__main__':
    update_modules()
