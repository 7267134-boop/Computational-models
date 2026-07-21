/**
 * Automaton Core - Logical Backend and Cytoscape Visualization Manager
 */

class Automaton {
    constructor(isNFA = false) {
        this.states = new Set();
        this.alphabet = new Set();
        this.transitions = new Map(); // Map<state, Map<symbol, Set<state>>>
        this.startState = null;
        this.acceptStates = new Set();
        this.isNFA = isNFA;
    }

    addState(state) {
        this.states.add(state);
        if (!this.transitions.has(state)) {
            this.transitions.set(state, new Map());
        }
    }

    removeState(state) {
        this.states.delete(state);
        this.transitions.delete(state);
        this.acceptStates.delete(state);
        if (this.startState === state) this.startState = null;

        // Remove transitions TO this state
        for (const [s, symMap] of this.transitions.entries()) {
            for (const [sym, destSet] of symMap.entries()) {
                destSet.delete(state);
            }
        }
    }

    addAlphabet(symbol) {
        this.alphabet.add(symbol);
    }

    setStart(state) {
        this.addState(state);
        this.startState = state;
    }

    setAccept(state, isAccept = true) {
        this.addState(state);
        if (isAccept) {
            this.acceptStates.add(state);
        } else {
            this.acceptStates.delete(state);
        }
    }

    addTransition(from, symbol, to) {
        this.addState(from);
        this.addState(to);
        this.addAlphabet(symbol);

        const symMap = this.transitions.get(from);
        if (!symMap.has(symbol)) {
            symMap.set(symbol, new Set());
        }
        
        if (!this.isNFA) {
            // DFA can only have one target per symbol
            symMap.get(symbol).clear();
        }
        symMap.get(symbol).add(to);
    }
    
    getTransitions(from, symbol) {
        const symMap = this.transitions.get(from);
        if (!symMap) return new Set();
        const targets = symMap.get(symbol);
        return targets ? targets : new Set();
    }

    getAllTransitions() {
        const res = [];
        for (const [from, symMap] of this.transitions.entries()) {
            for (const [symbol, destSet] of symMap.entries()) {
                for (const to of destSet) {
                    res.push({from, symbol, to});
                }
            }
        }
        return res;
    }
}

class CytoManager {
    static init(containerId, automaton) {
        const elements = [];
        
        // Add nodes
        for (const state of automaton.states) {
            const isStart = state === automaton.startState;
            const isAccept = automaton.acceptStates.has(state);
            
            elements.push({
                data: { id: state, label: state },
                classes: `${isStart ? 'start ' : ''}${isAccept ? 'accept ' : ''}`
            });
        }

        // Add edges
        const trans = automaton.getAllTransitions();
        // Group by from-to to combine labels
        const edgeMap = {};
        for (const t of trans) {
            const key = `${t.from}->${t.to}`;
            if (!edgeMap[key]) edgeMap[key] = { from: t.from, to: t.to, symbols: new Set() };
            edgeMap[key].symbols.add(t.symbol);
        }

        for (const key in edgeMap) {
            const e = edgeMap[key];
            const label = Array.from(e.symbols).sort().join(',');
            elements.push({
                data: { id: key, source: e.from, target: e.to, label: label }
            });
        }

        const container = document.getElementById(containerId);
        const cy = cytoscape({
            container: container,
            elements: elements,
            style: CytoManager.getStyle(),
            layout: {
                name: 'circle',
                padding: 30
            },
            userZoomingEnabled: false,
            userPanningEnabled: false,
            boxSelectionEnabled: false
        });

        // Store reference on the DOM element for resizing later
        container._cy = cy;

        return cy;
    }

    static getStyle() {
        return [
            {
                selector: 'node',
                style: {
                    'label': 'data(label)',
                    'text-valign': 'center',
                    'text-halign': 'center',
                    'background-color': '#f8fafc',
                    'border-width': 2,
                    'border-color': '#94a3b8',
                    'color': '#334155',
                    'font-family': 'Heebo, sans-serif',
                    'font-weight': 'bold',
                    'font-size': '14px',
                    'width': '40px',
                    'height': '40px',
                    'transition-property': 'background-color, border-color, border-width, color',
                    'transition-duration': '0.3s'
                }
            },
            {
                selector: 'node.accept',
                style: {
                    'border-width': 4,
                    'border-style': 'double',
                    'border-color': '#10b981'
                }
            },
            {
                selector: 'node.start',
                style: {
                    'background-color': '#eff6ff',
                    'border-color': '#3b82f6'
                }
            },
            {
                selector: 'node.active',
                style: {
                    'background-color': '#fef08a',
                    'border-color': '#eab308',
                    'color': '#854d0e',
                    'border-width': 3
                }
            },
            {
                selector: 'node.trap',
                style: {
                    'background-color': '#1e293b',
                    'border-color': '#0f172a',
                    'color': '#f8fafc'
                }
            },
            {
                selector: 'edge',
                style: {
                    'width': 2,
                    'line-color': '#cbd5e1',
                    'target-arrow-color': '#cbd5e1',
                    'target-arrow-shape': 'triangle',
                    'curve-style': 'bezier',
                    'label': 'data(label)',
                    'font-family': 'Heebo, sans-serif',
                    'font-size': '12px',
                    'font-weight': 'bold',
                    'color': '#64748b',
                    'text-background-color': '#ffffff',
                    'text-background-opacity': 0.8,
                    'text-background-padding': '2px',
                    'text-background-shape': 'roundrectangle',
                    'control-point-step-size': 40
                }
            },
            {
                selector: 'edge.active',
                style: {
                    'line-color': '#3b82f6',
                    'target-arrow-color': '#3b82f6',
                    'width': 3,
                    'color': '#1d4ed8'
                }
            },
            {
                selector: 'edge.trap',
                style: {
                    'line-color': '#475569',
                    'target-arrow-color': '#475569',
                    'line-style': 'dashed'
                }
            }
        ];
    }
}

window.Automaton = Automaton;
window.CytoManager = CytoManager;
