function initSim_sim5_2_eq_cfg() {
    const wrapperId = 'sim-wrapper-5-2-3';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    wrapper.innerHTML = `
        <div class="flex flex-col items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-200 w-full" dir="rtl">
            <h3 class="text-2xl font-black text-slate-800 mb-4 text-center">הפרש סימטרי ב-CFG: קריסת המחסניות</h3>
            <p class="text-slate-600 mb-6 text-center max-w-3xl">
                ראינו שב-DFA, ניתן להכריע שקילות על ידי הרצת שני אוטומטים <b>במקביל</b> (מכפלה קרטזית).<br>
                מה קורה אם ננסה לעשות זאת עם שני אוטומטי מחסנית (PDA)?<br>
                נסה להריץ סימולציה שמנסה לבדוק במקביל גם את $L_1 = \\{a^n b^n c^*\\}$ וגם את $L_2 = \\{a^* b^n c^n\\}$.
            </p>

            <div class="flex flex-col w-full max-w-4xl bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-inner mb-6">
                
                <!-- String Input -->
                <div class="bg-slate-800 p-4 flex justify-between items-center text-white border-b-4 border-slate-900">
                    <div class="flex items-center gap-4 text-xl font-mono tracking-[0.5em]" id="eqcfg-string-display">
                        <!-- Characters will be injected here -->
                    </div>
                    <button id="btn-run-eqcfg" class="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded font-bold shadow-md transition-colors flex items-center gap-2">
                        <span>▶️</span> הפעל ריצה מקבילה
                    </button>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-3 p-6 gap-6 h-80">
                    <!-- PDA 1 -->
                    <div class="bg-white border-2 border-blue-200 rounded-xl p-4 flex flex-col shadow-sm relative">
                        <div class="absolute -top-3 right-4 bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-bold border border-blue-200">אוטומט 1 ($a^n b^n$)</div>
                        <p class="text-xs text-slate-500 mb-2 mt-2">פעולה: קורא a (דוחף X), קורא b (שולף X)</p>
                        
                        <!-- Stack -->
                        <div class="flex-1 border-x-4 border-b-4 border-slate-300 rounded-b-lg flex flex-col-reverse items-center p-2 gap-1 overflow-hidden relative" id="stack-pda1">
                            <!-- Items go here -->
                        </div>
                    </div>

                    <!-- PDA 2 -->
                    <div class="bg-white border-2 border-rose-200 rounded-xl p-4 flex flex-col shadow-sm relative">
                        <div class="absolute -top-3 right-4 bg-rose-100 text-rose-800 px-2 py-1 rounded text-xs font-bold border border-rose-200">אוטומט 2 ($b^n c^n$)</div>
                        <p class="text-xs text-slate-500 mb-2 mt-2">פעולה: קורא b (דוחף Y), קורא c (שולף Y)</p>
                        
                        <!-- Stack -->
                        <div class="flex-1 border-x-4 border-b-4 border-slate-300 rounded-b-lg flex flex-col-reverse items-center p-2 gap-1 overflow-hidden relative" id="stack-pda2">
                            <!-- Items go here -->
                        </div>
                    </div>

                    <!-- Joint PDA -->
                    <div class="bg-slate-800 border-2 border-indigo-500 rounded-xl p-4 flex flex-col shadow-lg relative transform scale-105">
                        <div class="absolute -top-3 right-4 bg-indigo-500 text-white px-2 py-1 rounded text-xs font-bold shadow">מכונת המכפלה (מחסנית משותפת)</div>
                        <p class="text-xs text-slate-300 mb-2 mt-2">האוטומט חייב לדמות את שתי המחסניות בתוך מחסנית <b>אחת ויחידה</b> (LIFO).</p>
                        
                        <!-- Stack -->
                        <div class="flex-1 border-x-4 border-b-4 border-slate-500 rounded-b-lg flex flex-col-reverse items-center p-2 gap-1 overflow-hidden relative bg-slate-900" id="stack-joint">
                            <!-- Items go here -->
                            <div class="absolute inset-0 bg-rose-500/20 hidden items-center justify-center font-black text-rose-300 text-2xl z-10" id="crash-overlay">
                                💥 קריסה! (Collision)
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div id="eqcfg-feedback" class="bg-slate-100 border border-slate-200 p-4 rounded-xl text-lg font-bold text-center w-full max-w-4xl text-slate-600 transition-all">
                לחץ על "הפעל" כדי לראות מה קורה כשמנסים לאחד שני אוטומטי מחסנית למכונה אחת.
            </div>
        </div>
    `;

    if (window.MathJax) {
        MathJax.typesetPromise([wrapper]).catch(console.error);
    }

    const inputString = "aabbcc";
    const stringDisplay = document.getElementById('eqcfg-string-display');
    
    // Build string UI
    for(let i = 0; i < inputString.length; i++) {
        const span = document.createElement('span');
        span.innerText = inputString[i];
        span.className = "opacity-50 transition-all duration-300";
        span.id = `char-${i}`;
        stringDisplay.appendChild(span);
    }

    let isRunning = false;
    let stepInterval = null;

    function reset() {
        if(stepInterval) clearInterval(stepInterval);
        isRunning = false;
        
        document.getElementById('stack-pda1').innerHTML = '';
        document.getElementById('stack-pda2').innerHTML = '';
        document.getElementById('stack-joint').innerHTML = `<div class="absolute inset-0 bg-rose-500/20 hidden items-center justify-center font-black text-rose-500 text-4xl z-10" id="crash-overlay">💥 קריסה!</div>`;
        
        for(let i = 0; i < inputString.length; i++) {
            const span = document.getElementById(`char-${i}`);
            span.className = "opacity-50 transition-all duration-300";
        }
        
        const feedback = document.getElementById('eqcfg-feedback');
        feedback.className = 'bg-slate-100 border border-slate-200 p-4 rounded-xl text-lg font-bold text-center w-full max-w-4xl text-slate-600 transition-all';
        feedback.innerText = 'לחץ על "הפעל" כדי לראות מה קורה כשמנסים לאחד שני אוטומטי מחסנית למכונה אחת.';
        
        const btn = document.getElementById('btn-run-eqcfg');
        btn.innerHTML = '<span>▶️</span> הפעל ריצה מקבילה';
        btn.classList.replace('bg-rose-500', 'bg-emerald-500');
        btn.classList.replace('hover:bg-rose-600', 'hover:bg-emerald-600');
    }

    function createStackItem(text, colorClass) {
        const div = document.createElement('div');
        div.className = `w-full text-center font-bold text-white rounded shadow-sm py-1 animate-[slideDown_0.2s_ease-out] ${colorClass}`;
        div.innerText = text;
        return div;
    }

    async function runSimulation() {
        if(isRunning) {
            reset();
            return;
        }
        
        isRunning = true;
        const btn = document.getElementById('btn-run-eqcfg');
        btn.innerHTML = '<span>⏹️</span> אפס ונסה שוב';
        btn.classList.replace('bg-emerald-500', 'bg-rose-500');
        btn.classList.replace('hover:bg-emerald-600', 'hover:bg-rose-600');
        
        const s1 = document.getElementById('stack-pda1');
        const s2 = document.getElementById('stack-pda2');
        const sj = document.getElementById('stack-joint');
        const feedback = document.getElementById('eqcfg-feedback');
        
        let stackJ = []; // purely to track what's physically on top
        
        feedback.innerText = 'התחלת ריצה...';

        for(let i = 0; i < inputString.length; i++) {
            if(!isRunning) break;
            
            // Highlight char
            for(let j=0; j<inputString.length; j++) {
                document.getElementById(`char-${j}`).className = (j===i) ? "text-yellow-400 font-black scale-125 transition-all duration-300" : (j<i ? "text-slate-400 opacity-50" : "opacity-50");
            }
            
            const char = inputString[i];
            
            if (char === 'a') {
                feedback.innerHTML = 'קורא <b class="text-blue-600">a</b>. אוטומט 1 דוחף X למחסנית.';
                s1.prepend(createStackItem('X', 'bg-blue-500'));
                sj.prepend(createStackItem('X (מ-1)', 'bg-blue-500'));
                stackJ.push('X');
            } 
            else if (char === 'b') {
                feedback.innerHTML = 'קורא <b class="text-purple-600">b</b>. אוטומט 1 רוצה <b>לשלוף X</b>, בעוד אוטומט 2 רוצה <b>לדחוף Y</b>!';
                
                await new Promise(r => setTimeout(r, 1000));
                if(!isRunning) break;
                
                // PDA 1 pops
                if(s1.firstChild && s1.firstChild.id !== 'crash-overlay') s1.removeChild(s1.firstChild);
                // PDA 2 pushes
                s2.prepend(createStackItem('Y', 'bg-rose-500'));
                
                // Joint PDA: Must pop X, but then push Y.
                // Wait! In the joint stack, the top is 'X'. We can pop it for PDA 1. Then push Y for PDA 2.
                // This ACTUALLY works for the first 'b'!
                if(stackJ[stackJ.length-1] === 'X') {
                    stackJ.pop();
                    if(sj.firstChild && sj.firstChild.id !== 'crash-overlay') sj.removeChild(sj.firstChild);
                    
                    await new Promise(r => setTimeout(r, 500));
                    sj.prepend(createStackItem('Y (מ-2)', 'bg-rose-500'));
                    stackJ.push('Y');
                } else {
                    // CRASH!
                    document.getElementById('crash-overlay').style.display = 'flex';
                    feedback.className = 'bg-rose-100 border border-rose-300 p-4 rounded-xl text-lg font-bold text-center w-full max-w-4xl text-rose-800 transition-all';
                    feedback.innerHTML = `💥 <b>המחסנית המשותפת קרסה!</b> אוטומט 1 ניסה לשלוף X, אבל בראש המחסנית יש ${stackJ[stackJ.length-1]} של אוטומט 2. המידע של אוטומט 1 "קבור" למטה ואין אליו גישה!`;
                    break;
                }
            }
            else if (char === 'c') {
                feedback.innerHTML = 'קורא <b class="text-rose-600">c</b>. אוטומט 2 מנסה <b>לשלוף Y</b>.';
            }

            await new Promise(r => setTimeout(r, 1500));
        }
    }

    document.getElementById('btn-run-eqcfg').addEventListener('click', runSimulation);
}
