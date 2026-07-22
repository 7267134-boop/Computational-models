function initSim_sim6_4_lba_loop() {
    const wrapperId = 'sim-wrapper-6-4-1';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    const ALPHABET_SIZE = 2; // {0, 1}
    const TAPE_LENGTH = 3;
    const NUM_STATES = 3; // q0, q1, q2
    const MAX_CONFIGS = NUM_STATES * Math.pow(ALPHABET_SIZE, TAPE_LENGTH) * TAPE_LENGTH; // 3 * 8 * 3 = 72

    // State
    let state = {
        tape: ['1', '0', '1'],
        headPos: 0,
        currentState: 'q0',
        history: [], // array of { state, headPos, tapeStr, id }
        isRunning: false,
        isLoopCaught: false,
        runInterval: null,
        stepCount: 0,
        loopData: null
    };

    // A specific TM logic designed to loop inside a small space
    function nextStep() {
        // Simple logic that guarantees a loop
        // q0: if 1 -> write 0, move R, state q1
        //     if 0 -> write 1, move R, state q0
        // q1: if 0 -> write 1, move L, state q2
        //     if 1 -> write 0, move R, state q1
        // q2: if 1 -> write 1, move L, state q0
        //     if 0 -> write 0, move R, state q0
        // boundary hits reverse direction
        
        const cell = state.tape[state.headPos];
        let write = cell;
        let move = 1; // 1 for R, -1 for L
        let nextState = state.currentState;

        if (state.currentState === 'q0') {
            if (cell === '1') { write = '0'; move = 1; nextState = 'q1'; }
            else { write = '1'; move = 1; nextState = 'q0'; }
        } else if (state.currentState === 'q1') {
            if (cell === '0') { write = '1'; move = -1; nextState = 'q2'; }
            else { write = '0'; move = 1; nextState = 'q1'; }
        } else if (state.currentState === 'q2') {
            if (cell === '1') { write = '1'; move = -1; nextState = 'q0'; }
            else { write = '0'; move = 1; nextState = 'q0'; }
        }

        // Apply LBA boundaries
        let nextPos = state.headPos + move;
        if (nextPos >= TAPE_LENGTH) {
            nextPos = TAPE_LENGTH - 1; // hit right wall
        } else if (nextPos < 0) {
            nextPos = 0; // hit left wall
        }

        return { write, nextPos, nextState };
    }

    function render() {
        const tapeHtml = state.tape.map((c, i) => `
            <div class="w-16 h-16 flex items-center justify-center text-2xl font-mono font-bold border-2 ${i === state.headPos ? 'border-indigo-500 bg-indigo-100 shadow-inner' : 'border-slate-300 bg-white'} rounded relative transition-colors duration-200">
                ${c}
                ${i === state.headPos ? `<div class="absolute -bottom-8 bg-indigo-600 text-white text-xs px-2 py-1 rounded font-bold whitespace-nowrap">ראש: ${state.currentState}</div>` : ''}
            </div>
        `).join('');

        wrapper.innerHTML = `
            <div class="font-sans p-6 bg-slate-50 min-h-[600px] rounded-2xl flex flex-col gap-6" dir="rtl">
                
                <div class="bg-indigo-900 text-white p-6 rounded-2xl shadow-lg relative overflow-hidden shrink-0">
                    <h2 class="text-3xl font-black mb-2 relative z-10 text-indigo-100">לוכד הלולאות החסום (LBA)</h2>
                    <p class="text-indigo-300 text-sm mb-0 relative z-10">ב-LBA, הזיכרון חסום לאורך הקלט. כתוצאה מכך, יש מספר סופי של קונפיגורציות. אם סימולטור חוצה את סף המקסימום, הוא בהכרח חזר על קונפיגורציה (עיקרון שובך היונים), ולכן נכנס ללולאה.</p>
                </div>

                <div class="flex flex-col lg:flex-row gap-6 flex-1">
                    
                    <!-- LBA Machine Area -->
                    <div class="w-full lg:w-2/3 flex flex-col gap-4">
                        <div class="bg-white p-6 rounded-xl border-4 ${state.isLoopCaught ? 'border-rose-500 shadow-rose-200/50' : 'border-slate-300'} shadow-sm relative flex-1 flex flex-col justify-center items-center">
                            
                            ${state.isLoopCaught ? `
                                <div class="absolute top-4 bg-rose-600 text-white px-6 py-2 rounded-full font-black text-xl animate-pulse shadow-lg flex items-center gap-2">
                                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                                    לולאה זוהתה!
                                </div>
                            ` : ''}

                            <!-- The Tape inside "Iron Walls" -->
                            <div class="flex items-center gap-2 my-12 bg-slate-200 p-4 rounded-xl border-x-8 border-slate-700 relative">
                                <div class="absolute -left-3 -top-2 -bottom-2 w-3 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiM0NzU1NjkiLz48cGF0aCBkPSJNMCAwTDQgNFpNMSAwTDQgM1oiIHN0cm9rZT0iIzMzNDE1NSIgc3Ryb2tlLXdpZHRoPSIwLjUiLz48L3N2Zz4=')] border-r border-slate-900 shadow-lg"></div>
                                <div class="absolute -right-3 -top-2 -bottom-2 w-3 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiM0NzU1NjkiLz48cGF0aCBkPSJNMCAwTDQgNFpNMSAwTDQgM1oiIHN0cm9rZT0iIzMzNDE1NSIgc3Ryb2tlLXdpZHRoPSIwLjUiLz48L3N2Zz4=')] border-l border-slate-900 shadow-lg"></div>
                                
                                ${tapeHtml}
                            </div>

                            <div class="flex gap-4">
                                <button class="px-6 py-2 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-500 disabled:opacity-50 transition" data-action="run" ${state.isLoopCaught || state.isRunning ? 'disabled' : ''}>
                                    ▶️ הפעל סימולציה
                                </button>
                                <button class="px-6 py-2 bg-amber-500 text-white font-bold rounded-lg hover:bg-amber-400 disabled:opacity-50 transition" data-action="pause" ${!state.isRunning ? 'disabled' : ''}>
                                    ⏸️ השהה
                                </button>
                                <button class="px-6 py-2 bg-slate-600 text-white font-bold rounded-lg hover:bg-slate-500 transition" data-action="reset">
                                    🔄 איפוס
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Dashboard / History -->
                    <div class="w-full lg:w-1/3 flex flex-col gap-4">
                        <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                            <h4 class="font-bold text-slate-800 mb-2">מקסימום קונפיגורציות אפשריות</h4>
                            <div class="text-3xl font-black text-indigo-600 font-mono tracking-widest">${MAX_CONFIGS}</div>
                            <div class="text-xs text-slate-500 mt-1" dir="ltr">|Q| × |Γ|^|w| × |w| = 3 × 2^3 × 3</div>
                        </div>

                        <div class="bg-slate-800 flex-1 rounded-xl p-4 flex flex-col overflow-hidden relative">
                            <h4 class="font-bold text-slate-200 mb-2 flex justify-between">
                                <span>היסטוריית קונפיגורציות</span>
                                <span class="bg-slate-700 px-2 rounded text-slate-300 font-mono">${state.stepCount} / ${MAX_CONFIGS}</span>
                            </h4>
                            <div class="flex-1 overflow-y-auto dark-scroll flex flex-col gap-1 pr-2" id="lba-history-list">
                                ${state.history.map((h, i) => {
                                    let isDuplicate = false;
                                    if(state.loopData && (state.loopData.index1 === i || state.loopData.index2 === i)) {
                                        isDuplicate = true;
                                    }
                                    
                                    return `
                                    <div class="px-2 py-1 rounded text-sm font-mono flex justify-between items-center transition-colors ${isDuplicate ? 'bg-rose-500 text-white font-bold scale-105 shadow-md' : 'text-slate-400 hover:bg-slate-700'}">
                                        <span>${i}. [${h.tapeStr}] (q=${h.state}, pos=${h.headPos})</span>
                                        ${isDuplicate ? '<span>⚠️</span>' : ''}
                                    </div>
                                    `;
                                }).join('')}
                            </div>
                            
                            ${state.isLoopCaught ? `
                                <div class="absolute bottom-0 left-0 right-0 bg-rose-600 p-4 text-white text-center font-bold text-sm shadow-[0_-10px_20px_rgba(0,0,0,0.3)]">
                                    המכונה חזרה על קונפיגורציה שכבר הייתה בצעד ${state.loopData.index1}.<br>לכן, היא בלולאה אינסופית.
                                </div>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;

        if (window.MathJax) {
            MathJax.typesetPromise([wrapper]).catch(() => {});
        }
        attachEvents();
        
        // Auto scroll history
        const historyList = document.getElementById('lba-history-list');
        if (historyList) {
            historyList.scrollTop = historyList.scrollHeight;
        }
    }

    function recordState() {
        const confStr = state.tape.join('') + '|' + state.currentState + '|' + state.headPos;
        
        // Check for loop
        const prevIndex = state.history.findIndex(h => h.id === confStr);
        if (prevIndex !== -1) {
            // Loop caught!
            state.loopData = { index1: prevIndex, index2: state.history.length };
            state.history.push({ state: state.currentState, headPos: state.headPos, tapeStr: state.tape.join(''), id: confStr });
            state.isLoopCaught = true;
            pause();
            render();
            return true;
        }

        state.history.push({ state: state.currentState, headPos: state.headPos, tapeStr: state.tape.join(''), id: confStr });
        return false;
    }

    function step() {
        if (state.isLoopCaught) return;
        
        if (state.stepCount === 0 && state.history.length === 0) {
            recordState();
            render();
            return;
        }

        const next = nextStep();
        state.tape[state.headPos] = next.write;
        state.headPos = next.nextPos;
        state.currentState = next.nextState;
        state.stepCount++;
        
        const looped = recordState();
        if (!looped) {
            render();
        }
    }

    function run() {
        if(state.isRunning || state.isLoopCaught) return;
        state.isRunning = true;
        render(); // update buttons
        state.runInterval = setInterval(step, 400);
    }

    function pause() {
        if(!state.isRunning) return;
        state.isRunning = false;
        clearInterval(state.runInterval);
        render();
    }

    function attachEvents() {
        wrapper.querySelectorAll('[data-action="run"]').forEach(b => {
            b.addEventListener('click', run);
        });

        wrapper.querySelectorAll('[data-action="pause"]').forEach(b => {
            b.addEventListener('click', pause);
        });

        wrapper.querySelectorAll('[data-action="reset"]').forEach(b => {
            b.addEventListener('click', () => {
                pause();
                state = {
                    tape: ['1', '0', '1'],
                    headPos: 0,
                    currentState: 'q0',
                    history: [],
                    isRunning: false,
                    isLoopCaught: false,
                    runInterval: null,
                    stepCount: 0,
                    loopData: null
                };
                render();
            });
        });
    }

    render();
}
