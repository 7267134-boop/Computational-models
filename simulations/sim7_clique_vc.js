function initSim_clique_vc() {
    const wrapperId = 'sim-wrapper-7-10';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    let state = {
        mode: 'original', // 'original' or 'complement'
        k: 4,
        nodes: [
            { id: 1, x: 50, y: 50, isClique: true },
            { id: 2, x: 250, y: 50, isClique: true },
            { id: 3, x: 50, y: 250, isClique: true },
            { id: 4, x: 250, y: 250, isClique: true },
            { id: 5, x: 150, y: -20, isClique: false },
            { id: 6, x: -20, y: 150, isClique: false }
        ],
        edges: [
            // Clique edges (1,2,3,4)
            { u: 1, v: 2 }, { u: 1, v: 3 }, { u: 1, v: 4 },
            { u: 2, v: 3 }, { u: 2, v: 4 }, { u: 3, v: 4 },
            // Other edges
            { u: 5, v: 1 }, { u: 5, v: 2 },
            { u: 6, v: 1 }, { u: 6, v: 3 }
        ],
        animating: false
    };

    // Calculate complement edges
    const allEdges = [];
    for (let i = 0; i < state.nodes.length; i++) {
        for (let j = i + 1; j < state.nodes.length; j++) {
            allEdges.push({ u: state.nodes[i].id, v: state.nodes[j].id });
        }
    }

    const complementEdges = allEdges.filter(e1 => 
        !state.edges.some(e2 => (e1.u === e2.u && e1.v === e2.v) || (e1.u === e2.v && e1.v === e2.u))
    );

    function render() {
        const currentEdges = state.mode === 'original' ? state.edges : complementEdges;
        
        wrapper.innerHTML = `
            <div class="font-sans flex flex-col gap-6 p-8 bg-gradient-to-br from-amber-50 to-orange-50 min-h-[600px] rounded-2xl shadow-inner border border-slate-200" dir="rtl">
                
                <!-- Header -->
                <div class="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-amber-200">
                    <div>
                        <h2 class="text-2xl font-black text-amber-900 mb-2">הרדוקציה: $CLIQUE \\leq_p VERTEX-COVER$</h2>
                        <p class="text-amber-800">מעבר לגרף המשלים (Complement Graph). קליקה בגודל $k$ הופכת לקבוצה בלתי-תלויה, וכל השאר יהיו כיסוי קודקודים בגודל $V-k$.</p>
                    </div>
                    <div class="flex gap-4">
                        <div class="bg-amber-100 text-amber-800 px-4 py-2 rounded-xl font-bold flex flex-col items-center justify-center border border-amber-300">
                            <span class="text-xs uppercase">קודקודים ($V$)</span>
                            <span class="text-xl">${state.nodes.length}</span>
                        </div>
                        <div class="bg-amber-100 text-amber-800 px-4 py-2 rounded-xl font-bold flex flex-col items-center justify-center border border-amber-300">
                            <span class="text-xs uppercase">קליקה ($k$)</span>
                            <span class="text-xl">${state.k}</span>
                        </div>
                        <div class="bg-amber-100 text-amber-800 px-4 py-2 rounded-xl font-bold flex flex-col items-center justify-center border border-amber-300">
                            <span class="text-xs uppercase">כיסוי ($V-k$)</span>
                            <span class="text-xl">${state.nodes.length - state.k}</span>
                        </div>
                    </div>
                </div>

                <div class="flex flex-col md:flex-row gap-6 flex-1">
                    
                    <!-- Controls and Info -->
                    <div class="w-full md:w-1/3 flex flex-col gap-4">
                        <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex-1 flex flex-col">
                            <div class="flex gap-2 mb-6">
                                <button class="flex-1 py-3 px-4 rounded-xl font-bold transition-all ${state.mode === 'original' ? 'bg-amber-500 text-white shadow-lg scale-105' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}" data-action="set-mode" data-mode="original" ${state.animating ? 'disabled' : ''}>
                                    גרף מקורי $G$
                                </button>
                                <button class="flex-1 py-3 px-4 rounded-xl font-bold transition-all ${state.mode === 'complement' ? 'bg-indigo-500 text-white shadow-lg scale-105' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}" data-action="set-mode" data-mode="complement" ${state.animating ? 'disabled' : ''}>
                                    גרף משלים $\\overline{G}$
                                </button>
                            </div>

                            <div class="bg-slate-50 p-5 rounded-xl border border-slate-200 flex-1">
                                ${state.mode === 'original' ? `
                                    <h4 class="font-bold text-amber-900 mb-2 text-lg">בגרף המקורי $G$:</h4>
                                    <p class="text-slate-700 text-sm mb-4 leading-relaxed">
                                        ישנה <b>קליקה</b> (מסומנת בצהוב) המורכבת מהקודקודים {1, 2, 3, 4}. קליקה משמעותה שכל שני קודקודים בקבוצה זו מחוברים ביניהם ישירות על ידי קשת.
                                    </p>
                                    <div class="flex flex-wrap gap-2 mb-4">
                                        <span class="bg-amber-400 text-amber-900 px-3 py-1 rounded-full font-bold text-sm shadow-sm">קודקוד 1</span>
                                        <span class="bg-amber-400 text-amber-900 px-3 py-1 rounded-full font-bold text-sm shadow-sm">קודקוד 2</span>
                                        <span class="bg-amber-400 text-amber-900 px-3 py-1 rounded-full font-bold text-sm shadow-sm">קודקוד 3</span>
                                        <span class="bg-amber-400 text-amber-900 px-3 py-1 rounded-full font-bold text-sm shadow-sm">קודקוד 4</span>
                                    </div>
                                ` : `
                                    <h4 class="font-bold text-indigo-900 mb-2 text-lg">בגרף המשלים $\\overline{G}$:</h4>
                                    <p class="text-slate-700 text-sm mb-4 leading-relaxed">
                                        כל הקשתות התהפכו. הקליקה המקורית {1,2,3,4} הפכה ל<b>קבוצה בלתי-תלויה</b> (אין שום קשת ביניהם).
                                        <br><br>
                                        מכיוון שאין קשתות בין {1,2,3,4}, כל קשת בגרף המשלים חייבת לגעת לפחות בקודקוד אחד מחוץ לקבוצה זו.
                                        כלומר, הקודקודים הנותרים {5,6} מהווים <b>כיסוי קודקודים</b> (מסומנים בסגול).
                                    </p>
                                    <div class="flex flex-wrap gap-2 mb-4">
                                        <span class="bg-indigo-500 text-white px-3 py-1 rounded-full font-bold text-sm shadow-sm">קודקוד 5</span>
                                        <span class="bg-indigo-500 text-white px-3 py-1 rounded-full font-bold text-sm shadow-sm">קודקוד 6</span>
                                    </div>
                                `}
                            </div>
                        </div>
                    </div>

                    <!-- Graph Visualization -->
                    <div class="w-full md:w-2/3 bg-slate-900 rounded-2xl shadow-xl relative overflow-hidden flex items-center justify-center p-4">
                        <!-- SVG Graph -->
                        <svg viewBox="-50 -50 400 400" class="w-full max-w-[500px] h-auto drop-shadow-2xl">
                            <!-- Edges -->
                            <g id="sim7-10-edges" class="transition-all duration-700">
                                ${currentEdges.map(e => {
                                    const n1 = state.nodes.find(n => n.id === e.u);
                                    const n2 = state.nodes.find(n => n.id === e.v);
                                    const isComplement = state.mode === 'complement';
                                    return `
                                        <line x1="${n1.x}" y1="${n1.y}" x2="${n2.x}" y2="${n2.y}" 
                                            stroke="${isComplement ? '#6366f1' : '#fbbf24'}" 
                                            stroke-width="${isComplement ? '3' : '4'}" 
                                            stroke-opacity="0.6"
                                            stroke-linecap="round"
                                            class="${state.animating ? 'animate-pulse' : ''}" />
                                    `;
                                }).join('')}
                            </g>
                            
                            <!-- Nodes -->
                            <g id="sim7-10-nodes">
                                ${state.nodes.map(n => {
                                    let fill = '#334155';
                                    let stroke = '#475569';
                                    let text = '#f8fafc';
                                    
                                    if (state.mode === 'original' && n.isClique) {
                                        fill = '#fbbf24'; // amber-400
                                        stroke = '#d97706'; // amber-600
                                        text = '#78350f'; // amber-900
                                    } else if (state.mode === 'complement' && !n.isClique) {
                                        fill = '#6366f1'; // indigo-500
                                        stroke = '#4338ca'; // indigo-700
                                        text = '#ffffff'; 
                                    }

                                    return `
                                        <circle cx="${n.x}" cy="${n.y}" r="24" fill="${fill}" stroke="${stroke}" stroke-width="4" class="transition-all duration-700 hover:scale-110 cursor-pointer shadow-lg" />
                                        <text x="${n.x}" y="${n.y + 6}" font-size="18" font-family="monospace" font-weight="bold" fill="${text}" text-anchor="middle" class="pointer-events-none transition-all duration-700">${n.id}</text>
                                    `;
                                }).join('')}
                            </g>
                        </svg>
                    </div>

                </div>
            </div>
        `;

        if (window.MathJax) {
            MathJax.typesetPromise([wrapper]);
        }
        attachEvents();
    }

    function attachEvents() {
        wrapper.querySelectorAll('[data-action="set-mode"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (state.animating) return;
                const newMode = e.currentTarget.getAttribute('data-mode');
                if (newMode !== state.mode) {
                    state.animating = true;
                    // Trigger render for fade effect
                    const edgesG = wrapper.querySelector('#sim7-10-edges');
                    if(edgesG) edgesG.style.opacity = 0;
                    
                    setTimeout(() => {
                        state.mode = newMode;
                        state.animating = false;
                        render();
                    }, 300);
                }
            });
        });
    }

    render();
}
