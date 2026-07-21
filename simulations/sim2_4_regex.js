/**
 * Module 2.4 Simulations:
 * 1. AST Visualizer
 * 2. GNFA Node Ripper
 */

document.addEventListener('DOMContentLoaded', () => {
    if (typeof CytoManager === 'undefined') return;

    initSim2_4_1();
    initSim2_4_2();
});

// ==========================================
// Sim 2.4.1: AST Visualizer
// ==========================================
let sim2_4_1_cy;

function initSim2_4_1() {
    const container = document.getElementById('cy-2-4-1');
    if (!container) return;

    // Simple default tree
    renderAST("(0|1)*10");
    window.runSim2_4_1 = runSim2_4_1;
}

function runSim2_4_1() {
    const input = document.getElementById('sim4-1-input').value;
    const feed = document.getElementById('sim4-1-feed');
    
    if (!input) {
        feed.innerText = "נא להזין ביטוי רגולרי";
        return;
    }
    
    feed.innerText = "";
    try {
        renderAST(input);
    } catch (e) {
        feed.innerText = "שגיאה בביטוי: אנא ודא שהסוגריים תקינים והתווים חוקיים.";
    }
}

// Very basic recursive descent parser for demo purposes
// Supports: a, b, 0, 1, e, union (|), concat (implicit), star (*)
function parseRegexToAST(str) {
    let nodeIdCounter = 0;
    
    function parse(s) {
        if (s.length === 0) return null;
        
        // Remove outer parens if they wrap the entire string
        if (s[0] === '(' && s[s.length-1] === ')') {
            let depth = 0;
            let validWrap = true;
            for (let i=0; i<s.length-1; i++) {
                if (s[i] === '(') depth++;
                if (s[i] === ')') depth--;
                if (depth === 0) validWrap = false;
            }
            if (validWrap) return parse(s.substring(1, s.length-1));
        }
        
        // 1. Find Union (outside parens)
        let depth = 0;
        for (let i = 0; i < s.length; i++) {
            if (s[i] === '(') depth++;
            if (s[i] === ')') depth--;
            if (depth === 0 && s[i] === '|') {
                return {
                    id: `n${nodeIdCounter++}`,
                    label: 'UNION (|)',
                    left: parse(s.substring(0, i)),
                    right: parse(s.substring(i+1))
                };
            }
        }
        
        // 2. Find Concat (outside parens, not star)
        depth = 0;
        for (let i = s.length-1; i > 0; i--) {
            if (s[i] === ')') depth++;
            if (s[i] === '(') depth--;
            if (depth === 0 && s[i] !== '*' && s[i-1] !== '|' && s[i] !== '|') {
                // If the thing on the left is a star, make sure we break correctly
                if (s[i-1] === '*') {
                    // find where the starred part begins
                    let j = i-1;
                    if (s[j-1] === ')') {
                        let innerDepth = 0;
                        for (let k = j-1; k >= 0; k--) {
                            if (s[k] === ')') innerDepth++;
                            if (s[k] === '(') innerDepth--;
                            if (innerDepth === 0) {
                                return {
                                    id: `n${nodeIdCounter++}`,
                                    label: 'CONCAT (∘)',
                                    left: parse(s.substring(0, i)),
                                    right: parse(s.substring(i))
                                };
                            }
                        }
                    } else {
                        return {
                            id: `n${nodeIdCounter++}`,
                            label: 'CONCAT (∘)',
                            left: parse(s.substring(0, i)),
                            right: parse(s.substring(i))
                        };
                    }
                } else {
                    return {
                        id: `n${nodeIdCounter++}`,
                        label: 'CONCAT (∘)',
                        left: parse(s.substring(0, i)),
                        right: parse(s.substring(i))
                    };
                }
            }
        }
        
        // 3. Star
        if (s[s.length-1] === '*') {
            return {
                id: `n${nodeIdCounter++}`,
                label: 'STAR (*)',
                left: parse(s.substring(0, s.length-1))
            };
        }
        
        // 4. Base chars
        return {
            id: `n${nodeIdCounter++}`,
            label: s
        };
    }
    
    return parse(str);
}

