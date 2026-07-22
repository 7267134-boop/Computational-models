function initSim_sim5_4_dovetailing() {
    const wrapperId = 'sim-wrapper-5-4-1';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    wrapper.innerHTML = `
        <div class="flex flex-col items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-200 w-full" dir="rtl">
            <h3 class="text-2xl font-black text-slate-800 mb-4 text-center">מרוץ שזירת החישובים (Dovetailing)</h3>
            <p class="text-slate-600 mb-6 text-center max-w-3xl">
                איך מוכיחים ש-$A \in R \iff A, \overline{A} \in RE$? <br>
                אם יש לנו שתי מכונות, $M_1$ (מזהה את $A$) ו-$M_2$ (מזהה את $\\overline{A}$), נוכל לבנות <b>מכריע $M$</b> שיריץ אותן במקביל, צעד אחר צעד. בגלל שכל מילה חייבת להיות או ב-$A$ או ב-$\\overline{A}$, <b>מובטח</b> שאחת מהן תעצור ותקבל מתישהו, ותחלץ אותנו מהלולאה האינסופית של השנייה!
            </p>

            <div class="flex flex-col w-full max-w-4xl bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-inner mb-6">
                <!-- Controls -->
                <div class="bg-slate-800 p-4 flex justify-between items-center text-white">
                    <div class="flex gap-4">
                        <button id="btn-step-dove" class="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded font-bold transition-colors">
                            צעד בודד (Step)
                        </button>
                        <button id="btn-play-dove" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded font-bold transition-colors flex items-center gap-1">
                            <span>▶️</span> אוטומטי
                        </button>
                    </div>
                    <button id="btn-reset-dove" class="px-4 py-2 bg-slate-600 hover:bg-slate-500 rounded font-bold transition-colors">
                        איפוס
                    </button>
                </div>
                
                <!-- The Race Track -->
                <div class="p-6 flex flex-col gap-6 relative">
                    <!-- Overall Decider -->
                    <div class="absolute inset-x-4 top-1/2 -translate-y-1/2 bottom-4 border-4 border-dashed border-slate-300 rounded-xl pointer-events-none z-0"></div>
                    <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-4 py-1 rounded-full border border-slate-300 font-bold text-slate-500 z-10 text-sm">
                        מכריע M (Dovetailing)
                    </div>

                    <!-- M1 Track -->
                    <div class="bg-white border-2 border-emerald-200 rounded-lg p-4 relative z-10 shadow-sm flex flex-col">
                        <div class="flex justify-between items-center mb-2">
                            <span class="font-bold text-emerald-800">מכונה $M_1$ (מזהה את $A$)</span>
                            <span class="text-xs bg-emerald-100 text-emerald-800 px-2 py-1 rounded" id="m1-status">מחכה...</span>
                        </div>
                        <div class="w-full bg-slate-200 h-8 rounded-full overflow-hidden relative shadow-inner">
                            <div id="m1-bar" class="bg-emerald-500 h-full w-0 transition-all duration-300 relative flex items-center justify-end px-2">
                                <span class="text-white text-xs font-bold"></span>
                            </div>
                        </div>
                    </div>

                    <!-- M2 Track -->
                    <div class="bg-white border-2 border-rose-200 rounded-lg p-4 relative z-10 shadow-sm flex flex-col mt-4">
                        <div class="flex justify-between items-center mb-2">
                            <span class="font-bold text-rose-800">מכונה $M_2$ (מזהה את $\\overline{A}$)</span>
                            <span class="text-xs bg-rose-100 text-rose-800 px-2 py-1 rounded" id="m2-status">מחכה...</span>
                        </div>
                        <div class="w-full bg-slate-200 h-8 rounded-full overflow-hidden relative shadow-inner">
                            <div id="m2-bar" class="bg-rose-500 h-full w-0 transition-all duration-300 relative flex items-center justify-end px-2">
                                <span class="text-white text-xs font-bold">∞</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div id="dove-feedback" class="p-6 rounded-2xl text-xl font-bold transition-all duration-500 text-center w-full max-w-4xl bg-slate-100 text-slate-500 border border-slate-200">
                נתון קלט $w$ השייך ל-$A$.<br>לחץ על "צעד בודד" כדי לראות את המכריע מריץ אותן לסירוגין.
            </div>
        </div>
    `;

    if (window.MathJax) {
        MathJax.typesetPromise([wrapper]).catch(console.error);
    }

    let isPlaying = false;
    let stepCount = 0;
    let currentTurn = 1; // 1 for M1, 2 for M2
    
    // Config: M1 will finish after 7 of its own steps. M2 runs forever (needs infinite steps).
    const m1FinishStep = 7;
    let m1Steps = 0;
    let m2Steps = 0;
    let autoInterval = null;
    let hasFinished = false;

    const m1Bar = document.getElementById('m1-bar');
    const m2Bar = document.getElementById('m2-bar');
    const m1Status = document.getElementById('m1-status');
    const m2Status = document.getElementById('m2-status');
    const feedback = document.getElementById('dove-feedback');
    const btnPlay = document.getElementById('btn-play-dove');

    function reset() {
        if(autoInterval) clearInterval(autoInterval);
        isPlaying = false;
        hasFinished = false;
        stepCount = 0;
        currentTurn = 1;
        m1Steps = 0;
        m2Steps = 0;
        
        m1Bar.style.width = '0%';
        m2Bar.style.width = '0%';
        m1Status.innerText = 'מחכה...';
        m2Status.innerText = 'מחכה...';
        
        btnPlay.innerHTML = '<span>▶️</span> אוטומטי';
        btnPlay.classList.replace('bg-orange-500', 'bg-emerald-600');
        
        feedback.className = 'p-6 rounded-2xl text-xl font-bold transition-all duration-500 text-center w-full max-w-4xl bg-slate-100 text-slate-500 border border-slate-200';
        feedback.innerHTML = 'נתון קלט $w$ השייך ל-$A$.<br>לחץ על "צעד בודד" כדי לראות את המכריע מריץ אותן לסירוגין.';
    }

    function doStep() {
        if (hasFinished) return;
        
        stepCount++;
        
        if (currentTurn === 1) {
            m1Steps++;
            // M1 progresses significantly towards finish
            let pct = (m1Steps / m1FinishStep) * 100;
            m1Bar.style.width = pct + '%';
            m1Status.innerText = `רצה... (צעד ${m1Steps})`;
            
            feedback.innerHTML = `<b>צעד ${stepCount}:</b> המכריע מריץ צעד אחד של <span class="text-emerald-600">מכונה $M_1$</span>. מכונה $M_2$ מושהית.`;
            
            if (m1Steps >= m1FinishStep) {
                finishSimulation(1);
                return;
            }
            currentTurn = 2;
        } else {
            m2Steps++;
            // M2 progresses a tiny bit, but will never reach 100% (simulate infinite loop)
            // Asymptotic approach to 80%
            let pct = 80 - (80 / (m2Steps * 0.5 + 1));
            m2Bar.style.width = pct + '%';
            m2Status.innerText = `רצה... (לולאה, צעד ${m2Steps})`;
            
            feedback.innerHTML = `<b>צעד ${stepCount}:</b> המכריע מריץ צעד אחד של <span class="text-rose-600">מכונה $M_2$</span>. מכונה $M_1$ מושהית.`;
            
            currentTurn = 1;
        }
    }

    function finishSimulation(winner) {
        hasFinished = true;
        if(autoInterval) clearInterval(autoInterval);
        isPlaying = false;
        btnPlay.innerHTML = '<span>▶️</span> הפעל מחדש';
        btnPlay.classList.replace('bg-orange-500', 'bg-emerald-600');
        
        if (winner === 1) {
            m1Status.innerText = 'עצרה וקיבלה! (Accept)';
            m1Status.classList.replace('bg-emerald-100', 'bg-emerald-500');
            m1Status.classList.replace('text-emerald-800', 'text-white');
            
            m2Status.innerText = 'הופסקה באמצע לולאה';
            m2Status.classList.replace('bg-rose-100', 'bg-slate-200');
            m2Status.classList.replace('text-rose-800', 'text-slate-500');
            
            feedback.className = 'p-6 rounded-2xl text-xl font-bold transition-all duration-500 text-center w-full max-w-4xl bg-emerald-50 text-emerald-900 border-4 border-emerald-400 shadow-lg scale-105 mt-4';
            feedback.innerHTML = `
                <span class="text-3xl">🎉 המכריע עצר!</span><br><br>
                מכונה $M_1$ סיימה את ריצתה וקיבלה את הקלט.<br>
                המכריע <b>מפסיק את הריצה המקבילה מיד</b> ומחזיר "Accept".<br>
                שימו לב ש-$M_2$ הייתה בלולאה אינסופית, אך שיטת השזירה (Dovetailing) מנעה מהמכריע כולו להיתקע! זו ההוכחה ש-$M$ מכריע תמיד.
            `;
        }
    }

    function toggleAuto() {
        if (hasFinished) {
            reset();
            return;
        }
        
        if (isPlaying) {
            clearInterval(autoInterval);
            isPlaying = false;
            btnPlay.innerHTML = '<span>▶️</span> אוטומטי';
            btnPlay.classList.replace('bg-orange-500', 'bg-emerald-600');
        } else {
            isPlaying = true;
            btnPlay.innerHTML = '<span>⏸️</span> השהה';
            btnPlay.classList.replace('bg-emerald-600', 'bg-orange-500');
            autoInterval = setInterval(doStep, 800);
        }
    }

    document.getElementById('btn-step-dove').addEventListener('click', () => {
        if (isPlaying) toggleAuto();
        doStep();
    });
    document.getElementById('btn-play-dove').addEventListener('click', toggleAuto);
    document.getElementById('btn-reset-dove').addEventListener('click', reset);
}
