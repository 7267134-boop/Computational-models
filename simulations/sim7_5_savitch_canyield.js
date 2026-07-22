function initSim7_5() {
    const wrapperId = 'sim-wrapper-7-5';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    let state = {
        running: false,
        nodes: [],
        currentNode: null,
        memory: 0,
        time: 0,
        maxDepth: 3,
        traversalPath: [],
        stepIdx: 0,
        intervalId: null
    };

    function initTree() {
        state.nodes = [];
        state.traversalPath = [];
        state.memory = 0;
        state.time = 0;
        state.stepIdx = 0;
        
        let idCounter = 0;
        function buildNode(depth, x, y, width) {
            let id = idCounter++;
            let node = { id, depth, x, y, active: false, visited: false };
            state.nodes.push(node);
            
            if (depth < state.maxDepth) {
                let yOffset = 60;
                node.left = buildNode(depth + 1, x - width / 2, y + yOffset, width / 2);
                node.right = buildNode(depth + 1, x + width / 2, y + yOffset, width / 2);
            }
            return id;
        }

        buildNode(0, 300, 40, 200);

        // Generate DFS traversal path [id, action ('enter', 'leave')]
        function dfs(nodeId) {
            let node = state.nodes.find(n => n.id === nodeId);
            state.traversalPath.push({ id: nodeId, action: 'enter' });
            if (node.left !== undefined) {
                dfs(node.left);
            }
            if (node.right !== undefined) {
                dfs(node.right);
            }
            state.traversalPath.push({ id: nodeId, action: 'leave' });
        }
        
        dfs(0);
    }

    initTree();

    function render() {
        wrapper.innerHTML = `
            <div class="font-sans flex flex-col gap-6 p-6 bg-slate-50 min-h-[600px] rounded-2xl" dir="rtl">
                <div class="text-center">
                    <h2 class="text-3xl font-black text-slate-800 mb-2">עץ הרקורסיה של משפט סביץ' (CANYIELD)</h2>
                    <p class="text-slate-600">צפה בהבדל התהומי בין סיבוכיות המקום (זיכרון שמתרוקן ומוחזר) לבין סיבוכיות הזמן (מונה שממריא ולא עוצר).</p>
                </div>

                <div class="flex flex-col lg:flex-row gap-6 h-[500px]">
                    
                    <!-- Call Stack / Tree View -->
                    <div class="w-full lg:w-2/3 bg-slate-800 p-6 rounded-2xl shadow-inner relative flex flex-col overflow-hidden text-white">
                        <div class="flex justify-between items-center mb-4 relative z-10">
                            <h3 class="font-bold text-teal-300 text-lg">עץ הקריאות (Call Stack)</h3>
                            <div class="flex gap-2">
                                <button class="px-4 py-2 bg-teal-600 text-white font-bold rounded-lg hover:bg-teal-700 transition-colors shadow-sm disabled:opacity-50" data-action="run" ${state.running ? 'disabled' : ''}>
                                    הרץ אלגוריתם
                                </button>
                                <button class="px-4 py-2 bg-slate-700 text-white font-bold rounded-lg hover:bg-slate-600 transition-colors shadow-sm disabled:opacity-50" data-action="reset" ${state.running ? 'disabled' : ''}>
                                    איפוס
                                </button>
                            </div>
                        </div>

                        <div class="flex-1 relative border border-slate-700 rounded-xl bg-slate-900 overflow-hidden">
                            <svg width="100%" height="100%" viewBox="0 0 600 250" preserveAspectRatio="xMidYMid meet" class="absolute inset-0">
                                <!-- Edges -->
                                ${state.nodes.map(n => {
                                    if (n.left !== undefined) {
                                        let left = state.nodes.find(x => x.id === n.left);
                                        let right = state.nodes.find(x => x.id === n.right);
                                        return `
                                            <line x1="${n.x}" y1="${n.y}" x2="${left.x}" y2="${left.y}" stroke="${left.visited ? '#14b8a6' : '#334155'}" stroke-width="${left.active ? 3 : 2}" />
                                            <line x1="${n.x}" y1="${n.y}" x2="${right.x}" y2="${right.y}" stroke="${right.visited ? '#14b8a6' : '#334155'}" stroke-width="${right.active ? 3 : 2}" />
                                        `;
                                    }
                                    return '';
                                }).join('')}

                                <!-- Nodes -->
                                ${state.nodes.map(n => `
                                    <circle cx="${n.x}" cy="${n.y}" r="12" 
                                        fill="${n.active ? '#14b8a6' : n.visited ? '#0f766e' : '#1e293b'}" 
                                        stroke="${n.active ? '#5eead4' : '#475569'}" 
                                        stroke-width="3" 
                                        class="transition-all duration-300 ${n.active ? 'scale-125' : ''}" />
                                `).join('')}
                            </svg>
                        </div>
                    </div>

                    <!-- Gauges View -->
                    <div class="w-full lg:w-1/3 flex flex-col gap-4">
                        <div class="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex-1 flex flex-col items-center justify-center gap-6">
                            
                            <!-- Memory Gauge -->
                            <div class="w-full">
                                <div class="flex justify-between items-end mb-2">
                                    <h4 class="font-bold text-slate-700">סיבוכיות מקום (זיכרון)</h4>
                                    <span class="font-mono font-black text-xl text-teal-600">${state.memory} <span class="text-sm text-slate-400">/ ${state.maxDepth + 1}</span></span>
                                </div>
                                <div class="h-8 w-full bg-slate-100 rounded-lg border border-slate-200 p-1 flex items-center gap-1">
                                    ${Array(state.maxDepth + 1).fill(0).map((_, i) => `
                                        <div class="flex-1 h-full rounded transition-all duration-300 ${i < state.memory ? 'bg-teal-500 shadow-[0_0_10px_rgba(20,184,166,0.5)]' : 'bg-transparent'}"></div>
                                    `).join('')}
                                </div>
                                <p class="text-xs text-slate-500 mt-2 text-center">הזיכרון עולה כשיורדים ברקורסיה ו<b>מתפנה</b> כשעולים (מחזור זיכרון).</p>
                            </div>

                            <!-- Time Gauge -->
                            <div class="w-full mt-4">
                                <div class="flex justify-between items-end mb-2">
                                    <h4 class="font-bold text-slate-700">סיבוכיות זמן (צעדים)</h4>
                                    <span class="font-mono font-black text-xl text-rose-600">${state.time}</span>
                                </div>
                                <div class="h-4 w-full bg-slate-100 rounded-full border border-slate-200 overflow-hidden relative">
                                    <div class="absolute inset-y-0 right-0 bg-rose-500 transition-all duration-300" style="width: ${(state.time / state.traversalPath.length) * 100}%"></div>
                                </div>
                                <p class="text-xs text-slate-500 mt-2 text-center">הזמן לעולם אינו חוזר לאחור. הוא ממשיך להצטבר אקספוננציאלית לכל רוחב העץ.</p>
                            </div>

                        </div>
                        
                        <div class="bg-indigo-50 border border-indigo-200 p-4 rounded-xl shadow-sm text-sm text-indigo-900 font-bold text-center">
                            מסקנה: ניתן לדמות עץ של $O(2^k)$ זמן באמצעות רק $O(k)$ מקום! בגלל האפשרות להשתמש באותו הזיכרון שוב ושוב עבור ענפים שונים.
                        </div>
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
        wrapper.querySelector('[data-action="run"]')?.addEventListener('click', runSim);
        wrapper.querySelector('[data-action="reset"]')?.addEventListener('click', () => {
            if (state.intervalId) clearInterval(state.intervalId);
            state.running = false;
            initTree();
            render();
        });
    }

    function runSim() {
        state.running = true;
        render();

        state.intervalId = setInterval(() => {
            if (state.stepIdx >= state.traversalPath.length) {
                clearInterval(state.intervalId);
                state.running = false;
                state.nodes.forEach(n => n.active = false);
                render();
                return;
            }

            let step = state.traversalPath[state.stepIdx];
            let node = state.nodes.find(n => n.id === step.id);

            // Update Time
            state.time++;

            // Update Memory and Node active states
            state.nodes.forEach(n => n.active = false); // clear active
            
            if (step.action === 'enter') {
                node.visited = true;
                node.active = true;
                state.memory = node.depth + 1; // max depth reached so far in this branch
            } else {
                // leave
                node.active = false;
                // If we leave, memory returns to the parent's depth. If root, 0.
                state.memory = node.depth; 
                // We show parent as active if we are leaving a child, unless we are leaving root
                if (node.depth > 0) {
                    let parent = state.nodes.find(n => n.left === node.id || n.right === node.id);
                    if (parent) parent.active = true;
                }
            }

            state.stepIdx++;
            render();
        }, 150);
    }

    render();
}
