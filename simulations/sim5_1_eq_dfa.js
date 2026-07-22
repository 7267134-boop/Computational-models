function initSim_sim5_1_eq_dfa() {
    const wrapperId = 'sim-wrapper-5-1-1';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    wrapper.innerHTML = `
        <div class="flex flex-col items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-200 w-full" dir="rtl">
            <h3 class="text-2xl font-black text-slate-800 mb-4 text-center">מנוע ההפרש הסימטרי - $EQ_{DFA}$</h3>
            <p class="text-slate-600 mb-6 text-center max-w-3xl">
                בעיית השקילות של שני אוטומטים $A$ ו-$B$ מוכרעת על ידי יצירת אוטומט חדש $C$ שמייצג את <b>ההפרש הסימטרי</b> שלהם.<br>
                אם קיים מסלול מ-Start למצב מקבל ב-$C$ (כלומר $L(C) \\neq \\emptyset$), הרי שהאוטומטים <b>אינם</b> שקולים.
            </p>

            <div class="flex flex-wrap gap-8 mb-8 w-full justify-center items-center">
                <!-- Automaton A -->
                <div class="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 flex flex-col items-center relative w-full md:w-5/12">
                    <h4 class="font-bold text-blue-800 mb-2">אוטומט A (לפחות '0' אחד)</h4>
                    <div id="dfa-a-canvas" class="w-full h-48 bg-white rounded-lg border border-blue-100 relative"></div>
                </div>

                <!-- Automaton B -->
                <div class="bg-rose-50 border-2 border-rose-200 rounded-xl p-4 flex flex-col items-center relative w-full md:w-5/12">
                    <h4 class="font-bold text-rose-800 mb-2">אוטומט B (מסתיים ב-'0')</h4>
                    <div id="dfa-b-canvas" class="w-full h-48 bg-white rounded-lg border border-rose-100 relative"></div>
                </div>
            </div>

            <!-- Cartesian Product Automaton C -->
            <div class="w-full max-w-4xl bg-indigo-50 border-2 border-indigo-200 rounded-xl p-6 flex flex-col items-center relative transition-all duration-500 overflow-hidden" id="dfa-c-container" style="opacity: 0.5; filter: grayscale(1);">
                <h4 class="font-bold text-indigo-800 text-xl mb-2">מכפלה קרטזית C (הפרש סימטרי)</h4>
                <div id="dfa-c-canvas" class="w-full h-80 bg-white rounded-lg border border-indigo-100 relative mb-4"></div>
                
                <div class="flex gap-4 z-10 relative">
                    <button id="btn-merge-eq" class="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold shadow-md transition-transform hover:scale-105">
                        1. בנה אוטומט מכפלה C
                    </button>
                    <button id="btn-bfs-eq" class="px-6 py-2 bg-slate-400 text-white rounded-lg font-bold shadow-md cursor-not-allowed transition-all" disabled>
                        2. הרץ חיפוש מסלול BFS
                    </button>
                </div>
            </div>
            
            <div id="eq-feedback" class="mt-6 p-4 rounded-xl text-lg font-bold opacity-0 transition-opacity duration-300 text-center w-full max-w-2xl"></div>
        </div>
    `;

    if (window.MathJax) {
        MathJax.typesetPromise([wrapper]).catch(console.error);
    }

    let cyA, cyB, cyC;
    let isMerged = false;

    function loadCytoscape(callback) {
        if (window.cytoscape) {
            callback();
        } else {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/cytoscape/3.26.0/cytoscape.min.js';
            script.onload = callback;
            document.head.appendChild(script);
        }
    }

    function initGraphs() {
        const style = [
            {
                selector: 'node',
                style: {
                    'background-color': '#fff',
                    'border-width': 2,
                    'border-color': '#94a3b8',
                    'label': 'data(id)',
                    'text-valign': 'center',
                    'text-halign': 'center',
                    'font-size': '14px',
                    'font-weight': 'bold',
                    'width': '35px',
                    'height': '35px',
                    'color': '#334155'
                }
            },
            {
                selector: 'node[?isAccept]',
                style: {
                    'border-width': 4,
                    'border-style': 'double',
                    'border-color': '#3b82f6'
                }
            },
            {
                selector: 'node[?isStart]',
                style: {
                    'background-color': '#e2e8f0'
                }
            },
            {
                selector: 'edge',
                style: {
                    'width': 2,
                    'line-color': '#cbd5e1',
                    'target-arrow-color': '#cbd5e1',
                    'target-arrow-shape': 'triangle',
                    'curve-style': 'bezier',
                    'label': 'data(label)',
                    'font-size': '12px',
                    'text-background-color': '#fff',
                    'text-background-opacity': 1,
                    'text-background-padding': '2px',
                    'color': '#475569'
                }
            },
            {
                selector: 'edge[label="0,1"]',
                style: { 'curve-style': 'bezier' }
            },
            {
                selector: '.highlighted',
                style: {
                    'background-color': '#fde047',
                    'transition-property': 'background-color, line-color, target-arrow-color',
                    'transition-duration': '0.5s'
                }
            },
            {
                selector: '.path-edge',
                style: {
                    'line-color': '#f59e0b',
                    'target-arrow-color': '#f59e0b',
                    'width': 4,
                    'transition-property': 'line-color, target-arrow-color, width',
                    'transition-duration': '0.5s'
                }
            },
            {
                selector: '.error-node',
                style: {
                    'background-color': '#ef4444',
                    'color': '#fff',
                    'border-color': '#b91c1c'
                }
            }
        ];

        // Automaton A
        cyA = cytoscape({
            container: document.getElementById('dfa-a-canvas'),
            elements: [
                { data: { id: 'q0', isStart: true } },
                { data: { id: 'q1', isAccept: true } },
                { data: { source: 'q0', target: 'q1', label: '0' } },
                { data: { source: 'q0', target: 'q0', label: '1' } },
                { data: { source: 'q1', target: 'q1', label: '0,1' } }
            ],
            style: style,
            layout: { name: 'grid', rows: 1 },
            userZoomingEnabled: false,
            userPanningEnabled: false
        });
        wrapper.querySelector('#dfa-a-canvas')._cy = cyA;

        // Automaton B
        cyB = cytoscape({
            container: document.getElementById('dfa-b-canvas'),
            elements: [
                { data: { id: 'p0', isStart: true } },
                { data: { id: 'p1', isAccept: true } },
                { data: { source: 'p0', target: 'p1', label: '0' } },
                { data: { source: 'p0', target: 'p0', label: '1' } },
                { data: { source: 'p1', target: 'p1', label: '0' } },
                { data: { source: 'p1', target: 'p0', label: '1' } }
            ],
            style: style,
            layout: { name: 'grid', rows: 1 },
            userZoomingEnabled: false,
            userPanningEnabled: false
        });
        wrapper.querySelector('#dfa-b-canvas')._cy = cyB;

        // Setup C container but empty initially
        cyC = cytoscape({
            container: document.getElementById('dfa-c-canvas'),
            style: [
                ...style,
                {
                    selector: 'node[?isAccept]',
                    style: {
                        'border-color': '#10b981', // green for C's accepting states
                        'border-width': 4
                    }
                },
                {
                    selector: 'node',
                    style: {
                        'width': '60px',
                        'height': '40px',
                        'shape': 'round-rectangle',
                        'font-size': '12px'
                    }
                }
            ],
            userZoomingEnabled: false
        });
        wrapper.querySelector('#dfa-c-canvas')._cy = cyC;
        
        document.getElementById('btn-merge-eq').addEventListener('click', buildCartesianProduct);
        document.getElementById('btn-bfs-eq').addEventListener('click', runBFS);
    }

    function buildCartesianProduct() {
        if (isMerged) return;
        
        const cContainer = document.getElementById('dfa-c-container');
        cContainer.style.opacity = '1';
        cContainer.style.filter = 'grayscale(0)';
        
        const btnMerge = document.getElementById('btn-merge-eq');
        btnMerge.classList.replace('bg-indigo-600', 'bg-slate-400');
        btnMerge.disabled = true;

        const btnBfs = document.getElementById('btn-bfs-eq');
        btnBfs.classList.replace('bg-slate-400', 'bg-indigo-600');
        btnBfs.classList.replace('cursor-not-allowed', 'cursor-pointer');
        btnBfs.disabled = false;

        const elements = [];
        const statesA = ['q0', 'q1'];
        const statesB = ['p0', 'p1'];
        
        const isAcceptA = (s) => s === 'q1';
        const isAcceptB = (s) => s === 'p1';

        // Nodes
        statesA.forEach(q => {
            statesB.forEach(p => {
                const id = `${q},${p}`;
                const acceptA = isAcceptA(q);
                const acceptB = isAcceptB(p);
                // Symmetric difference: Accept if A accepts XOR B accepts
                const isAcceptC = (acceptA && !acceptB) || (!acceptA && acceptB);
                
                elements.push({
                    data: {
                        id: id,
                        isStart: (q === 'q0' && p === 'p0'),
                        isAccept: isAcceptC,
                    }
                });
            });
        });

        // Edges
        const deltaA = { 'q0': { '0': 'q1', '1': 'q0' }, 'q1': { '0': 'q1', '1': 'q1' } };
        const deltaB = { 'p0': { '0': 'p1', '1': 'p0' }, 'p1': { '0': 'p1', '1': 'p0' } };

        statesA.forEach(q => {
            statesB.forEach(p => {
                ['0', '1'].forEach(symbol => {
                    const nextQ = deltaA[q][symbol];
                    const nextP = deltaB[p][symbol];
                    elements.push({
                        data: {
                            id: `e_${q}${p}_${symbol}`,
                            source: `${q},${p}`,
                            target: `${nextQ},${nextP}`,
                            label: symbol
                        }
                    });
                });
            });
        });

        cyC.add(elements);
        cyC.layout({
            name: 'grid',
            rows: 2,
            padding: 30
        }).run();

        isMerged = true;
    }

    async function runBFS() {
        const btnBfs = document.getElementById('btn-bfs-eq');
        btnBfs.disabled = true;
        btnBfs.classList.replace('bg-indigo-600', 'bg-slate-400');

        const feedback = document.getElementById('eq-feedback');
        feedback.style.opacity = '1';
        feedback.innerText = 'מתחיל חיפוש מסלול לרוחב (BFS)...';
        feedback.className = 'mt-6 p-4 rounded-xl text-lg font-bold transition-opacity duration-300 text-center w-full max-w-2xl bg-indigo-50 text-indigo-800 border border-indigo-200';

        // Path: (q0,p0) -0-> (q1,p1) -1-> (q1,p0) which is accept.
        const path = [
            { node: 'q0,p0', edge: null },
            { node: 'q1,p1', edge: 'e_q0p0_0' },
            { node: 'q1,p0', edge: 'e_q1p1_1' }
        ];

        for (let i = 0; i < path.length; i++) {
            await new Promise(r => setTimeout(r, 800));
            
            if (path[i].edge) {
                cyC.getElementById(path[i].edge).addClass('path-edge');
            }
            const node = cyC.getElementById(path[i].node);
            node.addClass('highlighted');
            
            if (i === path.length - 1) {
                await new Promise(r => setTimeout(r, 600));
                node.addClass('error-node');
                feedback.innerHTML = `נמצא מסלול שגיאה! המחרוזת <code class="bg-white px-2 py-1 rounded">01</code> מגיעה למצב מקבל בהפרש הסימטרי.<br>מסקנה: <b>האוטומטים אינם שקולים.</b> הבעיה הוכרעה בהצלחה.`;
                feedback.className = 'mt-6 p-4 rounded-xl text-lg font-bold transition-opacity duration-300 text-center w-full max-w-2xl bg-rose-50 text-rose-800 border border-rose-200';
            }
        }
    }

    loadCytoscape(initGraphs);
}
