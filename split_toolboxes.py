import os
import re
from bs4 import BeautifulSoup

dir_path = r"c:\Users\72671\Desktop\קורסי עבר\מודלים חישוביים\סיכום"

MAPPING = {
    "טריקים לבניית אוטומטים סופיים": "2_2",
    "טריקים לפתרון שאלות בביטויים רגולריים": "2_4",
    "המרה מביטוי רגולרי לאוטומט": "2_4",
    "שילוב שפות רגולריות ולא-רגולריות": "3_1",
    "בניית דקדוקים": "3_2",
    "פישוט דקדוקים ודו-משמעיות": "3_3",
    "בניית אוטומט מחסנית": "3_4",
    "למת הניפוח לשפות חסרות הקשר": "3_1",
    "המרה לצורת נורמל חומסקי": "3_3",
    "טיפ ללמת הניפוח ל-CFL": "3_1",
    "בניית מכונת טיורינג עם אלפבית מוגבל": "4_1",
    "בניית וריאציות של מכונות טיורינג": "4_2",
    "שאלות תיאורטיות על תזת צ'רץ'-טיורינג": "4_3",
    "כתיבת תיאור רמה גבוהה": "4_1",
    "שפות כריעות באוטומטים": "5_1",
    "שינויים בשיטת האלכסון": "5_3",
    "בניית רדוקציות מיפוי": "6_1",
    "תבנית לרדוקציית מיפוי": "6_1",
    "משפט רייס": "6_3",
    "כריעות במודלים שווי-ערך ל-LBA": "6_4",
    "הוכחת שייכות ל-P": "7_1",
    "מוודאים ושייכות ל-NP": "7_2",
    "הוכחות שייכות ל-NP": "7_2",
    "ניתוח מודלים מוגבלים": "7_4",
    "רדוקציות מ-3SAT": "7_3",
}

for i in range(1, 9):
    filename = f"module_{i}"
    for file in os.listdir(dir_path):
        if file.startswith(filename) and file.endswith('.html'):
            filepath = os.path.join(dir_path, file)
            with open(filepath, 'r', encoding='utf-8') as f:
                html_content = f.read()

            soup = BeautifulSoup(html_content, 'html.parser')
            
            # 1. Update Buttons to be h-10 (squares)
            for btn in soup.find_all('button'):
                classes = btn.get('class', [])
                if isinstance(classes, list) and 'w-10' in classes and 'h-10' not in classes:
                    classes.append('h-10')
                    btn['class'] = classes
            
            # 2. Extract tools from existing modal
            modal = soup.find('div', id='toolbox-modal')
            
            toolboxes_by_section = {}
            
            if modal:
                # Find the container of the tools
                tools_container = modal.find('div', class_=lambda c: c and 'flex-col' in c and 'gap-6' in c)
                if tools_container:
                    for tool_div in tools_container.find_all('div', class_=lambda c: c and 'bg-white' in c, recursive=False):
                        h4 = tool_div.find('h4')
                        if h4:
                            title = h4.text.strip()
                            section_id = None
                            for key, val in MAPPING.items():
                                if key in title:
                                    section_id = val
                                    break
                            
                            if not section_id:
                                section_id = f"{i}_1"
                            
                            if section_id not in toolboxes_by_section:
                                toolboxes_by_section[section_id] = []
                            
                            toolboxes_by_section[section_id].append(str(tool_div))
            
            if modal:
                # Make modal larger
                inner_modal = modal.find('div', class_=lambda c: c and 'md:w-[80vw]' in c)
                if inner_modal:
                    classes = inner_modal.get('class', [])
                    classes = [c.replace('w-[90vw]', 'w-[95vw]') for c in classes]
                    classes = [c.replace('md:w-[80vw]', 'md:w-[85vw]') for c in classes]
                    classes = [c.replace('h-[85vh]', 'h-[90vh]') for c in classes]
                    inner_modal['class'] = classes
                
                # Setup the data container
                data_container = soup.find('div', id='toolbox-data-container')
                if data_container:
                    data_container.decompose()
                
                data_html = '<div id="toolbox-data-container" class="hidden">\n'
                for sec_id, tools in toolboxes_by_section.items():
                    data_html += f'<div id="toolbox-data-{sec_id}">\n'
                    data_html += '\n'.join(tools)
                    data_html += '\n</div>\n'
                data_html += '</div>\n'
                
                modal.insert_after(BeautifulSoup(data_html, 'html.parser'))
                
                # Clear modal body and add target id
                tools_container = modal.find('div', class_=lambda c: c and 'flex-col' in c and 'gap-6' in c)
                if tools_container:
                    tools_container.clear()
                    tools_container['id'] = 'toolbox-modal-content'
            
            # 3. Update the 🛠️ buttons in the sidebar
            for btn in soup.find_all('button', title="ארגז כלים מרוכז"):
                prev_btn = btn.find_previous_sibling('button')
                if prev_btn and 'openModal' in prev_btn.get('onclick', ''):
                    match = re.search(r"openModal\('([^']+)'\)", prev_btn['onclick'])
                    if match:
                        section_id = match.group(1)
                        btn['onclick'] = f"openToolboxModal('{section_id}')"
            
            # 4. Update the JavaScript
            js_script = soup.find(lambda tag: tag.name == 'script' and tag.string and 'openToolboxModal' in tag.string)
            if js_script:
                new_js = '''
                function openToolboxModal(sectionId) {
                    const modal = document.getElementById('toolbox-modal');
                    const container = modal.querySelector('.bg-white');
                    const contentArea = document.getElementById('toolbox-modal-content');
                    const dataDiv = document.getElementById('toolbox-data-' + sectionId);
                    
                    if (dataDiv && dataDiv.innerHTML.trim() !== '') {
                        contentArea.innerHTML = dataDiv.innerHTML;
                    } else {
                        contentArea.innerHTML = `
                            <div class="flex flex-col items-center justify-center py-16 text-slate-400">
                                <svg class="h-16 w-16 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <p class="text-xl font-medium">אין ארגז כלים מיוחד ליחידה זו</p>
                                <p class="text-sm mt-2">טריקים ופרקטיקות מופיעים ביחידות רלוונטיות בלבד.</p>
                            </div>
                        `;
                    }

                    modal.classList.remove('hidden');
                    modal.style.display = 'flex';
                    
                    // Trigger reflow
                    void modal.offsetWidth;
                    
                    modal.classList.remove('opacity-0');
                    container.classList.remove('scale-95');
                    container.classList.add('scale-100');
                    if (window.MathJax && typeof MathJax.typesetPromise === 'function') { MathJax.typesetPromise([contentArea]).catch(e => console.log(e)); }
                }

                function closeToolboxModal() {
                    const modal = document.getElementById('toolbox-modal');
                    const container = modal.querySelector('.bg-white');
                    modal.classList.add('opacity-0');
                    container.classList.remove('scale-100');
                    container.classList.add('scale-95');
                    
                    setTimeout(() => {
                        modal.classList.add('hidden');
                        modal.style.display = 'none';
                    }, 300);
                }
                '''
                js_script.string = new_js
            
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(str(soup))
            print(f"Processed {file}")

print("Split operation complete!")
