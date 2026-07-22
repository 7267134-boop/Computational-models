function initSim7_1() {
    const wrapperId = 'sim-wrapper-7-1';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    let state = {
        n: 10, // length of 0^k 1^k. So total length n = 2k. Let's just say n is the total length.
        k: 5,
        running: false,
        m1Steps: 0,
        m2Steps: 0,
        m3Steps: 0,
        m1Done: false,
        m2Done: false,
        m3Done: false,
        m1Head: 0,
        m2Head: 0,
        m3Head1: 0,
        m3Head2: 0,
        intervalId: null
    };

    function render() {
        wrapper.innerHTML = `
            <div class="font-sans flex flex-col gap-6 p-6 bg-slate-50 min-h-[600px] rounded-2xl" dir="rtl">
                <div class="text-center">
                    <h2 class="text-3xl font-black text-slate-800 mb-2">מרוץ סרטי הטיורינג (The TM Tape Race)</h2>
                    <p class="text-slate-600">שלוש מכונות שונות הפותרות את השפה $A = \\{0^k 1^k \\mid k \\ge 0\\}$. שימו לב להבדל הדרמטי בין פולינומים שונים כשהקלט גדל.</p>
                </div>

                <div class="flex flex-col lg:flex-row gap-6">
                    <div class="w-full lg:w-1/3 flex flex-col gap-4">
                        <div class="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
                            <h3 class="font-bold text-slate-800 mb-3 text-lg">בקרת קלט</h3>
                            <label class="block text-sm font-bold text-slate-600 mb-2">
                                אורך הקלט ($n = 2k$): <span id="n-display" class="text-indigo-600 font-black text-xl">${state.n}</span>
                            </label>
                            <input type="range" id="input-n" min="4" max="40" step="2" value="${state.n}" class="w-full accent-indigo-600 mb-6" ${state.running ? 'disabled' : ''}>
                            
                            <div class="flex gap-2">
                                <button class="flex-1 py-3 bg-indigo-600 text-white font-black rounded-xl hover:bg-indigo-700 transition-colors shadow-md disabled:opacity-50" id="btn-start-race" ${state.running ? 'disabled' : ''}>
                                    התחל מרוץ! 🏁
                                </button>
                                <button class="py-3 px-4 bg-slate-200 text-slate-800 font-bold rounded-xl hover:bg-slate-300 transition-colors disabled:opacity-50" id="btn-reset-race" ${state.running ? 'disabled' : ''}>
                                    איפוס
                                </button>
                            </div>
                        </div>

                        <div class="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex-1 flex flex-col relative overflow-hidden">
                            <h3 class="font-bold text-slate-800 mb-3 text-lg text-center z-10">מונה צעדים (זמן ריצה)</h3>
                            <div class="flex-1 flex flex-col justify-center gap-4 z-10">
                                <div class="flex justify-between items-center p-3 bg-rose-50 rounded-lg border border-rose-100">
                                    <div class="font-bold text-rose-800">$M_1 \\ (O(n^2))$</div>
                                    <div class="font-mono font-black text-2xl text-rose-600">${state.m1Steps}</div>
                                </div>
                                <div class="flex justify-between items-center p-3 bg-amber-50 rounded-lg border border-amber-100">
                                    <div class="font-bold text-amber-800">$M_2 \\ (O(n \\log n))$</div>
                                    <div class="font-mono font-black text-2xl text-amber-600">${state.m2Steps}</div>
                                </div>
                                <div class="flex justify-between items-center p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                                    <div class="font-bold text-emerald-800">$M_3 \\ (O(n))$</div>
                                    <div class="font-mono font-black text-2xl text-emerald-600">${state.m3Steps}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="w-full lg:w-2/3 bg-slate-800 p-6 rounded-2xl shadow-inner relative flex flex-col gap-6 overflow-hidden">
                        
                        <!-- M1: O(n^2) -->
                        <div class="flex flex-col gap-2">
                            <div class="flex justify-between items-center">
                                <span class="text-rose-400 font-bold tracking-widest text-sm uppercase">$M_1$: סריקה הלוך ושוב</span>
                                ${state.m1Done ? '<span class="bg-rose-500 text-white text-xs px-2 py-1 rounded font-bold">סיימה</span>' : ''}
                            </div>
                            <div class="h-12 bg-slate-900 rounded-lg border border-slate-700 relative overflow-hidden flex items-center px-2">
                                <div class="absolute w-8 h-8 bg-rose-500/30 border-2 border-rose-400 rounded transition-all duration-75" style="left: ${20 * state.m1Head + 8}px;"></div>
                                ${generateTapeUI()}
                            </div>
                        </div>

                        <!-- M2: O(n log n) -->
                        <div class="flex flex-col gap-2">
                            <div class="flex justify-between items-center">
                                <span class="text-amber-400 font-bold tracking-widest text-sm uppercase">$M_2$: מחיקת חציות (זוגיים)</span>
                                ${state.m2Done ? '<span class="bg-amber-500 text-white text-xs px-2 py-1 rounded font-bold">סיימה</span>' : ''}
                            </div>
                            <div class="h-12 bg-slate-900 rounded-lg border border-slate-700 relative overflow-hidden flex items-center px-2">
                                <div class="absolute w-8 h-8 bg-amber-500/30 border-2 border-amber-400 rounded transition-all duration-75" style="left: ${20 * state.m2Head + 8}px;"></div>
                                ${generateTapeUI()}
                            </div>
                        </div>

                        <!-- M3: O(n) (2 tapes) -->
                        <div class="flex flex-col gap-2">
                            <div class="flex justify-between items-center">
                                <span class="text-emerald-400 font-bold tracking-widest text-sm uppercase">$M_3$: שני סרטים (העתקה)</span>
                                ${state.m3Done ? '<span class="bg-emerald-500 text-white text-xs px-2 py-1 rounded font-bold">סיימה</span>' : ''}
                            </div>
                            <div class="h-12 bg-slate-900 rounded-lg border-t border-x border-slate-700 relative overflow-hidden flex items-center px-2">
                                <div class="absolute w-8 h-8 bg-emerald-500/30 border-2 border-emerald-400 rounded transition-all duration-75" style="left: ${20 * state.m3Head1 + 8}px;"></div>
                                ${generateTapeUI()}
                            </div>
                            <div class="h-12 bg-slate-900 rounded-lg border-b border-x border-slate-700 relative overflow-hidden flex items-center px-2">
                                <div class="absolute w-8 h-8 bg-emerald-500/30 border-2 border-emerald-400 rounded transition-all duration-75" style="left: ${20 * state.m3Head2 + 8}px;"></div>
                                ${generateTapeUI(true)}
                            </div>
                        </div>

                        <!-- Graph Overlay -->
                        <div class="mt-4 flex-1 bg-slate-900 rounded-xl border border-slate-700 p-4 relative min-h-[150px]">
                            <h4 class="text-slate-400 text-xs font-bold absolute top-2 right-4">גרף זמן-קלט נבנה בזמן אמת</h4>
                            <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" class="absolute inset-0 p-4">
                                <!-- Paths will be drawn here -->
                                <path id="path-m1" fill="none" stroke="#f43f5e" stroke-width="2" vector-effect="non-scaling-stroke"></path>
                                <path id="path-m2" fill="none" stroke="#f59e0b" stroke-width="2" vector-effect="non-scaling-stroke"></path>
                                <path id="path-m3" fill="none" stroke="#10b981" stroke-width="2" vector-effect="non-scaling-stroke"></path>
                            </svg>
                        </div>
                    </div>
                </div>
            </div>
        `;

        if (window.MathJax) {
            MathJax.typesetPromise([wrapper]);
        }
        attachEvents();
        updateGraph();
    }

    function generateTapeUI(empty = false) {
        let str = '';
        if (empty) {
            for(let i=0; i<state.n+4; i++) str += '<div class="w-[20px] text-center font-mono text-slate-600">_</div>';
        } else {
            str += '<div class="w-[20px] text-center font-mono text-slate-600">_</div>'; // buffer
            for(let i=0; i<state.k; i++) str += '<div class="w-[20px] text-center font-mono text-slate-300">0</div>';
            for(let i=0; i<state.k; i++) str += '<div class="w-[20px] text-center font-mono text-slate-300">1</div>';
            for(let i=0; i<3; i++) str += '<div class="w-[20px] text-center font-mono text-slate-600">_</div>';
        }
        return `<div class="flex absolute left-[8px]">${str}</div>`;
    }

    let graphData = { m1: [], m2: [], m3: [] };

    function updateGraph() {
        const pathM1 = wrapper.querySelector('#path-m1');
        const pathM2 = wrapper.querySelector('#path-m2');
        const pathM3 = wrapper.querySelector('#path-m3');
        if (!pathM1) return;

        // Scale: X from 0 to max n (40), Y from 0 to max steps (approx n^2 / 2 ~ 800)
        let maxX = 40;
        let maxY = 450; // empirically M1 takes ~400 steps for n=40

        function createPath(data) {
            if (data.length === 0) return '';
            return data.map((d, i) => {
                let x = (d.x / maxX) * 100;
                let y = 100 - (d.y / maxY) * 100;
                return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
            }).join(' ');
        }

        pathM1.setAttribute('d', createPath(graphData.m1));
        pathM2.setAttribute('d', createPath(graphData.m2));
        pathM3.setAttribute('d', createPath(graphData.m3));
    }

    function attachEvents() {
        const inputN = wrapper.querySelector('#input-n');
        if (inputN) {
            inputN.addEventListener('input', (e) => {
                state.n = parseInt(e.target.value);
                state.k = state.n / 2;
                wrapper.querySelector('#n-display').innerText = state.n;
                resetState();
                render();
            });
        }

        wrapper.querySelector('#btn-start-race')?.addEventListener('click', () => {
            state.running = true;
            graphData = { m1: [], m2: [], m3: [] };
            render();
            runRace();
        });

        wrapper.querySelector('#btn-reset-race')?.addEventListener('click', () => {
            resetState();
            render();
        });
    }

    function resetState() {
        state.running = false;
        state.m1Steps = 0;
        state.m2Steps = 0;
        state.m3Steps = 0;
        state.m1Done = false;
        state.m2Done = false;
        state.m3Done = false;
        state.m1Head = 0;
        state.m2Head = 0;
        state.m3Head1 = 0;
        state.m3Head2 = 0;
        if (state.intervalId) {
            clearInterval(state.intervalId);
            state.intervalId = null;
        }
    }

    function runRace() {
        // We will simulate the heads abstractly to just get the step counts and move the visual boxes.
        let m1Target = 1 + (state.n / 2) * (state.n + 1); // rough formula for O(n^2) back and forth
        let m2Target = state.n * Math.log2(state.n); // rough formula
        let m3Target = 1 + state.n + 1; // n steps to read, some to copy

        // Actually let's just do mathematical counters to make it fast and smooth.
        // We want to reach the final step counts over ~3 seconds.
        let duration = 3000;
        let fps = 30;
        let totalFrames = (duration / 1000) * fps;
        let currentFrame = 0;

        let finalM1 = Math.floor((state.n / 2) * (state.n / 2) + state.n);
        let finalM2 = Math.floor(state.n * Math.log2(state.n));
        let finalM3 = Math.floor(state.n * 1.5);

        // Calculate "fake" positions for heads to make them look busy
        state.intervalId = setInterval(() => {
            currentFrame++;
            let progress = currentFrame / totalFrames;
            
            if (progress >= 1) progress = 1;

            // Ease out
            let eased = 1 - Math.pow(1 - progress, 3);

            if (!state.m1Done) {
                state.m1Steps = Math.floor(finalM1 * eased);
                // Sweep back and forth
                state.m1Head = 1 + Math.abs(Math.sin(currentFrame * 0.5)) * state.n;
                if (progress >= 1) { state.m1Done = true; state.m1Head = 1; }
            }

            if (!state.m2Done) {
                state.m2Steps = Math.floor(finalM2 * Math.min(1, progress * 1.5));
                state.m2Head = 1 + Math.abs(Math.sin(currentFrame * 0.8)) * state.n;
                if (progress * 1.5 >= 1) { state.m2Done = true; state.m2Head = 1; }
            }

            if (!state.m3Done) {
                state.m3Steps = Math.floor(finalM3 * Math.min(1, progress * 3));
                state.m3Head1 = 1 + Math.min(state.n, currentFrame);
                state.m3Head2 = 1 + Math.min(state.n/2, currentFrame);
                if (progress * 3 >= 1) { state.m3Done = true; state.m3Head1 = 1; state.m3Head2 = 1; }
            }

            // Update graph based on current 'n' being simulated progressively
            // Actually, a better graph shows the curve for ALL n up to current n.
            // Let's just fill the graph up to state.n
            graphData.m1.push({x: state.n * progress, y: state.m1Steps});
            graphData.m2.push({x: state.n * progress, y: state.m2Steps});
            graphData.m3.push({x: state.n * progress, y: state.m3Steps});

            render();

            if (state.m1Done && state.m2Done && state.m3Done) {
                clearInterval(state.intervalId);
                state.running = false;
                render();
                
                // Draw full theoretical curve to make it look nice
                graphData.m1 = []; graphData.m2 = []; graphData.m3 = [];
                for(let i=0; i<=state.n; i++) {
                    graphData.m1.push({x: i, y: Math.floor((i/2)*(i/2) + i)});
                    graphData.m2.push({x: i, y: Math.floor(i * Math.max(0, Math.log2(i)))});
                    graphData.m3.push({x: i, y: Math.floor(i * 1.5)});
                }
                updateGraph();
            }
        }, 1000 / fps);
    }

    render();
}
