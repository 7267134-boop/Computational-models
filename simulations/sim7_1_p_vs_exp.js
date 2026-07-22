function initSim_sim7_1_p_vs_exp() {
    const wrapperId = 'sim-wrapper-7-1';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    let state = {
        n: 4,
        polySteps: 0,
        expSteps: 0,
        polyMax: 16,
        expMax: 16,
        isRunning: false,
        polyFinished: false,
        expFinished: false,
        speed: 10 // steps per frame
    };

    let animationFrameId = null;

    function reset() {
        state.polySteps = 0;
        state.expSteps = 0;
        state.polyMax = state.n * state.n;
        state.expMax = Math.pow(2, state.n);
        state.polyFinished = false;
        state.expFinished = false;
        state.isRunning = false;
        if(animationFrameId) cancelAnimationFrame(animationFrameId);
        render();
    }

    function start() {
        if (state.isRunning) return;
        if (state.polyFinished && state.expFinished) reset();
        state.isRunning = true;
        
        let lastTime = performance.now();
        
        function loop(time) {
            if (!state.isRunning) return;
            
            // Calculate dynamic speed based on N, to make sure it doesn't take hours but still shows the difference
            // Poly finishes in reasonable time. Exp finishes in reasonable time ONLY if N <= 10.
            let dt = time - lastTime;
            lastTime = time;
            
            // Steps to add per frame
            let pSteps = Math.ceil(state.polyMax / 120); // poly finishes in ~2 seconds at 60fps
            if (pSteps < 1) pSteps = 1;
            
            // For EXP, we want it to be same raw speed as poly for fairness, 
            // OR we give them the same "clock rate".
            // Let's give them the SAME clock rate! That's the point.
            // Clock rate: say, 5 steps per frame.
            let clockRate = state.speed; 
            if (state.n > 12) clockRate = Math.pow(1.5, state.n-8); // scale up a bit so we aren't waiting forever, but exp will still take way longer.
            
            if (!state.polyFinished) {
                state.polySteps += clockRate;
                if (state.polySteps >= state.polyMax) {
                    state.polySteps = state.polyMax;
                    state.polyFinished = true;
                }
            }
            
            if (!state.expFinished) {
                state.expSteps += clockRate;
                if (state.expSteps >= state.expMax) {
                    state.expSteps = state.expMax;
                    state.expFinished = true;
                }
            }

            renderVisuals();

            if (state.polyFinished && state.expFinished) {
                state.isRunning = false;
                renderControls();
                return;
            }

            animationFrameId = requestAnimationFrame(loop);
        }
        animationFrameId = requestAnimationFrame(loop);
        renderControls();
    }

    function renderVisuals() {
        // Update Poly Grid
        const polyCountEl = wrapper.querySelector('#poly-count');
        const polyBarEl = wrapper.querySelector('#poly-bar');
        if(polyCountEl) polyCountEl.innerText = Math.floor(state.polySteps) + " / " + state.polyMax;
        if(polyBarEl) polyBarEl.style.width = (state.polySteps / state.polyMax * 100) + "%";

        const pGrid = wrapper.querySelector('#poly-grid');
        if (pGrid) {
            // we have n*n cells. light up the ones < polySteps
            const cells = pGrid.children;
            const steps = Math.floor(state.polySteps);
            // Optimization: only update up to steps, but DOM is slow if we do it every frame for large grids.
            // Let's just update the threshold.
            // A CSS custom property approach is faster!
            pGrid.style.setProperty('--filled', steps);
        }

        // Update Exp Counter
        const expCountEl = wrapper.querySelector('#exp-count');
        const expBarEl = wrapper.querySelector('#exp-bar');
        if(expCountEl) expCountEl.innerText = Math.floor(state.expSteps) + " / " + state.expMax;
        if(expBarEl) expBarEl.style.width = (Math.min(100, state.expSteps / state.expMax * 100)) + "%";

        const eBits = wrapper.querySelector('#exp-bits');
        if (eBits) {
            // state.expSteps represents a binary number.
            const binStr = Math.floor(state.expSteps).toString(2).padStart(state.n, '0');
            // update bits
            for(let i=0; i<state.n; i++) {
                const bitDiv = eBits.children[i];
                if (bitDiv && bitDiv.innerText !== binStr[i]) {
                    bitDiv.innerText = binStr[i];
                    bitDiv.className = binStr[i] === '1' 
                        ? "w-8 h-10 flex items-center justify-center bg-rose-500 text-white font-mono text-xl font-bold rounded shadow-inner"
                        : "w-8 h-10 flex items-center justify-center bg-slate-200 text-slate-500 font-mono text-xl font-bold rounded shadow-inner";
                }
            }
        }
    }

    function renderControls() {
        const btnStart = wrapper.querySelector('[data-action="start"]');
        const btnReset = wrapper.querySelector('[data-action="reset"]');
        if(btnStart) {
            btnStart.disabled = state.isRunning || (state.polyFinished && state.expFinished);
            btnStart.innerHTML = state.isRunning ? 'רץ...' : 'התחל מרוץ';
            if (state.isRunning) {
                btnStart.classList.add('opacity-50', 'cursor-not-allowed');
            } else {
                btnStart.classList.remove('opacity-50', 'cursor-not-allowed');
            }
        }
    }

    function render() {
        // Build the grid HTML efficiently
        let gridHTML = '';
        if (state.n <= 20) {
            for(let i=0; i<state.n*state.n; i++) {
                gridHTML += \`<div class="cell bg-slate-200 rounded-sm w-3 h-3 transition-colors duration-100"></div>\`;
            }
        } else {
            gridHTML = \`<div class="col-span-full text-center text-slate-400 font-bold p-4">רשת גדולה מדי להצגה (\${state.n*state.n} תאים).</div>\`;
        }

        let bitsHTML = '';
        for(let i=0; i<state.n; i++) {
            bitsHTML += \`<div class="w-8 h-10 flex items-center justify-center bg-slate-200 text-slate-500 font-mono text-xl font-bold rounded shadow-inner transition-colors duration-75">0</div>\`;
        }

        wrapper.innerHTML = \`
            <style>
                /* Fast CSS trick to color grid cells based on a CSS variable --filled */
                #poly-grid {
                    counter-reset: cell 0;
                }
                #poly-grid .cell {
                    counter-increment: cell 1;
                }
                /* We use a tiny JS helper to apply active class instead for better compatibility, or CSS child selectors */
                .active-cell { background-color: #3b82f6 !important; }
            </style>
            <div class="font-sans p-6 bg-slate-50 min-h-[600px] rounded-2xl flex flex-col gap-6" dir="rtl">
                
                <div class="bg-indigo-900 text-white p-6 rounded-2xl shadow-lg relative overflow-hidden shrink-0">
                    <h2 class="text-3xl font-black mb-2 text-indigo-100">מרוץ הסיבוכיות: P מול EXP</h2>
                    <p class="text-indigo-300 text-sm mb-0">למה אנחנו כל כך רוצים אלגוריתמים פולינומיים? צפו בהבדל התהומי בין פולינום ($n^2$) למעריך ($2^n$) ככל שגודל הקלט גדל אפילו במעט.</p>
                </div>

                <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-6">
                    <div class="flex-1">
                        <label class="block text-sm font-bold text-slate-700 mb-2">גודל הקלט ($n$): <span id="n-display" class="text-indigo-600 text-lg">\${state.n}</span></label>
                        <input type="range" id="n-slider" min="1" max="25" step="1" value="\${state.n}" class="w-full cursor-pointer accent-indigo-600" \${state.isRunning ? 'disabled' : ''}>
                    </div>
                    <div class="flex gap-3 shrink-0 mt-6">
                        <button class="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-500 transition shadow" data-action="start">
                            התחל מרוץ
                        </button>
                        <button class="px-6 py-3 bg-slate-600 text-white font-bold rounded-xl hover:bg-slate-500 transition shadow" data-action="reset">
                            איפוס
                        </button>
                    </div>
                </div>

                <div class="flex flex-col lg:flex-row gap-6 flex-1">
                    
                    <!-- P Machine -->
                    <div class="flex-1 bg-white p-6 rounded-xl border-t-4 border-t-blue-500 border-slate-200 shadow-sm flex flex-col items-center relative overflow-hidden">
                        <h3 class="text-2xl font-black text-blue-600 mb-1">המכונה הפולינומית (P)</h3>
                        <p class="text-slate-500 text-sm font-bold mb-6 font-mono">Time = O(n²)</p>
                        
                        <div class="w-full bg-slate-100 rounded-full h-4 mb-2 overflow-hidden shadow-inner">
                            <div id="poly-bar" class="bg-blue-500 h-4 rounded-full transition-all duration-75" style="width: 0%"></div>
                        </div>
                        <div id="poly-count" class="font-mono text-xl font-bold text-slate-700 mb-8">0 / \${state.polyMax}</div>

                        <div class="flex-1 flex items-center justify-center w-full">
                            <div id="poly-grid" class="grid gap-1 place-content-center" style="grid-template-columns: repeat(\${state.n}, minmax(0, 1fr));">
                                \${gridHTML}
                            </div>
                        </div>
                        \${state.polyFinished && !state.expFinished ? '<div class="absolute inset-0 bg-blue-500/10 flex items-center justify-center pointer-events-none"><div class="bg-blue-600 text-white px-6 py-3 rounded-xl font-black text-2xl transform -rotate-12 shadow-xl border-4 border-blue-300">סיימה בהצלחה!</div></div>' : ''}
                    </div>

                    <!-- EXP Machine -->
                    <div class="flex-1 bg-white p-6 rounded-xl border-t-4 border-t-rose-500 border-slate-200 shadow-sm flex flex-col items-center relative overflow-hidden">
                        <h3 class="text-2xl font-black text-rose-600 mb-1">המכונה המעריכית (EXP)</h3>
                        <p class="text-slate-500 text-sm font-bold mb-6 font-mono">Time = O(2ⁿ)</p>
                        
                        <div class="w-full bg-slate-100 rounded-full h-4 mb-2 overflow-hidden shadow-inner">
                            <div id="exp-bar" class="bg-rose-500 h-4 rounded-full transition-all duration-75" style="width: 0%"></div>
                        </div>
                        <div id="exp-count" class="font-mono text-xl font-bold text-slate-700 mb-8">0 / \${state.expMax}</div>

                        <div class="flex-1 flex items-center justify-center w-full flex-col gap-4">
                            <div class="text-slate-400 text-sm font-bold">סורקת את כל האפשרויות הבינאריות:</div>
                            <div id="exp-bits" class="flex gap-1 flex-wrap justify-center max-w-full overflow-hidden">
                                \${state.n <= 25 ? bitsHTML : '<div class="text-slate-400 font-bold p-4">יותר מדי סיביות להצגה</div>'}
                            </div>
                            \${state.n >= 20 ? '<div class="text-rose-500 font-bold mt-4 animate-pulse">אזהרה: מספר צעדים אסטרונומי!</div>' : ''}
                        </div>
                    </div>

                </div>
            </div>
        \`;

        if (window.MathJax) {
            MathJax.typesetPromise([wrapper]);
        }
        attachEvents();
        
        // Setup initial grid observation
        const pGrid = wrapper.querySelector('#poly-grid');
        if (pGrid) {
            // Monkey patch the style.setProperty to also update child classes for visuals
            const originalSet = pGrid.style.setProperty.bind(pGrid.style);
            pGrid.style.setProperty = function(prop, val) {
                originalSet(prop, val);
                if (prop === '--filled') {
                    const children = pGrid.children;
                    const max = Math.min(val, children.length);
                    // Fast update
                    for(let i=0; i<max; i++) {
                        if (!children[i].classList.contains('active-cell')) {
                            children[i].classList.add('active-cell');
                        }
                    }
                }
            }
        }
        renderVisuals();
        renderControls();
    }

    function attachEvents() {
        const slider = wrapper.querySelector('#n-slider');
        if(slider) {
            slider.addEventListener('input', (e) => {
                state.n = parseInt(e.target.value);
                wrapper.querySelector('#n-display').innerText = state.n;
                reset(); // automatically resets and re-renders
            });
        }

        wrapper.querySelectorAll('[data-action="start"]').forEach(b => b.addEventListener('click', start));
        wrapper.querySelectorAll('[data-action="reset"]').forEach(b => b.addEventListener('click', reset));
    }

    render();
}
