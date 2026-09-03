/**
 * Module 2.1 Simulations: 
 * 1. Quintuple Lens (Hover math to highlight graph)
 * 2. Bi-Directional Compiler (Table <-> Graph)
 */

document.addEventListener('DOMContentLoaded', () => {
    // Make sure CytoManager is loaded
    if (typeof CytoManager === 'undefined') return;

    initSim2_1_1();
    initSim2_1_2();
});

// ==========================================
// Sim 2.1.1: Quintuple Lens
// ==========================================
function initSim2_1_1() {
    const container = document.getElementById('cy-2-1-1');
    if (!container) return;

    const automaton = new Automaton(false);
    automaton.setStart('q0');
    automaton.addTransition('q0', 'a', 'q1');
    automaton.addTransition('q0', 'c', 'q2');
    automaton.addTransition('q1', 'b', 'q2');
    automaton.addTransition('q2', 'a', 'q2');
    automaton.addTransition('q2', 'b', 'q2');
    automaton.setAccept('q2', true);

    const cy = CytoManager.init('cy-2-1-1', automaton);

    // Hover logic
    const hoverElements = document.querySelectorAll('.math-hover');
    const explanationBox = document.getElementById('math-explanation');

    const explanations = {
        'Q': '<strong>קבוצת המצבים ($Q$)</strong>: הקבוצה הכוללת את כל מצבי המערכת. באוטומט זה: $Q = \\{q_0, q_1, q_2\\}$. כל עיגול בגרף מייצג מצב.',
        'Sigma': '<strong>האלפבית ($\\Sigma$)</strong>: אוסף האותיות שהמכונה יודעת לקרוא. באוטומט זה: $\\Sigma = \\{a, b, c\\}$. מיוצג על ידי התוויות על גבי החצים.',
        'delta': '<strong>פונקציית המעברים ($\\delta$)</strong>: מגדירה לאיזה מצב עוברים מכל מצב נוכחי בהינתן קלט מסוים. מיוצגת על ידי החצים בגרף.',
        'q0': '<strong>המצב ההתחלתי ($q_0$)</strong>: המצב בו מתחיל החישוב. באוטומט זה, הוא מסומן על ידי חץ נכנס משום מקום המצביע על $q_0$.',
        'F': '<strong>מצבי קבלה ($F$)</strong>: אוסף המצבים שמציינים קבלת מילה. מסומנים בגרף כעיגול כפול. באוטומט זה: $F = \\{q_2\\}$.'
    };

    hoverElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            const target = el.getAttribute('data-target');
            
            // Highlight in Cytoscape
            cy.elements().removeClass('active');
            cy.elements().removeClass('accepting');

            if (target === 'Q') {
                cy.nodes().addClass('active');
            } else if (target === 'Sigma' || target === 'delta') {
                cy.edges().addClass('active');
            } else if (target === 'q0') {
                cy.getElementById('q0').addClass('active');
            } else if (target === 'F') {
                cy.nodes('.accept').addClass('accepting');
            }

            // Update explanation text
            explanationBox.innerHTML = explanations[target] || '';
            // Render MathJax if available
            if (window.MathJax && typeof MathJax.typesetPromise === 'function') {
                MathJax.typesetPromise([explanationBox]).catch(() => {});
            }
        });

        el.addEventListener('mouseleave', () => {
            cy.elements().removeClass('active');
            cy.elements().removeClass('accepting');
            explanationBox.innerHTML = 'רחפו מעל אחד מאיברי החמישייה כדי לקבל הסבר מפורט ולראות כיצד הוא בא לידי ביטוי באוטומט המצויר.';
        });
    });
}

// ==========================================
// Sim 2.1.2: Bi-Directional Compiler
// ==========================================
let sim2_1_2_automaton;
let sim2_1_2_cy;