function renderAST(regexStr) {
    const ast = parseRegexToAST(regexStr);
    
    const elements = [];
    
    function traverse(node, x, y, levelXOffset) {
        if (!node) return;
        
        let color = '#94a3b8'; // default
        if (node.label === 'UNION (|)') color = '#ec4899'; // pink
        else if (node.label === 'CONCAT (∘)') color = '#3b82f6'; // blue
        else if (node.label === 'STAR (*)') color = '#f59e0b'; // amber
        else color = '#10b981'; // green for leaf
        
        elements.push({
            data: { id: node.id, label: node.label, color: color },
            position: { x: x, y: y }
        });
        
        if (node.left) {
            elements.push({
                data: { id: `${node.id}-${node.left.id}`, source: node.id, target: node.left.id }
            });
            traverse(node.left, x - levelXOffset, y + 60, levelXOffset * 0.5);
        }
        
        if (node.right) {
            elements.push({
                data: { id: `${node.id}-${node.right.id}`, source: node.id, target: node.right.id }
            });
            traverse(node.right, x + levelXOffset, y + 60, levelXOffset * 0.5);
        }
    }
    
    if (ast) traverse(ast, 300, 50, 120);
    
    document.getElementById('cy-2-4-1').innerHTML = '';
    
    sim2_4_1_cy = cytoscape({
        container: document.getElementById('cy-2-4-1'),
        elements: elements,
        style: [
            {
                selector: 'node',
                style: {
                    'label': 'data(label)',
                    'text-valign': 'center',
                    'text-halign': 'center',
                    'background-color': 'data(color)',
                    'color': '#fff',
                    'font-weight': 'bold',
                    'font-family': 'monospace',
                    'shape': 'round-rectangle',
                    'width': 'label',
                    'height': 'label',
                    'padding': '10px'
                }
            },
            {
                selector: 'edge',
                style: {
                    'width': 2,
                    'line-color': '#cbd5e1',
                    'target-arrow-color': '#cbd5e1',
                    'target-arrow-shape': 'triangle',
                    'curve-style': 'bezier'
                }
            }
        ],
        layout: {
            name: 'preset' // use provided positions
        },
        userZoomingEnabled: false,
        userPanningEnabled: false,
        boxSelectionEnabled: false
    });
}

// ==========================================
// Sim 2.4.2: GNFA Node Ripper
// ==========================================
let gnfa;
let gnfa_cy;

function initSim2_4_2() {
    const container = document.getElementById('cy-2-4-2');
    if (!container) return;

    document.getElementById('btn-reset-gnfa').addEventListener('click', resetGNFA);
    resetGNFA();
}

function resetGNFA() {
    gnfa = {
        nodes: ['Qs', '1', '2', 'Qa'],
        start: 'Qs',
        accept: 'Qa',
        edges: [
            { source: 'Qs', target: '1', regex: 'ε' },
            { source: '1', target: '1', regex: 'a' },
            { source: '1', target: '2', regex: 'b' },
            { source: '2', target: '1', regex: 'a' },
            { source: '2', target: '2', regex: 'b' },
            { source: '2', target: 'Qa', regex: 'ε' }
        ]
    };
    
    renderGNFA();
    updateRipButtons();
}

function updateRipButtons() {
    const btnContainer = document.getElementById('gnfa-buttons');
    btnContainer.innerHTML = '';
    
    const rippable = gnfa.nodes.filter(n => n !== gnfa.start && n !== gnfa.accept);
    
    if (rippable.length === 0) {
        btnContainer.innerHTML = '<div class="text-emerald-600 font-bold text-center">הושלם! הביטוי הרגולרי הסופי התקבל.</div>';
        return;
    }
    
    rippable.forEach(node => {
        const btn = document.createElement('button');
        btn.className = 'w-full px-4 py-3 bg-rose-50 border border-rose-200 text-rose-700 font-bold rounded-lg hover:bg-rose-100 transition-colors shadow-sm';
        btn.innerText = `תלוש את צומת ${node}`;
        btn.onclick = () => ripNode(node);
        btnContainer.appendChild(btn);
    });
}

function getEdgeRegex(source, target) {
    const edge = gnfa.edges.find(e => e.source === source && e.target === target);
    return edge ? edge.regex : '∅';
}

function simplifyRegex(regex) {
    if (regex === '∅') return '∅';
    if (regex === 'ε') return 'ε';
    
    // Simplify concatenation with epsilon
    let res = regex;
    // VERY basic simplifications for visual clarity
    res = res.replace(/ε(.)/g, '$1');
    res = res.replace(/(.)ε/g, '$1');
    res = res.replace(/∅\*/g, 'ε');
    
    return res;
}

function formatNewRegex(r_in, r_loop, r_out, r_old) {
    let part = "";
    
    if (r_in !== '∅' && r_out !== '∅') {
        let loopPart = "";
        if (r_loop !== '∅') {
            if (r_loop.length > 1 && !r_loop.includes('|')) {
                 loopPart = `(${r_loop})*`;
            } else if (r_loop.length > 1) {
                 loopPart = `(${r_loop})*`;
            } else {
                 loopPart = `${r_loop}*`;
            }
        }
        
        let inP = (r_in === 'ε') ? "" : (r_in.length > 1 ? `(${r_in})` : r_in);
        let outP = (r_out === 'ε') ? "" : (r_out.length > 1 ? `(${r_out})` : r_out);
        
        part = `${inP}${loopPart}${outP}`;
        if (part === "") part = "ε";
    }
    
    if (part === "") {
        return r_old;
    }
    
    if (r_old === '∅') {
        return part;
    } else {
        return `${r_old} ∪ ${part}`;
    }
}

