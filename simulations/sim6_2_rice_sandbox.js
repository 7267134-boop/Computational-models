function initSim_sim6_2_rice_sandbox() {
    const wrapperId = 'sim-wrapper-6-2-2';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    let state = {
        tEmptyInP: false,
        mPrimeAction: null, // 'run_ml' or 'reject_all' or 'accept_all'
        mAcceptsW: true,
        animating: false,
        testResult: null
    };

    function render() {
        wrapper.innerHTML = `
            <div class="font-sans flex flex-col gap-6 p-6 bg-slate-50 min-h-[600px] rounded-2xl" dir="rtl">
                <div class="text-center">
                    <h2 class="text-3xl font-black text-slate-800 mb-2">ארגז החול של משפט רייס</h2>
                    <p class="text-slate-600">הגדר תכונה $P$ ובנה את מכונת הרדוקציה $M'$ כדי להוכיח ש-$P$ אינה כריעה.</p>
                </div>

                <div class="flex flex-col md:flex-row gap-6">
                    <div class="w-full md:w-1/3 flex flex-col gap-4">
                        <div class="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
                            <h3 class="font-bold text-slate-800 mb-3 text-lg">צעד 1: היכן נמצאת $\\emptyset$?</h3>
                            <p class="text-sm text-slate-600 mb-4">תכונה $P$ היא אוסף של שפות. נניח ללא הגבלת הכלליות שהשפה הריקה איננה ב-$P$. (אם היא כן, נסתכל על $\\bar{P}$).</p>
                            <div class="flex gap-2">
                                <button class="flex-1 py-2 rounded-lg font-bold border-2 transition-colors ${!state.tEmptyInP ? 'bg-indigo-100 border-indigo-500 text-indigo-800' : 'bg-slate-50 border-slate-200 text-slate-500'}" data-action="set-empty-out" ${state.animating ? 'disabled' : ''}>$\\emptyset \\notin P$</button>
                                <button class="flex-1 py-2 rounded-lg font-bold border-2 transition-colors ${state.tEmptyInP ? 'bg-indigo-100 border-indigo-500 text-indigo-800' : 'bg-slate-50 border-slate-200 text-slate-500'}" data-action="set-empty-in" ${state.animating ? 'disabled' : ''}>$\\emptyset \\in P$</button>
                            </div>
                        </div>
                        
                        <div class="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
                            <h3 class="font-bold text-slate-800 mb-3 text-lg">צעד 2: בניית המכונה $M'$</h3>
                            <p class="text-sm text-slate-600 mb-4">קיימת מכונה $M_L$ שמקיימת את התכונה ההפוכה מהשפה הריקה. מה נעשה אחרי ש-$M$ מקבלת את $w$?</p>
                            <select id="sim622-action" class="w-full p-2 border rounded-lg bg-slate-50 mb-4 font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none" ${state.animating ? 'disabled' : ''}>
                                <option value="null" ${state.mPrimeAction === null ? 'selected' : ''}>-- בחר מה לעשות עם הקלט x --</option>
                                <option value="run_ml" ${state.mPrimeAction === 'run_ml' ? 'selected' : ''}>הרץ את $M_L$ על הקלט $x$</option>
                                <option value="reject_all" ${state.mPrimeAction === 'reject_all' ? 'selected' : ''}>דחה את הקלט $x$</option>
                                <option value="accept_all" ${state.mPrimeAction === 'accept_all' ? 'selected' : ''}>קבל את הקלט $x$</option>
                            </select>
                        </div>

                        <div class="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
                            <h3 class="font-bold text-slate-800 mb-3 text-lg">בדיקת הרדוקציה (מ-$A_{TM}$)</h3>
                            <div class="flex gap-2 mb-4">
                                <button class="flex-1 py-2 rounded-lg font-bold border-2 transition-colors ${state.mAcceptsW ? 'bg-sky-100 border-sky-500 text-sky-800' : 'bg-slate-50 border-slate-200 text-slate-500'}" data-action="test-m-acc" ${state.animating ? 'disabled' : ''}>בדיקה: M קיבלה</button>
                                <button class="flex-1 py-2 rounded-lg font-bold border-2 transition-colors ${!state.mAcceptsW ? 'bg-rose-100 border-rose-500 text-rose-800' : 'bg-slate-50 border-slate-200 text-slate-500'}" data-action="test-m-rej" ${state.animating ? 'disabled' : ''}>בדיקה: M לא קיבלה</button>
                            </div>
                            <button class="w-full py-4 bg-slate-800 text-white font-black rounded-xl hover:bg-slate-700 transition-colors shadow-md disabled:opacity-50" data-action="run-sim" ${state.animating ? 'disabled' : ''}>
                                צפה בהשפעה על השפה
                            </button>
                        </div>
                    </div>

                    <div class="w-full md:w-2/3 p-6 rounded-2xl shadow-inner relative flex flex-col bg-white border border-slate-200 overflow-hidden min-h-[500px]">
                        <!-- Bowls -->
                        <div class="flex flex-1 gap-6 mb-8">
                            <div class="flex-1 rounded-3xl border-4 border-emerald-400 bg-emerald-50/50 relative flex items-center justify-center flex-col transition-all duration-500 ${state.animating && getBowl() === 'in' ? 'shadow-[0_0_30px_rgba(52,211,153,0.5)] bg-emerald-100 scale-[1.02]' : ''}">
                                <div class="absolute -top-5 bg-emerald-500 text-white px-6 py-1 rounded-full font-black text-xl shadow-md border-2 border-white">תכונה $P$</div>
                                ${state.tEmptyInP ? '<div class="absolute bottom-4 text-emerald-800 opacity-50 text-2xl font-black">$\\emptyset$</div>' : ''}
                                ${!state.tEmptyInP ? '<div class="absolute bottom-4 text-emerald-800 opacity-50 text-2xl font-black">$L(M_L)$</div>' : ''}
                                
                                ${state.animating && getBowl() === 'in' ? `
                                    <div class="animate-drop-in w-32 h-32 bg-emerald-500 rounded-full flex items-center justify-center text-white text-3xl font-black shadow-lg border-4 border-emerald-300 z-10">
                                        L(M')
                                    </div>
                                ` : ''}
                            </div>
                            
                            <div class="flex-1 rounded-3xl border-4 border-rose-400 bg-rose-50/50 relative flex items-center justify-center flex-col transition-all duration-500 ${state.animating && getBowl() === 'out' ? 'shadow-[0_0_30px_rgba(251,113,133,0.5)] bg-rose-100 scale-[1.02]' : ''}">
                                <div class="absolute -top-5 bg-rose-500 text-white px-6 py-1 rounded-full font-black text-xl shadow-md border-2 border-white">$\\notin P$</div>
                                ${!state.tEmptyInP ? '<div class="absolute bottom-4 text-rose-800 opacity-50 text-2xl font-black">$\\emptyset$</div>' : ''}
                                ${state.tEmptyInP ? '<div class="absolute bottom-4 text-rose-800 opacity-50 text-2xl font-black">$L(M_L)$</div>' : ''}

                                ${state.animating && getBowl() === 'out' ? `
                                    <div class="animate-drop-in w-32 h-32 bg-rose-500 rounded-full flex items-center justify-center text-white text-3xl font-black shadow-lg border-4 border-rose-300 z-10">
                                        L(M')
                                    </div>
                                ` : ''}
                            </div>
                        </div>

                        ${state.animating ? `
                            <div class="bg-slate-800 text-white p-6 rounded-2xl text-center shadow-lg transform transition-all animate-slide-up relative overflow-hidden">
                                <div class="absolute top-0 right-0 w-full h-1 bg-gradient-to-l from-indigo-500 via-purple-500 to-pink-500"></div>
                                <h4 class="text-xl font-bold mb-3 text-slate-300">מה שקרה בפועל:</h4>
                                <p class="text-xl mb-4 leading-relaxed">
                                    מכיוון ש-M <strong>${state.mAcceptsW ? 'קיבלה' : 'לא קיבלה'}</strong> את w,<br>
                                    המכונה $M'$ <strong>${state.mAcceptsW && state.mPrimeAction==='run_ml' ? 'תריץ את $M_L$ ותקבל בדיוק את $L(M_L)$' : (state.mAcceptsW && state.mPrimeAction==='accept_all' ? 'תקבל כל קלט ($\\Sigma^*$)' : 'תתקע/תדחה ולא תקבל אף קלט ($\\emptyset$)')}</strong>.
                                </p>
                                <div class="inline-block px-6 py-2 bg-slate-700 rounded-lg text-2xl font-mono text-sky-300 font-bold border border-slate-600 shadow-inner">
                                    L(M') = ${getLangName()}
                                </div>
                            </div>
                        ` : `
                            <div class="h-40 flex items-center justify-center opacity-50">
                                <p class="text-slate-400 text-xl font-medium">בחר פעולות ולחץ על הבדיקה כדי לראות את האנימציה.</p>
                            </div>
                        `}

                        ${state.testResult !== null ? `
                            <div class="absolute inset-0 bg-white/90 backdrop-blur-sm flex items-center justify-center z-30 animate-fade-in-up">
                                <div class="bg-white border border-slate-200 p-8 rounded-3xl max-w-md text-center shadow-2xl">
                                    ${state.testResult ? `
                                        <div class="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-200">
                                            <span class="text-5xl">🏆</span>
                                        </div>
                                        <h4 class="text-3xl font-black text-emerald-600 mb-4">רדוקציה מושלמת!</h4>
                                        <p class="text-slate-600 text-lg mb-6">
                                            הוכחת ש-<br>
                                            $M$ מקבלת את $w \\iff L(M') \\in P$<br>
                                            ולכן הבעיה $P$ בלתי כריעה (כי לו הייתה כריעה, יכולנו להכריע את $A_{TM}$).
                                        </p>
                                    ` : `
                                        <div class="w-20 h-20 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-200">
                                            <span class="text-5xl">🤔</span>
                                        </div>
                                        <h4 class="text-3xl font-black text-rose-600 mb-4">השפה לא תואמת</h4>
                                        <p class="text-slate-600 text-lg mb-6">
                                            בניית המכונה כרגע לא מקשרת נכון בין קבלת $w$ לבין השתייכות השפה לתכונה $P$. <br>נסה לחשוב מה $M'$ צריכה לעשות כדי ש-$L(M')$ תהיה השפה הנכונה.
                                        </p>
                                    `}
                                    <button class="px-8 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-colors shadow-lg" data-action="reset-sim">המשך לנסות</button>
                                </div>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
            <style>
                @keyframes dropIn { 0% { transform: scale(0) translateY(-100px) rotate(-15deg); opacity: 0; } 60% { transform: scale(1.1) translateY(20px) rotate(5deg); opacity: 1; } 100% { transform: scale(1) translateY(0) rotate(0); opacity: 1; } }
                .animate-drop-in { animation: dropIn 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
                @keyframes slideUp { from { transform: translateY(50px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
                .animate-slide-up { animation: slideUp 0.5s ease-out forwards; }
                @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-in-up { animation: fadeInUp 0.4s ease-out forwards; }
            </style>
        `;

        if (window.MathJax) {
            MathJax.typesetPromise([wrapper]);
        }
        attachEvents();
    }

    function getLangName() {
        if (!state.mAcceptsW) return '\\emptyset';
        if (state.mPrimeAction === 'run_ml') return 'L(M_L)';
        if (state.mPrimeAction === 'accept_all') return '\\Sigma^*';
        return '\\emptyset';
    }

    function getBowl() {
        let lang = getLangName();
        if (lang === '\\emptyset') {
            return state.tEmptyInP ? 'in' : 'out';
        }
        if (lang === 'L(M_L)') {
            return state.tEmptyInP ? 'out' : 'in';
        }
        // For accept_all, we don't necessarily know if Sigma* is in P or not unless defined, but let's assume it's opposite of empty
        return state.tEmptyInP ? 'out' : 'in'; 
    }

    function checkReduction() {
        // Correct iff (M accepts -> L(M') in P) AND (M rejects -> L(M') not in P)
        // Since we only test one case at a time, we really need to check the logic globally.
        // But for the sake of the sandbox, we test if the current action produces the right bowl.
        // Actually, the user must select run_ml to make it work.
        if (state.mPrimeAction !== 'run_ml') return false;
        
        // M accepts -> L(M_L) which is opposite bowl to empty.
        // M rejects -> empty.
        // This is always correct because M_L is chosen to be in the opposite bowl to empty.
        return true;
    }

    function attachEvents() {
        const actionSelect = wrapper.querySelector('#sim622-action');
        if (actionSelect) {
            actionSelect.addEventListener('change', (e) => {
                state.mPrimeAction = e.target.value === 'null' ? null : e.target.value;
            });
        }

        wrapper.querySelectorAll('[data-action="set-empty-in"]').forEach(b => {
            b.addEventListener('click', () => {
                if(state.animating) return;
                state.tEmptyInP = true;
                render();
            });
        });

        wrapper.querySelectorAll('[data-action="set-empty-out"]').forEach(b => {
            b.addEventListener('click', () => {
                if(state.animating) return;
                state.tEmptyInP = false;
                render();
            });
        });

        wrapper.querySelectorAll('[data-action="test-m-acc"]').forEach(b => {
            b.addEventListener('click', () => {
                if(state.animating) return;
                state.mAcceptsW = true;
                render();
            });
        });

        wrapper.querySelectorAll('[data-action="test-m-rej"]').forEach(b => {
            b.addEventListener('click', () => {
                if(state.animating) return;
                state.mAcceptsW = false;
                render();
            });
        });

        wrapper.querySelectorAll('[data-action="run-sim"]').forEach(b => {
            b.addEventListener('click', runSim);
        });

        wrapper.querySelectorAll('[data-action="reset-sim"]').forEach(b => {
            b.addEventListener('click', () => {
                state.animating = false;
                state.testResult = null;
                render();
            });
        });
    }

    function runSim() {
        if (state.mPrimeAction === null) {
            alert('אנא בחר מה תעשה המכונה M\' בשלב 2.');
            return;
        }
        
        state.animating = true;
        render();

        setTimeout(() => {
            state.testResult = checkReduction();
            render();
        }, 2500); // Wait for drop-in animation
    }

    render();
}
