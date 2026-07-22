function initSim_sim6_4_invalid_history() {
    const wrapperId = 'sim-wrapper-6-4-3';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    let state = {
        historyType: null, // 'valid', 'bad_start', 'bad_end', 'bad_trans'
        guessedBranch: null, // 'start', 'end', 'trans'
        animating: false,
        stack: [],
        stringIndex: 0,
        errorMessage: null,
        successMessage: null
    };

    const strings = {
        'valid': "q0ab#baq1a#abqA", // Simple abstract history
        'bad_start': "q1ab#baq1a#abqA", // Doesn't start with q0
        'bad_end': "q0ab#baq1a#abq1", // Doesn't end with qA
        'bad_trans': "q0ab#baq0a#abqA" // q0 doesn't yield q0 here (let's say)
    };

    function render() {
        wrapper.innerHTML = `
            <div class="font-sans flex flex-col gap-6 p-6 bg-slate-50 min-h-[600px] rounded-2xl" dir="rtl">
                <div class="text-center">
                    <h2 class="text-3xl font-black text-slate-800 mb-2">מפרק ההיסטוריות הלא-חוקיות (NPDA)</h2>
                    <p class="text-slate-600">ה-NPDA המייצר את כל המחרוזות שאינן היסטוריות חישוב חוקיות. בחר מחרוזת וראה כיצד ה-NPDA מנחש את השגיאה.</p>
                </div>

                <div class="flex flex-col md:flex-row gap-6">
                    <div class="w-full md:w-1/3 flex flex-col gap-4">
                        <div class="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
                            <h3 class="font-bold text-slate-800 mb-3 text-lg">צעד 1: הזנת מחרוזת ($x$)</h3>
                            <select id="sim643-string" class="w-full p-2 border rounded-lg bg-slate-50 mb-4 font-bold text-slate-700 focus:ring-2 focus:ring-pink-500 outline-none" ${state.animating ? 'disabled' : ''}>
                                <option value="null" ${state.historyType === null ? 'selected' : ''}>-- בחר מחרוזת לבדיקה --</option>
                                <option value="valid" ${state.historyType === 'valid' ? 'selected' : ''}>היסטוריה תקינה (מובילה לקבלה)</option>
                                <option value="bad_start" ${state.historyType === 'bad_start' ? 'selected' : ''}>היסטוריה עם שגיאת התחלה</option>
                                <option value="bad_end" ${state.historyType === 'bad_end' ? 'selected' : ''}>היסטוריה ללא מצב מקבל</option>
                                <option value="bad_trans" ${state.historyType === 'bad_trans' ? 'selected' : ''}>היסטוריה עם שגיאת מעבר</option>
                            </select>
                        </div>

                        <div class="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
                            <h3 class="font-bold text-slate-800 mb-3 text-lg">צעד 2: ניחוש אי-דטרמיניסטי</h3>
                            <p class="text-sm text-slate-600 mb-4">ה-NPDA מתפצל ל-3 ענפים. לאיזה ענף תרצה להיכנס כדי לאתר את השגיאה?</p>
                            <div class="flex flex-col gap-2">
                                <button class="py-2 rounded-lg font-bold border-2 transition-colors ${state.guessedBranch === 'start' ? 'bg-pink-100 border-pink-500 text-pink-800' : 'bg-slate-50 border-slate-200 text-slate-500'}" data-action="guess-start" ${state.animating ? 'disabled' : ''}>ענף א': שגיאת פתיחה</button>
                                <button class="py-2 rounded-lg font-bold border-2 transition-colors ${state.guessedBranch === 'end' ? 'bg-pink-100 border-pink-500 text-pink-800' : 'bg-slate-50 border-slate-200 text-slate-500'}" data-action="guess-end" ${state.animating ? 'disabled' : ''}>ענף ב': שגיאת סיום</button>
                                <button class="py-2 rounded-lg font-bold border-2 transition-colors ${state.guessedBranch === 'trans' ? 'bg-pink-100 border-pink-500 text-pink-800' : 'bg-slate-50 border-slate-200 text-slate-500'}" data-action="guess-trans" ${state.animating ? 'disabled' : ''}>ענף ג': שגיאת מעבר (שימוש במחסנית)</button>
                            </div>
                        </div>

                        <div class="flex gap-2">
                            <button class="flex-1 py-4 bg-slate-800 text-white font-black rounded-xl hover:bg-slate-700 transition-colors shadow-md disabled:opacity-50" data-action="run-sim" ${state.animating || !state.historyType || !state.guessedBranch ? 'disabled' : ''}>
                                הרץ ענף זה
                            </button>
                            <button class="py-4 px-4 bg-rose-100 text-rose-800 font-bold rounded-xl border border-rose-200 hover:bg-rose-200 transition-colors disabled:opacity-50" data-action="reset" ${state.animating ? 'disabled' : ''}>
                                איפוס
                            </button>
                        </div>
                    </div>

                    <div class="w-full md:w-2/3 bg-slate-800 p-6 rounded-2xl shadow-inner relative flex flex-col overflow-hidden min-h-[500px]">
                        <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LD 255LCAyNTUsIDAuMSkiLz48L3N2Zz4=')] opacity-20"></div>
                        
                        <h3 class="text-white/50 font-bold tracking-widest uppercase mb-4 text-center">מחרוזת הקלט</h3>
                        <div class="w-full h-16 bg-slate-900 rounded-xl flex items-center justify-center font-mono text-2xl tracking-[0.2em] relative shadow-inner overflow-hidden mb-8 border border-slate-700" dir="ltr">
                            ${getCurrentStringHTML()}
                        </div>

                        ${state.guessedBranch === 'trans' ? `
                            <div class="flex-1 flex gap-8 items-end justify-center pb-4">
                                <!-- Stack -->
                                <div class="w-32 h-[250px] bg-indigo-900/40 border-b-4 border-x-4 border-indigo-400 rounded-b-xl flex flex-col-reverse items-center p-2 relative shadow-[0_0_15px_rgba(99,102,241,0.3)]">
                                    <div class="absolute -bottom-8 text-indigo-300 font-bold tracking-widest">מחסנית</div>
                                    ${state.stack.map(item => `
                                        <div class="w-full h-8 bg-indigo-500 border border-indigo-300 mb-1 rounded flex items-center justify-center text-white font-mono font-bold animate-drop-in">
                                            ${item}
                                        </div>
                                    `).join('')}
                                </div>
                                
                                <div class="flex flex-col gap-4 text-center items-center justify-center">
                                    <div class="w-24 h-24 rounded-full border-4 border-pink-400 bg-pink-900/50 flex flex-col items-center justify-center text-pink-200 shadow-[0_0_20px_rgba(244,63,94,0.5)]">
                                        <div class="text-xs font-bold mb-1">מצב NPDA</div>
                                        <div class="text-xl font-black">${getNpdaState()}</div>
                                    </div>
                                    <div class="text-slate-300 max-w-[200px] text-sm font-bold bg-slate-900 p-3 rounded-lg border border-slate-700">
                                        ${getNpdaActionText()}
                                    </div>
                                </div>
                            </div>
                        ` : `
                            <div class="flex-1 flex flex-col items-center justify-center">
                                <div class="w-48 h-48 rounded-full border-4 border-pink-400 bg-pink-900/50 flex flex-col items-center justify-center text-pink-200 shadow-[0_0_30px_rgba(244,63,94,0.5)]">
                                    <div class="text-lg font-bold mb-2 text-center">סורק רגולרי<br>(ללא מחסנית)</div>
                                    <div class="text-3xl font-black">👀</div>
                                </div>
                                <div class="mt-8 text-slate-300 text-center font-bold text-lg max-w-sm">
                                    ${state.guessedBranch === 'start' ? 'סורק את הקונפיגורציה הראשונה כדי לוודא שהיא לא q0w' : 'סורק את כל המחרוזת ומחפש היעדר מצב מקבל.'}
                                </div>
                            </div>
                        `}

                        ${state.successMessage ? `
                            <div class="absolute inset-0 bg-slate-900/90 flex items-center justify-center z-30 animate-fade-in-up p-4 backdrop-blur-sm">
                                <div class="bg-white p-8 rounded-3xl w-full max-w-md text-center shadow-2xl">
                                    <div class="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-200">
                                        <span class="text-5xl">✅</span>
                                    </div>
                                    <h4 class="text-3xl font-black text-emerald-600 mb-4">ה-NPDA הגיע למצב מקבל!</h4>
                                    <p class="text-slate-600 text-lg mb-6">${state.successMessage}</p>
                                    <button class="px-8 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-colors" data-action="reset">המשך</button>
                                </div>
                            </div>
                        ` : ''}

                        ${state.errorMessage ? `
                            <div class="absolute inset-0 bg-slate-900/90 flex items-center justify-center z-30 animate-fade-in-up p-4 backdrop-blur-sm">
                                <div class="bg-white p-8 rounded-3xl w-full max-w-md text-center shadow-2xl">
                                    <div class="w-20 h-20 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-200">
                                        <span class="text-5xl">❌</span>
                                    </div>
                                    <h4 class="text-3xl font-black text-rose-600 mb-4">הענף נדחה (נתקע)</h4>
                                    <p class="text-slate-600 text-lg mb-6">${state.errorMessage}</p>
                                    <button class="px-8 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-colors" data-action="reset">המשך</button>
                                </div>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
            <style>
                @keyframes dropIn { from { transform: translateY(-20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
                .animate-drop-in { animation: dropIn 0.2s ease-out forwards; }
                @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-in-up { animation: fadeInUp 0.4s ease-out forwards; }
            </style>
        `;

        if (window.MathJax) {
            MathJax.typesetPromise([wrapper]);
        }
        attachEvents();
    }

    function getCurrentStringHTML() {
        if (!state.historyType) return '<span class="text-slate-500 text-sm tracking-normal">בחר מחרוזת...</span>';
        let str = strings[state.historyType];
        
        return str.split('').map((c, i) => {
            let cl = 'text-slate-400';
            if (state.animating && i === state.stringIndex) cl = 'text-white bg-pink-500 rounded px-1';
            else if (state.animating && i < state.stringIndex) cl = 'text-slate-600';
            else if (state.animating && i > state.stringIndex) cl = 'text-slate-300';
            return `<span class="${cl} transition-colors duration-200 inline-block text-center">${c}</span>`;
        }).join('');
    }

    function getNpdaState() {
        if (!state.animating) return 'המתנה';
        if (state.guessedBranch === 'start') return 'קריאת $C_1$';
        if (state.guessedBranch === 'end') return 'חיפוש $q_{acc}$';
        
        // Trans branch
        let str = strings[state.historyType];
        if (state.stringIndex < str.indexOf('#')) return 'דוחף $C_i$';
        if (state.stringIndex >= str.indexOf('#') && state.stringIndex < str.indexOf('#', str.indexOf('#')+1)) return 'שולף ומשווה ל-$C_{i+1}^R$';
        return 'בדיקה הסתיימה';
    }

    function getNpdaActionText() {
        if (!state.animating) return 'ממתין להרצה.';
        let str = strings[state.historyType];
        let char = str[state.stringIndex];
        
        if (state.stringIndex < str.indexOf('#')) {
            return `קורא תו '${char}' ודוחף למחסנית.`;
        } else if (state.stringIndex === str.indexOf('#')) {
            return `קורא '#' ועובר למצב שליפה.`;
        } else {
            return `קורא תו '${char}' מהסרט ושולף מהמחסנית להשוואה (תוך כדי בדיקת לוגיקת המעבר).`;
        }
    }

    function attachEvents() {
        const typeSelect = wrapper.querySelector('#sim643-string');
        if (typeSelect) {
            typeSelect.addEventListener('change', (e) => {
                state.historyType = e.target.value === 'null' ? null : e.target.value;
                render();
            });
        }

        wrapper.querySelectorAll('[data-action="guess-start"]').forEach(b => {
            b.addEventListener('click', () => { if(!state.animating) { state.guessedBranch = 'start'; render(); } });
        });
        wrapper.querySelectorAll('[data-action="guess-end"]').forEach(b => {
            b.addEventListener('click', () => { if(!state.animating) { state.guessedBranch = 'end'; render(); } });
        });
        wrapper.querySelectorAll('[data-action="guess-trans"]').forEach(b => {
            b.addEventListener('click', () => { if(!state.animating) { state.guessedBranch = 'trans'; render(); } });
        });

        wrapper.querySelectorAll('[data-action="run-sim"]').forEach(b => {
            b.addEventListener('click', runSim);
        });
        wrapper.querySelectorAll('[data-action="reset"]').forEach(b => {
            b.addEventListener('click', () => {
                state.animating = false;
                state.stack = [];
                state.stringIndex = 0;
                state.errorMessage = null;
                state.successMessage = null;
                render();
            });
        });
    }

    function runSim() {
        state.animating = true;
        state.stack = [];
        state.stringIndex = 0;
        state.errorMessage = null;
        state.successMessage = null;
        render();

        if (state.guessedBranch === 'start') {
            runStartCheck();
        } else if (state.guessedBranch === 'end') {
            runEndCheck();
        } else if (state.guessedBranch === 'trans') {
            runTransCheck();
        }
    }

    function runStartCheck() {
        let str = strings[state.historyType];
        let firstConfig = str.split('#')[0];
        let isBad = (firstConfig !== "q0ab");
        
        let interval = setInterval(() => {
            if (state.stringIndex >= firstConfig.length) {
                clearInterval(interval);
                if (isBad) {
                    state.successMessage = "ה-NPDA זיהה בהצלחה שקונפיגורציית הפתיחה אינה תקינה (לא שווה ל-q0w), ולכן קיבל את המחרוזת כ'היסטוריה לא חוקית'.";
                } else {
                    state.errorMessage = "קונפיגורציית הפתיחה נמצאה תקינה. ענף זה נתקע ודוחה, שכן אין שגיאת פתיחה במחרוזת זו.";
                }
                render();
                return;
            }
            state.stringIndex++;
            render();
        }, 300);
    }

    function runEndCheck() {
        let str = strings[state.historyType];
        let hasAcc = str.includes("qA");
        
        let interval = setInterval(() => {
            if (state.stringIndex >= str.length) {
                clearInterval(interval);
                if (!hasAcc) {
                    state.successMessage = "ה-NPDA סיים לסרוק את כל המחרוזת ולא מצא אף מצב מקבל (qA). לכן המחרוזת התקבלה כ'היסטוריה לא חוקית'.";
                } else {
                    state.errorMessage = "ה-NPDA זיהה מצב מקבל (qA) במהלך הסריקה. ענף זה נתקע כיוון שלא ניתן להוכיח היעדר סיום תקין.";
                }
                render();
                return;
            }
            state.stringIndex++;
            render();
        }, 150);
    }

    function runTransCheck() {
        let str = strings[state.historyType];
        let parts = str.split('#');
        let C1 = parts[0];
        let C2R = parts[1] || "";
        
        let isBad = (state.historyType === 'bad_trans');
        
        let interval = setInterval(() => {
            if (state.stringIndex < C1.length) {
                state.stack.push(str[state.stringIndex]);
            } else if (state.stringIndex === C1.length) {
                // hash
            } else if (state.stringIndex < C1.length + 1 + C2R.length) {
                let char = str[state.stringIndex];
                state.stack.pop();
                
                // If it's the bad transition string, let's fake a mismatch near the end of C2R
                if (isBad && state.stringIndex === C1.length + C2R.length - 1) {
                    clearInterval(interval);
                    state.successMessage = "ה-NPDA זיהה אי-התאמה בלוגיקת המעבר! התו הנקרא מהסרט אינו תואם את המצופה מכללי המעבר של המכונה ביחס לראש המחסנית. המחרוזת מתקבלת!";
                    render();
                    return;
                }
            } else {
                clearInterval(interval);
                state.errorMessage = "ה-NPDA ביצע את כל השליפות וההשוואות בין $C_i$ ל-$C_{i+1}^R$ והמעבר נמצא תקין! ענף זה נתקע.";
                render();
                return;
            }
            state.stringIndex++;
            render();
        }, 400);
    }

    render();
}
