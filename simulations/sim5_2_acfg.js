function initSim_sim5_2_acfg() {
    const wrapperId = 'sim-wrapper-5-2-1';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    wrapper.innerHTML = `
        <div class="flex flex-col items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-200 w-full" dir="rtl">
            <h3 class="text-2xl font-black text-slate-800 mb-4 text-center">בעיית הקבלה בדקדוקים ($A_{CFG}$) - עץ גזירה חסום</h3>
            <p class="text-slate-600 mb-6 text-center max-w-3xl">
                כאשר דקדוק נמצא בצורה נורמלית של חומסקי (CNF), כל כלל הוא מהצורה $A \\to BC$ או $A \\to a$.<br>
                כדי לגזור מילה באורך $n$, נדרשים בדיוק $2n-1$ צעדי גזירה. לכן ניתן להכריע את השפה על ידי בניית כל עצי הגזירה בגובה מתאים!
            </p>

            <div class="flex flex-col w-full max-w-4xl bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-inner mb-6">
                <!-- Control Panel -->
                <div class="bg-slate-800 p-4 flex flex-wrap gap-4 justify-between items-center text-white">
                    <div class="flex items-center gap-4">
                        <label class="text-sm font-bold">אורך המילה |w| = n:</label>
                        <input type="number" id="acfg-n-input" value="4" min="1" max="10" class="w-16 bg-slate-700 border border-slate-600 rounded px-2 py-1 text-center font-mono">
                    </div>
                    <div class="flex items-center gap-4">
                        <div class="text-sm bg-slate-700 px-3 py-1 rounded-full">
                            סך צעדי גזירה דרושים: <span id="acfg-total-steps" class="font-bold text-highlight">7</span>
                        </div>
                        <button id="btn-start-acfg" class="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded font-bold shadow-md transition-colors flex items-center gap-2">
                            <span>▶️</span> הפעל אנימציית גזירה
                        </button>
                    </div>
                </div>
                
                <!-- Tree Canvas -->
                <div id="acfg-tree-canvas" class="w-full h-80 bg-white relative"></div>
                
                <!-- Status Bar -->
                <div class="bg-slate-100 border-t border-slate-200 p-3 flex justify-between items-center text-sm">
                    <div class="font-bold text-slate-700" id="acfg-status">מצב: ממתין...</div>
                    <div class="font-mono bg-white px-3 py-1 border border-slate-300 rounded text-indigo-700 font-bold" id="acfg-step-counter">צעד 0 / 7</div>
                </div>
            </div>
            
            <div class="bg-indigo-50 border-r-4 border-indigo-500 p-4 rounded text-indigo-900 w-full max-w-4xl">
                <b>הסבר הוכחה:</b> אם ננסה לסמלץ את כל הגזירות האפשריות, באוטומט מחסנית זה עלול לא לעצור לעולם (בגלל גזירות כמו $A \\to A$ או מחיקות לא ברורות). אולם בעזרת CNF, <b>עץ הגזירה חסום אבסולוטית</b>. אם לא מצאנו את המילה עד עומק זה (ובדיוק $2n-1$ צעדים), המילה בהכרח אינה בשפה! לכן הבעיה $A_{CFG}$ כריעה.
            </div>
        </div>
    `;

    if (window.MathJax) {
        MathJax.typesetPromise([wrapper]).catch(console.error);
    }

    let cy;
    let isPlaying = false;
    let stepInterval = null;

    function loadCytoscape(callback) {
        if (window.cytoscape) {
            if (window.cytoscape.use && !window.cytoscapeLayoutDagread) {
                // Not using dagre, will use breadthfirst which is built-in
            }
            callback();
        } else {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/cytoscape/3.26.0/cytoscape.min.js';
            script.onload = callback;
            document.head.appendChild(script);
        }
    }

    function initGraph() {
        cy = cytoscape({
            container: document.getElementById('acfg-tree-canvas'),
            style: [
                {
                    selector: 'node',
                    style: {
                        'background-color': '#3b82f6',
                        'color': '#fff',
                        'label': 'data(label)',
                        'text-valign': 'center',
                        'text-halign': 'center',
                        'font-size': '14px',
                        'font-weight': 'bold',
                        'width': '30px',
                        'height': '30px',
                        'border-width': 2,
                        'border-color': '#1d4ed8'
                    }
                },
                {
                    selector: 'node.terminal',
                    style: {
                        'background-color': '#10b981', // green
                        'border-color': '#047857',
                        'shape': 'round-rectangle',
                        'width': '24px',
                        'height': '24px'
                    }
                },
                {
                    selector: 'node.highlight',
                    style: {
                        'background-color': '#f59e0b', // orange
                        'border-color': '#b45309',
                        'transition-property': 'background-color, border-color',
                        'transition-duration': '0.3s'
                    }
                },
                {
                    selector: 'edge',
                    style: {
                        'width': 2,
                        'line-color': '#94a3b8',
                        'target-arrow-color': '#94a3b8',
                        'target-arrow-shape': 'none',
                        'curve-style': 'straight'
                    }
                }
            ],
            userZoomingEnabled: false,
            userPanningEnabled: true
        });
        wrapper.querySelector('#acfg-tree-canvas')._cy = cy;

        document.getElementById('btn-start-acfg').addEventListener('click', startAnimation);
        
        document.getElementById('acfg-n-input').addEventListener('input', (e) => {
            let n = parseInt(e.target.value);
            if(n < 1) n = 1;
            if(n > 10) n = 10;
            document.getElementById('acfg-total-steps').innerText = (2 * n - 1);
            document.getElementById('acfg-step-counter').innerText = `צעד 0 / ${2 * n - 1}`;
            cy.elements().remove();
        });
    }

    function buildDerivationSteps(n) {
        // We will build a full binary tree with n leaves (for n>0).
        // A full binary tree with n leaves has exactly n-1 internal nodes.
        // The root is node 0.
        const steps = [];
        const nodes = [{ id: '0', label: 'S', isTerminal: false }];
        
        let nextId = 1;
        let leaves = ['0'];
        
        // 1. Expand to internal nodes (n-1 times)
        for (let i = 0; i < n - 1; i++) {
            // Pick the first leaf to expand (left-most derivation)
            const parentId = leaves.shift();
            
            const leftId = `${nextId++}`;
            const rightId = `${nextId++}`;
            
            nodes.push({ id: leftId, label: String.fromCharCode(65 + Math.floor(Math.random()*26)), isTerminal: false });
            nodes.push({ id: rightId, label: String.fromCharCode(65 + Math.floor(Math.random()*26)), isTerminal: false });
            
            leaves.push(leftId, rightId);
            
            steps.push({
                type: 'expand_nonterminal',
                parent: parentId,
                children: [leftId, rightId]
            });
        }
        
        // 2. Expand all remaining leaves to terminals (n times)
        for (let i = 0; i < leaves.length; i++) {
            const parentId = leaves[i];
            const termId = `${nextId++}`;
            
            // terminal characters a,b,c
            const termChar = String.fromCharCode(97 + Math.floor(Math.random()*3));
            nodes.push({ id: termId, label: termChar, isTerminal: true });
            
            steps.push({
                type: 'expand_terminal',
                parent: parentId,
                child: termId,
                label: termChar
            });
        }
        
        return { initialNodes: nodes, steps: steps };
    }

    async function startAnimation() {
        if (isPlaying) {
            clearInterval(stepInterval);
            isPlaying = false;
            document.getElementById('btn-start-acfg').innerHTML = '<span>▶️</span> הפעל אנימציית גזירה';
            document.getElementById('btn-start-acfg').classList.replace('bg-rose-500', 'bg-emerald-500');
            document.getElementById('acfg-status').innerText = 'עצר...';
            return;
        }

        const n = parseInt(document.getElementById('acfg-n-input').value) || 4;
        const totalSteps = 2 * n - 1;
        
        isPlaying = true;
        document.getElementById('btn-start-acfg').innerHTML = '<span>⏹️</span> עצור';
        document.getElementById('btn-start-acfg').classList.replace('bg-emerald-500', 'bg-rose-500');
        
        cy.elements().remove();
        
        // Add Root
        cy.add({ data: { id: '0', label: 'S' } });
        cy.layout({ name: 'breadthfirst', directed: true, spacingFactor: 1.2 }).run();
        
        const data = buildDerivationSteps(n);
        const steps = data.steps;
        
        let currentStep = 0;
        document.getElementById('acfg-step-counter').innerText = `צעד ${currentStep} / ${totalSteps}`;
        document.getElementById('acfg-status').innerText = 'מריץ גזירה שמאלית...';

        stepInterval = setInterval(() => {
            if (currentStep >= steps.length) {
                clearInterval(stepInterval);
                isPlaying = false;
                document.getElementById('btn-start-acfg').innerHTML = '<span>▶️</span> הפעל מחדש';
                document.getElementById('btn-start-acfg').classList.replace('bg-rose-500', 'bg-emerald-500');
                document.getElementById('acfg-status').innerText = 'גזירה הושלמה! המילה חולצה בהצלחה במספר צעדים סופי.';
                document.getElementById('acfg-status').classList.add('text-emerald-600');
                return;
            }

            const step = steps[currentStep];
            
            // Remove highlight from previous nodes
            cy.nodes().removeClass('highlight');
            
            // Highlight parent
            cy.getElementById(step.parent).addClass('highlight');
            
            if (step.type === 'expand_nonterminal') {
                const parentNodeId = step.parent;
                const c1 = step.children[0];
                const c2 = step.children[1];
                
                // Get pre-generated labels
                const node1 = data.initialNodes.find(n => n.id === c1);
                const node2 = data.initialNodes.find(n => n.id === c2);
                
                cy.add([
                    { data: { id: c1, label: node1.label } },
                    { data: { id: c2, label: node2.label } },
                    { data: { id: `e_${parentNodeId}_${c1}`, source: parentNodeId, target: c1 } },
                    { data: { id: `e_${parentNodeId}_${c2}`, source: parentNodeId, target: c2 } }
                ]);
            } 
            else if (step.type === 'expand_terminal') {
                const parentNodeId = step.parent;
                const childId = step.child;
                
                cy.add([
                    { data: { id: childId, label: step.label }, classes: 'terminal' },
                    { data: { id: `e_${parentNodeId}_${childId}`, source: parentNodeId, target: childId } }
                ]);
            }
            
            cy.layout({ name: 'breadthfirst', directed: true, spacingFactor: 1.0 }).run();
            cy.fit(cy.elements(), 30);
            
            currentStep++;
            document.getElementById('acfg-step-counter').innerText = `צעד ${currentStep} / ${totalSteps}`;

        }, 800);
    }

    loadCytoscape(initGraph);
}
