// sim4_2_ntm_bfs_dfs.js
// BFS vs DFS on NTM tree

(function() {
    let cyNtm = null;
    let isRunning = false;
    let bfsTimeout = null;
    let dfsTimeout = null;
    
    // NTM Tree Graph
    // Root -> L, R
    // L -> L1 -> L2 -> L3 ... (infinite)
    // R -> R1 -> R2 -> Accept
    
    const nodes = [
        { data: { id: 'root', label: 'Start' } },
        { data: { id: 'L', label: '' } },
        { data: { id: 'R', label: '' } },
        { data: { id: 'L1', label: '' } },
        { data: { id: 'R1', label: '' } },
        { data: { id: 'L2', label: '' } },
        { data: { id: 'R2', label: '' } },
        { data: { id: 'L3', label: '...' } },
        { data: { id: 'Acc', label: 'Accept' }, classes: 'accept' }
    ];
    
    const edges = [
        { data: { id: 'e1', source: 'root', target: 'L' } },
        { data: { id: 'e2', source: 'root', target: 'R' } },
        { data: { id: 'e3', source: 'L', target: 'L1' } },
        { data: { id: 'e4', source: 'R', target: 'R1' } },
        { data: { id: 'e5', source: 'L1', target: 'L2' } },
        { data: { id: 'e6', source: 'R1', target: 'R2' } },
        { data: { id: 'e7', source: 'L2', target: 'L3' } },
        { data: { id: 'e8', source: 'R2', target: 'Acc' } }
    ];

    function initGraph() {
        if(cyNtm) cyNtm.destroy();
        
        const container = document.getElementById('sim4-2-ntm-graph');
        if(!container) return;
        
        cyNtm = cytoscape({
            container: container,
            elements: { nodes: nodes, edges: edges },
            style: [
                {
                    selector: 'node',
                    style: {
                        'background-color': '#1e293b',
                        'label': 'data(label)',
                        'color': '#cbd5e1',
                        'font-size': '12px',
                        'font-family': 'monospace',
                        'font-weight': 'bold',
                        'text-valign': 'center',
                        'text-halign': 'center',
                        'width': 35, 'height': 35,
                        'border-width': 2,
                        'border-color': '#475569'
                    }
                },
                {
                    selector: 'node.accept',
                    style: {
                        'border-color': '#10b981',
                        'background-color': '#064e3b',
                        'color': '#34d399',
                        'border-width': 4,
                        'border-style': 'double',
                        'width': 50, 'height': 50
                    }
                },
                {
                    selector: 'edge',
                    style: {
                        'width': 2,
                        'line-color': '#475569',
                        'target-arrow-color': '#475569',
                        'target-arrow-shape': 'triangle',
                        'curve-style': 'bezier'
                    }
                },
                {
                    selector: 'node.active-dfs',
                    style: {
                        'background-color': '#ef4444',
                        'border-color': '#fca5a5',
                        'color': '#fff',
                        'box-shadow': '0 0 20px #ef4444'
                    }
                },
                {
                    selector: 'edge.active-dfs',
                    style: {
                        'line-color': '#ef4444',
                        'target-arrow-color': '#ef4444',
                        'width': 4
                    }
                },
                {
                    selector: 'node.active-bfs',
                    style: {
                        'background-color': '#3b82f6',
                        'border-color': '#93c5fd',
                        'color': '#fff',
                        'box-shadow': '0 0 20px #3b82f6'
                    }
                },
                {
                    selector: 'edge.active-bfs',
                    style: {
                        'line-color': '#3b82f6',
                        'target-arrow-color': '#3b82f6',
                        'width': 4
                    }
                }
            ],
            layout: {
                name: 'breadthfirst',
                directed: true,
                padding: 10,
                roots: ['root']
            },
            userZoomingEnabled: false, userPanningEnabled: false
        });
    }

    window.sim4_2_ntm_init = function() {
        if(bfsTimeout) clearTimeout(bfsTimeout);
        if(dfsTimeout) clearTimeout(dfsTimeout);
        
        isRunning = false;
        document.getElementById('sim4-2-btn-dfs').disabled = false;
        document.getElementById('sim4-2-btn-bfs').disabled = false;
        document.getElementById('sim4-2-ntm-status').innerHTML = '<span class="text-slate-400">מוכן. בחר אלגוריתם סימולציה.</span>';
        
        initGraph();
    };

    window.sim4_2_ntm_dfs = function() {
        if(isRunning) return;
        isRunning = true;
        document.getElementById('sim4-2-btn-dfs').disabled = true;
        document.getElementById('sim4-2-btn-bfs').disabled = true;
        
        cyNtm.elements().removeClass('active-dfs active-bfs');
        document.getElementById('sim4-2-ntm-status').innerHTML = '<span class="text-rose-400 font-bold animate-pulse">מחפש לעומק (DFS) במסלול השמאלי...</span>';
        
        const path = ['root', 'e1', 'L', 'e3', 'L1', 'e5', 'L2', 'e7', 'L3'];
        let idx = 0;
        
        function step() {
            if(idx < path.length) {
                cyNtm.getElementById(path[idx]).addClass('active-dfs');
                idx++;
                dfsTimeout = setTimeout(step, 400);
            } else {
                // Infinite loop crash
                document.getElementById('sim4-2-ntm-status').innerHTML = '<span class="text-rose-500 font-bold drop-shadow-[0_0_8px_rgba(244,63,94,0.8)]">שגיאה: לולאה אינסופית! לעולם לא נגיע לענף הימני המקבל.</span>';
                
                // Flash the screen red
                const container = document.getElementById('sim4-2-ntm-graph');
                container.style.transition = 'background-color 0.2s';
                container.style.backgroundColor = '#7f1d1d';
                setTimeout(() => {
                    container.style.backgroundColor = '';
                }, 500);
            }
        }
        step();
    };

    window.sim4_2_ntm_bfs = function() {
        if(isRunning) return;
        isRunning = true;
        document.getElementById('sim4-2-btn-dfs').disabled = true;
        document.getElementById('sim4-2-btn-bfs').disabled = true;
        
        cyNtm.elements().removeClass('active-dfs active-bfs');
        document.getElementById('sim4-2-ntm-status').innerHTML = '<span class="text-blue-400 font-bold animate-pulse">סורק לרוחב (BFS) רמה אחר רמה...</span>';
        
        // Levels:
        // 0: root
        // 1: L, R
        // 2: L1, R1
        // 3: L2, R2
        // 4: L3, Acc
        const levels = [
            ['root'],
            ['e1', 'L', 'e2', 'R'],
            ['e3', 'L1', 'e4', 'R1'],
            ['e5', 'L2', 'e6', 'R2'],
            ['e7', 'L3', 'e8', 'Acc']
        ];
        
        let levelIdx = 0;
        
        function step() {
            if(levelIdx < levels.length) {
                levels[levelIdx].forEach(id => {
                    cyNtm.getElementById(id).addClass('active-bfs');
                });
                
                if(levelIdx === levels.length - 1) {
                    // Found Accept
                    setTimeout(() => {
                        document.getElementById('sim4-2-ntm-status').innerHTML = '<span class="text-emerald-400 font-bold drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]">הצלחה! מצב קבלה נמצא. ה-BFS עוקף ענפים אינסופיים.</span>';
                    }, 500);
                } else {
                    levelIdx++;
                    bfsTimeout = setTimeout(step, 800);
                }
            }
        }
        step();
    };

})();
