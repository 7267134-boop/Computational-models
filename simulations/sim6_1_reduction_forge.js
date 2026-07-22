function initSim_sim6_1_reduction_forge() {
    const wrapperId = 'sim-wrapper-6-1';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    // State
    let state = {
        selectedReduction: 'halt', // 'halt', 'etm'
        forgeBlocks: [],
        testResult: null,
        animating: false,
        testCases: [
            { id: 1, condition: 'M מקבלת את w', expectedYes: true },
            { id: 2, condition: 'M דוחה את w', expectedYes: false },
            { id: 3, condition: 'M בלולאה על w', expectedYes: false }
        ]
    };

    // Data Models
    const reductionsData = {
        'halt': {
            title: 'רדוקציה מ- $A_{TM}$ ל- $HALT_{TM}$',
            desc: 'עלינו לבנות מכונה $M\'$ כך ש-$M\'$ עוצרת תמיד אם ורק אם $M$ מקבלת את $w$. (כמובן, $M\'$ יכולה לרוץ על איזה $x$ שתרצה).',
            targetLang: '$HALT_{TM}$',
            blocksAvailable: [
                { id: 'b1', text: 'התעלם מהקלט $x$', code: 'ignore_x' },
                { id: 'b2', text: 'הרץ את $M$ על $w$', code: 'run_m_w' },
                { id: 'b3', text: 'אם $M$ מקבלת, קבל ועצור', code: 'if_acc_acc' },
                { id: 'b4', text: 'אם $M$ דוחה, היכנס ללולאה אינסופית', code: 'if_rej_loop' },
                { id: 'b5', text: 'אם $M$ דוחה, דחה ועצור', code: 'if_rej_rej' },
                { id: 'b6', text: 'הרץ את $M$ על $x$', code: 'run_m_x' }
            ],
            correctSequence: ['b1', 'b2', 'b3', 'b4'],
            correctAltSequence: ['b2', 'b3', 'b4'] 
        },
        'etm': {
            title: 'רדוקציה מ- $A_{TM}$ ל- $E_{TM}$',
            desc: 'עלינו לבנות מכונה $M_1$ כך ש-$L(M_1) = \\emptyset$ אם ורק אם $M$ לא מקבלת את $w$.',
            targetLang: '$E_{TM}$',
            blocksAvailable: [
                { id: 'e1', text: 'אם $x \\neq w$ דחה', code: 'if_neq_rej' },
                { id: 'e2', text: 'אם $x = w$ הרץ את $M$ על $w$', code: 'if_eq_run' },
                { id: 'e3', text: 'אם $M$ מקבלת, קבל', code: 'if_acc_acc' },
                { id: 'e4', text: 'התעלם מהקלט $x$', code: 'ignore_x' },
                { id: 'e5', text: 'הרץ את $M$ על כל קלט $x$', code: 'run_m_x' }
            ],
            correctSequence: ['e1', 'e2', 'e3'],
            correctAltSequence: ['e1', 'e2'] 
        }
    };

    function render() {
        const data = reductionsData[state.selectedReduction];
        
        wrapper.innerHTML = `
            <div class="font-sans flex flex-col md:flex-row gap-6 p-6 bg-slate-50 min-h-[600px] rounded-2xl" dir="rtl">
                
                <div class="w-full md:w-1/3 flex flex-col gap-4 z-10">
                    <div class="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
                        <h3 class="text-xl font-black text-slate-800 mb-4 flex items-center gap-2">
                            <span class="text-2xl">⚙️</span> בחר יעד לרדוקציה
                        </h3>
                        <div class="flex flex-col gap-2">
                            <button class="w-full text-right px-4 py-3 rounded-xl border-2 transition-all ${state.selectedReduction === 'halt' ? 'border-indigo-500 bg-indigo-50 text-indigo-700 font-bold' : 'border-slate-200 hover:border-indigo-300 text-slate-600'}" data-action="select-halt">
                                רדוקציה ל- $HALT_{TM}$
                            </button>
                            <button class="w-full text-right px-4 py-3 rounded-xl border-2 transition-all ${state.selectedReduction === 'etm' ? 'border-orange-500 bg-orange-50 text-orange-700 font-bold' : 'border-slate-200 hover:border-orange-300 text-slate-600'}" data-action="select-etm">
                                רדוקציה ל- $E_{TM}$
                            </button>
                        </div>
                    </div>

                    <div class="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex-1 flex flex-col">
                        <h3 class="text-xl font-black text-slate-800 mb-2 flex items-center gap-2">
                            <span class="text-2xl">🧪</span> בדיקת הנכונות
                        </h3>
                        <p class="text-sm text-slate-500 mb-4">כדי שהרדוקציה תהיה נכונה, על $M'$ לשמר את ה'כן/לא' עבור 3 מצבי הבסיס של מכונת הקלט $M$.</p>
                        
                        <div class="flex-1 flex flex-col gap-3">
                            ${state.testCases.map((tc, idx) => `
                                <div class="bg-slate-50 p-3 rounded-xl border border-slate-200 flex justify-between items-center transition-all ${state.testResult && state.testResult.cases[idx] === true ? 'bg-emerald-50 border-emerald-300' : ''} ${state.testResult && state.testResult.cases[idx] === false ? 'bg-rose-50 border-rose-300' : ''}">
                                    <span class="font-bold text-slate-700 text-sm">${tc.condition}</span>
                                    <span class="text-xl">
                                        ${!state.testResult ? '⏳' : (state.testResult.cases[idx] ? '✅' : '❌')}
                                    </span>
                                </div>
                            `).join('')}
                        </div>
                        
                        <button class="w-full mt-4 py-3 bg-slate-800 text-white font-bold rounded-xl hover:bg-slate-700 transition shadow disabled:opacity-50" data-action="run-test" ${state.animating ? 'disabled' : ''}>
                            הרץ בדיקה מלאה
                        </button>
                        <div id="sim6-1-feedback" class="mt-4 text-center font-bold min-h-[40px] text-sm"></div>
                    </div>
                </div>

                <div class="w-full md:w-2/3 flex flex-col gap-4 z-10">
                    <div class="bg-indigo-900 text-white p-6 rounded-2xl shadow-lg relative overflow-hidden h-full flex flex-col">
                        <div class="absolute -right-10 -top-10 opacity-10">
                            <svg width="200" height="200" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
                        </div>
                        
                        <h2 class="text-2xl font-black mb-2 relative z-10">${data.title}</h2>
                        <p class="text-indigo-200 text-sm mb-6 relative z-10 w-4/5 leading-relaxed">${data.desc}</p>
                        
                        <div class="flex flex-col gap-6 flex-1">
                            
                            <div>
                                <h4 class="text-indigo-300 text-xs uppercase font-bold tracking-widest mb-3">חלקים זמינים לבנייה (לחץ כדי להוסיף)</h4>
                                <div class="flex flex-wrap gap-2">
                                    ${data.blocksAvailable.map(b => `
                                        <button class="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-sm font-bold transition-all transform hover:-translate-y-1" data-action="add-block" data-id="${b.id}">
                                            ${b.text}
                                        </button>
                                    `).join('')}
                                </div>
                            </div>

                            <div class="flex-1 bg-slate-900/50 rounded-xl border-2 border-indigo-500/30 p-4 relative flex flex-col">
                                <h4 class="text-indigo-400 text-xs font-mono mb-4">function M'(x) {</h4>
                                
                                <div class="flex-1 flex flex-col gap-2 min-h-[200px]" id="sim6-1-code-area">
                                    ${state.forgeBlocks.length === 0 ? 
                                        `<div class="m-auto text-indigo-500/50 font-bold text-center border-2 border-dashed border-indigo-500/30 p-6 rounded-xl w-full">
                                            הוסף בלוקים כדי להרכיב את $M'$
                                        </div>` : 
                                        state.forgeBlocks.map((bId, idx) => {
                                            const block = data.blocksAvailable.find(x => x.id === bId);
                                            return `
                                                <div class="bg-indigo-600 px-4 py-3 rounded-lg text-white font-bold flex justify-between items-center shadow-md animate-fade-in-up">
                                                    <span>${idx + 1}. ${block.text}</span>
                                                    <button class="text-indigo-300 hover:text-white" data-action="remove-block" data-idx="${idx}">
                                                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                                    </button>
                                                </div>
                                            `;
                                        }).join('')
                                    }
                                </div>
                                
                                <h4 class="text-indigo-400 text-xs font-mono mt-4">}</h4>
                            </div>
                            
                            <div class="flex justify-end">
                                <button class="text-indigo-300 hover:text-white text-sm font-bold flex items-center gap-1" data-action="clear-blocks">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                    נקה קוד
                                </button>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
            <style>
                @keyframes fadeInUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-in-up { animation: fadeInUp 0.3s ease-out forwards; }
            </style>
        `;

        if (window.MathJax) {
            MathJax.typesetPromise([wrapper]);
        }
        attachEvents();
    }

    function attachEvents() {
        wrapper.querySelectorAll('[data-action="select-halt"]').forEach(b => {
            b.addEventListener('click', () => {
                if(state.selectedReduction === 'halt') return;
                state.selectedReduction = 'halt';
                state.forgeBlocks = [];
                state.testResult = null;
                render();
            });
        });

        wrapper.querySelectorAll('[data-action="select-etm"]').forEach(b => {
            b.addEventListener('click', () => {
                if(state.selectedReduction === 'etm') return;
                state.selectedReduction = 'etm';
                state.forgeBlocks = [];
                state.testResult = null;
                render();
            });
        });

        wrapper.querySelectorAll('[data-action="add-block"]').forEach(b => {
            b.addEventListener('click', (e) => {
                if(state.animating) return;
                const id = e.currentTarget.getAttribute('data-id');
                if(state.forgeBlocks.length < 5) {
                    state.forgeBlocks.push(id);
                    state.testResult = null;
                    render();
                }
            });
        });

        wrapper.querySelectorAll('[data-action="remove-block"]').forEach(b => {
            b.addEventListener('click', (e) => {
                if(state.animating) return;
                const idx = parseInt(e.currentTarget.getAttribute('data-idx'));
                state.forgeBlocks.splice(idx, 1);
                state.testResult = null;
                render();
            });
        });

        wrapper.querySelectorAll('[data-action="clear-blocks"]').forEach(b => {
            b.addEventListener('click', () => {
                if(state.animating) return;
                state.forgeBlocks = [];
                state.testResult = null;
                render();
            });
        });

        wrapper.querySelectorAll('[data-action="run-test"]').forEach(b => {
            b.addEventListener('click', runTest);
        });
    }

    function runTest() {
        if(state.animating) return;
        const data = reductionsData[state.selectedReduction];
        const fb = document.getElementById('sim6-1-feedback');
        
        if(state.forgeBlocks.length === 0) {
            fb.innerHTML = '<span class="text-rose-600">הקוד של המכונה ריק! אנא הוסף בלוקים.</span>';
            return;
        }

        state.animating = true;
        state.testResult = { cases: [null, null, null] };
        render();

        const currentBlocks = state.forgeBlocks.join(',');
        const correctBlocks = data.correctSequence.join(',');
        const correctAltBlocks = data.correctAltSequence.join(',');
        
        let isCorrect = (currentBlocks === correctBlocks) || (currentBlocks === correctAltBlocks);

        let caseIdx = 0;
        const interval = setInterval(() => {
            if(caseIdx >= 3) {
                clearInterval(interval);
                state.animating = false;
                render();
                const fb2 = document.getElementById('sim6-1-feedback');
                if(isCorrect) {
                    fb2.innerHTML = '<span class="text-emerald-600 text-lg">✨ כל הכבוד! הרדוקציה מדויקת לחלוטין! הפונקציה שלך משמרת את תכונת השפה בצורה מושלמת.</span>';
                } else {
                    fb2.innerHTML = '<span class="text-rose-600 text-lg">⚠️ הרדוקציה אינה משמרת את התכונה כראוי. בדוק מחדש את לוגיקת המכונה.</span>';
                }
                return;
            }

            state.testResult.cases[caseIdx] = isCorrect; 
            
            if (!isCorrect) {
                if (state.selectedReduction === 'halt' && !state.forgeBlocks.includes('b4')) {
                    state.testResult.cases[caseIdx] = (caseIdx !== 1);
                } else {
                    state.testResult.cases[caseIdx] = false;
                }
            }

            caseIdx++;
            render();
        }, 800);
    }

    render();
}
