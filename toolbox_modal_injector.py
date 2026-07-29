import os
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
            
            # Find the unified toolbox container
            unified_toolbox = None
            for h2 in soup.find_all('h2'):
                if 'ארגז כלים מרוכז' in h2.text:
                    unified_toolbox = h2.find_parent('div', class_=lambda c: c and 'theory-box' in c)
                    if not unified_toolbox:
                        # Fallback: parent of parent
                        unified_toolbox = h2.find_parent('div').find_parent('div')
                    break
            
            if unified_toolbox:
                # Extract the inner tools container
                tools_container = unified_toolbox.find('div', class_=lambda c: c and 'flex-col' in c and 'gap-6' in c)
                
                if tools_container:
                    tools_html = tools_container.decode_contents()
                    
                    # Remove the old unified toolbox from DOM
                    unified_toolbox.decompose()
                    
                    # Create the new modal HTML
                    modal_html = f'''
                    <!-- Toolbox Modal -->
                    <div class="fixed inset-0 z-[100] bg-slate-900/80 backdrop-blur-sm hidden flex-col items-center justify-center p-4 transition-opacity opacity-0" id="toolbox-modal">
                        <div class="bg-white w-[90vw] md:w-[80vw] h-[85vh] rounded-2xl shadow-2xl flex flex-col relative overflow-hidden transform scale-95 transition-transform duration-300">
                            <!-- Modal Header -->
                            <div class="px-8 py-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between z-10">
                                <div class="flex items-center gap-4">
                                    <div class="bg-indigo-100 text-indigo-600 w-10 h-10 rounded-full flex items-center justify-center font-bold text-xl shadow-sm">🛠️</div>
                                    <div>
                                        <h2 class="text-3xl font-black text-slate-800 tracking-tight">ארגז כלים מרוכז למבחן</h2>
                                        <p class="text-slate-500 font-medium">ריכוז טריקים, פרקטיקות ושיטות עבודה</p>
                                    </div>
                                </div>
                                <button class="absolute top-4 left-4 p-2 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors z-20 text-slate-500 hover:text-slate-800 cursor-pointer" onclick="closeToolboxModal()">
                                    <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M6 18L18 6M6 6l12 12" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path></svg>
                                </button>
                            </div>
                            <!-- Modal Body -->
                            <div class="flex-1 overflow-y-auto p-8 bg-slate-50/50 dark-scroll relative">
                                <div class="max-w-4xl mx-auto pb-10 flex flex-col gap-6">
                                    {tools_html}
                                </div>
                            </div>
                        </div>
                    </div>
                    '''
                    
                    modal_soup = BeautifulSoup(modal_html, 'html.parser')
                    soup.body.append(modal_soup)
                    
                    # Inject JS if not already present
                    if 'function openToolboxModal()' not in str(soup):
                        js_html = '''
                        <script>
                        function openToolboxModal() {
                            const modal = document.getElementById('toolbox-modal');
                            const container = modal.querySelector('.bg-white');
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
                        </script>
                        '''
                        soup.body.append(BeautifulSoup(js_html, 'html.parser'))
                    
                    # Inject buttons into sidebar next to question buttons
                    for btn in soup.find_all('button', onclick=lambda t: t and 'openModal(' in t):
                        # Create the new toolbox button
                        tb_btn = soup.new_tag('button')
                        tb_btn['class'] = "bg-white hover:bg-slate-200 rounded-lg w-10 flex-shrink-0 flex items-center justify-center transition-colors text-indigo-600 font-bold text-xl shadow-sm border border-slate-300"
                        tb_btn['onclick'] = "openToolboxModal()"
                        tb_btn['title'] = "ארגז כלים מרוכז"
                        tb_btn.string = "🛠️"
                        
                        # Prevent duplicate injection
                        next_sibling = btn.find_next_sibling()
                        if next_sibling and 'openToolboxModal' in str(next_sibling.get('onclick', '')):
                            continue
                            
                        btn.insert_after(tb_btn)
                    
                    with open(filepath, 'w', encoding='utf-8') as f:
                        f.write(str(soup))
                    print(f"Migrated toolbox to modal in {file}")
                else:
                    print(f"Found unified toolbox header but no content container in {file}")
            else:
                print(f"No unified toolbox found in {file}")

print("All modals injected successfully!")
