function initSim_sim6_4_lba_graph() {
    const wrapperId = 'sim-wrapper-6-4-4';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    const TOTAL_CONFIGS = 16;
    let state = {
        animating: false,
        nodes: [], // { id, x, y, visited: false, isCurrent: false }
        edges: [], // { from, to }
        currentNode: null,
        steps: 0,
        path: [], // history of visited nodes
        loopDetected: false
    };

    function initNodes() {
        state.nodes = [];
        state.edges = [];
        state.path = [];
        state.steps = 0;
        state.loopDetected = false;
        
        let cx = 200, cy = 200, r = 150;
        for (let i = 0; i < TOTAL_CONFIGS; i++) {
            let angle = (i * 2 * Math.PI) / TOTAL_CONFIGS - Math.PI / 2;
            state.nodes.push({
                id: i,
                x: cx + r * Math.cos(angle),
                y: cy + r * Math.sin(angle),
                visited: false,
                isCurrent: false,
                label: `C${i+1}`
            });
        }
        
        // Let's create a deterministic path that loops
        // e.g., 0 -> 4 -> 9 -> 14 -> 3 -> 7 -> 11 -> 3
        state.pathDef = [0, 4, 9, 14, 3, 7, 11, 15, 2, 8, 1, 5, 12, 6, 10, 13, 3];
        state.currentNode = state.pathDef[0];
        state.nodes[state.currentNode].isCurrent = true;
        state.nodes[state.currentNode].visited = true;
        state.path.push(state.currentNode);
    }

    initNodes();

    function render() {
        wrapper.innerHTML = `
            <div class="font-sans flex flex-col gap-6 p-6 bg-slate-50 min-h-[600px] rounded-2xl" dir="rtl">
                <div class="text-center">
                    <h2 class="text-3xl font-black text-slate-800 mb-2">מחולל גרף הקונפיגורציות של ה-LBA</h2>
                    <p class="text-slate-600">הדמיית עיקרון שובך היונים: ל-LBA יש מספר סופי של קונפיגורציות. אם הוא רץ מספיק זמן, הוא חייב להיכנס ללולאה.</p>
                </div>

                <div class="flex flex-col md:flex-row gap-6">
                    <div class="w-full md:w-1/3 flex flex-col gap-4">
                        <div class="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
                            <h3 class="font-bold text-slate-800 mb-3 text-lg">מרחב הקונפיגורציות</h3>
                            <p class="text-sm text-slate-600 mb-4">לשם ההדגמה, נניח שה-LBA שלנו מאוד קטן ויש לו סך הכל <strong>16 קונפיגורציות אפשריות</strong> לאורך קלט נתון.</p>
                            
                            <div class="flex justify-between items-center bg-slate-800 text-white p-4 rounded-xl mb-4 shadow-inner">
                                <div class="text-sm font-bold text-slate-400">מונה צעדים (Counter)</div>
                                <div class="text-3xl font-black font-mono tracking-widest ${state.loopDetected ? 'text-rose-400' : 'text-emerald-400'}">
                                    ${state.steps} <span class="text-sm text-slate-500">/ ${TOTAL_CONFIGS}</span>
                                </div>
                            </div>
                            
                            <div class="h-2 w-full bg-slate-200 rounded-full overflow-hidden mb-4 relative">
                                <div class="absolute inset-y-0 right-0 bg-indigo-500 transition-all duration-300" style="width: ${(state.steps / TOTAL_CONFIGS) * 100}%"></div>
                            </div>

                            ${state.loopDetected ? `
                                <div class="bg-rose-100 border border-rose-300 text-rose-800 p-3 rounded-lg text-sm font-bold animate-fade-in-up">
                                    🚨 לולאה זוהתה! המכונה חזרה לקונפיגורציה שכבר ביקרה בה. לכן לעולם לא תעצור.
                                </div>
                            ` : ''}
                        </div>

                        <div class="flex gap-2">
                            <button class="flex-1 py-4 bg-slate-800 text-white font-black rounded-xl hover:bg-slate-700 transition-colors shadow-md disabled:opacity-50" data-action="run-sim" ${state.animating || state.loopDetected ? 'disabled' : ''}>
                                ${state.steps === 0 ? 'הפעל מכריע' : 'המשך הרצה'}
                            </button>
                            <button class="py-4 px-4 bg-slate-200 text-slate-800 font-bold rounded-xl border border-slate-300 hover:bg-slate-300 transition-colors disabled:opacity-50" data-action="reset" ${state.animating ? 'disabled' : ''}>
                                איפוס
                            </button>
                        </div>
                    </div>

                    <div class="w-full md:w-2/3 bg-slate-800 p-6 rounded-2xl shadow-inner relative flex items-center justify-center min-h-[450px] overflow-hidden">
                        <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LD 255LCAyNTUsIDAuMSkiLz48L3N2Zz4=')] opacity-20"></div>
                        
                        <!-- SVG for Edges -->
                        <svg class="absolute inset-0 w-full h-full" style="pointer-events: none;" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid meet">
                            ${state.edges.map(e => {
                                let n1 = state.nodes[e.from];
                                let n2 = state.nodes[e.to];
                                let isLoopEdge = state.loopDetected && e.to === state.currentNode && e.from === state.path[state.path.length-2];
                                return `
                                    <line x1="${n1.x}" y1="${n1.y}" x2="${n2.x}" y2="${n2.y}" 
                                          stroke="${isLoopEdge ? '#fb7185' : '#818cf8'}" 
                                          stroke-width="${isLoopEdge ? 4 : 2}" 
                                          class="animate-draw-line" />
                                    ${isLoopEdge ? `
                                        <circle cx="${n2.x}" cy="${n2.y}" r="25" fill="none" stroke="#fb7185" stroke-width="3" class="animate-ping-slow" />
                                    ` : ''}
                                `;
                            }).join('')}
                        </svg>

                        <!-- DOM Nodes -->
                        <div class="relative w-[400px] h-[400px]">
                            ${state.nodes.map(n => `
                                <div class="absolute w-10 h-10 -ml-5 -mt-5 rounded-full flex items-center justify-center font-mono text-xs font-bold transition-all duration-300 ${n.isCurrent ? 'bg-emerald-400 text-emerald-900 shadow-[0_0_20px_rgba(52,211,153,0.8)] scale-125 z-20' : n.visited ? 'bg-indigo-500 text-white z-10 border-2 border-indigo-300 shadow-md' : 'bg-slate-700 text-slate-400 border border-slate-600'}" 
                                     style="left: ${n.x}px; top: ${n.y}px;">
                                    ${n.label}
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
            <style>
                @keyframes drawLine { from { stroke-dasharray: 0 1000; } to { stroke-dasharray: 1000 0; } }
                .animate-draw-line { animation: drawLine 0.5s ease-out forwards; }
                @keyframes pingSlow { 0% { transform: scale(1); opacity: 1; } 100% { transform: scale(2); opacity: 0; } }
                .animate-ping-slow { animation: pingSlow 1.5s cubic-bezier(0, 0, 0.2, 1) infinite; }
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
        wrapper.querySelectorAll('[data-action="run-sim"]').forEach(b => {
            b.addEventListener('click', () => {
                state.animating = true;
                render();
                doStep();
            });
        });
        wrapper.querySelectorAll('[data-action="reset"]').forEach(b => {
            b.addEventListener('click', () => {
                initNodes();
                render();
            });
        });
    }

    function doStep() {
        if (state.loopDetected || state.steps >= state.pathDef.length - 1) {
            state.animating = false;
            render();
            return;
        }

        let nextIdx = state.steps + 1;
        let nextNodeId = state.pathDef[nextIdx];
        
        state.steps++;
        
        // Edge added
        state.edges.push({ from: state.currentNode, to: nextNodeId });

        // Update nodes
        state.nodes[state.currentNode].isCurrent = false;
        
        if (state.nodes[nextNodeId].visited) {
            // Loop!
            state.loopDetected = true;
        }

        state.currentNode = nextNodeId;
        state.nodes[state.currentNode].visited = true;
        state.nodes[state.currentNode].isCurrent = true;
        state.path.push(state.currentNode);

        render();

        if (!state.loopDetected) {
            setTimeout(() => {
                doStep();
            }, 600); // Step speed
        } else {
            state.animating = false;
        }
    }

    render();
}
