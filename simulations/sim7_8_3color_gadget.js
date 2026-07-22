function initSim7_8() {
    const wrapper = document.getElementById('sim-wrapper-7-8');
    if (!wrapper) return;

    wrapper.innerHTML = `
        <div class="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden flex flex-col min-h-[600px] h-full font-sans">
            <div class="bg-slate-800 p-4 text-white flex justify-between items-center z-10">
                <div>
                    <h3 class="text-xl font-bold flex items-center gap-2">
                        <span class="text-indigo-400">🎨</span>
                        פאזל הרדוקציה: ארכיטקטורת הגאדג'ט ב-3COLOR
                    </h3>
                    <p class="text-slate-300 text-sm mt-1">
                        זהו תת-הגרף (Gadget) המייצג פסוקית $(x \\vee y \\vee z)$. נסו לצבוע אותו!
                    </p>
                </div>
                <div class="flex items-center gap-3">
                    <button id="sim7_8-btn-check" class="px-5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-md font-bold transition-colors shadow-sm flex items-center gap-1">
                        🔍 בדוק צביעה
                    </button>
                    <button id="sim7_8-btn-reset" class="px-3 py-1.5 bg-slate-600 hover:bg-slate-500 text-white rounded-md font-bold transition-colors shadow-sm">
                        🔄
                    </button>
                </div>
            </div>

            <div class="flex-1 flex flex-col md:flex-row relative">
                <!-- Sidebar -->
                <div class="w-full md:w-64 bg-slate-50 border-b md:border-b-0 md:border-l border-slate-200 p-4 flex flex-col gap-4 z-10">
                    <div class="bg-white p-3 rounded-lg border border-slate-200 shadow-sm text-sm">
                        <h4 class="font-bold text-slate-800 mb-2 border-b pb-1">מקרא צבעים</h4>
                        <div class="flex items-center gap-2 mb-1">
                            <div class="w-4 h-4 rounded-full bg-emerald-500 border border-emerald-700"></div>
                            <span class="text-slate-600">True (אמת)</span>
                        </div>
                        <div class="flex items-center gap-2 mb-1">
                            <div class="w-4 h-4 rounded-full bg-rose-500 border border-rose-700"></div>
                            <span class="text-slate-600">False (שקר)</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <div class="w-4 h-4 rounded-full bg-blue-500 border border-blue-700"></div>
                            <span class="text-slate-600">Base (בסיס)</span>
                        </div>
                    </div>
                    
                    <div class="bg-indigo-50 p-3 rounded-lg border border-indigo-200 shadow-sm text-sm flex-1">
                        <h4 class="font-bold text-indigo-800 mb-2">הוראות</h4>
                        <ul class="list-disc list-inside space-y-2 text-indigo-900">
                            <li>לחיצה על קודקודי הליטרלים ($x, y, z$) תחליף ביניהם (True / False).</li>
                            <li>לחיצה על שאר הקודקודים הלבנים תעבור בין 3 הצבעים.</li>
                            <li><b>המטרה:</b> לצבוע את כל הקודקודים כך שאין שני קודקודים מחוברים בעלי אותו צבע.</li>
                            <li><b>אתגר:</b> נסו להגדיר את כל הליטרלים ל-False (אדום) ולצבוע. האם זה אפשרי?</li>
                        </ul>
                    </div>
                    
                    <div id="sim7_8-status" class="p-3 rounded-lg border hidden font-bold text-center"></div>
                </div>

                <!-- Cy container -->
                <div id="sim7_8-cy" class="flex-1 relative w-full" style="min-height: 400px; background-color: #f8fafc;">
                </div>
            </div>
        </div>
    `;

    const cyContainer = document.getElementById('sim7_8-cy');
    const btnCheck = document.getElementById('sim7_8-btn-check');
    const btnReset = document.getElementById('sim7_8-btn-reset');
    const statusDiv = document.getElementById('sim7_8-status');

    const COLOR_MAP = {
        'T': '#10b981', // emerald-500
        'F': '#f43f5e', // rose-500
        'B': '#3b82f6', // blue-500
        'U': '#ffffff'  // uncolored
    };

    let cy = cytoscape({
        container: cyContainer,
        elements: [
            // Fixed Palette
            { data: { id: 'Base', label: 'Base', cType: 'B', fixed: true }, position: { x: 400, y: 500 } },
            { data: { id: 'False', label: 'False', cType: 'F', fixed: true }, position: { x: 500, y: 500 } },
            
            // Literals
            { data: { id: 'x', label: 'x', cType: 'T', isLiteral: true }, position: { x: 100, y: 100 } },
            { data: { id: 'y', label: 'y', cType: 'T', isLiteral: true }, position: { x: 300, y: 100 } },
            { data: { id: 'z', label: 'z', cType: 'T', isLiteral: true }, position: { x: 500, y: 100 } },
            
            // Gadget Nodes
            { data: { id: 'v1', label: 'v1', cType: 'U' }, position: { x: 150, y: 200 } },
            { data: { id: 'v2', label: 'v2', cType: 'U' }, position: { x: 250, y: 200 } },
            { data: { id: 'v3', label: 'v3', cType: 'U' }, position: { x: 200, y: 300 } },
            
            { data: { id: 'v4', label: 'v4', cType: 'U' }, position: { x: 300, y: 350 } },
            { data: { id: 'v5', label: 'v5', cType: 'U' }, position: { x: 450, y: 200 } },
            { data: { id: 'v6', label: 'v6', cType: 'U' }, position: { x: 400, y: 400 } },
            
            // Edges (Literals to Base)
            { data: { source: 'x', target: 'Base' } },
            { data: { source: 'y', target: 'Base' } },
            { data: { source: 'z', target: 'Base' } },
            
            // Edges (Gadget logic)
            { data: { source: 'x', target: 'v1' } },
            { data: { source: 'y', target: 'v2' } },
            { data: { source: 'v1', target: 'v2' } },
            { data: { source: 'v1', target: 'v3' } },
            { data: { source: 'v2', target: 'v3' } },
            { data: { source: 'v3', target: 'Base' } },
            
            { data: { source: 'v3', target: 'v4' } },
            { data: { source: 'z', target: 'v5' } },
            { data: { source: 'v4', target: 'v5' } },
            { data: { source: 'v4', target: 'v6' } },
            { data: { source: 'v5', target: 'v6' } },
            
            { data: { source: 'v6', target: 'Base' } },
            { data: { source: 'v6', target: 'False' } }
        ],
        style: [
            {
                selector: 'node',
                style: {
                    'label': 'data(label)',
                    'text-valign': 'center',
                    'text-halign': 'center',
                    'color': '#000',
                    'font-weight': 'bold',
                    'font-size': '14px',
                    'width': '40px',
                    'height': '40px',
                    'border-width': 3,
                    'border-color': '#475569',
                    'background-color': ele => COLOR_MAP[ele.data('cType')]
                }
            },
            {
                selector: 'node[?fixed]',
                style: {
                    'border-style': 'double',
                    'border-width': 6,
                    'color': '#fff'
                }
            },
            {
                selector: 'node[?isLiteral]',
                style: {
                    'shape': 'hexagon',
                    'width': '45px',
                    'height': '45px',
                    'color': '#fff'
                }
            },
            {
                selector: 'edge',
                style: {
                    'width': 3,
                    'line-color': '#cbd5e1',
                    'curve-style': 'straight'
                }
            },
            {
                selector: 'edge.conflict',
                style: {
                    'line-color': '#ef4444',
                    'width': 5,
                    'line-style': 'dashed'
                }
            }
        ],
        layout: {
            name: 'preset'
        },
        userZoomingEnabled: false,
        userPanningEnabled: false,
        boxSelectionEnabled: false
    });
    cyContainer._cy = cy;

    cy.on('tap', 'node', function(evt){
        const node = evt.target;
        if (node.data('fixed')) return;

        let currentType = node.data('cType');
        
        if (node.data('isLiteral')) {
            // Toggle T / F
            node.data('cType', currentType === 'T' ? 'F' : 'T');
        } else {
            // Cycle U -> T -> F -> B -> U
            const order = ['U', 'T', 'F', 'B'];
            let nextIdx = (order.indexOf(currentType) + 1) % order.length;
            node.data('cType', order[nextIdx]);
        }
        node.style('background-color', COLOR_MAP[node.data('cType')]);
        
        checkConflicts();
    });

    function checkConflicts() {
        let hasConflict = false;
        let isComplete = true;

        cy.edges().removeClass('conflict');
        statusDiv.classList.add('hidden');

        cy.edges().forEach(edge => {
            const s = edge.source();
            const t = edge.target();
            const sC = s.data('cType');
            const tC = t.data('cType');
            
            if (sC !== 'U' && tC !== 'U' && sC === tC) {
                edge.addClass('conflict');
                hasConflict = true;
            }
        });

        cy.nodes().forEach(node => {
            if (node.data('cType') === 'U') isComplete = false;
        });

        return { hasConflict, isComplete };
    }

    btnCheck.addEventListener('click', () => {
        const { hasConflict, isComplete } = checkConflicts();
        
        statusDiv.classList.remove('hidden', 'bg-emerald-100', 'border-emerald-400', 'text-emerald-800', 'bg-rose-100', 'border-rose-400', 'text-rose-800', 'bg-amber-100', 'border-amber-400', 'text-amber-800');
        
        if (hasConflict) {
            statusDiv.classList.add('bg-rose-100', 'border-rose-400', 'text-rose-800');
            statusDiv.innerHTML = '❌ יש התנגשות! קשתות אדומות מחברות צבעים זהים.';
        } else if (!isComplete) {
            statusDiv.classList.add('bg-amber-100', 'border-amber-400', 'text-amber-800');
            statusDiv.innerHTML = '⚠️ הצביעה חוקית כרגע, אבל יש עדיין קודקודים לבנים.';
        } else {
            statusDiv.classList.add('bg-emerald-100', 'border-emerald-400', 'text-emerald-800');
            statusDiv.innerHTML = '🎉 הצביעה מושלמת! חוקי לחלוטין.';
        }
    });

    btnReset.addEventListener('click', () => {
        cy.nodes().forEach(n => {
            if (n.data('fixed')) return;
            if (n.data('isLiteral')) n.data('cType', 'T');
            else n.data('cType', 'U');
            n.style('background-color', COLOR_MAP[n.data('cType')]);
        });
        checkConflicts();
        statusDiv.classList.add('hidden');
    });

    if (window.MathJax) {
        MathJax.typesetPromise([wrapper]).catch(() => {});
    }

    // Fit on load and resize
    const ro = new ResizeObserver(() => {
        if (cyContainer.clientWidth > 0) {
            cy.resize();
            cy.fit(cy.elements(), 30);
        }
    });
    ro.observe(cyContainer);
}
