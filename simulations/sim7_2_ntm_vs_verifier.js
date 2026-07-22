function initSim7_2() {
    const wrapperId = 'sim-wrapper-7-2';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    let state = {
        mode: 'idle', // idle, ntm_running, verifier_running
        ntmNodes: 1,
        verifierPath: [], // [1, 3, 4...]
        graph: {
            nodes: [
                {id: 0, x: 50, y: 50},
                {id: 1, x: 150, y: 30},
                {id: 2, x: 250, y: 80},
                {id: 3, x: 200, y: 180},
                {id: 4, x: 80, y: 150}
            ],
            edges: [
                [0,1], [1,2], [2,3], [3,4], [4,0], [0,3], [1,4]
            ]
        },
        verifierStep: 0,
        verifierStatus: null, // null, 'success', 'fail'
        intervalId: null
    };

    function render() {
        wrapper.innerHTML = `
            <div class="font-sans flex flex-col gap-6 p-6 bg-slate-50 min-h-[600px] rounded-2xl" dir="rtl">
                <div class="text-center">
                    <h2 class="text-3xl font-black text-slate-800 mb-2">הדו-קרב: חיפוש מול אימות (NTM vs Verifier)</h2>
                    <p class="text-slate-600">בעיית מסלול המילטון (HAMPATH). השוו בין הזמן שלוקח <b>למצוא</b> את המסלול בעץ חיפוש, לבין הזמן שלוקח <b>לוודא</b> מסלול נתון.</p>
                </div>

                <div class="flex flex-col lg:flex-row gap-6 h-[500px]">
                    <!-- NTM Side -->
                    <div class="w-full lg:w-1/2 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
                        <div class="bg-rose-50 p-4 border-b border-rose-100 flex justify-between items-center">
                            <h3 class="font-bold text-rose-800 text-lg">מכונה אי-דטרמיניסטית (NTM)</h3>
                            <button class="px-4 py-2 bg-rose-600 text-white font-bold rounded-lg hover:bg-rose-700 transition-colors shadow-sm disabled:opacity-50" data-action="run-ntm" ${state.mode !== 'idle' ? 'disabled' : ''}>
                                חפש עיוור! 💥
                            </button>
                        </div>
                        <div class="flex-1 bg-slate-900 p-4 relative overflow-hidden flex flex-col items-center justify-start">
                            <div class="absolute inset-0 opacity-20 pointer-events-none" style="background-image: radial-gradient(#fb7185 1px, transparent 1px); background-size: 20px 20px;"></div>
                            
                            <div class="z-10 flex flex-col items-center gap-2 mt-4 text-center">
                                <div class="text-rose-400 font-bold tracking-widest text-sm uppercase">עץ חישוב (סיבוכיות זמן $O(n!)$)</div>
                                <div class="text-5xl font-black font-mono text-white">${state.ntmNodes.toLocaleString()}</div>
                                <div class="text-slate-400 text-xs">מסלולים נבדקו</div>
                            </div>
                            
                            ${state.mode === 'ntm_running' ? `
                                <div class="absolute bottom-10 left-10 right-10 h-32 flex justify-center items-end overflow-hidden">
                                    <div class="w-full h-full flex justify-between items-end gap-1 opacity-50">
                                        ${Array(50).fill(0).map(() => `<div class="bg-rose-500 w-1 rounded-t" style="height: ${Math.random() * 100}%; animation: pulse ${Math.random() * 0.5 + 0.2}s infinite alternate;"></div>`).join('')}
                                    </div>
                                </div>
                                <div class="absolute inset-0 bg-rose-500/10 animate-pulse pointer-events-none"></div>
                            ` : ''}
                        </div>
                    </div>

                    <!-- Verifier Side -->
                    <div class="w-full lg:w-1/2 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
                        <div class="bg-emerald-50 p-4 border-b border-emerald-100 flex justify-between items-center">
                            <h3 class="font-bold text-emerald-800 text-lg">מוודא דטרמיניסטי (Verifier)</h3>
                            <button class="px-4 py-2 bg-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-300 transition-colors shadow-sm disabled:opacity-50" data-action="reset" ${state.mode === 'idle' ? 'disabled' : ''}>
                                איפוס
                            </button>
                        </div>
                        <div class="flex-1 p-4 flex flex-col relative">
                            <div class="text-sm text-slate-600 mb-2 font-bold text-center">
                                ${state.mode === 'verifier_running' ? 'המוודא בודק כעת את העדות בזמן פולינומי...' : 
                                  state.verifierStatus === 'success' ? '<span class="text-emerald-600 text-lg">✅ העדות תקינה! נמצא מסלול המילטון.</span>' : 
                                  state.verifierStatus === 'fail' ? '<span class="text-rose-600 text-lg">❌ העדות שגויה.</span>' : 
                                  'הזן עדות: לחץ על הצמתים בגרף כדי לבנות מסלול (דרושים 5 צמתים).'}
                            </div>
                            
                            <div class="flex justify-center mb-4 min-h-[30px]">
                                ${state.verifierPath.length > 0 ? `
                                    <div class="flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-full border border-slate-300 font-mono font-bold text-slate-700 shadow-inner">
                                        ${state.verifierPath.map((n, i) => `
                                            <span class="${i < state.verifierStep ? (state.verifierStatus==='fail' && i===state.verifierStep-1 ? 'text-rose-500' : 'text-emerald-500') : ''}">${n}</span>
                                            ${i < state.verifierPath.length - 1 ? '<span class="text-slate-400">→</span>' : ''}
                                        `).join('')}
                                    </div>
                                ` : ''}
                            </div>

                            <div class="relative flex-1 bg-slate-50 border border-slate-200 rounded-xl shadow-inner flex justify-center items-center overflow-hidden">
                                <svg width="100%" height="100%" viewBox="0 0 300 250" class="absolute inset-0 m-auto max-w-[300px]">
                                    <!-- Edges -->
                                    ${state.graph.edges.map(e => `
                                        <line x1="${state.graph.nodes[e[0]].x}" y1="${state.graph.nodes[e[0]].y}" 
                                              x2="${state.graph.nodes[e[1]].x}" y2="${state.graph.nodes[e[1]].y}" 
                                              stroke="#cbd5e1" stroke-width="2" />
                                    `).join('')}
                                    
                                    <!-- Verifier Path Highlights -->
                                    ${state.verifierStep > 1 ? state.verifierPath.slice(0, state.verifierStep).map((n, i) => {
                                        if (i === 0) return '';
                                        let prev = state.verifierPath[i-1];
                                        let edgeExists = state.graph.edges.some(e => (e[0]===prev && e[1]===n) || (e[1]===prev && e[0]===n));
                                        let color = edgeExists ? '#34d399' : '#fb7185';
                                        return `
                                            <line x1="${state.graph.nodes[prev].x}" y1="${state.graph.nodes[prev].y}" 
                                                  x2="${state.graph.nodes[n].x}" y2="${state.graph.nodes[n].y}" 
                                                  stroke="${color}" stroke-width="4" stroke-linecap="round" class="animate-draw" />
                                        `;
                                    }).join('') : ''}

                                    <!-- Nodes -->
                                    ${state.graph.nodes.map(n => `
                                        <circle cx="${n.x}" cy="${n.y}" r="15" 
                                                fill="${state.verifierPath.includes(n.id) ? (state.verifierStep > state.verifierPath.indexOf(n.id) ? '#34d399' : '#60a5fa') : '#fff'}" 
                                                stroke="${state.verifierPath.includes(n.id) ? '#1d4ed8' : '#94a3b8'}" 
                                                stroke-width="3" 
                                                class="cursor-pointer hover:scale-110 transition-transform origin-center"
                                                data-node="${n.id}" />
                                        <text x="${n.x}" y="${n.y+4}" text-anchor="middle" font-size="12" font-family="monospace" font-weight="bold" fill="${state.verifierPath.includes(n.id) ? '#fff' : '#475569'}" pointer-events="none">${n.id}</text>
                                    `).join('')}
                                </svg>
                            </div>
                            
                            ${state.verifierPath.length === 5 && state.mode === 'idle' ? `
                                <button class="absolute bottom-6 left-1/2 transform -translate-x-1/2 px-6 py-3 bg-emerald-600 text-white font-black rounded-xl hover:bg-emerald-700 transition-colors shadow-lg animate-bounce" data-action="run-verifier">
                                    אמת את העדות ($O(n^2)$)
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
            <style>
                @keyframes draw { from { stroke-dasharray: 0 1000; } to { stroke-dasharray: 1000 0; } }
                .animate-draw { animation: draw 0.3s ease-out forwards; }
            </style>
        `;

        if (window.MathJax) {
            MathJax.typesetPromise([wrapper]);
        }
        attachEvents();
    }

    function attachEvents() {
        wrapper.querySelector('[data-action="run-ntm"]')?.addEventListener('click', runNTM);
        wrapper.querySelector('[data-action="run-verifier"]')?.addEventListener('click', runVerifier);
        wrapper.querySelector('[data-action="reset"]')?.addEventListener('click', resetState);
        
        wrapper.querySelectorAll('[data-node]').forEach(circle => {
            circle.addEventListener('click', (e) => {
                if (state.mode !== 'idle') return;
                let id = parseInt(e.target.getAttribute('data-node'));
                
                // Allow deselecting the last node
                if (state.verifierPath[state.verifierPath.length - 1] === id) {
                    state.verifierPath.pop();
                    render();
                    return;
                }
                
                if (state.verifierPath.length < 5 && !state.verifierPath.includes(id)) {
                    state.verifierPath.push(id);
                    render();
                }
            });
        });
    }

    function resetState() {
        state.mode = 'idle';
        state.ntmNodes = 1;
        state.verifierPath = [];
        state.verifierStep = 0;
        state.verifierStatus = null;
        if (state.intervalId) { clearInterval(state.intervalId); state.intervalId = null; }
        render();
    }

    function runNTM() {
        state.mode = 'ntm_running';
        state.ntmNodes = 1;
        render();
        
        let multiplier = 1;
        state.intervalId = setInterval(() => {
            multiplier *= 1.5;
            state.ntmNodes += Math.floor(Math.random() * 10 * multiplier);
            if (state.ntmNodes > 99999999) state.ntmNodes = 99999999;
            render();
        }, 100);
    }

    function runVerifier() {
        state.mode = 'verifier_running';
        state.verifierStep = 1;
        render();
        
        state.intervalId = setInterval(() => {
            let prev = state.verifierPath[state.verifierStep - 1];
            let curr = state.verifierPath[state.verifierStep];
            
            // Check edge
            let edgeExists = state.graph.edges.some(e => (e[0]===prev && e[1]===curr) || (e[1]===prev && e[0]===curr));
            
            state.verifierStep++;
            
            if (!edgeExists) {
                state.verifierStatus = 'fail';
                state.mode = 'idle';
                clearInterval(state.intervalId);
            } else if (state.verifierStep === 5) {
                state.verifierStatus = 'success';
                state.mode = 'idle';
                clearInterval(state.intervalId);
            }
            
            render();
        }, 600);
    }

    render();
}
