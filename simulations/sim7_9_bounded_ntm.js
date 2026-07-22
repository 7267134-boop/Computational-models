function initSim7_9() {
    const wrapper = document.getElementById('sim-wrapper-7-9');
    if (!wrapper) return;

    wrapper.innerHTML = `
        <div class="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden flex flex-col min-h-[600px] h-full font-sans">
            <div class="bg-slate-800 p-4 text-white flex justify-between items-center z-10">
                <div>
                    <h3 class="text-xl font-bold flex items-center gap-2">
                        <span class="text-indigo-400">🌳</span>
                        ניתוח מודלים מוגבלים: NTM רגילה מול "מכונה מתחייבת"
                    </h3>
                    <p class="text-slate-300 text-sm mt-1">
                        המחשה ויזואלית להבדל שבין עץ חישוב אקספוננציאלי לבין אוסף מסלולים דטרמיניסטים (בזמן פולינומי).
                    </p>
                </div>
                <div class="flex items-center gap-3 bg-slate-700/50 p-2 rounded-lg border border-slate-600">
                    <button id="sim7_9-btn-run" class="px-5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-md font-bold transition-colors shadow-sm flex items-center gap-1">
                        ▶️ הרץ השוואה
                    </button>
                    <button id="sim7_9-btn-reset" class="px-3 py-1.5 bg-slate-600 hover:bg-slate-500 text-white rounded-md font-bold transition-colors shadow-sm">
                        🔄
                    </button>
                </div>
            </div>

            <div class="flex-1 flex flex-col md:flex-row relative bg-slate-50">
                <!-- Left: Regular NTM -->
                <div class="flex-1 border-b md:border-b-0 md:border-l border-slate-200 flex flex-col">
                    <div class="bg-rose-50 p-3 border-b border-rose-100 flex justify-between items-center shadow-sm z-10">
                        <div>
                            <h4 class="font-bold text-rose-800">NTM רגילה</h4>
                            <p class="text-xs text-rose-600">כל צעד יש פיצול $\\rightarrow O(2^t)$</p>
                        </div>
                        <div class="bg-white border border-rose-200 text-rose-700 font-mono text-sm px-3 py-1 rounded shadow-inner">
                            צעדים: <span id="sim7_9-counter-regular" class="font-bold text-lg">0</span>
                        </div>
                    </div>
                    <div id="sim7_9-cy-regular" class="flex-1 relative w-full bg-white" style="min-height: 350px;"></div>
                </div>

                <!-- Right: Committed NTM -->
                <div class="flex-1 flex flex-col">
                    <div class="bg-emerald-50 p-3 border-b border-emerald-100 flex justify-between items-center shadow-sm z-10">
                        <div>
                            <h4 class="font-bold text-emerald-800">מכונה "מתחייבת"</h4>
                            <p class="text-xs text-emerald-600">פיצול יחיד בהתחלה $\\rightarrow O(k \\cdot t)$</p>
                        </div>
                        <div class="bg-white border border-emerald-200 text-emerald-700 font-mono text-sm px-3 py-1 rounded shadow-inner">
                            צעדים: <span id="sim7_9-counter-committed" class="font-bold text-lg">0</span>
                        </div>
                    </div>
                    <div id="sim7_9-cy-committed" class="flex-1 relative w-full bg-white" style="min-height: 350px;"></div>
                </div>
            </div>
            
            <div class="bg-indigo-50 p-3 text-sm text-indigo-900 border-t border-indigo-200 flex items-center gap-2">
                <span class="text-lg">💡</span>
                <span><b>מסקנה:</b> מכיוון שמספר הענפים (אסטרטגיות) חסום על ידי קבוע במכונה מתחייבת, אנו יכולים לסמלץ כל מסלול דטרמיניסטי בנפרד (אחד אחרי השני) והזמן הכולל יישאר פולינומי! ולכן שפת המכונה היא ב-<b>P</b>.</span>
            </div>
        </div>
    `;

    const cyContainerRegular = document.getElementById('sim7_9-cy-regular');
    const cyContainerCommitted = document.getElementById('sim7_9-cy-committed');
    const btnRun = document.getElementById('sim7_9-btn-run');
    const btnReset = document.getElementById('sim7_9-btn-reset');
    const counterRegular = document.getElementById('sim7_9-counter-regular');
    const counterCommitted = document.getElementById('sim7_9-counter-committed');

    let cyRegular = null;
    let cyCommitted = null;
    let isRunning = false;
    let timeouts = [];
    const DEPTH = 6;

    function clearTimeouts() {
        timeouts.forEach(clearTimeout);
        timeouts = [];
    }

    const commonStyle = [
        {
            selector: 'node',
            style: {
                'width': '16px',
                'height': '16px',
                'border-width': 2,
                'border-color': '#94a3b8',
                'background-color': '#e2e8f0'
            }
        },
        {
            selector: 'edge',
            style: {
                'width': 2,
                'line-color': '#cbd5e1',
                'curve-style': 'bezier',
                'target-arrow-shape': 'triangle',
                'target-arrow-color': '#cbd5e1'
            }
        },
        {
            selector: '.active-node-reg',
            style: {
                'background-color': '#f43f5e',
                'border-color': '#9f1239'
            }
        },
        {
            selector: '.active-edge-reg',
            style: {
                'line-color': '#fb7185',
                'target-arrow-color': '#fb7185',
                'width': 3
            }
        },
        {
            selector: '.active-node-com',
            style: {
                'background-color': '#10b981',
                'border-color': '#047857'
            }
        },
        {
            selector: '.active-edge-com',
            style: {
                'line-color': '#34d399',
                'target-arrow-color': '#34d399',
                'width': 3
            }
        }
    ];

    function initGraphs() {
        if (!cyRegular) {
            cyRegular = cytoscape({
                container: cyContainerRegular,
                elements: [],
                style: commonStyle,
                layout: { name: 'preset' },
                userZoomingEnabled: false,
                userPanningEnabled: true
            });
            cyContainerRegular._cy = cyRegular;
        }
        if (!cyCommitted) {
            cyCommitted = cytoscape({
                container: cyContainerCommitted,
                elements: [],
                style: commonStyle,
                layout: { name: 'preset' },
                userZoomingEnabled: false,
                userPanningEnabled: true
            });
            cyContainerCommitted._cy = cyCommitted;
        }
    }

    function buildRegularTree(depth) {
        let nodes = [];
        let edges = [];
        let idCounter = 0;

        function build(d, x, y, xOffset) {
            const id = 'r' + idCounter++;
            nodes.push({ data: { id: id, d: d }, position: { x: x, y: y } });
            
            if (d < depth) {
                const left = build(d + 1, x - xOffset, y + 50, xOffset / 2);
                const right = build(d + 1, x + xOffset, y + 50, xOffset / 2);
                edges.push({ data: { source: id, target: left } });
                edges.push({ data: { source: id, target: right } });
            }
            return id;
        }

        const root = build(0, 200, 30, 100);
        return { nodes, edges, root };
    }

    function buildCommittedTree(depth, branches) {
        let nodes = [];
        let edges = [];
        let idCounter = 0;

        const rootId = 'c' + idCounter++;
        nodes.push({ data: { id: rootId, d: 0 }, position: { x: 200, y: 30 } });

        const xStep = 100;
        const startX = 200 - ((branches - 1) * xStep) / 2;

        for (let b = 0; b < branches; b++) {
            let prevId = rootId;
            const branchX = startX + b * xStep;
            
            for (let d = 1; d <= depth; d++) {
                const id = 'c' + idCounter++;
                nodes.push({ data: { id: id, d: d }, position: { x: branchX, y: 30 + d * 50 } });
                edges.push({ data: { source: prevId, target: id } });
                prevId = id;
            }
        }
        return { nodes, edges, root: rootId };
    }

    function reset() {
        clearTimeouts();
        isRunning = false;
        btnRun.disabled = false;
        btnRun.classList.remove('opacity-50');
        counterRegular.textContent = '0';
        counterCommitted.textContent = '0';

        const regData = buildRegularTree(DEPTH);
        cyRegular.elements().remove();
        cyRegular.add(regData.nodes);
        cyRegular.add(regData.edges);
        cyRegular.resize();
        cyRegular.fit(cyRegular.elements(), 20);

        const comData = buildCommittedTree(DEPTH, 4); // 4 bounded branches
        cyCommitted.elements().remove();
        cyCommitted.add(comData.nodes);
        cyCommitted.add(comData.edges);
        cyCommitted.resize();
        cyCommitted.fit(cyCommitted.elements(), 20);
    }

    async function runSim() {
        if (isRunning) return;
        isRunning = true;
        btnRun.disabled = true;
        btnRun.classList.add('opacity-50');

        let regCount = 0;
        let comCount = 0;

        // Reset visual state
        cyRegular.elements().removeClass('active-node-reg active-edge-reg');
        cyCommitted.elements().removeClass('active-node-com active-edge-com');

        for (let currentDepth = 0; currentDepth <= DEPTH; currentDepth++) {
            if (!isRunning) return;

            // Step Regular
            const regNodes = cyRegular.nodes().filter(n => n.data('d') === currentDepth);
            regNodes.addClass('active-node-reg');
            if (currentDepth > 0) {
                cyRegular.edges().filter(e => e.target().data('d') === currentDepth).addClass('active-edge-reg');
            }
            regCount += regNodes.length;
            counterRegular.textContent = regCount;

            // Step Committed
            const comNodes = cyCommitted.nodes().filter(n => n.data('d') === currentDepth);
            comNodes.addClass('active-node-com');
            if (currentDepth > 0) {
                cyCommitted.edges().filter(e => e.target().data('d') === currentDepth).addClass('active-edge-com');
            }
            comCount += comNodes.length;
            counterCommitted.textContent = comCount;

            await new Promise(r => { timeouts.push(setTimeout(r, 600)); });
        }

        isRunning = false;
    }

    btnRun.addEventListener('click', () => {
        reset();
        runSim();
    });
    btnReset.addEventListener('click', reset);

    setTimeout(() => {
        initGraphs();
        reset();
    }, 350);

    if (window.MathJax) {
        MathJax.typesetPromise([wrapper]).catch(() => {});
    }
}
