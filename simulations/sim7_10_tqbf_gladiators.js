function initSim7_10() {
    const wrapper = document.getElementById('sim-wrapper-7-10');
    if (!wrapper) return;

    wrapper.innerHTML = `
        <div class="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden flex flex-col min-h-[600px] h-full font-sans">
            <div class="bg-slate-800 p-4 text-white flex justify-between items-center z-10">
                <div>
                    <h3 class="text-xl font-bold flex items-center gap-2">
                        <span class="text-amber-400">⚔️</span>
                        זירת הגלדיאטורים של PSPACE: משחק ה-TQBF
                    </h3>
                    <p class="text-slate-300 text-sm mt-1">
                        הנוסחה: $\\exists x_1 \\forall x_2 \\exists x_3 \\ \\phi(x_1, x_2, x_3)$. אתה משחק את "הקיים" (כחול), ואני אשחק את "לכל" (אדום).
                    </p>
                </div>
                <div class="flex items-center gap-3">
                    <button id="sim7_10-btn-reset" class="px-4 py-1.5 bg-slate-600 hover:bg-slate-500 text-white rounded-md font-bold transition-colors shadow-sm flex items-center gap-2">
                        🔄 משחק חדש
                    </button>
                </div>
            </div>

            <div class="flex-1 flex flex-col md:flex-row relative bg-slate-50">
                <div class="w-full md:w-64 bg-slate-50 border-b md:border-b-0 md:border-l border-slate-200 p-4 flex flex-col gap-4 z-10 shadow-sm">
                    <div class="bg-white p-3 rounded-lg border border-slate-200 shadow-sm text-sm text-center">
                        <h4 class="font-bold text-slate-800 mb-2 border-b pb-1">תור נוכחי</h4>
                        <div id="sim7_10-turn-indicator" class="text-xl font-black py-2 rounded bg-blue-100 text-blue-800 border-2 border-blue-400 transition-colors">
                            התור שלך ($\\exists x_1$)
                        </div>
                    </div>
                    
                    <div class="bg-amber-50 p-3 rounded-lg border border-amber-200 shadow-sm text-sm flex-1">
                        <h4 class="font-bold text-amber-800 mb-2">חוקי המשחק</h4>
                        <ul class="list-disc list-inside space-y-2 text-amber-900">
                            <li>אתה הכמת הקיים ($\\exists$). המטרה שלך היא להגיע לעלה <b>ירוק</b> (הנוסחה מסופקת).</li>
                            <li>המחשב הוא הכמת הכולל ($\\forall$). המטרה שלו היא לדחוף אותך לעלה <b>אדום</b> (הנוסחה לא מסופקת).</li>
                            <li>לחץ על צומת מואר כדי לבצע את התור שלך (בחירת True או False).</li>
                            <li>זהו משחק מינימקס קלאסי - כל בעיה ב-PSPACE יכולה להיות מתורגמת למשחק כזה!</li>
                        </ul>
                    </div>
                </div>

                <div id="sim7_10-cy" class="flex-1 relative w-full bg-white" style="min-height: 450px;">
                    <!-- Game tree -->
                </div>
            </div>
            
            <!-- Result Overlay -->
            <div id="sim7_10-result" class="absolute inset-0 bg-slate-900/80 flex items-center justify-center z-50 hidden backdrop-blur-sm opacity-0 transition-opacity duration-500">
                <div class="bg-white p-8 rounded-2xl shadow-2xl text-center max-w-sm transform scale-90 transition-transform duration-500" id="sim7_10-result-box">
                    <div id="sim7_10-result-icon" class="text-6xl mb-4">🏆</div>
                    <h2 id="sim7_10-result-title" class="text-3xl font-black mb-2 text-slate-800">ניצחת!</h2>
                    <p id="sim7_10-result-text" class="text-slate-600 mb-6">הצלחת למצוא השמה שמספקת את הנוסחה למרות הניסיונות של הכמת הכולל להכשיל אותך.</p>
                    <button id="sim7_10-btn-playagain" class="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold shadow-md w-full">
                        שחק שוב
                    </button>
                </div>
            </div>
        </div>
    `;

    const cyContainer = document.getElementById('sim7_10-cy');
    const turnIndicator = document.getElementById('sim7_10-turn-indicator');
    const btnReset = document.getElementById('sim7_10-btn-reset');
    
    const resultOverlay = document.getElementById('sim7_10-result');
    const resultBox = document.getElementById('sim7_10-result-box');
    const resultIcon = document.getElementById('sim7_10-result-icon');
    const resultTitle = document.getElementById('sim7_10-result-title');
    const resultText = document.getElementById('sim7_10-result-text');
    const btnPlayAgain = document.getElementById('sim7_10-btn-playagain');

    let cy = null;
    let currentNodeId = 'n0'; // root
    let isGameActive = true;

    // Tree Definition
    // level 0: User (x1)
    // level 1: AI (x2)
    // level 2: User (x3)
    // level 3: Leaves
    
    // Leaves configuration to ensure User CAN win if plays x1=True, but loses if x1=False.
    const leavesValues = {
        'n0_T_T_T': true,
        'n0_T_T_F': false,
        'n0_T_F_T': false,
        'n0_T_F_F': true,
        
        'n0_F_T_T': false,
        'n0_F_T_F': false,
        'n0_F_F_T': true,
        'n0_F_F_F': true
    };

    let nodes = [];
    let edges = [];

    // Build the tree manually to assign IDs
    function buildTree() {
        nodes = [];
        edges = [];
        
        // Root
        nodes.push({ data: { id: 'n0', label: '∃ x1', type: 'exists', level: 0 }, position: { x: 400, y: 50 } });
        
        // L1
        nodes.push({ data: { id: 'n0_T', label: '∀ x2', type: 'forall', level: 1 }, position: { x: 200, y: 150 } });
        nodes.push({ data: { id: 'n0_F', label: '∀ x2', type: 'forall', level: 1 }, position: { x: 600, y: 150 } });
        edges.push({ data: { source: 'n0', target: 'n0_T', label: 'True' } });
        edges.push({ data: { source: 'n0', target: 'n0_F', label: 'False' } });
        
        // L2
        nodes.push({ data: { id: 'n0_T_T', label: '∃ x3', type: 'exists', level: 2 }, position: { x: 100, y: 250 } });
        nodes.push({ data: { id: 'n0_T_F', label: '∃ x3', type: 'exists', level: 2 }, position: { x: 300, y: 250 } });
        nodes.push({ data: { id: 'n0_F_T', label: '∃ x3', type: 'exists', level: 2 }, position: { x: 500, y: 250 } });
        nodes.push({ data: { id: 'n0_F_F', label: '∃ x3', type: 'exists', level: 2 }, position: { x: 700, y: 250 } });
        edges.push({ data: { source: 'n0_T', target: 'n0_T_T', label: 'T' } });
        edges.push({ data: { source: 'n0_T', target: 'n0_T_F', label: 'F' } });
        edges.push({ data: { source: 'n0_F', target: 'n0_F_T', label: 'T' } });
        edges.push({ data: { source: 'n0_F', target: 'n0_F_F', label: 'F' } });
        
        // L3 (Leaves)
        let xPos = 50;
        ['n0_T_T', 'n0_T_F', 'n0_F_T', 'n0_F_F'].forEach(parent => {
            ['T', 'F'].forEach(val => {
                const id = parent + '_' + val;
                const isWin = leavesValues[id];
                nodes.push({ 
                    data: { id: id, label: isWin ? 'Win' : 'Lose', type: 'leaf', isWin: isWin, level: 3 }, 
                    position: { x: xPos, y: 350 } 
                });
                edges.push({ data: { source: parent, target: id, label: val } });
                xPos += 100;
            });
        });
    }

    function initCy() {
        if (!cyContainer) return;
        buildTree();
        
        cy = cytoscape({
            container: cyContainer,
            elements: [...nodes, ...edges],
            style: [
                {
                    selector: 'node',
                    style: {
                        'label': 'data(label)',
                        'text-valign': 'center',
                        'text-halign': 'center',
                        'color': '#fff',
                        'font-weight': 'bold',
                        'font-size': '14px',
                        'width': '40px',
                        'height': '40px',
                        'border-width': 3,
                        'border-color': '#475569',
                        'background-color': '#94a3b8'
                    }
                },
                {
                    selector: 'node[type="exists"]',
                    style: {
                        'background-color': '#3b82f6', // blue
                        'border-color': '#1e40af',
                        'shape': 'round-rectangle'
                    }
                },
                {
                    selector: 'node[type="forall"]',
                    style: {
                        'background-color': '#ef4444', // red
                        'border-color': '#991b1b',
                        'shape': 'diamond',
                        'width': '45px',
                        'height': '45px'
                    }
                },
                {
                    selector: 'node[type="leaf"]',
                    style: {
                        'background-color': ele => ele.data('isWin') ? '#10b981' : '#ef4444',
                        'border-color': ele => ele.data('isWin') ? '#047857' : '#991b1b',
                        'shape': 'star',
                        'width': '35px',
                        'height': '35px',
                        'font-size': '10px',
                        'text-valign': 'bottom',
                        'text-margin-y': 5,
                        'color': '#333'
                    }
                },
                {
                    selector: 'edge',
                    style: {
                        'width': 3,
                        'line-color': '#cbd5e1',
                        'target-arrow-color': '#cbd5e1',
                        'target-arrow-shape': 'triangle',
                        'curve-style': 'bezier',
                        'label': 'data(label)',
                        'text-margin-x': 10,
                        'text-margin-y': -10,
                        'font-size': '12px',
                        'font-weight': 'bold',
                        'color': '#64748b',
                        'text-background-opacity': 1,
                        'text-background-color': '#ffffff',
                        'text-background-padding': 2
                    }
                },
                {
                    selector: '.playable',
                    style: {
                        'border-color': '#fbbf24',
                        'border-width': 4,
                        'border-style': 'dashed'
                    }
                },
                {
                    selector: '.taken',
                    style: {
                        'line-color': '#64748b',
                        'target-arrow-color': '#64748b',
                        'width': 5
                    }
                },
                {
                    selector: '.dimmed',
                    style: {
                        'opacity': 0.2
                    }
                }
            ],
            layout: { name: 'preset' },
            userZoomingEnabled: false,
            userPanningEnabled: false,
            boxSelectionEnabled: false
        });
        cyContainer._cy = cy;

        cy.on('tap', 'node', function(evt){
            if (!isGameActive) return;
            const node = evt.target;
            
            // Check if it's a valid move
            if (node.hasClass('playable')) {
                makeMove(node.id());
            }
        });
    }

    function updateState() {
        cy.elements().removeClass('playable');
        
        const node = cy.getElementById(currentNodeId);
        const type = node.data('type');
        
        cy.nodes().removeClass('dimmed');
        cy.edges().removeClass('dimmed');
        
        // Dim unreachables
        const descendants = node.successors();
        const ancestors = node.predecessors();
        cy.elements().difference(descendants).difference(ancestors).difference(node).addClass('dimmed');
        
        if (type === 'leaf') {
            endGame(node.data('isWin'));
            return;
        }

        const children = node.outgoers('node');
        
        if (type === 'exists') {
            // User's turn
            turnIndicator.textContent = `התור שלך (∃ x${node.data('level')+1})`;
            turnIndicator.className = 'text-xl font-black py-2 rounded bg-blue-100 text-blue-800 border-2 border-blue-400 transition-colors shadow-inner';
            
            children.addClass('playable');
        } else if (type === 'forall') {
            // AI's turn
            turnIndicator.textContent = `תור המחשב (∀ x${node.data('level')+1})`;
            turnIndicator.className = 'text-xl font-black py-2 rounded bg-red-100 text-red-800 border-2 border-red-400 transition-colors shadow-inner';
            
            isGameActive = false;
            setTimeout(() => playAI(children), 1500);
        }
    }

    function makeMove(targetId) {
        // Find edge
        const edge = cy.edges(`[source = "${currentNodeId}"][target = "${targetId}"]`);
        edge.addClass('taken');
        
        currentNodeId = targetId;
        updateState();
    }

    // Minimax for AI (Universal quantifier wants to minimize/falsify)
    function evaluateNode(id) {
        const node = cy.getElementById(id);
        const type = node.data('type');
        
        if (type === 'leaf') return node.data('isWin') ? 1 : -1;
        
        const children = node.outgoers('node');
        if (type === 'exists') {
            // max
            let val = -Infinity;
            children.forEach(c => { val = Math.max(val, evaluateNode(c.id())); });
            return val;
        } else {
            // min (AI)
            let val = Infinity;
            children.forEach(c => { val = Math.min(val, evaluateNode(c.id())); });
            return val;
        }
    }

    function playAI(childrenOptions) {
        let bestScore = Infinity; // AI wants -1 (Lose for player)
        let bestMove = null;
        
        childrenOptions.forEach(child => {
            const score = evaluateNode(child.id());
            if (score < bestScore) {
                bestScore = score;
                bestMove = child.id();
            }
        });
        
        // If tied, pick random
        if (!bestMove) bestMove = childrenOptions[0].id();
        
        isGameActive = true;
        makeMove(bestMove);
    }

    function endGame(isWin) {
        isGameActive = false;
        turnIndicator.textContent = isWin ? 'ניצחת!' : 'הפסדת!';
        turnIndicator.className = isWin 
            ? 'text-xl font-black py-2 rounded bg-emerald-100 text-emerald-800 border-2 border-emerald-400' 
            : 'text-xl font-black py-2 rounded bg-red-100 text-red-800 border-2 border-red-400';
            
        setTimeout(() => {
            resultOverlay.classList.remove('hidden');
            // Trigger reflow
            void resultOverlay.offsetWidth;
            resultOverlay.classList.remove('opacity-0');
            resultBox.classList.remove('scale-90');
            
            if (isWin) {
                resultIcon.textContent = '🏆';
                resultTitle.textContent = 'ניצחת!';
                resultTitle.className = 'text-3xl font-black mb-2 text-emerald-600';
                resultText.textContent = 'הוכחת שקיימת אסטרטגיה מנצחת תחת כל בחירה של המחשב. הנוסחה מסופקת!';
            } else {
                resultIcon.textContent = '💀';
                resultTitle.textContent = 'הפסדת!';
                resultTitle.className = 'text-3xl font-black mb-2 text-rose-600';
                resultText.textContent = 'המחשב מצא השמה שמכשילה את הנוסחה. הנוסחה שקרית!';
            }
        }, 800);
    }

    function resetGame() {
        resultOverlay.classList.add('opacity-0');
        resultBox.classList.add('scale-90');
        setTimeout(() => {
            resultOverlay.classList.add('hidden');
        }, 500);
        
        cy.edges().removeClass('taken');
        currentNodeId = 'n0';
        isGameActive = true;
        updateState();
        cy.fit(cy.elements(), 30);
    }

    btnReset.addEventListener('click', resetGame);
    btnPlayAgain.addEventListener('click', resetGame);

    setTimeout(() => {
        initCy();
        resetGame();
    }, 350);

    if (window.MathJax) {
        MathJax.typesetPromise([wrapper]).catch(() => {});
    }
}
