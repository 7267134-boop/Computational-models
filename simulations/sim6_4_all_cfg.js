function initSim_sim6_4_all_cfg() {
    const wrapperId = 'sim-wrapper-6-4-2';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    // We simulate a PDA that looks for an error between C1 and C2^R
    // Input string: a valid C1, #, a C2^R with a deliberate error
    const inputStr = "0q01#10q10"; // C1: 0 q0 1, valid C2 would be 1 q1 1 (assuming q0 1 -> q1 1 R). 
    // Here C2 is 0 q1 01 => C2^R is 10q10. Wait, if C1=0q01, and δ(q0,1)=(q1,0,L).
    // Then next config is q1 0 0. C2^R would be 0 0 q1.
    // Let's use a simpler one: C1: a b q0 c. C2: a q1 b c (left move). C2^R: c b q1 a.
    
    // Let's use a very visual string. 
    // C1: A A q0 B
    // Valid C2 (assume q0 B -> q1 C R): A A C q1
    // Reversed Valid C2^R: q1 C A A
    // Input with ERROR: A A q0 B # A C C q1
    
    // State
    let state = {
        input: ['A','A','q0','B','#','A','C','C','q1'],
        pointer: 0,
        stack: [],
        phase: 'push', // push, match, accept
        isErrorFound: false,
        msg: 'המכסנית אוגרת את $C_1$ (הקונפיגורציה הראשונה) כדי שנוכל להשוות אותה אחר כך.'
    };

    function render() {
        wrapper.innerHTML = `
            <div class="font-sans p-6 bg-slate-50 min-h-[600px] rounded-2xl flex flex-col gap-6" dir="rtl">
                
                <div class="bg-purple-900 text-white p-6 rounded-2xl shadow-lg relative overflow-hidden shrink-0">
                    <h2 class="text-3xl font-black mb-2 relative z-10 text-purple-100">רשת ההיסטוריה ודקדוקים (PDA)</h2>
                    <p class="text-purple-300 text-sm mb-0 relative z-10">כדי לבדוק שהיסטוריית חישוב היא חוקית (או פגומה), אוטומט מחסנית דוחף קונפיגורציה אחת למחסנית, ומשווה אותה עם הבאה בתור. זו הסיבה שהקונפיגורציה הזוגית נכתבת הפוך ($C_2^R$) - כדי שהשליפה מהמחסנית תהיה בדיוק בסדר הנכון!</p>
                </div>

                <div class="flex flex-col lg:flex-row gap-6 flex-1">
                    
                    <!-- Left: Tape & Control -->
                    <div class="w-full lg:w-2/3 flex flex-col gap-4">
                        <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center">
                            
                            <h3 class="text-xl font-bold text-slate-800 mb-6 w-full text-right">סרט הקלט</h3>
                            
                            <div class="flex gap-1 mb-8 overflow-x-auto p-4 max-w-full">
                                ${state.input.map((char, i) => `
                                    <div class="flex flex-col items-center">
                                        <div class="w-12 h-16 flex items-center justify-center text-xl font-mono font-bold border-2 rounded transition-all duration-300 ${i < state.pointer ? 'bg-slate-100 border-slate-200 text-slate-400' : (i === state.pointer ? 'bg-purple-100 border-purple-500 text-purple-700 shadow-md transform -translate-y-2' : 'bg-white border-slate-300')}">
                                            ${char}
                                        </div>
                                        ${i === state.pointer ? '<div class="text-2xl mt-2 animate-bounce">⬆️</div>' : '<div class="h-8 mt-2"></div>'}
                                    </div>
                                `).join('')}
                            </div>

                            <div class="bg-slate-100 p-4 rounded-xl border border-slate-200 w-full mb-6">
                                <div class="font-bold text-slate-700 text-center text-lg min-h-[3rem] flex items-center justify-center" id="allcfg-status">
                                    ${state.msg}
                                </div>
                            </div>

                            <div class="flex gap-4">
                                <button class="px-8 py-3 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-500 disabled:opacity-50 transition shadow" data-action="step" ${state.phase === 'accept' || state.pointer >= state.input.length ? 'disabled' : ''}>
                                    צעד הבא
                                </button>
                                <button class="px-6 py-3 bg-slate-600 text-white font-bold rounded-xl hover:bg-slate-500 transition shadow" data-action="reset">
                                    התחל מחדש
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Right: Stack -->
                    <div class="w-full lg:w-1/3 flex flex-col gap-4">
                        <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex-1 flex flex-col items-center relative overflow-hidden">
                            <h3 class="text-xl font-bold text-slate-800 mb-2 w-full text-right">מחסנית (Stack)</h3>
                            
                            ${state.isErrorFound ? `
                                <div class="absolute inset-0 z-10 bg-emerald-500/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center animate-fade-in">
                                    <div class="text-6xl mb-4">🎉</div>
                                    <h2 class="text-2xl font-black text-white mb-2">שגיאה אותרה! המילה מתקבלת!</h2>
                                    <p class="text-emerald-100 font-bold text-sm">האוטומט (והדקדוק השקול לו) מחפש לזהות כל מילה שיש בה "באג" בחישוב. ברגע שהוא מוצא חוסר התאמה שמפר את חוקי המכונה, הוא מקבל את המילה כי היא "לא היסטוריית חישוב חוקית".</p>
                                </div>
                            ` : ''}

                            <!-- Stack Container -->
                            <div class="w-32 flex-1 border-x-4 border-b-4 border-slate-700 rounded-b-lg mt-8 flex flex-col justify-end p-2 gap-1 bg-slate-50 relative">
                                <!-- Elements -->
                                ${state.stack.map((char, idx) => `
                                    <div class="w-full bg-indigo-500 text-white font-mono font-bold text-xl py-2 text-center rounded shadow-sm border border-indigo-700">
                                        ${char}
                                    </div>
                                `).join('')}
                                ${state.stack.length === 0 ? '<div class="text-slate-400 text-center w-full py-4 font-bold opacity-50">מחסנית ריקה</div>' : ''}
                            </div>
                        </div>
                    </div>

                </div>
            </div>
            <style>
                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                .animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
            </style>
        `;

        if (window.MathJax) {
            MathJax.typesetPromise([wrapper]).catch(() => {});
        }
        attachEvents();
    }

    function step() {
        if (state.pointer >= state.input.length || state.phase === 'accept') return;

        const char = state.input[state.pointer];

        if (state.phase === 'push') {
            if (char === '#') {
                state.phase = 'match';
                state.msg = 'הגענו ל-#. כעת מתחילים לשלוף מהמחסנית ולהשוות לתווים הבאים ($C_2^R$).';
            } else {
                state.stack.unshift(char); // Push (unshift makes index 0 the top of the visual stack)
                state.msg = `דוחף '${char}' למחסנית.`;
            }
        } else if (state.phase === 'match') {
            if (state.stack.length > 0) {
                const popped = state.stack.shift();
                
                // Demo logic: wait for a mismatch!
                // C1 is "AAq0B" -> pushed as B, q0, A, A (top to bottom)
                // Wait, if input is A, A, q0, B.
                // Stack reads: B (top), q0, A, A.
                // C2^R input is A, C, C, q1.
                // Step 1 of match: reads A. Popped is B. 
                // MISMATCH!
                
                if (popped !== char && !(popped === 'q0' || popped === 'B' || popped === 'A')) {
                    // Simple demo check
                }

                // Actually, let's script the precise response for our specific string
                if (char === 'C' && popped === 'q0') {
                    state.msg = `<span class="text-rose-600 font-bold">שליפה: '${popped}', קלט: '${char}'. אי התאמה שאינה נובעת ממעבר חוקי של המכונה!</span>`;
                    state.isErrorFound = true;
                    state.phase = 'accept';
                } else {
                    state.msg = `שולף '${popped}' ומשווה לקלט '${char}'. (תקין או שינוי חוקי של המכונה)`;
                }
            } else {
                state.msg = 'מחסנית ריקה.';
            }
        }

        state.pointer++;
        render();
    }

    function attachEvents() {
        wrapper.querySelectorAll('[data-action="step"]').forEach(b => {
            b.addEventListener('click', step);
        });

        wrapper.querySelectorAll('[data-action="reset"]').forEach(b => {
            b.addEventListener('click', () => {
                state = {
                    input: ['A','A','q0','B','#','A','C','C','q1'],
                    pointer: 0,
                    stack: [],
                    phase: 'push',
                    isErrorFound: false,
                    msg: 'המכסנית אוגרת את $C_1$ (הקונפיגורציה הראשונה) כדי שנוכל להשוות אותה אחר כך.'
                };
                render();
            });
        });
    }

    render();
}
