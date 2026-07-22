function initSim7_6() {
    const wrapper = document.getElementById('sim-wrapper-7-6');
    if (!wrapper) return;

    wrapper.innerHTML = `
        <div class="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden flex flex-col min-h-[600px] h-full font-sans">
            <!-- Header -->
            <div class="bg-slate-800 p-4 text-white flex justify-between items-center z-10">
                <div>
                    <h3 class="text-xl font-bold flex items-center gap-2">
                        <span class="text-rose-400">⚡</span>
                        סגירות P: עץ רקורסיבי מול תכנות דינמי
                    </h3>
                    <p class="text-slate-300 text-sm mt-1">מדידת זמן לחיפוש כל אפשרויות החלוקה במילה באורך $N$ (כמו אלגוריתם CYK)</p>
                </div>
                <div class="flex items-center gap-4 bg-slate-700/50 p-2 rounded-lg border border-slate-600">
                    <div class="flex items-center gap-2">
                        <label class="text-sm font-medium text-slate-300">אורך מילה ($N$):</label>
                        <input type="range" id="sim7_6-n-slider" min="3" max="8" value="5" class="w-24 accent-rose-500">
                        <span id="sim7_6-n-val" class="font-bold text-rose-400 w-4">5</span>
                    </div>
                    <button id="sim7_6-btn-naive" class="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-md font-bold transition-colors shadow-sm flex items-center gap-1">
                        ▶️ חפש נאיבית
                    </button>
                    <button id="sim7_6-btn-dp" class="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-md font-bold transition-colors shadow-sm flex items-center gap-1">
                        ▶️ חפש עם טבלה
                    </button>
                    <button id="sim7_6-btn-reset" class="px-3 py-1.5 bg-slate-600 hover:bg-slate-500 text-white rounded-md font-bold transition-colors shadow-sm">
                        🔄
                    </button>
                </div>
            </div>

            <!-- Content -->
            <div class="flex-1 flex flex-col md:flex-row relative">
                <!-- Left: Naive Recursion -->
                <div class="flex-1 border-b md:border-b-0 md:border-l border-slate-200 flex flex-col bg-slate-50">
                    <div class="p-3 bg-rose-50 border-b border-rose-100 flex justify-between items-center shadow-sm z-10">
                        <h4 class="font-bold text-rose-800">עץ חלוקות נאיבי (זמן מעריכי)</h4>
                        <div class="text-sm bg-white px-2 py-1 rounded border border-rose-200 text-rose-700 font-mono">
                            Calls: <span id="sim7_6-naive-counter" class="font-bold">0</span>
                        </div>
                    </div>
                    <div id="sim7_6-cy-naive" class="flex-1 relative w-full" style="min-height: 300px;">
                        <!-- Cytoscape container -->
                    </div>
                </div>

                <!-- Right: Dynamic Programming -->
                <div class="flex-1 flex flex-col bg-slate-50">
                    <div class="p-3 bg-emerald-50 border-b border-emerald-100 flex justify-between items-center shadow-sm z-10">
                        <h4 class="font-bold text-emerald-800">טבלת תכנות דינמי (זמן פולינומי)</h4>
                        <div class="text-sm bg-white px-2 py-1 rounded border border-emerald-200 text-emerald-700 font-mono">
                            Ops: <span id="sim7_6-dp-counter" class="font-bold">0</span>
                        </div>
                    </div>
                    <div class="flex-1 flex items-center justify-center p-4 relative overflow-hidden">
                        <div id="sim7_6-dp-grid" class="flex flex-col gap-1 transition-all duration-300 transform scale-150 origin-center">
                            <!-- DP Grid generated here -->
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="bg-slate-100 p-3 text-sm text-slate-600 border-t border-slate-200 flex items-center gap-2">
                <span class="text-lg">💡</span>
                <span><b>תובנה:</b> העץ הרקורסיבי מחשב את אותן תת-מילים שוב ושוב (פיצול חופף). טבלת התכנות הדינמי שומרת את התוצאות מראש, ולכן כמות הפעולות (Ops) היא פולינומית $O(N^3)$ במקום מעריכית.</span>
            </div>
        </div>
    `;

    // Elements
    const slider = document.getElementById('sim7_6-n-slider');
    const nVal = document.getElementById('sim7_6-n-val');
    const btnNaive = document.getElementById('sim7_6-btn-naive');
    const btnDP = document.getElementById('sim7_6-btn-dp');
    const btnReset = document.getElementById('sim7_6-btn-reset');
    const counterNaive = document.getElementById('sim7_6-naive-counter');
    const counterDP = document.getElementById('sim7_6-dp-counter');
    const gridContainer = document.getElementById('sim7_6-dp-grid');

    let cy = null;
    let isRunning = false;
    let timeouts = [];

    function clearTimeouts() {
        timeouts.forEach(clearTimeout);
        timeouts = [];
    }

    function initCy() {
        const container = document.getElementById('sim7_6-cy-naive');
        if (!container) return;
        
        cy = cytoscape({
            container: container,
            elements: [],
            style: [
                {
                    selector: 'node',
                    style: {
                        'background-color': '#fda4af',
                        'label': 'data(label)',
                        'color': '#881337',
                        'font-size': '10px',
                        'font-weight': 'bold',
                        'text-valign': 'center',
                        'text-halign': 'center',
                        'width': '20px',
                        'height': '20px',
                        'border-width': 1,
                        'border-color': '#e11d48'
                    }
                },
                {
                    selector: 'edge',
                    style: {
                        'width': 1.5,
                        'line-color': '#fecdd3',
                        'target-arrow-color': '#fecdd3',
                        'target-arrow-shape': 'triangle',
                        'curve-style': 'straight'
                    }
                },
                {
                    selector: '.active',
                    style: {
                        'background-color': '#f43f5e',
                        'border-color': '#9f1239',
                        'color': 'white'
                    }
                }
            ],
            layout: { name: 'preset' },
            userZoomingEnabled: true,
            userPanningEnabled: true,
            boxSelectionEnabled: false
        });
        container._cy = cy;
    }

    function generateGrid(N) {
        gridContainer.innerHTML = '';
        for (let row = 0; row < N; row++) {
            const rowDiv = document.createElement('div');
            rowDiv.className = 'flex justify-center gap-1';
            const numCells = N - row; 
            for (let c = 0; c < numCells; c++) {
                const cell = document.createElement('div');
                cell.id = `dp-cell-${row}-${c}`;
                cell.className = 'w-6 h-6 sm:w-8 sm:h-8 rounded border border-emerald-200 bg-white flex items-center justify-center text-[10px] sm:text-xs text-slate-300 font-mono transition-colors';
                cell.title = `Word[${c}:${c+row+1}]`;
                rowDiv.appendChild(cell);
            }
            gridContainer.appendChild(rowDiv);
        }
    }

    function reset() {
        clearTimeouts();
        isRunning = false;
        const N = parseInt(slider.value);
        counterNaive.textContent = '0';
        counterDP.textContent = '0';
        if (cy) {
            cy.elements().remove();
            cy.zoom(1);
            cy.pan({x:0, y:0});
        }
        generateGrid(N);
        btnNaive.disabled = false;
        btnNaive.classList.remove('opacity-50');
        btnDP.disabled = false;
        btnDP.classList.remove('opacity-50');
    }

    function layoutNaiveTree(N) {
        let nodes = [];
        let edges = [];
        let idCounter = 0;

        function buildTree(i, j, depth) {
            const myId = 'n' + idCounter++;
            let node = { data: { id: myId, label: `${j-i}` }, depth: depth, i: i, j: j };
            nodes.push(node);

            let childrenWidth = 0;
            let children = [];

            if (j - i > 1) {
                // To keep visualization somewhat tractable but still explosive, 
                // we model trying all splits
                for (let k = i + 1; k < j; k++) {
                    const left = buildTree(i, k, depth + 1);
                    const right = buildTree(k, j, depth + 1);
                    
                    edges.push({ data: { source: myId, target: left.data.id } });
                    edges.push({ data: { source: myId, target: right.data.id } });

                    children.push({ left: left, right: right });
                    childrenWidth += left.width + right.width + 10;
                }
            }

            node.width = childrenWidth > 0 ? childrenWidth : 20;
            node.children = children;
            return node;
        }

        const root = buildTree(0, N, 0);

        const levelHeight = 40;
        function assignPos(node, startX) {
            node.position = { y: node.depth * levelHeight, x: 0 };
            
            if (node.children && node.children.length > 0) {
                let currX = startX;
                for (let c of node.children) {
                    assignPos(c.left, currX);
                    currX += c.left.width + 5;
                    assignPos(c.right, currX);
                    currX += c.right.width + 10;
                }
                const firstChild = node.children[0].left;
                const lastChild = node.children[node.children.length-1].right;
                node.position.x = (firstChild.position.x + lastChild.position.x) / 2;
            } else {
                node.position.x = startX + node.width / 2;
            }
        }

        assignPos(root, 0);

        return { nodes, edges, rootId: root.data.id };
    }

    async function runNaive() {
        if (isRunning) return;
        isRunning = true;
        btnNaive.disabled = true;
        btnDP.disabled = true;
        btnNaive.classList.add('opacity-50');
        btnDP.classList.add('opacity-50');
        
        cy.elements().remove();
        
        const N = parseInt(slider.value);
        const graphData = layoutNaiveTree(N);
        
        const rootNode = graphData.nodes.find(n => n.data.id === graphData.rootId);
        
        // Calculate bounds
        let minX = Infinity, maxX = -Infinity, maxY = -Infinity;
        graphData.nodes.forEach(n => {
            if(n.position.x < minX) minX = n.position.x;
            if(n.position.x > maxX) maxX = n.position.x;
            if(n.position.y > maxY) maxY = n.position.y;
        });
        
        const totalW = Math.max(100, maxX - minX);
        const zoom = Math.min(1.5, (cy.width() - 40) / totalW);
        cy.zoom(zoom);
        cy.pan({x: cy.width()/2 - rootNode.position.x * zoom, y: 30});

        let callCount = 0;
        let adj = {};
        graphData.edges.forEach(e => {
            if(!adj[e.data.source]) adj[e.data.source] = [];
            adj[e.data.source].push(e.data.target);
        });

        cy.add({ data: rootNode.data, position: rootNode.position });
        
        // Dynamic speed based on N
        const delay = N <= 5 ? 50 : (N <= 6 ? 10 : 0);

        async function dfs(uId) {
            if (!isRunning) return;
            
            cy.getElementById(uId).addClass('active');
            callCount++;
            counterNaive.textContent = callCount;
            
            if (delay > 0) {
                await new Promise(r => { timeouts.push(setTimeout(r, delay)); });
            } else {
                // yield occasionally to prevent UI freeze
                if(callCount % 50 === 0) await new Promise(r => { timeouts.push(setTimeout(r, 0)); });
            }
            
            if (adj[uId]) {
                for (let vId of adj[uId]) {
                    if (!isRunning) return;
                    const vNode = graphData.nodes.find(n => n.data.id === vId);
                    cy.add({ data: vNode.data, position: vNode.position });
                    cy.add({ data: { source: uId, target: vId } });
                    
                    await dfs(vId);
                }
            }
            
            if (!isRunning) return;
            cy.getElementById(uId).removeClass('active');
        }

        await dfs(graphData.rootId);
        
        isRunning = false;
        btnDP.disabled = false;
        btnDP.classList.remove('opacity-50');
    }

    async function runDP() {
        if (isRunning) return;
        isRunning = true;
        btnNaive.disabled = true;
        btnDP.disabled = true;
        btnNaive.classList.add('opacity-50');
        btnDP.classList.add('opacity-50');
        
        const N = parseInt(slider.value);
        generateGrid(N);
        
        let ops = 0;
        counterDP.textContent = '0';
        
        for (let row = 0; row < N; row++) {
            const length = row + 1;
            const numCells = N - row;
            for (let c = 0; c < numCells; c++) {
                if (!isRunning) return;
                
                const cell = document.getElementById(`dp-cell-${row}-${c}`);
                cell.classList.remove('border-emerald-200', 'text-slate-300');
                cell.classList.add('bg-emerald-200', 'border-emerald-500', 'text-emerald-900', 'scale-125', 'z-10', 'font-bold');
                
                let splits = length - 1;
                if (splits === 0) splits = 1;
                
                for(let k=0; k<splits; k++){
                    ops++;
                    counterDP.textContent = ops;
                    await new Promise(r => { timeouts.push(setTimeout(r, 80)); });
                }
                
                cell.classList.remove('scale-125', 'z-10', 'bg-emerald-200', 'text-emerald-900');
                cell.classList.add('bg-emerald-500', 'text-white');
                cell.textContent = length;
            }
        }
        
        isRunning = false;
        btnNaive.disabled = false;
        btnNaive.classList.remove('opacity-50');
    }

    slider.addEventListener('input', (e) => {
        nVal.textContent = e.target.value;
        reset();
    });

    btnNaive.addEventListener('click', runNaive);
    btnDP.addEventListener('click', runDP);
    btnReset.addEventListener('click', reset);

    setTimeout(() => {
        if (!cy) initCy();
        reset();
    }, 350);

    if (window.MathJax) {
        MathJax.typesetPromise([wrapper]).catch(() => {});
    }
}
