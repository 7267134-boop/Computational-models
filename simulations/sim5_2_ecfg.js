function initSim_sim5_2_ecfg() {
    const wrapperId = 'sim-wrapper-5-2-2';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    wrapper.innerHTML = `
        <div class="flex flex-col items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-200 w-full" dir="rtl">
            <h3 class="text-2xl font-black text-slate-800 mb-4 text-center">הכרעת ריקנות בדקדוקים ($E_{CFG}$) - אלגוריתם סימון</h3>
            <p class="text-slate-600 mb-6 text-center max-w-3xl">
                כדי להכריע אם שפה של דקדוק היא ריקה, נשתמש באלגוריתם <b>Bottom-Up</b> (מלמטה למעלה).<br>
                נתחיל בלסמן את כל האותיות הסופיות (Terminals). לאחר מכן, נסמן כל משתנה שיש לו כלל גזירה שבו כל הצד הימני כבר מסומן.<br>
                אם נצליח לסמן את משתנה ההתחלה $S$, השפה <b>אינה ריקה</b>!
            </p>

            <div class="flex flex-col md:flex-row gap-8 w-full max-w-4xl justify-center items-start mb-6">
                <!-- Grammar Rules -->
                <div class="bg-slate-50 border border-slate-200 rounded-xl p-6 w-full md:w-1/2 shadow-inner">
                    <h4 class="font-bold text-slate-800 mb-4 text-lg border-b pb-2">כללי הגזירה (Grammar)</h4>
                    <ul class="space-y-3 font-mono text-lg text-left" dir="ltr" id="ecfg-rules">
                        <li class="flex items-center gap-2 p-2 rounded transition-colors" data-rule="S">
                            <span class="font-bold text-slate-700 w-8">S</span> 
                            <span class="text-slate-400">→</span> 
                            <span class="text-indigo-600">A B</span>
                        </li>
                        <li class="flex items-center gap-2 p-2 rounded transition-colors" data-rule="A">
                            <span class="font-bold text-slate-700 w-8">A</span> 
                            <span class="text-slate-400">→</span> 
                            <span class="text-indigo-600">C D</span> | <span class="text-emerald-600 font-bold">a</span>
                        </li>
                        <li class="flex items-center gap-2 p-2 rounded transition-colors" data-rule="B">
                            <span class="font-bold text-slate-700 w-8">B</span> 
                            <span class="text-slate-400">→</span> 
                            <span class="text-emerald-600 font-bold">b</span>
                        </li>
                        <li class="flex items-center gap-2 p-2 rounded transition-colors" data-rule="C">
                            <span class="font-bold text-slate-700 w-8">C</span> 
                            <span class="text-slate-400">→</span> 
                            <span class="text-indigo-600">D D</span>
                        </li>
                        <li class="flex items-center gap-2 p-2 rounded transition-colors" data-rule="D">
                            <span class="font-bold text-slate-700 w-8">D</span> 
                            <span class="text-slate-400">→</span> 
                            <span class="text-slate-400 italic">ε (לא מוגדר כאן)</span>
                        </li>
                    </ul>
                </div>

                <!-- Marked Variables Pool -->
                <div class="bg-blue-50 border border-blue-200 rounded-xl p-6 w-full md:w-1/2 shadow-sm flex flex-col h-full">
                    <h4 class="font-bold text-blue-900 mb-4 text-lg border-b border-blue-200 pb-2">משתנים מסומנים (מייצרים מילה)</h4>
                    
                    <div class="flex-1 flex flex-wrap gap-4 content-start" id="ecfg-marked-pool">
                        <!-- Terminals are marked initially -->
                        <div class="w-12 h-12 rounded-full bg-emerald-500 text-white font-bold text-xl flex items-center justify-center shadow-md transform transition-all duration-500 scale-0 opacity-0" id="mark-a">a</div>
                        <div class="w-12 h-12 rounded-full bg-emerald-500 text-white font-bold text-xl flex items-center justify-center shadow-md transform transition-all duration-500 scale-0 opacity-0" id="mark-b">b</div>
                        
                        <!-- Non-terminals -->
                        <div class="w-12 h-12 rounded-lg bg-indigo-500 text-white font-bold text-xl flex items-center justify-center shadow-md transform transition-all duration-500 scale-0 opacity-0" id="mark-A">A</div>
                        <div class="w-12 h-12 rounded-lg bg-indigo-500 text-white font-bold text-xl flex items-center justify-center shadow-md transform transition-all duration-500 scale-0 opacity-0" id="mark-B">B</div>
                        <div class="w-12 h-12 rounded-lg bg-indigo-500 text-white font-bold text-xl flex items-center justify-center shadow-md transform transition-all duration-500 scale-0 opacity-0" id="mark-C">C</div>
                        <div class="w-16 h-16 rounded-lg bg-amber-500 text-white font-black text-3xl flex items-center justify-center shadow-lg transform transition-all duration-500 scale-0 opacity-0 border-4 border-amber-200" id="mark-S">S</div>
                    </div>
                </div>
            </div>
            
            <div class="flex gap-4 mb-6">
                <button id="btn-step-ecfg" class="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-md transition-transform hover:scale-105">
                    צעד הבא באלגוריתם
                </button>
                <button id="btn-reset-ecfg" class="px-4 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl font-bold shadow-sm transition-colors">
                    איפוס
                </button>
            </div>
            
            <div id="ecfg-feedback" class="p-4 rounded-xl text-lg font-bold transition-all duration-300 text-center w-full max-w-4xl bg-slate-100 text-slate-500 border border-slate-200">
                לחץ על "צעד הבא" כדי להתחיל בסריקה
            </div>
        </div>
    `;

    if (window.MathJax) {
        MathJax.typesetPromise([wrapper]).catch(console.error);
    }

    let step = 0;
    const btnStep = document.getElementById('btn-step-ecfg');
    const btnReset = document.getElementById('btn-reset-ecfg');
    const feedback = document.getElementById('ecfg-feedback');

    function highlightRule(varName, isGood) {
        const rules = document.querySelectorAll('#ecfg-rules li');
        rules.forEach(r => {
            r.classList.remove('bg-emerald-100', 'bg-rose-100');
            if (r.dataset.rule === varName) {
                r.classList.add(isGood ? 'bg-emerald-100' : 'bg-rose-100');
            }
        });
    }

    function showMark(id) {
        const el = document.getElementById('mark-' + id);
        if (el) {
            el.classList.remove('scale-0', 'opacity-0');
            el.classList.add('scale-100', 'opacity-100');
        }
    }

    function reset() {
        step = 0;
        document.querySelectorAll('#ecfg-marked-pool > div').forEach(el => {
            el.classList.remove('scale-100', 'opacity-100', 'ring-4', 'ring-emerald-400');
            el.classList.add('scale-0', 'opacity-0');
        });
        document.querySelectorAll('#ecfg-rules li').forEach(r => {
            r.classList.remove('bg-emerald-100', 'bg-rose-100');
        });
        feedback.className = 'p-4 rounded-xl text-lg font-bold transition-all duration-300 text-center w-full max-w-4xl bg-slate-100 text-slate-500 border border-slate-200';
        feedback.innerText = 'לחץ על "צעד הבא" כדי להתחיל בסריקה';
        btnStep.disabled = false;
        btnStep.classList.replace('bg-slate-400', 'bg-blue-600');
    }

    function nextStep() {
        if (step === 0) {
            // Step 1: Mark terminals
            showMark('a');
            showMark('b');
            feedback.innerText = 'צעד 1: מסמנים את כל האותיות הסופיות (Terminals).';
            feedback.className = 'p-4 rounded-xl text-lg font-bold transition-all duration-300 text-center w-full max-w-4xl bg-emerald-50 text-emerald-800 border border-emerald-200';
        } 
        else if (step === 1) {
            // Step 2: Mark A and B
            highlightRule('A', true);
            showMark('A');
            feedback.innerHTML = 'סורקים כללים: מצאנו <code class="font-mono bg-white px-2 rounded">A → a</code>. מכיוון ש-a מסומן, נסמן את <b>A</b>.';
        }
        else if (step === 2) {
            highlightRule('B', true);
            showMark('B');
            feedback.innerHTML = 'סורקים כללים: מצאנו <code class="font-mono bg-white px-2 rounded">B → b</code>. מכיוון ש-b מסומן, נסמן את <b>B</b>.';
        }
        else if (step === 3) {
            highlightRule('C', false);
            feedback.innerHTML = 'סורקים כללים: הכלל <code class="font-mono bg-white px-2 rounded">C → D D</code> אינו מאפשר סימון של C, כי D טרם סומן (ואין לו כללי גזירה שמייצרים מילה סופית).';
        }
        else if (step === 4) {
            highlightRule('S', true);
            showMark('S');
            // Give S a glowing effect
            document.getElementById('mark-S').classList.add('ring-4', 'ring-emerald-400', 'animate-pulse');
            feedback.innerHTML = 'סורקים כללים: מצאנו <code class="font-mono bg-white px-2 rounded">S → A B</code>. מכיוון שגם A וגם B כבר מסומנים, נסמן את הסטארט <b>S</b>!';
        }
        else if (step === 5) {
            btnStep.disabled = true;
            btnStep.classList.replace('bg-blue-600', 'bg-slate-400');
            feedback.innerHTML = '<b>האלגוריתם הסתיים!</b><br>מכיוון שהצלחנו לסמן את $S$, המשמעות היא שממשתנה ההתחלה ניתן לגזור לפחות מחרוזת חוקית אחת.<br>מסקנה: <b>השפה אינה ריקה ($L(G) \\neq \\emptyset$)</b>.';
            feedback.className = 'p-4 rounded-xl text-lg font-bold transition-all duration-300 text-center w-full max-w-4xl bg-blue-100 text-blue-900 border border-blue-300 shadow-md scale-105';
        }
        
        step++;
    }

    btnStep.addEventListener('click', nextStep);
    btnReset.addEventListener('click', reset);

}
