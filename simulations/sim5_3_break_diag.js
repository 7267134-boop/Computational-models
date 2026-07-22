function initSim_sim5_3_break_diag() {
    const wrapperId = 'sim-wrapper-5-3-2';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    wrapper.innerHTML = `
        <div class="flex flex-col items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-200 w-full" dir="rtl">
            <h3 class="text-2xl font-black text-slate-800 mb-4 text-center">מתי האלכסון נשבר? שבירת הסימטריה</h3>
            <p class="text-slate-600 mb-6 text-center max-w-3xl">
                תלמידים רבים מתבלבלים ושואלים: "ומה אם D מקבלת קלט שונה, למשל מכונה $E$?"<br>
                בסימולציה זו נראה שמכונת האלכסון $D$ פועלת מצוין, ומובילה לפרדוקס <b>אך ורק</b> כשהיא מקבלת כקלט את עצמה.
            </p>

            <div class="flex flex-col w-full max-w-4xl bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-inner mb-6">
                <!-- Control -->
                <div class="bg-indigo-900 p-4 flex flex-col md:flex-row justify-between items-center text-white gap-4">
                    <div class="flex items-center gap-4">
                        <label class="text-sm font-bold">בחר קלט למכונה D:</label>
                        <div class="flex gap-2">
                            <button class="px-4 py-2 rounded font-bold bg-indigo-600 hover:bg-indigo-500 border border-indigo-400 transition-colors input-select-btn" data-input="D">קלט = ⟨ D ⟩</button>
                            <button class="px-4 py-2 rounded font-bold bg-slate-700 hover:bg-slate-600 border border-slate-500 transition-colors input-select-btn" data-input="E">קלט = ⟨ E ⟩</button>
                        </div>
                    </div>
                    <button id="btn-run-break" class="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded font-bold shadow-md transition-colors flex items-center gap-2">
                        <span>▶️</span> הפעל סימולציה
                    </button>
                </div>

                <div class="p-8 flex flex-col items-center relative overflow-hidden h-96 bg-slate-50">
                    <!-- Flow Diagram -->
                    
                    <div class="w-full max-w-3xl flex justify-between items-center h-full relative">
                        <!-- Input -->
                        <div id="brk-input" class="w-24 h-24 bg-yellow-400 border-4 border-yellow-500 rounded-full flex items-center justify-center font-black text-2xl text-yellow-900 z-20 shadow-lg transform transition-all duration-700">
                            ⟨ D ⟩
                        </div>
                        
                        <!-- Machine D wrapper -->
                        <div class="w-2/3 h-full border-4 border-dashed border-indigo-300 rounded-2xl flex items-center justify-center relative bg-indigo-50/50">
                            <div class="absolute -top-4 right-6 bg-indigo-100 text-indigo-800 px-3 py-1 rounded font-bold border border-indigo-200">מכונה D</div>
                            
                            <!-- Machine H -->
                            <div id="brk-h" class="w-40 h-32 bg-slate-800 rounded-xl flex flex-col items-center justify-center relative shadow-xl z-10 transition-all duration-300">
                                <span class="text-emerald-400 font-black text-3xl">H</span>
                                <span class="text-slate-400 text-xs mt-2">Decider</span>
                                
                                <div id="brk-h-input" class="absolute -top-6 bg-white px-2 py-1 rounded border border-slate-300 text-sm font-bold opacity-0 transition-opacity">
                                    ?
                                </div>
                            </div>
                            
                            <!-- Inverter -->
                            <div id="brk-inverter" class="absolute left-6 top-1/2 transform -translate-y-1/2 w-16 h-16 bg-rose-500 rounded-full flex flex-col items-center justify-center shadow-lg text-white font-bold opacity-0 transition-all duration-500">
                                <span class="text-xl">NOT</span>
                            </div>
                        </div>
                    </div>
                    
                    <!-- SVG Path for arrows -->
                    <svg class="absolute inset-0 w-full h-full pointer-events-none z-0">
                        <!-- Path from Input to H -->
                        <path id="path-to-h" d="M 120 192 L 350 192" stroke="#94a3b8" stroke-width="4" stroke-dasharray="5,5" fill="none" class="opacity-0 transition-opacity"/>
                        <!-- Path from H to Inverter -->
                        <path id="path-to-inv" d="M 510 192 L 650 192" stroke="#94a3b8" stroke-width="4" stroke-dasharray="5,5" fill="none" class="opacity-0 transition-opacity"/>
                    </svg>
                </div>
            </div>

            <div id="brk-feedback" class="p-6 rounded-2xl text-xl font-bold transition-all duration-500 text-center w-full max-w-4xl bg-slate-100 text-slate-500 border border-slate-200">
                בחר קלט ולחץ על "הפעל סימולציה".
            </div>
        </div>
    `;

    if (window.MathJax) {
        MathJax.typesetPromise([wrapper]).catch(console.error);
    }

    let currentInput = 'D';
    let isRunning = false;

    // Handle button selections
    const selectBtns = document.querySelectorAll('.input-select-btn');
    selectBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            if(isRunning) return;
            selectBtns.forEach(b => {
                b.classList.replace('bg-indigo-600', 'bg-slate-700');
                b.classList.replace('border-indigo-400', 'border-slate-500');
                b.classList.remove('hover:bg-indigo-500');
                b.classList.add('hover:bg-slate-600');
            });
            const target = e.target;
            target.classList.replace('bg-slate-700', 'bg-indigo-600');
            target.classList.replace('border-slate-500', 'border-indigo-400');
            target.classList.remove('hover:bg-slate-600');
            target.classList.add('hover:bg-indigo-500');
            
            currentInput = target.getAttribute('data-input');
            document.getElementById('brk-input').innerText = `⟨ ${currentInput} ⟩`;
            
            if(currentInput === 'E') {
                document.getElementById('brk-input').classList.replace('bg-yellow-400', 'bg-cyan-400');
                document.getElementById('brk-input').classList.replace('border-yellow-500', 'border-cyan-500');
                document.getElementById('brk-input').classList.replace('text-yellow-900', 'text-cyan-900');
            } else {
                document.getElementById('brk-input').classList.replace('bg-cyan-400', 'bg-yellow-400');
                document.getElementById('brk-input').classList.replace('border-cyan-500', 'border-yellow-500');
                document.getElementById('brk-input').classList.replace('text-cyan-900', 'text-yellow-900');
            }
        });
    });

    async function runSimulation() {
        if(isRunning) return;
        isRunning = true;
        
        const btn = document.getElementById('btn-run-break');
        btn.innerHTML = '<span>⏳</span> מריץ...';
        btn.classList.replace('bg-emerald-500', 'bg-slate-400');
        
        const inputEl = document.getElementById('brk-input');
        const hInput = document.getElementById('brk-h-input');
        const inverter = document.getElementById('brk-inverter');
        const feedback = document.getElementById('brk-feedback');
        
        // Reset positions
        inputEl.style.transform = 'translateX(0)';
        inputEl.style.opacity = '1';
        hInput.style.opacity = '0';
        inverter.style.opacity = '0';
        inverter.innerText = 'NOT';
        
        feedback.className = 'p-6 rounded-2xl text-xl font-bold transition-all duration-500 text-center w-full max-w-4xl bg-slate-100 text-slate-500 border border-slate-200';
        feedback.innerText = `מריץ את D על הקלט ⟨ ${currentInput} ⟩...`;
        
        await new Promise(r => setTimeout(r, 1000));
        
        // Move input to H
        // Because of the flex layout, the input is physically on the right (RTL).
        // Let's just move it via translation.
        inputEl.style.transform = 'translateX(-150px) scale(0.6)';
        
        await new Promise(r => setTimeout(r, 1000));
        
        inputEl.style.opacity = '0';
        hInput.innerText = `⟨ ${currentInput}, ${currentInput} ⟩`;
        hInput.style.opacity = '1';
        
        feedback.innerHTML = `המכונה D משכפלת את הקלט ושואלת את H: "האם המכונה ${currentInput} מקבלת את הקלט ⟨ ${currentInput} ⟩?"`;
        
        await new Promise(r => setTimeout(r, 2000));
        
        // H answers Accept
        document.getElementById('brk-h').classList.add('ring-4', 'ring-emerald-400');
        hInput.innerText = "Accept";
        hInput.classList.add('bg-emerald-100', 'text-emerald-700');
        
        feedback.innerHTML = `נניח ש-H החזירה <b>Accept</b> (כלומר המכונה ${currentInput} מקבלת את ⟨ ${currentInput} ⟩).`;
        
        await new Promise(r => setTimeout(r, 2000));
        
        // Inverter gets it
        inverter.style.opacity = '1';
        hInput.style.opacity = '0';
        
        await new Promise(r => setTimeout(r, 1000));
        
        inverter.innerText = 'Reject';
        inverter.classList.replace('bg-rose-500', 'bg-red-600');
        
        if (currentInput === 'D') {
            feedback.innerHTML = `<span class="text-2xl">💥 פרדוקס! 💥</span><br><br>
            המכונה D עצמה דוחה. אבל H אמר ש-D מקבלת!<br>
            סתירה! H טעתה.`;
            feedback.className = 'p-6 rounded-2xl text-xl font-bold transition-all duration-500 text-center w-full max-w-4xl bg-rose-100 text-rose-900 border-4 border-rose-500 shadow-2xl';
        } else {
            feedback.innerHTML = `<span class="text-2xl">✅ הכל תקין, אין פרדוקס!</span><br><br>
            המכונה D דוחה. H אמר שמכונה <b>אחרת</b> (E) מקבלת!<br>
            <b>אין סתירה!</b> מכונה E יכולה לקבל, בעוד מכונה D דוחה. אלו שתי מכונות שונות! הסימטריה נשברה ולכן האלכסון עובד רק על ⟨ D ⟩.`;
            feedback.className = 'p-6 rounded-2xl text-xl font-bold transition-all duration-500 text-center w-full max-w-4xl bg-emerald-50 text-emerald-900 border-4 border-emerald-400 shadow-lg';
        }
        
        setTimeout(() => {
            isRunning = false;
            btn.innerHTML = '<span>▶️</span> הפעל שוב';
            btn.classList.replace('bg-slate-400', 'bg-emerald-500');
            document.getElementById('brk-h').classList.remove('ring-4', 'ring-emerald-400');
            hInput.classList.remove('bg-emerald-100', 'text-emerald-700');
            inverter.classList.replace('bg-red-600', 'bg-rose-500');
        }, 1000);
    }

    document.getElementById('btn-run-break').addEventListener('click', runSimulation);
}
