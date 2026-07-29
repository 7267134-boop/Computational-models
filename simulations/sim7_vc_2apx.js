function initSim_vc_2apx() {
    const wrapperId = 'sim-wrapper-7-13';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    let cy = null;
    let state = {
        step: 0,
        cover: new Set(),
        optimalCoverSize: 3,
        edgesLeft: 0,
        animating: false,
        nodes: [
            { data: { id: 'a', label: 'A' } },
            { data: { id: 'b', label: 'B' } },
            { data: { id: 'c', label: 'C' } },
            { data: { id: 'd', label: 'D' } },
            { data: { id: 'e', label: 'E' } },
            { data: { id: 'f', label: 'F' } }
        ],
        edges: [
            { data: { id: 'ab', source: 'a', target: 'b' } },
            { data: { id: 'ac', source: 'a', target: 'c' } },
            { data: { id: 'bd', source: 'b', target: 'd' } },
            { data: { id: 'ce', source: 'c', target: 'e' } },
            { data: { id: 'ef', source: 'e', target: 'f' } },
            { data: { id: 'bf', source: 'b', target: 'f' } }
        ]
    };

    // The optimal cover for this graph (star-like, or small graph) is {a, b, e} (size 3)
    // 2-Apx will pick edges and take BOTH. It might pick {a,b} -> a,b. {c,e} -> c,e. {f,?}...
    
    function render() {
        wrapper.innerHTML = `
            <div class="font-sans flex flex-col gap-6 p-8 bg-gradient-to-br from-indigo-50 to-violet-50 min-h-[600px] rounded-2xl shadow-inner border border-slate-200" dir="rtl">
                
                <!-- Header -->
                <div class="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-indigo-200">
                    <div>
                        <h2 class="text-2xl font-black text-indigo-900 mb-2">אלגוריתם 2-Apx לכיסוי קודקודים</h2>
                        <p class="text-indigo-800">האלגוריתם החמדן: בוחרים קשת שרירותית, לוקחים את <b class="text-rose-600">שני הקודקודים</b> שלה לכיסוי, וזורקים את כל הקשתות שנוגעות בהם.</p>
                    </div>
                    <div class="bg-indigo-100 text-indigo-800 px-6 py-3 rounded-xl font-bold flex flex-col items-center justify-center border border-indigo-300 shadow-inner">
                        <span class="text-xs uppercase">יחס קירוב מובטח</span>
                        <span class="text-2xl tracking-[0.2em] font-mono">$\\le 2$</span>
                    </div>
                </div>

                <div class="flex flex-col md:flex-row gap-6 flex-1">
                    
                    <!-- Controls -->
                    <div class="w-full md:w-1/3 flex flex-col gap-4">
                        <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex-1 flex flex-col relative overflow-hidden">
                            <div class="absolute top-0 right-0 w-2 h-full bg-indigo-500"></div>
                            
                            <div class="flex justify-between items-center mb-6">
                                <h3 class="font-bold text-slate-800 text-lg">בקרת ריצה:</h3>
                                <button class="text-indigo-500 hover:text-indigo-700 p-2 bg-indigo-50 rounded-lg transition-colors" data-action="reset" title="אפס">
                                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                                </button>
                            </div>
                            
                            <div class="space-y-4 mb-6">
                                <div class="p-3 bg-slate-50 border border-slate-200 rounded-lg flex justify-between">
                                    <span class="text-slate-600 font-bold">גודל הכיסוי עד כה:</span>
                                    <span class="font-mono font-bold text-rose-600 text-lg" id="apx-size">0</span>
                                </div>
                                <div class="p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex justify-between">
                                    <span class="text-emerald-700 font-bold">גודל כיסוי אופטימלי:</span>
                                    <span class="font-mono font-bold text-emerald-700 text-lg">${state.optimalCoverSize}</span>
                                </div>
                            </div>

                            <button class="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-lg rounded-xl shadow-lg shadow-indigo-200 transition-transform transform hover:-translate-y-1 mt-auto" data-action="step" id="btn-step">
                                בצע צעד באלגוריתם
                            </button>
                            
                            <div id="apx-status" class="mt-4 text-center font-bold text-indigo-700"></div>
                        </div>
                    </div>

                    <!-- Graph Visualization -->
                    <div class="w-full md:w-2/3 bg-slate-50 rounded-2xl shadow-inner border border-slate-300 relative overflow-hidden flex flex-col p-2 min-h-[400px]">
                        <div id="cy-2apx" class="absolute inset-0 w-full h-full"></div>
                    </div>
                </div>
            </div>
        `;

        if (window.MathJax) {
            MathJax.typesetPromise([wrapper]);
        }
        
        attachEvents();
        initGraph();
        updateStatus();
    }

    function attachEvents() {
        wrapper.querySelector('[data-action="step"]').addEventListener('click', performStep);
        wrapper.querySelector('[data-action="reset"]').addEventListener('click', () => {
            state.cover.clear();
            state.edgesLeft = state.edges.length;
            initGraph();
            updateStatus();
            document.getElementById('btn-step').disabled = false;
        });
    }

    function initGraph() {
        if (cy) {
            cy.destroy();
        }
        const container = document.getElementById('cy-2apx');
        if (!container) return;

        cy = window.cy = cytoscape({
            container: container,
            elements: {
                nodes: JSON.parse(JSON.stringify(state.nodes)),
                edges: JSON.parse(JSON.stringify(state.edges))
            },
            style: [
                {
                    selector: 'node',
                    style: {
                        'label': 'data(label)',
                        'text-valign': 'center',
                        'text-halign': 'center',
                        'color': '#fff',
                        'font-weight': 'bold',
                        'background-color': '#94a3b8',
                        'width': 40,
                        'height': 40,
                        'border-width': 3,
                        'border-color': '#64748b',
                        'transition-property': 'background-color, border-color',
                        'transition-duration': '0.5s'
                    }
                },
                {
                    selector: 'node.in-cover',
                    style: {
                        'background-color': '#f43f5e',
                        'border-color': '#be123c'
                    }
                },
                {
                    selector: 'edge',
                    style: {
                        'width': 4,
                        'line-color': '#cbd5e1',
                        'transition-property': 'line-color, opacity',
                        'transition-duration': '0.5s'
                    }
                },
                {
                    selector: 'edge.highlight',
                    style: {
                        'line-color': '#6366f1',
                        'width': 6
                    }
                },
                {
                    selector: 'edge.removed',
                    style: {
                        'opacity': 0.1,
                        'line-color': '#f87171'
                    }
                }
            ],
            layout: {
                name: 'cose',
                animate: false,
                padding: 50
            },
            userZoomingEnabled: false,
            userPanningEnabled: false
        });

        cy.nodes().on('drag', function(e){
            e.target.position(e.target.position());
        });

        state.edgesLeft = cy.edges().length;
    }

    function performStep() {
        if (state.animating) return;
        
        const activeEdges = cy.edges().filter(e => !e.hasClass('removed'));
        if (activeEdges.length === 0) {
            return;
        }

        state.animating = true;
        const btn = document.getElementById('btn-step');
        btn.disabled = true;

        // Pick a random active edge
        const edge = activeEdges[Math.floor(Math.random() * activeEdges.length)];
        
        // Highlight it
        edge.addClass('highlight');
        
        setTimeout(() => {
            // Add endpoints to cover
            const src = edge.source();
            const tgt = edge.target();
            
            src.addClass('in-cover');
            tgt.addClass('in-cover');
            state.cover.add(src.id());
            state.cover.add(tgt.id());

            updateStatus();

            setTimeout(() => {
                // Remove incident edges
                const incident = src.connectedEdges().union(tgt.connectedEdges());
                incident.removeClass('highlight');
                incident.addClass('removed');
                
                state.animating = false;
                
                const remaining = cy.edges().filter(e => !e.hasClass('removed'));
                if (remaining.length === 0) {
                    const status = document.getElementById('apx-status');
                    status.innerHTML = `הגרף כוסה במלואו! גודל: ${state.cover.size} (האופטימלי: ${state.optimalCoverSize})`;
                    btn.innerText = 'האלגוריתם סיים';
                } else {
                    btn.disabled = false;
                }
            }, 1000);
        }, 1000);
    }

    function updateStatus() {
        const sizeEl = document.getElementById('apx-size');
        if (sizeEl) sizeEl.innerText = state.cover.size;
    }

    // Since container might not have dimensions immediately on injection
    setTimeout(() => {
        wrapper.querySelector('[data-action="reset"]').click();
    }, 150);
}
