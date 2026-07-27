function initSim_sim7_4_reduction_clique() {
    const wrapperId = 'sim-wrapper-7-4';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    // 3SAT Formula: C1 AND C2
    // C1: x1 v x2 v ~x3
    // C2: ~x1 v x2 v x3

    const nodes = [
        // Clause 1
        { id: 0, label: 'x₁', clause: 1, cx: 150, cy: 100 },
        { id: 1, label: 'x₂', clause: 1, cx: 50, cy: 200 },
        { id: 2, label: '¬x₃', clause: 1, cx: 250, cy: 200 },
        // Clause 2
        { id: 3, label: '¬x₁', clause: 2, cx: 650, cy: 100 },
        { id: 4, label: 'x₂', clause: 2, cx: 550, cy: 200 },
        { id: 5, label: 'x₃', clause: 2, cx: 750, cy: 200 }
    ];

    // Edges between compatible literals in different clauses
    // Exclude (0,3) because x1 and ~x1
    // Exclude (2,5) because ~x3 and x3
    // Include all others between C1 and C2
    const validEdges = [
        [0, 4], [0, 5],
        [1, 3], [1, 4], [1, 5],
        [2, 3], [2, 4]
    ];

    let state = {
        phase: 0, // 0: start, 1: draw edges, 2: find clique
        animating: false
    };

    function reset() {
        state.phase = 0;
        state.animating = false;
        render();
    }

    function drawEdges() {
        if (state.phase !== 0) return;
        state.phase = 1;
        state.animating = true;
        render();
        setTimeout(() => {
            state.animating = false;
            render();
        }, 1000); // 1s animation time handled by CSS but we unlock state
    }

    function findClique() {
        if (state.phase !== 1) return;
        state.phase = 2;
        state.animating = true;
        render();
        setTimeout(() => {
            state.animating = false;
            render();
        }, 1000);
    }

    function render() {
        let edgesHTML = '';
        if (state.phase >= 1) {
            validEdges.forEach(e => {
                const n1 = nodes[e[0]];
                const n2 = nodes[e[1]];

                // If phase 2, highlight a specific clique. 
                // A valid clique is 1 and 4 (x2=T). Both are 'x2'.
                let isClique = state.phase === 2 && ((e[0] === 1 && e[1] === 4) || (e[0] === 4 && e[1] === 1));

                let edgeClass = isClique ? 'stroke-rose-500 stroke-[6px] drop-shadow-[0_0_8px_rgba(244,63,94,0.8)] z-20' : 'stroke-slate-300 stroke-[3px] z-0';

                edgesHTML += `
                    <line x1="${n1.cx}" y1="${n1.cy}" x2="${n2.cx}" y2="${n2.cy}" 
                          class="${edgeClass} transition-all duration-1000"
                          style="stroke-dasharray: 1000; stroke-dashoffset: ${state.phase === 1 && state.animating ? 1000 : 0}; animation: ${state.phase === 1 && state.animating ? 'dash 1s forwards' : 'none'};" />
                `;
            });
        }

        let nodesHTML = '';
        nodes.forEach(n => {
            let isClique = state.phase === 2 && (n.id === 1 || n.id === 4);
            let bgClass = isClique ? 'bg-rose-500 border-rose-200 text-white shadow-[0_0_20px_rgba(244,63,94,0.8)]' : 'bg-white border-slate-300 text-slate-700 shadow-sm';

            nodesHTML += `
                <div class="absolute w-16 h-16 -ml-8 -mt-8 rounded-full border-4 flex items-center justify-center font-bold text-xl z-10 transition-all duration-1000 ${bgClass}" 
                     style="left: ${n.cx}px; top: ${n.cy}px;">
                     ${n.label}
                </div>
            `;
        });

        wrapper.innerHTML = `
            <style>
                @keyframes dash {
                    to { stroke-dashoffset: 0; }
                }
            </style>
            <div class="font-sans p-6 bg-slate-50 min-h-[600px] rounded-2xl flex flex-col gap-6" dir="rtl">
                
                <div class="bg-indigo-900 text-white p-6 rounded-2xl shadow-lg relative overflow-hidden shrink-0">
                    <h2 class="text-3xl font-black mb-2 text-indigo-100">רדוקציה: מ-3SAT ל-CLIQUE</h2>
                    <p class="text-indigo-300 text-sm mb-0">רדוקציית גאדג'טים קלאסית. לכל פסוקית בונים משולש. נמתח קשתות בין כל שני קודקודים שאינם סותרים אחד את השני. הפסוקית מסופקת אם ורק אם בגרף המקושר יש קליקה בגודל מספר הפסוקיות ($k=2$).</p>
                </div>

                <div class="flex-1 bg-white p-8 rounded-xl border border-slate-200 shadow-sm flex flex-col">
                    
                    <div class="flex justify-center gap-12 mb-8">
                        <div class="text-center">
                            <div class="text-slate-500 font-bold mb-1">פסוקית 1</div>
                            <div class="text-2xl font-mono font-black text-slate-800 bg-slate-100 px-6 py-2 rounded-lg border border-slate-200">
                                (x₁ ∨ x₂ ∨ ¬x₃)
                            </div>
                        </div>
                        <div class="text-3xl font-black text-slate-400 self-center">AND</div>
                        <div class="text-center">
                            <div class="text-slate-500 font-bold mb-1">פסוקית 2</div>
                            <div class="text-2xl font-mono font-black text-slate-800 bg-slate-100 px-6 py-2 rounded-lg border border-slate-200">
                                (¬x₁ ∨ x₂ ∨ x₃)
                            </div>
                        </div>
                    </div>

                    <div class="relative w-full h-[350px] bg-slate-50 border border-slate-200 rounded-xl overflow-hidden mb-6 mx-auto" style="max-width: 900px;">
                        <svg width="100%" height="100%" class="absolute inset-0 z-0">
                            ${edgesHTML}
                        </svg>
                        ${nodesHTML}
                        
                        <!-- Triangles BG -->
                        <svg width="100%" height="100%" class="absolute inset-0 z-0 opacity-20 pointer-events-none">
                            <polygon points="150,100 50,200 250,200" fill="none" stroke="#3b82f6" stroke-width="4" stroke-dasharray="10 5"/>
                            <polygon points="650,100 550,200 750,200" fill="none" stroke="#3b82f6" stroke-width="4" stroke-dasharray="10 5"/>
                        </svg>
                    </div>

                    <div class="flex justify-center gap-4">
                        <button class="px-8 py-3 font-bold rounded-xl shadow transition ${state.phase === 0 ? 'bg-indigo-600 text-white hover:bg-indigo-500' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}" id="btn-draw-edges" ${state.phase !== 0 ? 'disabled' : ''}>
                            שלב 1: מתח קשתות (ללא סתירות)
                        </button>
                        <button class="px-8 py-3 font-bold rounded-xl shadow transition ${state.phase === 1 ? 'bg-rose-600 text-white hover:bg-rose-500' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}" id="btn-find-clique" ${state.phase !== 1 ? 'disabled' : ''}>
                            שלב 2: חפש קליקה בגודל k=2
                        </button>
                        <button class="px-6 py-3 bg-slate-600 text-white font-bold rounded-xl hover:bg-slate-500 transition shadow" id="btn-reset">
                            איפוס
                        </button>
                    </div>

                    ${state.phase === 2 && !state.animating ? `
                        <div class="mt-6 text-center animate-fade-in bg-rose-50 text-rose-800 p-4 rounded-lg font-bold">
                            קליקה נמצאה! ההשמה $x_2 = True$ מספקת את שתי הפסוקיות ללא סתירה.
                        </div>
                    ` : ''}

                </div>
            </div>
        `;

        wrapper.querySelector('#btn-draw-edges')?.addEventListener('click', drawEdges);
        wrapper.querySelector('#btn-find-clique')?.addEventListener('click', findClique);
        wrapper.querySelector('#btn-reset')?.addEventListener('click', reset);

        if (window.MathJax) {
            MathJax.typesetPromise([wrapper]);
        }
    }

    render();
}
