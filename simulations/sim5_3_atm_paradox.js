function initSim_sim5_3_atm_paradox() {
    const wrapperId = 'sim-wrapper-5-3-1';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    wrapper.innerHTML = `
        <div class="flex flex-col items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-200 w-full" dir="rtl">
            <h3 class="text-2xl font-black text-slate-800 mb-4 text-center">מעגל הפרדוקס - בניית מכונת האלכסון D</h3>
            <p class="text-slate-600 mb-6 text-center max-w-3xl">
                נניח בשלילה שקיימת מכונת טיורינג $H$ שמכריעה את בעיית העצירה ($A_{TM}$).<br>
                הרכב את מכונת האלכסון $D$ המשתמשת ב-$H$ כקופסה שחורה. מה יקרה כשנזין ל-$D$ את הקוד של עצמה ($\\langle D \\rangle$)?
            </p>

            <div class="flex flex-col w-full max-w-4xl bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-inner mb-6">
                <!-- Builder -->
                <div class="p-6 border-b border-slate-200 bg-white">
                    <h4 class="font-bold text-slate-800 mb-4">1. הגדרת התנהגות המכונה $D$:</h4>
                    <div class="flex flex-col gap-4">
                        <div class="flex items-center justify-between bg-emerald-50 p-4 rounded-lg border border-emerald-200">
                            <span class="font-bold text-emerald-800">אם $H$ אומרת ש-$M$ מקבלת את $w$...</span>
                            <select id="action-accept" class="bg-white border border-slate-300 rounded px-4 py-2 font-bold text-slate-700 outline-none">
                                <option value="accept">אז $D$ מקבלת (Accept)</option>
                                <option value="reject" selected>אז $D$ דוחה / בלולאה (Reject/Loop)</option>
                            </select>
                        </div>
                        <div class="flex items-center justify-between bg-rose-50 p-4 rounded-lg border border-rose-200">
                            <span class="font-bold text-rose-800">אם $H$ אומרת ש-$M$ לא מקבלת את $w$...</span>
                            <select id="action-reject" class="bg-white border border-slate-300 rounded px-4 py-2 font-bold text-slate-700 outline-none">
                                <option value="accept" selected>אז $D$ מקבלת (Accept)</option>
                                <option value="reject">אז $D$ דוחה / בלולאה (Reject/Loop)</option>
                            </select>
                        </div>
                    </div>
                </div>
                
                <!-- Visualization -->
                <div class="p-8 flex flex-col items-center bg-slate-900 relative overflow-hidden h-96">
                    <div class="absolute inset-0 opacity-10" style="background-image: radial-gradient(#fff 1px, transparent 1px); background-size: 20px 20px;"></div>
                    
                    <button id="btn-run-d" class="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-black text-xl shadow-lg transition-transform hover:scale-105 z-20 mb-8 mt-4 border-2 border-indigo-400">
                        2. הרץ את $D$ על קלט $\\langle D \\rangle$
                    </button>
                    
                    <!-- Diagram -->
                    <div class="relative w-full max-w-2xl h-full flex flex-col items-center z-10">
                        <!-- Input -->
                        <div id="anim-input" class="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-yellow-400 text-yellow-900 font-bold px-4 py-2 rounded-lg shadow-md opacity-0 font-mono text-xl border-2 border-yellow-200">
                            ⟨ D ⟩
                        </div>

                        <!-- Machine D Boundary -->
                        <div class="w-full h-48 border-4 border-dashed border-indigo-400/50 rounded-2xl relative flex flex-col items-center pt-8">
                            <div class="absolute -top-4 right-8 bg-indigo-500 text-white px-3 py-1 rounded font-black text-lg">מכונה D</div>
                            
                            <!-- Machine H -->
                            <div id="anim-h" class="w-48 h-24 bg-slate-800 border-2 border-emerald-400 rounded-xl shadow-xl flex items-center justify-center relative overflow-hidden transition-all duration-300">
                                <div class="absolute inset-0 bg-emerald-400/10" id="h-glow"></div>
                                <span class="font-black text-4xl text-emerald-400">H</span>
                                <div class="absolute bottom-1 right-2 text-xs text-emerald-400/70">Decider</div>
                            </div>

                            <!-- H outputs -->
                            <div class="flex justify-between w-64 mt-4 relative">
                                <div id="anim-h-accept" class="w-16 h-8 bg-emerald-500 rounded text-white font-bold flex items-center justify-center opacity-0 transform translate-y-4 transition-all duration-500">מקבל</div>
                                <div id="anim-h-reject" class="w-16 h-8 bg-rose-500 rounded text-white font-bold flex items-center justify-center opacity-0 transform translate-y-4 transition-all duration-500">דוחה</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div id="paradox-feedback" class="p-6 rounded-2xl text-xl font-bold transition-all duration-500 text-center w-full max-w-4xl bg-slate-100 text-slate-500 border border-slate-200">
                הגדר את המכונה ולחץ על התחל.
            </div>
        </div>
    `;

    if (window.MathJax) {
        MathJax.typesetPromise([wrapper]).catch(console.error);
    }

    let isRunning = false;

    async function runParadox() {
        if(isRunning) return;
        isRunning = true;
        
        const actionAccept = document.getElementById('action-accept').value;
        const actionReject = document.getElementById('action-reject').value;
        const feedback = document.getElementById('paradox-feedback');
        
        const isParadoxConfig = (actionAccept === 'reject' && actionReject === 'accept');
        
        // Reset animation
        const input = document.getElementById('anim-input');
        const h = document.getElementById('anim-h');
        const hAccept = document.getElementById('anim-h-accept');
        const hReject = document.getElementById('anim-h-reject');
        
        input.style.opacity = '0';
        input.style.top = '-3rem';
        input.innerText = '⟨ D ⟩';
        
        hAccept.style.opacity = '0';
        hAccept.style.transform = 'translateY(1rem)';
        hReject.style.opacity = '0';
        hReject.style.transform = 'translateY(1rem)';
        
        feedback.className = 'p-6 rounded-2xl text-xl font-bold transition-all duration-500 text-center w-full max-w-4xl bg-slate-100 text-slate-500 border border-slate-200';
        feedback.innerText = 'מזין את הקוד של D כקלט לתוך D...';

        await new Promise(r => setTimeout(r, 800));
        
        // 1. Input drops in
        input.style.transition = 'all 1s cubic-bezier(0.34, 1.56, 0.64, 1)';
        input.style.opacity = '1';
        input.style.top = '1.5rem';
        
        await new Promise(r => setTimeout(r, 1200));
        
        feedback.innerHTML = 'D משכפלת את הקלט וקוראת ל-H עם <code class="font-mono bg-white px-2 rounded">⟨ D, D ⟩</code>.';
        input.innerText = '⟨ D, D ⟩';
        input.classList.add('bg-orange-400', 'border-orange-200', 'text-white');
        
        await new Promise(r => setTimeout(r, 1500));
        
        // 2. Input enters H
        input.style.transition = 'all 0.5s ease-in';
        input.style.top = '4.5rem';
        input.style.transform = 'translate(-50%, 0) scale(0.5)';
        input.style.opacity = '0';
        
        await new Promise(r => setTimeout(r, 500));
        h.classList.add('scale-110', 'border-yellow-400');
        document.getElementById('h-glow').classList.replace('bg-emerald-400/10', 'bg-yellow-400/30');
        
        feedback.innerHTML = 'H חייבת להחזיר תשובה תוך זמן סופי. נניח ש-H מחליטה ש-D <b>מקבלת</b> את ⟨ D ⟩.';
        
        await new Promise(r => setTimeout(r, 2000));
        
        // 3. H outputs accept
        h.classList.remove('scale-110', 'border-yellow-400');
        document.getElementById('h-glow').classList.replace('bg-yellow-400/30', 'bg-emerald-400/10');
        
        hAccept.style.opacity = '1';
        hAccept.style.transform = 'translateY(0)';
        
        await new Promise(r => setTimeout(r, 1500));
        
        if (isParadoxConfig) {
            feedback.innerHTML = 'הגדרנו שאם H מחזירה "מקבל", אז D צריכה <b>לדחות</b>.';
            await new Promise(r => setTimeout(r, 1500));
            
            // Boom
            document.body.classList.add('animate-[pulse_0.2s_5]');
            
            feedback.innerHTML = `<span class="text-3xl">💥 פרדוקס לוגי! 💥</span><br><br>
                המכונה D עצמה <b>דוחה</b>, אבל הקופסה השחורה (H) חזתה ש-D אמורה <b>לקבל</b>!<br>
                זהו מצב בלתי אפשרי במציאות (כמו לבקש מפינוקיו להגיד "אף שלי עכשיו יגדל").<br>
                מסקנה: <b>קופסת קסם כזו (H) אינה יכולה להיות קיימת!</b>`;
            feedback.className = 'p-6 rounded-2xl text-xl font-bold transition-all duration-500 text-center w-full max-w-4xl bg-rose-100 text-rose-900 border-4 border-rose-500 shadow-2xl scale-105';
            
        } else {
            // No paradox, just a normal machine
            if(actionAccept === 'accept') {
                feedback.innerHTML = 'הגדרנו שאם H מחזירה "מקבל", אז D מקבלת.<br>אין סתירה, אבל לא יצרנו הוכחה בדרך השלילה.';
            } else {
                feedback.innerHTML = 'אין כאן סתירה מלאה לכל המצבים. כדי לייצר הוכחה, עלינו <b>להפוך</b> את התוצאות של H.';
            }
            feedback.className = 'p-6 rounded-2xl text-xl font-bold transition-all duration-500 text-center w-full max-w-4xl bg-yellow-50 text-yellow-900 border border-yellow-300';
        }
        
        setTimeout(() => { isRunning = false; }, 2000);
    }

    document.getElementById('btn-run-d').addEventListener('click', runParadox);
}