function initSim2_1_2() {
    const container = document.getElementById('cy-2-1-2');
    if (!container) return;

    sim2_1_2_automaton = new Automaton(false);
    sim2_1_2_automaton.setStart('q0');
    sim2_1_2_automaton.addState('q1');
    sim2_1_2_automaton.addState('q2');
    sim2_1_2_automaton.setAccept('q2', true);
    
    // Initial partial function
    sim2_1_2_automaton.addTransition('q0', '0', 'q1');
    sim2_1_2_automaton.addTransition('q1', '1', 'q2');
    
    sim2_1_2_cy = CytoManager.init('cy-2-1-2', sim2_1_2_automaton);
    
    renderCompilerTable();

    document.getElementById('btn-complete-dfa').addEventListener('click', () => {
        completeDFA();
    });
}

function renderCompilerTable() {
    const tbody = document.getElementById('compiler-table-body');
    if (!tbody) return;
    
    const states = Array.from(sim2_1_2_automaton.states).sort();
    const alphabet = ['0', '1'];
    
    let html = '';
    
    states.forEach(state => {
        let prefix = '';
        if (state === sim2_1_2_automaton.startState) prefix += '→ ';
        if (sim2_1_2_automaton.acceptStates.has(state)) prefix += '* ';
        
        let rowHtml = `
            <tr class="hover:bg-slate-50 transition-colors border-b border-slate-200">
                <td class="p-3 font-bold font-monospace bg-slate-100">${prefix}${state}</td>
        `;
        
        alphabet.forEach(symbol => {
            const targets = Array.from(sim2_1_2_automaton.getTransitions(state, symbol));
            const currentTarget = targets.length > 0 ? targets[0] : '';
            
            rowHtml += `
                <td class="p-2">
                    <select class="w-full p-2 border border-slate-300 rounded text-center font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow bg-white" 
                            onchange="updateTransition('${state}', '${symbol}', this.value)">
                        <option value="">-</option>
            `;
            
            states.forEach(s => {
                rowHtml += `<option value="${s}" ${currentTarget === s ? 'selected' : ''}>${s}</option>`;
            });
            
            rowHtml += `
                    </select>
                </td>
            `;
        });
        
        rowHtml += `</tr>`;
        html += rowHtml;
    });
    
    tbody.innerHTML = html;
}

window.updateTransition = function(from, symbol, to) {
    // Remove existing transition for this symbol first
    const map = sim2_1_2_automaton.transitions.get(from);
    if (map && map.has(symbol)) {
        map.get(symbol).clear();
    }
    
    if (to !== "") {
        sim2_1_2_automaton.addTransition(from, symbol, to);
    }
    
    rebuildCytoGraph();
}

function rebuildCytoGraph() {
    const containerId = 'cy-2-1-2';
    document.getElementById(containerId).innerHTML = '';
    sim2_1_2_cy = CytoManager.init(containerId, sim2_1_2_automaton);
    
    // Highlight trap state if it exists
    if (sim2_1_2_automaton.states.has('q_trap')) {
        sim2_1_2_cy.getElementById('q_trap').addClass('trap');
        
        // Style edges going to trap
        sim2_1_2_cy.edges().forEach(edge => {
            if (edge.target().id() === 'q_trap') {
                edge.addClass('trap');
            }
        });
    }
}

function completeDFA() {
    const states = Array.from(sim2_1_2_automaton.states);
    const alphabet = ['0', '1'];
    let addedTrap = false;
    
    states.forEach(state => {
        alphabet.forEach(symbol => {
            const targets = sim2_1_2_automaton.getTransitions(state, symbol);
            if (targets.size === 0) {
                if (!addedTrap) {
                    sim2_1_2_automaton.addState('q_trap');
                    addedTrap = true;
                }
                sim2_1_2_automaton.addTransition(state, symbol, 'q_trap');
            }
        });
    });
    
    if (addedTrap) {
        sim2_1_2_automaton.addTransition('q_trap', '0', 'q_trap');
        sim2_1_2_automaton.addTransition('q_trap', '1', 'q_trap');
    }
    
    renderCompilerTable();
    rebuildCytoGraph();
}
