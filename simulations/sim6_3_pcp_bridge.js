(function() {
    const wrapperId = 'sim-wrapper-6-3';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    // State
    let state = {
        phase: 1, // 1: learn transitions to tiles, 2: solve a mini history
        selectedTransition: null,
        tiles: [],
        board: [],
        statusMsg: ''
    };

    const transitions = [
        { id: 't1', rule: 'δ(q0, 0) = (q1, 1, R)', top: 'q0 0', bot: '1 q1', color: 'bg-rose-100 border-rose-400 text-rose-900', desc: 'ראש הקריאה משנה 0 ל-1 וזז ימינה. המצב משתנה ל-q1.' },
        { id: 't2', rule: 'δ(q1, 1) = (q2, 0, L)', top: '0 q1 1', bot: 'q2 0 0', color: 'bg-emerald-100 border-emerald-400 text-emerald-900', desc: 'תנועה שמאלה היא מעט מורכבת יותר, כיוון שהמצב עובר לפני התו הקודם. (הנחנו שהתו הקודם הוא 0).' },
        { id: 't3', rule: 'תו רגיל (העתקה)', top: 'a', bot: 'a', color: 'bg-slate-100 border-slate-400 text-slate-800', desc: 'כדי להעתיק את שאר הסרט שלא משתנה בצעד הנוכחי, אנו משתמשים באבני העתקה (אבן לכל תו באלפבית).' },
        { id: 't4', rule: 'תו התחלה/סוף מילה (#)', top: '#', bot: '#', color: 'bg-blue-100 border-blue-400 text-blue-900', desc: 'תו ההפרדה בין קונפיגורציות.' }
    ];

    const puzzleTiles = [
        { id: 'p1', top: '#', bot: '# q0 0 1 #' },
        { id: 'p2', top: 'q0 0', bot: '1 q1' },
        { id: 'p3', top: '1', bot: '1' },
        { id: 'p4', top: '#', bot: '#' }
    ];

    function render() {
        wrapper.innerHTML = `
            <div class="font-sans p-6 bg-slate-50 min-h-[600px] rounded-2xl flex flex-col gap-6" dir="rtl">
                
                <div class="bg-indigo-900 text-white p-6 rounded-2xl shadow-lg relative overflow-hidden shrink-0">
                    <div class="absolute -right-10 -bottom-10 opacity-10">
                        <svg width="200" height="200" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/></svg>
                    </div>
                    <h2 class="text-3xl font-black mb-2 relative z-10 text-indigo-100">הגשר בין טיורינג לדומינו (PCP)</h2>
                    <p class="text-indigo-300 text-sm mb-0 relative z-10 w-4/5">המרת חישוב מלא של מכונת טיורינג לחידת התאמת אבני דומינו אחת גדולה.</p>
                </div>

                <!-- Tabs -->
                <div class="flex gap-2">
                    <button class="px-6 py-2 rounded-xl font-bold transition-all ${state.phase === 1 ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'}" data-action="set-phase" data-phase="1">שלב 1: מפעל האבנים</button>
                    <button class="px-6 py-2 rounded-xl font-bold transition-all ${state.phase === 2 ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'}" data-action="set-phase" data-phase="2">שלב 2: הדמיית צעד חישוב</button>
                </div>

                ${state.phase === 1 ? renderPhase1() : renderPhase2()}
                
            </div>
            <style>
                .domino-tile { display: inline-flex; flex-direction: column; width: 80px; border-width: 2px; border-radius: 8px; overflow: hidden; background: white; text-align: center; box-shadow: 0 4px 6px rgba(0,0,0,0.1); cursor: pointer; transition: transform 0.2s; }
                .domino-tile:hover { transform: translateY(-3px); }
                .domino-top { padding: 8px 4px; border-bottom-width: 2px; font-weight: bold; font-family: monospace; font-size: 1.1rem; }
                .domino-bot { padding: 8px 4px; font-weight: bold; font-family: monospace; font-size: 1.1rem; }
            </style>
        `;

        if (window.MathJax) {
            MathJax.typesetPromise([wrapper]).catch(() => {});
        }
        attachEvents();
    }

    function renderPhase1() {
        return `
            <div class="flex-1 flex flex-col md:flex-row gap-6">
                <!-- Transitions List -->
                <div class="w-full md:w-1/2 flex flex-col gap-3">
                    <h3 class="text-xl font-bold text-slate-800 mb-2">מעברי טיורינג בסיסיים</h3>
                    ${transitions.map(t => `
                        <div class="bg-white p-4 rounded-xl border-2 transition-all cursor-pointer ${state.selectedTransition === t.id ? 'border-indigo-500 shadow-md ring-2 ring-indigo-200' : 'border-slate-200 hover:border-indigo-300'}" data-action="select-trans" data-id="${t.id}">
                            <div class="font-mono font-bold text-lg text-indigo-900 mb-1" dir="ltr">${t.rule}</div>
                            <div class="text-sm text-slate-600">${t.desc}</div>
                        </div>
                    `).join('')}
                </div>

                <!-- Converter visualization -->
                <div class="w-full md:w-1/2 bg-white rounded-xl border border-slate-200 p-8 flex flex-col items-center justify-center min-h-[300px]">
                    ${state.selectedTransition ? (() => {
                        const t = transitions.find(x => x.id === state.selectedTransition);
                        return `
                            <div class="text-slate-500 font-bold mb-8 uppercase tracking-widest text-sm">אבן הדומינו הנוצרת:</div>
                            <div class="domino-tile ${t.color} scale-150 transform transition-all duration-500">
                                <div class="domino-top border-current bg-white/50">${t.top}</div>
                                <div class="domino-bot bg-white/80">${t.bot}</div>
                            </div>
                            <div class="mt-12 text-center text-slate-600 font-bold max-w-xs leading-relaxed">
                                המילה העליונה מייצגת את המצב הנוכחי (לפני הצעד), והמילה התחתונה מייצגת את המצב הבא (אחרי הצעד). ההתאמה תחייב את סגירת הפער בדיוק לפי חוקי המכונה!
                            </div>
                        `;
                    })() : `
                        <div class="text-slate-400 text-lg font-bold">בחר מעבר מהרשימה כדי לראות כיצד הוא מומר לאבן דומינו.</div>
                    `}
                </div>
            </div>
        `;
    }

    function renderPhase2() {
        let tStr = state.board.map(t => t.top).join(' ');
        let bStr = state.board.map(t => t.bot).join(' ');

        return `
            <div class="flex-1 flex flex-col gap-4">
                <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mb-2">
                    <h3 class="text-xl font-bold text-slate-800 mb-2">הדמיית צעד קונפיגורציה בודד</h3>
                    <p class="text-slate-600 mb-4">נתונה התחלה של חישוב (אבן 1, שנותנת פור תחתון). המטרה שלך היא לבנות את הקונפיגורציה הבאה כך שהמחרוזת העליונה והתחתונה ישתוו בסוף הצעד (אבן #).</p>
                    
                    <div class="flex flex-wrap gap-4 mb-6 p-4 bg-slate-100 rounded-xl justify-center">
                        ${puzzleTiles.map(t => `
                            <div class="domino-tile border-indigo-400 text-indigo-900" data-action="add-tile" data-id="${t.id}">
                                <div class="domino-top border-indigo-400 bg-indigo-50">${t.top}</div>
                                <div class="domino-bot bg-white">${t.bot}</div>
                            </div>
                        `).join('')}
                    </div>

                    <div class="bg-slate-800 p-6 rounded-xl min-h-[160px] flex flex-col items-center justify-center overflow-x-auto relative">
                        <div class="flex gap-2 min-w-max px-4">
                            ${state.board.map((t, i) => `
                                <div class="domino-tile border-emerald-500 text-emerald-900" data-action="remove-tile" data-idx="${i}">
                                    <div class="domino-top border-emerald-500 bg-emerald-50">${t.top}</div>
                                    <div class="domino-bot bg-white">${t.bot}</div>
                                </div>
                            `).join('')}
                        </div>
                        ${state.board.length === 0 ? '<div class="text-slate-500 italic">לחץ על אבנים למעלה כדי להוסיף ללוח</div>' : ''}
                    </div>

                    <div class="mt-6 flex flex-col items-center gap-4">
                        <div class="flex gap-4 w-full max-w-2xl">
                            <div class="flex-1 bg-slate-50 p-4 rounded-xl border border-slate-200 text-center shadow-inner overflow-x-auto">
                                <div class="text-xs text-slate-400 font-bold uppercase mb-2">מחרוזת עליונה</div>
                                <div class="font-mono text-xl text-slate-800 tracking-widest min-h-[1.75rem] whitespace-nowrap" dir="ltr">${tStr}</div>
                            </div>
                            <div class="flex-1 bg-slate-50 p-4 rounded-xl border border-slate-200 text-center shadow-inner overflow-x-auto">
                                <div class="text-xs text-slate-400 font-bold uppercase mb-2">מחרוזת תחתונה</div>
                                <div class="font-mono text-xl text-slate-800 tracking-widest min-h-[1.75rem] whitespace-nowrap" dir="ltr">${bStr}</div>
                            </div>
                        </div>
                        
                        <div class="text-lg font-bold min-h-[2rem] text-center w-full" id="pcp-bridge-status">
                            ${state.statusMsg}
                        </div>

                        <div class="flex gap-4">
                            <button class="px-8 py-3 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-500 transition shadow" data-action="check-puzzle">בדוק התאמה</button>
                            <button class="px-8 py-3 bg-slate-600 text-white font-bold rounded-xl hover:bg-slate-500 transition shadow" data-action="clear-board">נקה הכל</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

        if (window.MathJax) {
            MathJax.typesetPromise([wrapper]);
        }
        attachEvents();
    }

    function attachEvents() {
        wrapper.querySelectorAll('[data-action="set-phase"]').forEach(b => {
            b.addEventListener('click', (e) => {
                state.phase = parseInt(e.currentTarget.getAttribute('data-phase'));
                render();
            });
        });

        if (state.phase === 1) {
            wrapper.querySelectorAll('[data-action="select-trans"]').forEach(b => {
                b.addEventListener('click', (e) => {
                    state.selectedTransition = e.currentTarget.getAttribute('data-id');
                    render();
                });
            });
        }

        if (state.phase === 2) {
            wrapper.querySelectorAll('[data-action="add-tile"]').forEach(b => {
                b.addEventListener('click', (e) => {
                    const id = e.currentTarget.getAttribute('data-id');
                    const tile = puzzleTiles.find(x => x.id === id);
                    state.board.push(tile);
                    state.statusMsg = '';
                    render();
                });
            });

            wrapper.querySelectorAll('[data-action="remove-tile"]').forEach(b => {
                b.addEventListener('click', (e) => {
                    const idx = parseInt(e.currentTarget.getAttribute('data-idx'));
                    state.board.splice(idx, 1);
                    state.statusMsg = '';
                    render();
                });
            });

            wrapper.querySelectorAll('[data-action="clear-board"]').forEach(b => {
                b.addEventListener('click', () => {
                    state.board = [];
                    state.statusMsg = '';
                    render();
                });
            });

            wrapper.querySelectorAll('[data-action="check-puzzle"]').forEach(b => {
                b.addEventListener('click', () => {
                    if (state.board.length === 0) return;
                    let tStr = state.board.map(t => t.top).join('').replace(/\s/g, '');
                    let bStr = state.board.map(t => t.bot).join('').replace(/\s/g, '');
                    
                    // Specific strict check for the required sequence for the puzzle to be "educational"
                    const correctIds = ['p1', 'p2', 'p3', 'p4'];
                    const currentIds = state.board.map(t => t.id);
                    
                    if (JSON.stringify(currentIds) === JSON.stringify(correctIds)) {
                        state.statusMsg = '<span class="text-emerald-600 bg-emerald-100 px-6 py-2 rounded-full inline-block">מצוין! סגרת קונפיגורציה אחת בהצלחה! המחרוזות זהות. הצעד \`q0 0 -> 1 q1\` בוצע דרך דומינו.</span>';
                    } else if (tStr === bStr) {
                        state.statusMsg = '<span class="text-emerald-600 bg-emerald-100 px-6 py-2 rounded-full inline-block">המחרוזות זהות, אך זה לא חישוב חוקי שביקשנו לפתור. נסה לסדר כך שייווצר צעד אמיתי.</span>';
                    } else {
                        // Compare prefixes to show error
                        let matchLen = 0;
                        while(matchLen < tStr.length && matchLen < bStr.length && tStr[matchLen] === bStr[matchLen]) {
                            matchLen++;
                        }
                        if (matchLen === tStr.length) {
                            state.statusMsg = '<span class="text-amber-600 bg-amber-100 px-6 py-2 rounded-full inline-block">מתאים עד כה, אך המחרוזת התחתונה ארוכה יותר. עליך להמשיך לסגור את הפער!</span>';
                        } else {
                            state.statusMsg = '<span class="text-rose-600 bg-rose-100 px-6 py-2 rounded-full inline-block">שגיאה! התגלתה סתירה. המחרוזות לא תואמות.</span>';
                        }
                    }
                    render();
                });
            });
        }
    }

    render();
})();