function ripNode(ripTarget) {
    const newEdges = [];
    const remainingNodes = gnfa.nodes.filter(n => n !== ripTarget);
    
    const r_loop = getEdgeRegex(ripTarget, ripTarget);
    
    for (let i = 0; i < remainingNodes.length; i++) {
        for (let j = 0; j < remainingNodes.length; j++) {
            const nodeIn = remainingNodes[i];
            const nodeOut = remainingNodes[j];
            
            // Cannot have edges INTO start or OUT OF accept in GNFA
            if (nodeOut === gnfa.start) continue;
            if (nodeIn === gnfa.accept) continue;
            
            const r_old = getEdgeRegex(nodeIn, nodeOut);
            const r_in = getEdgeRegex(nodeIn, ripTarget);
            const r_out = getEdgeRegex(ripTarget, nodeOut);
            
            if (r_in !== '∅' && r_out !== '∅') {
                 const newRegex = formatNewRegex(r_in, r_loop, r_out, r_old);
                 newEdges.push({ source: nodeIn, target: nodeOut, regex: simplifyRegex(newRegex) });
            } else if (r_old !== '∅') {
                 newEdges.push({ source: nodeIn, target: nodeOut, regex: r_old });
            }
        }
    }
    
    gnfa.nodes = remainingNodes;
    gnfa.edges = newEdges;
    
    renderGNFA();
    updateRipButtons();
}

function renderGNFA() {
    document.getElementById('cy-2-4-2').innerHTML = '';
    
    const elements = [];
    
    // Nodes
    gnfa.nodes.forEach((n, i) => {
        let x = 100 + (i * 150);
        let y = 150;
        
        // Manual positioning for neatness if 4 nodes
        if (gnfa.nodes.length === 4) {
            if (n === 'Qs') { x = 50; y = 200; }
            if (n === '1') { x = 200; y = 100; }
            if (n === '2') { x = 200; y = 300; }
            if (n === 'Qa') { x = 450; y = 200; }
        }
        if (gnfa.nodes.length === 3) {
            if (n === 'Qs') { x = 50; y = 200; }
            if (n !== 'Qs' && n !== 'Qa') { x = 250; y = 200; }
            if (n === 'Qa') { x = 450; y = 200; }
        }
        if (gnfa.nodes.length === 2) {
             if (n === 'Qs') { x = 100; y = 200; }
             if (n === 'Qa') { x = 400; y = 200; }
        }
        
        let color = '#3b82f6';
        if (n === gnfa.start) color = '#10b981';
        if (n === gnfa.accept) color = '#ec4899';
        
        elements.push({
            data: { id: n, label: n, color: color },
            position: { x: x, y: y }
        });
    });
    
    // Edges
    gnfa.edges.forEach(e => {
        elements.push({
            data: {
                id: `${e.source}-${e.target}`,
                source: e.source,
                target: e.target,
                label: e.regex
            }
        });
    });
    
    gnfa_cy = cytoscape({
        container: document.getElementById('cy-2-4-2'),
        elements: elements,
        style: [
            {
                selector: 'node',
                style: {
                    'label': 'data(label)',
                    'text-valign': 'center',
                    'text-halign': 'center',
                    'background-color': 'white',
                    'border-width': 3,
                    'border-color': 'data(color)',
                    'color': 'data(color)',
                    'font-weight': 'bold',
                    'font-size': '18px',
                    'width': '40px',
                    'height': '40px'
                }
            },
            {
                selector: 'node[id="Qa"]',
                style: {
                    'border-width': 6,
                    'border-style': 'double'
                }
            },
            {
                selector: 'edge',
                style: {
                    'label': 'data(label)',
                    'font-weight': 'bold',
                    'font-family': 'monospace',
                    'font-size': '16px',
                    'text-background-color': '#fff',
                    'text-background-opacity': 0.9,
                    'text-background-padding': 2,
                    'width': 2,
                    'line-color': '#94a3b8',
                    'target-arrow-color': '#94a3b8',
                    'target-arrow-shape': 'triangle',
                    'curve-style': 'bezier',
                    'control-point-step-size': 40
                }
            },
            {
                selector: 'edge[source = target]',
                style: {
                    'curve-style': 'bezier',
                    'loop-direction': '0deg',
                    'loop-sweep': '-90deg',
                    'control-point-step-size': 60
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
}
