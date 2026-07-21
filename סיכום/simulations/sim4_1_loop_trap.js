// sim4_1_loop_trap.js
// Decider vs Recognizer infinite loop split screen

(function() {
    let cyDecider = null;
    let cyRecognizer = null;
    let stateDec = 'q0';
    let stateRec = 'q0';
    let stepCount = 0;
    let isRunning = false;
    let intervalId = null;
    let fastIntervalId = null;
    
    // Decider Graph (Simple halting path)
    const decNodes = [
        { data: { id: 'q0', label: 'Start' } },
        { data: { id: 'q1', label: 'Verify' } },
        { data: { id: 'q_rej', label: 'Reject' }, classes: 'reject' }
    ];
    const decEdges = [
        { data: { id: 'e1', source: 'q0', target: 'q1', label: 'read 0' } },
        { data: { id: 'e2', source: 'q1', target: 'q_rej', label: 'invalid' } }
    ];
    
    // Recognizer Graph (Infinite loop path)
    const recNodes = [
        { data: { id: 'q0', label: 'Start' } },
        { data: { id: 'q1', label: 'Scan R' } },
        { data: { id: 'q2', label: 'Scan L' } }
    ];
    const recEdges = [
        { data: { id: 'e1', source: 'q0', target: 'q1', label: 'read 0' } },
        { data: { id: 'e2', source: 'q1', target: 'q2', label: 'x → R' } },
        { data: { id: 'e3', source: 'q2', target: 'q1', label: 'y → L' } }
    ];

    function initGraphs() {
        if(cyDecider) cyDecider.destroy();
        if(cyRecognizer) cyRecognizer.destroy();
        
        const decContainer = document.getElementById('sim4-1-decider-graph');
        const recContainer = document.getElementById('sim4-1-recognizer-graph');
        
        if(!decContainer || !recContainer) return;
        
        const commonStyle = [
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
                    'width': 45, 'height': 45,
                    'border-width': 2,
                    'border-color': '#475569'
                }
            },
            {
                selector: 'edge',
                style: {
                    'width': 2,
                    'line-color': '#475569',
                    'target-arrow-color': '#475569',
                    'target-arrow-shape': 'triangle',
                    'curve-style': 'bezier',
                    'label': 'data(label)',
                    'font-size': '10px',
                    'color': '#94a3b8',
                    'text-background-color': '#0f172a',
                    'text-background-opacity': 1,
                    'text-background-padding': '2px',
                    'text-margin-y': -10
                }
            },
            {
                selector: 'node.active',
                style: {
                    'background-color': '#3b82f6',
                    'border-color': '#93c5fd',
                    'color': '#fff',
                    'box-shadow': '0 0 20px #3b82f6'
                }
            },
            {
                selector: 'node.reject',
                style: {
                    'border-color': '#ef4444',
                    'background-color': '#7f1d1d',
                    'color': '#f87171',
                    'border-width': 4,
                    'border-style': 'double'
                }
            },
            {
                selector: 'node.halted',
                style: {
                    'background-color': '#ef4444',
                    'border-color': '#fca5a5',
                    'color': '#fff',
                    'box-shadow': '0 0 25px #ef4444'
                }
            },
            {
                selector: 'edge.active',
                style: {
                    'line-color': '#f59e0b',
                    'target-arrow-color': '#f59e0b',
                    'width': 4
                }
            }
        ];
        
        cyDecider = cytoscape({
            container: decContainer,
            elements: { nodes: decNodes, edges: decEdges },
            style: commonStyle,
            layout: { name: 'grid', rows: 1 },
            userZoomingEnabled: false, userPanningEnabled: false
        });
        
        cyRecognizer = cytoscape({
            container: recContainer,
            elements: { nodes: recNodes, edges: recEdges },
            style: commonStyle,
            layout: { name: 'circle' },
            userZoomingEnabled: false, userPanningEnabled: false
        });
        
        cyDecider.getElementById('q0').addClass('active');
        cyRecognizer.getElementById('q0').addClass('active');
    }

    window.sim4_1_loop_init = function() {
        if(intervalId) clearInterval(intervalId);
        if(fastIntervalId) clearInterval(fastIntervalId);
        
        stateDec = 'q0';
        stateRec = 'q0';
        stepCount = 0;
        isRunning = false;
        
        document.getElementById('sim4-1-loop-step').innerText = '0';
        document.getElementById('sim4-1-decider-status').innerHTML = '<span class="text-slate-400">מוכן להרצה</span>';
        document.getElementById('sim4-1-rec-status').innerHTML = '<span class="text-slate-400">מוכן להרצה</span>';
        
        document.getElementById('sim4-1-loop-btn-run').disabled = false;
        document.getElementById('sim4-1-loop-btn-rescue').disabled = true;
        
        initGraphs();
    };

    window.sim4_1_loop_run = function() {
        if(isRunning) return;
        isRunning = true;
        document.getElementById('sim4-1-loop-btn-run').disabled = true;
        
        // Decider sequence
        setTimeout(() => {
            cyDecider.getElementById('q0').removeClass('active');
            cyDecider.getElementById('e1').addClass('active');
            setTimeout(() => {
                cyDecider.getElementById('e1').removeClass('active');
                cyDecider.getElementById('q1').addClass('active');
                stateDec = 'q1';
                
                setTimeout(() => {
                    cyDecider.getElementById('q1').removeClass('active');
                    cyDecider.getElementById('e2').addClass('active');
                    setTimeout(() => {
                        cyDecider.getElementById('e2').removeClass('active');
                        cyDecider.getElementById('q_rej').addClass('halted');
                        document.getElementById('sim4-1-decider-status').innerHTML = '<span class="text-rose-500 font-bold drop-shadow-[0_0_10px_rgba(244,63,94,0.8)]">REJECTED - HALTED</span>';
                    }, 500);
                }, 1000);
            }, 500);
        }, 500);
        
        // Recognizer sequence
        setTimeout(() => {
            cyRecognizer.getElementById('q0').removeClass('active');
            cyRecognizer.getElementById('e1').addClass('active');
            setTimeout(() => {
                cyRecognizer.getElementById('e1').removeClass('active');
                cyRecognizer.getElementById('q1').addClass('active');
                stateRec = 'q1';
                stepCount++;
                document.getElementById('sim4-1-loop-step').innerText = stepCount;
                document.getElementById('sim4-1-rec-status').innerHTML = '<span class="text-yellow-400 font-bold animate-pulse">Running...</span>';
                
                // Enter infinite loop
                intervalId = setInterval(() => {
                    if(stateRec === 'q1') {
                        cyRecognizer.getElementById('q1').removeClass('active');
                        cyRecognizer.getElementById('e2').addClass('active');
                        setTimeout(() => {
                            if(cyRecognizer) {
                                cyRecognizer.getElementById('e2').removeClass('active');
                                cyRecognizer.getElementById('q2').addClass('active');
                                stateRec = 'q2';
                            }
                        }, 200);
                    } else {
                        cyRecognizer.getElementById('q2').removeClass('active');
                        cyRecognizer.getElementById('e3').addClass('active');
                        setTimeout(() => {
                            if(cyRecognizer) {
                                cyRecognizer.getElementById('e3').removeClass('active');
                                cyRecognizer.getElementById('q1').addClass('active');
                                stateRec = 'q1';
                            }
                        }, 200);
                    }
                }, 500);
                
                // Fast counter to show time passing
                fastIntervalId = setInterval(() => {
                    stepCount += Math.floor(Math.random() * 50) + 10;
                    const el = document.getElementById('sim4-1-loop-step');
                    if(el) el.innerText = stepCount.toLocaleString();
                    
                    if(stepCount > 5000) {
                        document.getElementById('sim4-1-loop-btn-rescue').disabled = false;
                    }
                }, 100);
                
            }, 500);
        }, 500);
    };

    window.sim4_1_loop_rescue = function() {
        const btn = document.getElementById('sim4-1-loop-btn-rescue');
        btn.innerText = "מנסה לחלץ...";
        btn.classList.replace('bg-emerald-600', 'bg-rose-600');
        
        setTimeout(() => {
            btn.innerText = "שגיאה: אי אפשר לעצור!";
            btn.classList.add('animate-shake');
            setTimeout(() => btn.classList.remove('animate-shake'), 500);
        }, 1000);
    };

})();
