initSim3_2();

function initSim3_2() {

    const grammars = {
        '0n1n': {
            rules: [
                "S &rightarrow; 0 S 1",
                "S &rightarrow; &epsilon;"
            ],
            steps: [
                { target: 'n0', children: [ {id:'n1', label:'0', term:true}, {id:'n2', label:'S', term:false}, {id:'n3', label:'1', term:true} ] },
                { target: 'n2', children: [ {id:'n4', label:'0', term:true}, {id:'n5', label:'S', term:false}, {id:'n6', label:'1', term:true} ] },
                { target: 'n5', children: [ {id:'n7', label:'ε', eps:true, term:true} ] }
            ]
        },
        'palindromes': {
            rules: [
                "S &rightarrow; a S a",
                "S &rightarrow; b S b",
                "S &rightarrow; &epsilon;"
            ],
            steps: [
                { target: 'n0', children: [ {id:'n1', label:'a', term:true}, {id:'n2', label:'S', term:false}, {id:'n3', label:'a', term:true} ] },
                { target: 'n2', children: [ {id:'n4', label:'b', term:true}, {id:'n5', label:'S', term:false}, {id:'n6', label:'b', term:true} ] },
                { target: 'n5', children: [ {id:'n7', label:'a', term:true}, {id:'n8', label:'S', term:false}, {id:'n9', label:'a', term:true} ] },
                { target: 'n8', children: [ {id:'n10', label:'ε', eps:true, term:true} ] }
            ]
        }
    };

    let cy = cytoscape({
        container: document.getElementById('cy-cfg'),
        elements: [],
        style: [
            {
                selector: 'node',
                style: {
                    'background-color': '#ffffff', 
                    'border-width': 2,
                    'border-color': '#d946ef', // fuchsia-500
                    'label': 'data(label)',
                    'color': '#1e293b',
                    'text-valign': 'center',
                    'text-halign': 'center',
                    'font-family': 'monospace',
                    'font-size': '20px',
                    'font-weight': 'bold',
                    'width': '45px',
                    'height': '45px'
                }
            },
            {
                selector: 'node.terminal',
                style: {
                    'border-color': '#6366f1', // indigo-500
                    'background-color': '#e0e7ff', // indigo-100
                    'color': '#3730a3', // indigo-800
                    'border-width': 3
                }
            },
            {
                selector: 'node.eps',
                style: {
                    'border-color': '#f43f5e', // rose-500
                    'background-color': '#fff1f2', // rose-50
                    'color': '#be123c'
                }
            },
            {
                selector: 'node.active',
                style: {
                    'border-color': '#facc15', // yellow-400
                    'border-width': 4,
                    'background-color': '#fefce8',
                    'color': '#854d0e'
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
        layout: {
            name: 'preset'
        },
        userZoomingEnabled: false,
        userPanningEnabled: true,
        boxSelectionEnabled: false
    });
    
    // Attach to DOM container so modal can resize it later!
    document.getElementById('cy-cfg')._cy = cy;

    window.cfgState = {
        grammar: '0n1n',
        stepIndex: 0,
        
        loadGrammar: function(gName) {
            this.grammar = gName;
            
            // UI Button toggles
            ['0n1n', 'palindromes'].forEach(id => {
                const btn = document.getElementById('cfg-btn-' + id);
                if (!btn) return;
                if (id === gName) {
                    btn.className = 'px-4 py-2 rounded-xl font-bold transition-all shadow-md border border-indigo-200 bg-indigo-50 text-indigo-700';
                } else {
                    btn.className = 'px-4 py-2 rounded-xl font-bold transition-all shadow-sm border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-700';
                }
            });
            
            // Show rules
            const rulesEl = document.getElementById('cfg-rules-display');
            if (rulesEl) {
                rulesEl.innerHTML = grammars[gName].rules.map(r => `<div class="bg-white p-2 rounded border border-slate-200 shadow-sm text-slate-800">${r}</div>`).join('');
            }
            
            this.reset();
        },
        
        reset: function() {
            this.stepIndex = 0;
            cy.elements().remove();
            
            // Add root node S
            cy.add({ data: { id: 'n0', label: 'S' } });
            cy.getElementById('n0').addClass('active');
            
            this.runLayout();
            this.updateYield();
            
            const btn = document.getElementById('btn-cfg-step');
            if(btn) {
                btn.disabled = false;
                btn.classList.remove('opacity-50', 'cursor-not-allowed');
            }
        },
        
        deriveStep: function() {
            const data = grammars[this.grammar];
            if (this.stepIndex >= data.steps.length) return;
            
            const step = data.steps[this.stepIndex];
            
            // Remove active class from target
            const targetNode = cy.getElementById(step.target);
            targetNode.removeClass('active');
            
            // Add children and edges
            const newElements = [];
            step.children.forEach(child => {
                newElements.push({
                    data: { id: child.id, label: child.label },
                    classes: child.term ? (child.eps ? 'terminal eps' : 'terminal') : 'active'
                });
                newElements.push({
                    data: { source: step.target, target: child.id }
                });
            });
            
            cy.add(newElements);
            
            // If it's a variable but not the leftmost active one, we should probably only make ONE active at a time?
            // Actually, in Leftmost derivation, there's always exactly one active node (the leftmost variable).
            // Let's find the new leftmost active variable to highlight it.
            cy.nodes().removeClass('active');
            
            this.runLayout();
            this.updateYield();
            
            this.stepIndex++;
            
            // Set next active node
            this.highlightLeftmostVariable();
            
            if (this.stepIndex >= data.steps.length) {
                const btn = document.getElementById('btn-cfg-step');
                if(btn) {
                    btn.disabled = true;
                    btn.classList.add('opacity-50', 'cursor-not-allowed');
                }
            }
        },
        
        highlightLeftmostVariable: function() {
            // DFS to find the first non-terminal leaf
            let leftmost = null;
            function dfs(nodeId) {
                if (leftmost) return;
                const node = cy.getElementById(nodeId);
                const children = node.outgoers('node');
                
                if (children.length === 0) {
                    if (!node.hasClass('terminal')) {
                        leftmost = node;
                    }
                } else {
                    const sorted = children.toArray().sort((a,b) => {
                        return parseInt(a.id().substring(1)) - parseInt(b.id().substring(1));
                    });
                    sorted.forEach(child => dfs(child.id()));
                }
            }
            dfs('n0');
            
            if (leftmost) {
                leftmost.addClass('active');
            }
        },
        
        runLayout: function() {
            // We use breadthfirst but strict order requires DAG or manual positioning.
            // Breadthfirst in cytoscape works pretty well for simple trees if directed:true.
            const layout = cy.layout({
                name: 'breadthfirst',
                directed: true,
                padding: 30,
                spacingFactor: 1.2,
                animate: true,
                animationDuration: 500,
                fit: true
            });
            layout.run();
        },
        
        updateYield: function() {
            let html = '';
            function dfs(nodeId) {
                const node = cy.getElementById(nodeId);
                const children = node.outgoers('node');
                if (children.length === 0) {
                    if (node.data('label') === 'ε') {
                        html += '<span class="text-rose-500/50 line-through text-xl self-center mx-1">ε</span>';
                    } else if (node.hasClass('terminal')) {
                        html += `<span class="text-indigo-600 font-bold">${node.data('label')}</span>`;
                    } else {
                        html += `<span class="text-fuchsia-600 font-bold">${node.data('label')}</span>`;
                    }
                } else {
                    const sorted = children.toArray().sort((a,b) => {
                        return parseInt(a.id().substring(1)) - parseInt(b.id().substring(1));
                    });
                    sorted.forEach(child => dfs(child.id()));
                }
            }
            if (cy.getElementById('n0').length > 0) {
                dfs('n0');
            }
            
            document.getElementById('cfg-current-yield').innerHTML = html;
        }
    };
    
    // Load default
    window.cfgState.loadGrammar('0n1n');
    
    if(window.MathJax && window.MathJax.typesetPromise) {
        window.MathJax.typesetPromise();
    }
}
