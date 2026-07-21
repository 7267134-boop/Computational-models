// sim4_1_state_machine.js
// Turing Machine Simulator for 0^{2^n} with Synchronized State Graph

(function() {
    let cyTm = null;
    let tape = [];
    let headPos = 0;
    let state = 'q1';
    let isRunning = false;
    let intervalId = null;
    
    // The Turing Machine definition for 0^{2^n}
    const tmStates = [
        { data: { id: 'q1', label: 'q1\n(Start)' } },
        { data: { id: 'q2', label: 'q2' } },
        { data: { id: 'q3', label: 'q3' } },
        { data: { id: 'q4', label: 'q4' } },
        { data: { id: 'q5', label: 'q5\n(Rewind)' } },
        { data: { id: 'q_acc', label: 'q_accept' }, classes: 'accept' },
        { data: { id: 'q_rej', label: 'q_reject' }, classes: 'reject' }
    ];
    
    const tmEdges = [
        { data: { id: 'e1', source: 'q1', target: 'q2', label: '0 → x, R' } },
        { data: { id: 'e2', source: 'q1', target: 'q_rej', label: '␣ → ␣, R' } },
        { data: { id: 'e3', source: 'q1', target: 'q1', label: 'x → x, R' } },
        
        { data: { id: 'e4', source: 'q2', target: 'q2', label: 'x → x, R' } },
        { data: { id: 'e5', source: 'q2', target: 'q3', label: '0 → 0, R' } },
        { data: { id: 'e6', source: 'q2', target: 'q_acc', label: '␣ → ␣, R' } },
        
        { data: { id: 'e7', source: 'q3', target: 'q3', label: 'x → x, R' } },
        { data: { id: 'e8', source: 'q3', target: 'q4', label: '0 → x, R' } },
        { data: { id: 'e9', source: 'q3', target: 'q5', label: '␣ → ␣, L' } },
        
        { data: { id: 'e10', source: 'q4', target: 'q4', label: 'x → x, R' } },
        { data: { id: 'e11', source: 'q4', target: 'q3', label: '0 → 0, R' } },
        { data: { id: 'e12', source: 'q4', target: 'q_rej', label: '␣ → ␣, R' } },
        
        { data: { id: 'e13', source: 'q5', target: 'q5', label: '0,x → L' } },
        { data: { id: 'e14', source: 'q5', target: 'q2', label: '␣ → ␣, R' } }
    ];

    const transitionLogic = {
        'q1': {
            '0': { nextState: 'q2', write: 'x', move: 1, edge: 'e1' },
            ' ': { nextState: 'q_rej', write: ' ', move: 1, edge: 'e2' },
            'x': { nextState: 'q1', write: 'x', move: 1, edge: 'e3' }
        },
        'q2': {
            'x': { nextState: 'q2', write: 'x', move: 1, edge: 'e4' },
            '0': { nextState: 'q3', write: '0', move: 1, edge: 'e5' },
            ' ': { nextState: 'q_acc', write: ' ', move: 1, edge: 'e6' }
        },
        'q3': {
            'x': { nextState: 'q3', write: 'x', move: 1, edge: 'e7' },
            '0': { nextState: 'q4', write: 'x', move: 1, edge: 'e8' },
            ' ': { nextState: 'q5', write: ' ', move: -1, edge: 'e9' }
        },
        'q4': {
            'x': { nextState: 'q4', write: 'x', move: 1, edge: 'e10' },
            '0': { nextState: 'q3', write: '0', move: 1, edge: 'e11' },
            ' ': { nextState: 'q_rej', write: ' ', move: 1, edge: 'e12' }
        },
        'q5': {
            '0': { nextState: 'q5', write: '0', move: -1, edge: 'e13' },
            'x': { nextState: 'q5', write: 'x', move: -1, edge: 'e13' },
            ' ': { nextState: 'q2', write: ' ', move: 1, edge: 'e14' }
        }
    };

    function initGraph() {
        if(cyTm) cyTm.destroy();
        
        const container = document.getElementById('sim4-1-graph');
        if(!container) return;
        
        cyTm = cytoscape({
            container: container,
            elements: { nodes: tmStates, edges: tmEdges },
            style: [
                {
                    selector: 'node',
                    style: {
                        'background-color': '#1e293b',
                        'label': 'data(label)',
                        'color': '#cbd5e1',
                        'text-valign': 'center',
                        'text-halign': 'center',
                        'font-size': '12px',
                        'font-family': 'monospace',
                        'font-weight': 'bold',
                        'width': 50,
                        'height': 50,
                        'border-width': 2,
                        'border-color': '#475569',
                        'text-wrap': 'wrap'
                    }
                },
                {
                    selector: 'node.accept',
                    style: {
                        'border-color': '#10b981',
                        'background-color': '#064e3b',
                        'color': '#34d399',
                        'border-width': 4,
                        'border-style': 'double'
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
                        'box-shadow': '0 0 25px #3b82f6',
                        'border-width': 3
                    }
                },
                {
                    selector: 'edge.active',
                    style: {
                        'line-color': '#f59e0b',
                        'target-arrow-color': '#f59e0b',
                        'width': 4,
                        'color': '#fbbf24',
                        'font-weight': 'bold',
                        'font-size': '12px',
                        'z-index': 100
                    }
                }
            ],
            layout: {
                name: 'preset',
                positions: {
                    'q1': { x: 100, y: 150 },
                    'q2': { x: 250, y: 100 },
                    'q3': { x: 400, y: 100 },
                    'q4': { x: 550, y: 100 },
                    'q5': { x: 400, y: 220 },
                    'q_acc': { x: 250, y: 220 },
                    'q_rej': { x: 100, y: 250 }
                }
            },
            userZoomingEnabled: false,
            userPanningEnabled: false
        });
        
        updateGraphUI();
    }
    
    function renderTape() {
        const container = document.getElementById('sim4-1-tape');
        if(!container) return;
        
        container.innerHTML = '';
        
        const visibleStart = Math.max(0, headPos - 5);
        const visibleEnd = Math.max(tape.length, headPos + 5);
        
        for (let i = visibleStart; i <= visibleEnd; i++) {
            const char = tape[i] || ' ';
            const div = document.createElement('div');
            div.className = 'tape-cell transition-all duration-300 relative shrink-0';
            div.style.width = '3.5rem';
            div.style.height = '3.5rem';
            div.style.display = 'flex';
            div.style.alignItems = 'center';
            div.style.justifyContent = 'center';
            div.style.fontFamily = 'monospace';
            div.style.fontSize = '1.75rem';
            div.style.fontWeight = 'bold';
            div.style.border = '2px solid #334155';
            div.style.backgroundColor = '#1e293b';
            div.style.color = '#e2e8f0';
            div.style.margin = '0 0.2rem';
            div.style.borderRadius = '0.5rem';
            div.style.boxShadow = 'inset 0 2px 4px rgba(0,0,0,0.5)';
            
            if (i === headPos) {
                div.classList.add('ring-4', 'ring-yellow-400', 'ring-offset-2', 'ring-offset-slate-900');
                div.style.backgroundColor = '#334155';
                div.style.transform = 'scale(1.1)';
                div.style.zIndex = '10';
            }
            
            if (char === ' ') {
                div.innerHTML = '<span class="text-slate-600">␣</span>';
            } else if (char === 'x') {
                div.innerHTML = '<span class="text-rose-400">x</span>';
            } else {
                div.innerHTML = char;
            }
            
            container.appendChild(div);
        }
        
        // Ensure scroll to center if needed
        container.scrollLeft = container.scrollWidth / 2 - container.clientWidth / 2;
    }
    
    function updateConfigDisplay() {
        const display = document.getElementById('sim4-1-config');
        if(!display) return;
        
        let configStr = "";
        for(let i = 0; i < tape.length || i <= headPos; i++) {
            if (i === headPos) {
                configStr += `<span class="text-yellow-400 font-bold mx-2 inline-block animate-pulse">${state}</span>`;
            }
            const char = tape[i] || ' ';
            configStr += `<span class="${char === 'x' ? 'text-rose-400' : 'text-slate-300'} text-xl">${char === ' ' ? '␣' : char}</span>`;
        }
        if (headPos >= tape.length) {
            configStr += `<span class="text-yellow-400 font-bold mx-2 inline-block animate-pulse">${state}</span><span class="text-slate-300 text-xl">␣</span>`;
        }
        
        display.innerHTML = configStr;
    }
    
    function updateGraphUI() {
        if(!cyTm) return;
        cyTm.nodes().removeClass('active');
        cyTm.edges().removeClass('active');
        cyTm.getElementById(state).addClass('active');
    }
    
    function animateEdge(edgeId, callback) {
        if(!cyTm || !edgeId) {
            if(callback) callback();
            return;
        }
        
        const edge = cyTm.getElementById(edgeId);
        if(edge.length > 0) {
            edge.addClass('active');
            setTimeout(() => {
                edge.removeClass('active');
                if(callback) callback();
            }, 600);
        } else {
            if(callback) callback();
        }
    }

    window.sim4_1_init = function() {
        const inputStr = document.getElementById('sim4-1-input').value || '0000';
        tape = inputStr.split('');
        tape.push(' ', ' ', ' ');
        headPos = 0;
        state = 'q1';
        isRunning = false;
        if(intervalId) clearInterval(intervalId);
        
        document.getElementById('sim4-1-status').innerText = 'מוכן לפעולה';
        document.getElementById('sim4-1-status').className = 'text-white font-bold bg-slate-700 px-3 py-1 rounded-full text-sm shadow-inner';
        
        document.getElementById('sim4-1-btn-step').disabled = false;
        document.getElementById('sim4-1-btn-run').disabled = false;
        
        initGraph();
        renderTape();
        updateConfigDisplay();
    };

    window.sim4_1_step = function() {
        if (state === 'q_acc' || state === 'q_rej') return;
        
        const char = tape[headPos] || ' ';
        const trans = transitionLogic[state] && transitionLogic[state][char];
        
        if (!trans) {
            state = 'q_rej';
            updateUIState();
            return;
        }
        
        animateEdge(trans.edge, () => {
            tape[headPos] = trans.write;
            state = trans.nextState;
            headPos += trans.move;
            
            if (headPos >= tape.length) {
                tape.push(' ', ' ', ' ');
            } else if (headPos < 0) {
                headPos = 0;
            }
            
            updateUIState();
        });
    };
    
    function updateUIState() {
        renderTape();
        updateConfigDisplay();
        updateGraphUI();
        
        const statusEl = document.getElementById('sim4-1-status');
        if (state === 'q_acc') {
            statusEl.innerText = 'המילה התקבלה!';
            statusEl.className = 'text-white font-bold bg-emerald-600 px-3 py-1 rounded-full text-sm shadow-[0_0_15px_rgba(16,185,129,0.8)]';
            disableButtons();
        } else if (state === 'q_rej') {
            statusEl.innerText = 'המילה נדחתה!';
            statusEl.className = 'text-white font-bold bg-rose-600 px-3 py-1 rounded-full text-sm shadow-[0_0_15px_rgba(225,29,72,0.8)]';
            disableButtons();
        } else {
            statusEl.innerText = 'בתהליך חישוב...';
            statusEl.className = 'text-white font-bold bg-blue-600 px-3 py-1 rounded-full text-sm shadow-[0_0_10px_rgba(37,99,235,0.5)]';
        }
    }
    
    function disableButtons() {
        document.getElementById('sim4-1-btn-step').disabled = true;
        document.getElementById('sim4-1-btn-run').disabled = true;
        if(intervalId) {
            clearInterval(intervalId);
            isRunning = false;
        }
    }

    window.sim4_1_run = function() {
        if (isRunning) {
            clearInterval(intervalId);
            isRunning = false;
            document.getElementById('sim4-1-btn-run').innerText = 'הרץ עד הסוף';
        } else {
            if (state === 'q_acc' || state === 'q_rej') return;
            isRunning = true;
            document.getElementById('sim4-1-btn-run').innerText = 'השהה';
            intervalId = setInterval(() => {
                if (state === 'q_acc' || state === 'q_rej') {
                    disableButtons();
                } else {
                    window.sim4_1_step();
                }
            }, 800); 
        }
    };
    
})();
