function initSim7_4() {
    const wrapperId = 'sim-wrapper-7-4';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    let state = {
        phase: 0, // 0: input, 1: nodes, 2: edges, 3: solve
        clauses: [
            ['x', 'y', '!z'],
            ['!x', 'y', 'z'],
            ['x', '!y', 'z']
        ],
        nodes: [],
        edges: [],
        selectedNodes: [],
        animating: false
    };

    function initGraph() {
        state.nodes = [];
        state.edges = [];
        state.selectedNodes = [];
        
        let cols = state.clauses.length;
        let spacingX = 150;
        let spacingY = 80;
        let startX = 50;
        let startY = 50;

        for (let i = 0; i < cols; i++) {
            for (let j = 0; j < 3; j++) {
                state.nodes.push({
                    id: i * 3 + j,
                    clauseIdx: i,
                    literal: state.clauses[i][j],
                    x: startX + i * spacingX,
                    y: startY + j * spacingY
                });
            }
        }

        // Generate edges (all pairs except same clause and except contradictions)
        for (let i = 0; i < state.nodes.length; i++) {
            for (let j = i + 1; j < state.nodes.length; j++) {
                let n1 = state.nodes[i];
                let n2 = state.nodes[j];
                
                if (n1.clauseIdx === n2.clauseIdx) continue; // Same clause

                let isContradiction = false;
                if ((n1.literal === '!' + n2.literal) || (n2.literal === '!' + n1.literal)) {
                    isContradiction = true;
                }

                if (!isContradiction) {
                    state.edges.push({ source: n1.id, target: n2.id, visible: false });
                }
            }
        }
    }

    initGraph();

    function render() {
        wrapper.innerHTML = `
            <div class="font-sans flex flex-col gap-6 p-6 bg-slate-50 min-h-[600px] rounded-2xl" dir="rtl">
                <div class="text-center">
                    <h2 class="text-3xl font-black text-slate-800 mb-2">פס הייצור של רדוקציה מ-3SAT ל-CLIQUE</h2>
                    <p class="text-slate-600">עקוב אחר תהליך הרדוקציה שלב אחר שלב: מנוסחה לוליאנית, לצמתים, לקשתות ולבסוף מציאת קליקה.</p>
                </div>

                <div class="flex flex-col gap-6">
                    <!-- Formula Header -->
                    <div class="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 text-center relative overflow-hidden">
                        <div class="absolute inset-0 bg-slate-50 pointer-events-none"></div>
                        <h3 class="font-bold text-slate-500 mb-2 relative z-10 text-sm uppercase tracking-widest">נוסחת הקלט (3SAT)</h3>
                        <div class="font-mono text-3xl font-black text-slate-800 relative z-10 flex justify-center gap-4 dir-ltr" dir="ltr">
                            ${state.clauses.map((c, i) => `
                                <div class="px-3 py-1 rounded-lg border-2 transition-colors duration-300 ${isClauseSatisfied(i) ? 'bg-emerald-100 border-emerald-400 text-emerald-800' : 'bg-white border-slate-300'}">
                                    (${formatLiteral(c[0])} &or; ${formatLiteral(c[1])} &or; ${formatLiteral(c[2])})
                                </div>
                                ${i < state.clauses.length - 1 ? '<span class="text-slate-400">&and;</span>' : ''}
                            `).join('')}
                        </div>
                    </div>

                    <div class="flex flex-col lg:flex-row gap-6 min-h-[400px]">
                        <!-- Controls Sidebar -->
                        <div class="w-full lg:w-1/3 flex flex-col gap-4">
                            <div class="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex-1 flex flex-col justify-center gap-4">
                                
                                <div class="p-3 rounded-lg border-2 ${state.phase === 0 ? 'border-indigo-500 bg-indigo-50' : 'border-transparent bg-slate-50 opacity-50'} transition-all">
                                    <div class="font-bold text-indigo-800">שלב 1: צומת לכל ליטרל</div>
                                    <p class="text-xs text-slate-600 mt-1">המערכת מייצרת קבוצה של 3 צמתים עבור כל פסוקית.</p>
                                    ${state.phase === 0 ? `<button class="mt-2 w-full py-2 bg-indigo-600 text-white rounded font-bold hover:bg-indigo-700" data-action="next-phase">המר לצמתים</button>` : ''}
                                </div>
                                
                                <div class="p-3 rounded-lg border-2 ${state.phase === 1 ? 'border-indigo-500 bg-indigo-50' : 'border-transparent bg-slate-50 opacity-50'} transition-all">
                                    <div class="font-bold text-indigo-800">שלב 2: קשתות ה"אין סתירה"</div>
                                    <p class="text-xs text-slate-600 mt-1">מתיחת קשת בין כל שני צמתים מפסוקיות שונות, אלא אם הם סותרים זה את זה.</p>
                                    ${state.phase === 1 ? `<button class="mt-2 w-full py-2 bg-indigo-600 text-white rounded font-bold hover:bg-indigo-700" data-action="next-phase" ${state.animating ? 'disabled' : ''}>צייר קשתות</button>` : ''}
                                </div>
                                
                                <div class="p-3 rounded-lg border-2 ${state.phase >= 2 ? 'border-emerald-500 bg-emerald-50' : 'border-transparent bg-slate-50 opacity-50'} transition-all">
                                    <div class="font-bold text-emerald-800">שלב 3: מצא קליקה בגודל $k=3$</div>
                                    <p class="text-xs text-slate-600 mt-1">בחר צומת אחד מכל קבוצה (קליק על צומת בגרף) כדי לייצג השמה מספקת.</p>
                                    ${state.phase >= 2 ? `
                                        <div class="mt-2 flex gap-2">
                                            <div class="text-emerald-700 font-bold text-sm bg-white px-2 py-1 rounded border border-emerald-200">
                                                קודקודים נבחרו: ${state.selectedNodes.length} / 3
                                            </div>
                                            <button class="px-3 py-1 bg-rose-100 text-rose-700 rounded font-bold text-sm hover:bg-rose-200" data-action="reset">נקה</button>
                                        </div>
                                    ` : ''}
                                </div>

                            </div>
                        </div>

                        <!-- Graph Canvas -->
                        <div class="w-full lg:w-2/3 bg-slate-800 rounded-2xl shadow-inner relative flex justify-center items-center overflow-hidden min-h-[300px]">
                            <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LCAyNTUsIDI1NSwgMC4xKSIvPjwvc3ZnPg==')] opacity-20 pointer-events-none"></div>
                            
                            ${state.phase > 0 ? `
                                <svg width="100%" height="100%" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid meet" class="absolute inset-0 m-auto">
                                    
                                    <!-- Clause Groups Background -->
                                    ${[0,1,2].map(i => `
                                        <rect x="${30 + i*150}" y="20" width="40" height="200" rx="20" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.1)" stroke-dasharray="4 4"/>
                                    `).join('')}

                                    <!-- Edges -->
                                    ${state.edges.map(e => {
                                        if (!e.visible) return '';
                                        let n1 = state.nodes.find(n => n.id === e.source);
                                        let n2 = state.nodes.find(n => n.id === e.target);
                                        let isCliqueEdge = state.selectedNodes.includes(n1.id) && state.selectedNodes.includes(n2.id);
                                        let color = isCliqueEdge ? '#34d399' : 'rgba(148, 163, 184, 0.3)';
                                        let width = isCliqueEdge ? 4 : 1.5;
                                        return `<line x1="${n1.x}" y1="${n1.y}" x2="${n2.x}" y2="${n2.y}" stroke="${color}" stroke-width="${width}" class="${e.animating ? 'animate-draw-edge' : ''}" />`;
                                    }).join('')}

                                    <!-- Nodes -->
                                    ${state.nodes.map(n => {
                                        let isSelected = state.selectedNodes.includes(n.id);
                                        let isInvalid = state.selectedNodes.includes(n.id) === false && isNodeContradictingSelection(n.id);
                                        return `
                                            <g transform="translate(${n.x}, ${n.y})" class="transition-transform duration-300 ${isSelected ? 'scale-125' : ''}">
                                                <circle cx="0" cy="0" r="16" 
                                                    fill="${isSelected ? '#10b981' : isInvalid ? '#475569' : '#334155'}" 
                                                    stroke="${isSelected ? '#34d399' : isInvalid ? '#fb7185' : '#64748b'}" 
                                                    stroke-width="${isSelected ? 3 : 2}" 
                                                    class="${state.phase >= 2 && !isInvalid ? 'cursor-pointer hover:stroke-indigo-400' : ''}"
                                                    data-node-id="${n.id}"
                                                    opacity="${isInvalid ? 0.3 : 1}" />
                                                <text x="0" y="4" text-anchor="middle" font-size="12" font-family="monospace" font-weight="bold" fill="white" pointer-events="none">${formatLiteral(n.literal, true)}</text>
                                            </g>
                                        `;
                                    }).join('')}
                                </svg>
                            ` : `<div class="text-slate-500 font-bold tracking-widest text-xl opacity-50">לחץ "המר לצמתים" כדי להתחיל</div>`}

                            ${state.selectedNodes.length === 3 ? `
                                <div class="absolute inset-0 bg-slate-900/80 flex items-center justify-center z-30 animate-fade-in-up backdrop-blur-sm">
                                    <div class="bg-white p-8 rounded-3xl w-full max-w-sm text-center shadow-2xl">
                                        <div class="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-200">
                                            <span class="text-5xl">🏆</span>
                                        </div>
                                        <h4 class="text-2xl font-black text-emerald-600 mb-2">נמצאה קליקה!</h4>
                                        <p class="text-slate-600 text-sm mb-6">מצאת תת-גרף שבו כל 3 הקודקודים מחוברים אחד לשני. זה אומר שניתן לספק את הנוסחה! הערכים שבחרת אינם סותרים זה את זה, והם מספקים את כל שלוש הפסוקיות.</p>
                                        <button class="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-colors" data-action="reset-all">התחל מחדש</button>
                                    </div>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
            <style>
                @keyframes drawEdge { from { stroke-dasharray: 0 1000; } to { stroke-dasharray: 1000 0; } }
                .animate-draw-edge { animation: drawEdge 0.5s ease-out forwards; }
                @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-in-up { animation: fadeInUp 0.4s ease-out forwards; }
            </style>
        `;

        if (window.MathJax) {
            MathJax.typesetPromise([wrapper]);
        }
        attachEvents();
    }

    function formatLiteral(lit, isSvg = false) {
        if (lit.startsWith('!')) {
            if (isSvg) return `<tspan text-decoration="overline">${lit.substring(1)}</tspan>`;
            return `<span class="overline">${lit.substring(1)}</span>`;
        }
        return lit;
    }

    function isClauseSatisfied(clauseIdx) {
        // If any selected node belongs to this clause, it's satisfied
        return state.selectedNodes.some(nid => state.nodes.find(n => n.id === nid).clauseIdx === clauseIdx);
    }

    function isNodeContradictingSelection(nid) {
        let n = state.nodes.find(x => x.id === nid);
        // Also invalid if a node from the same clause is already selected
        if (state.selectedNodes.some(sid => state.nodes.find(x => x.id === sid).clauseIdx === n.clauseIdx)) return true;

        // Or if it contradicts any selected node
        for (let sid of state.selectedNodes) {
            let sn = state.nodes.find(x => x.id === sid);
            if (n.literal === '!' + sn.literal || sn.literal === '!' + n.literal) return true;
        }
        return false;
    }

    function attachEvents() {
        wrapper.querySelector('[data-action="next-phase"]')?.addEventListener('click', () => {
            if (state.phase === 0) {
                state.phase = 1;
                render();
            } else if (state.phase === 1) {
                state.phase = 2;
                state.animating = true;
                render();
                animateEdges();
            }
        });

        wrapper.querySelectorAll('[data-node-id]').forEach(circle => {
            circle.addEventListener('click', (e) => {
                if (state.phase < 2) return;
                let id = parseInt(e.currentTarget.getAttribute('data-node-id'));
                
                if (state.selectedNodes.includes(id)) {
                    state.selectedNodes = state.selectedNodes.filter(x => x !== id);
                    render();
                } else if (!isNodeContradictingSelection(id) && state.selectedNodes.length < 3) {
                    state.selectedNodes.push(id);
                    render();
                }
            });
        });

        wrapper.querySelector('[data-action="reset"]')?.addEventListener('click', () => {
            state.selectedNodes = [];
            render();
        });

        wrapper.querySelector('[data-action="reset-all"]')?.addEventListener('click', () => {
            state.phase = 0;
            state.selectedNodes = [];
            state.edges.forEach(e => { e.visible = false; e.animating = false; });
            render();
        });
    }

    function animateEdges() {
        let i = 0;
        let interval = setInterval(() => {
            if (i >= state.edges.length) {
                clearInterval(interval);
                state.animating = false;
                render();
                return;
            }
            state.edges[i].visible = true;
            state.edges[i].animating = true;
            i++;
            render();
        }, 100);
    }

    render();
}
