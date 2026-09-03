/**
 * Module 2.3 Simulations:
 * 1. NFA Parallel Universes
 * 2. Subset Construction & \epsilon-Closure
 * 3. Closure Proofs Workbench
 */

document.addEventListener('DOMContentLoaded', () => {
    if (typeof CytoManager === 'undefined') return;

    initSim2_3_1();
    initSim2_3_2();
    initSim2_3_3();
});

// ==========================================
// Sim 2.3.1: NFA Parallel Universes
// ==========================================
let sim2_3_1_automaton;
let sim2_3_1_cy;
let sim2_3_1_animating = false;

function initSim2_3_1() {
    const container = document.getElementById('cy-2-3-1');
    if (!container) return;

    sim2_3_1_automaton = new Automaton(true); // NFA
    sim2_3_1_automaton.setStart('q0');
    // NFA for ending in '01'
    sim2_3_1_automaton.addTransition('q0', '0', 'q0');
    sim2_3_1_automaton.addTransition('q0', '1', 'q0');
    sim2_3_1_automaton.addTransition('q0', '0', 'q1');
    sim2_3_1_automaton.addTransition('q1', '1', 'q2');
    sim2_3_1_automaton.setAccept('q2', true);

    sim2_3_1_cy = CytoManager.init('cy-2-3-1', sim2_3_1_automaton);
    window.runSim2_3_1 = runSim2_3_1;
}

async function runSim2_3_1() {
    if (sim2_3_1_animating) return;
    const inputStr = document.getElementById('sim3-1-input').value;
    const feed = document.getElementById('sim3-1-feed');
    if (!/^[01]*$/.test(inputStr)) {
        feed.innerHTML = '<span class="text-rose-500">נא להזין רק 0 או 1</span>';
        return;
    }

    sim2_3_1_animating = true;
    sim2_3_1_cy.elements().removeClass('active');
    sim2_3_1_cy.elements().removeClass('accepting');
    
    let currentStates = new Set([sim2_3_1_automaton.startState]);
    
    // Highlight initial states
    currentStates.forEach(s => sim2_3_1_cy.getElementById(s).addClass('active'));
    
    feed.innerHTML = `התחלה מ- {q0}`;

    for (let i = 0; i < inputStr.length; i++) {
        await new Promise(r => setTimeout(r, 1000));
        const symbol = inputStr[i];
        
        let nextStates = new Set();
        let edgesToHighlight = [];

        currentStates.forEach(state => {
            const targets = sim2_3_1_automaton.getTransitions(state, symbol);
            targets.forEach(t => {
                nextStates.add(t);
                edgesToHighlight.push(`${state}->${t}`);
            });
        });

        // Highlight edges
        edgesToHighlight.forEach(edgeId => {
            const edge = sim2_3_1_cy.getElementById(edgeId);
            if (edge.length > 0) edge.addClass('active');
        });

        feed.innerHTML = `קורא '${symbol}'. מתפצל ל: {${Array.from(nextStates).join(', ')}}`;
        
        await new Promise(r => setTimeout(r, 800));
        
        // Remove edge highlights
        edgesToHighlight.forEach(edgeId => {
            const edge = sim2_3_1_cy.getElementById(edgeId);
            if (edge.length > 0) edge.removeClass('active');
        });

        // Update node highlights
        sim2_3_1_cy.nodes().removeClass('active');
        nextStates.forEach(s => sim2_3_1_cy.getElementById(s).addClass('active'));
        
        currentStates = nextStates;
        
        if (currentStates.size === 0) {
            feed.innerHTML = `הקלט נתקע. כל המסלולים מתו.`;
            sim2_3_1_animating = false;
            return;
        }
    }

    await new Promise(r => setTimeout(r, 500));
    let accepted = false;
    currentStates.forEach(s => {
        if (sim2_3_1_automaton.acceptStates.has(s)) accepted = true;
    });

    if (accepted) {
        feed.innerHTML = `<span class="text-emerald-600">יש מסלול שמסתיים במצב מקבל. השפה התקבלה!</span>`;
        // Highlight accepting paths
        currentStates.forEach(s => {
            if (sim2_3_1_automaton.acceptStates.has(s)) {
                sim2_3_1_cy.getElementById(s).addClass('accepting');
            }
        });
    } else {
        feed.innerHTML = `<span class="text-rose-600">אף מסלול לא הגיע למצב מקבל. המחרוזת נדחתה.</span>`;
    }
    
    setTimeout(() => {
        sim2_3_1_cy.elements().removeClass('active');
        sim2_3_1_cy.elements().removeClass('accepting');
        sim2_3_1_animating = false;
    }, 4000);
}

// ==========================================
// Sim 2.3.2: Subset Construction & Epsilon Closure
// ==========================================
let sim2_3_2_nfa;

function initSim2_3_2() {
    const container = document.getElementById('cy-2-3-2-nfa');
    if (!container) return;

    sim2_3_2_nfa = new Automaton(true);
    sim2_3_2_nfa.setStart('q1');
    sim2_3_2_nfa.addTransition('q1', 'ε', 'q2'); // Uses epsilon
    sim2_3_2_nfa.addTransition('q1', '0', 'q1');
    sim2_3_2_nfa.addTransition('q2', '1', 'q3');
    sim2_3_2_nfa.addTransition('q3', '0', 'q2');
    sim2_3_2_nfa.addTransition('q3', '1', 'q3');
    sim2_3_2_nfa.setAccept('q3', true);

    CytoManager.init('cy-2-3-2-nfa', sim2_3_2_nfa);

    document.getElementById('btn-run-subset').addEventListener('click', () => {
        runSubsetConstruction();
    });
}

function getEpsilonClosure(automaton, states) {
    let closure = new Set(states);
    let stack = Array.from(states);

    while (stack.length > 0) {
        let current = stack.pop();
        let eTransitions = automaton.getTransitions(current, 'ε');
        eTransitions.forEach(nextState => {
            if (!closure.has(nextState)) {
                closure.add(nextState);
                stack.push(nextState);
            }
        });
    }
    return closure;
}

function runSubsetConstruction() {
    const dfa = new Automaton(false);
    
    // Start state is e-closure of NFA start state
    const startClosure = getEpsilonClosure(sim2_3_2_nfa, new Set([sim2_3_2_nfa.startState]));
    const startName = `{${Array.from(startClosure).sort().join(',')}}`;
    
    dfa.addState(startName);
    dfa.setStart(startName);
    
    let isStartAccepting = Array.from(startClosure).some(s => sim2_3_2_nfa.acceptStates.has(s));
    dfa.setAccept(startName, isStartAccepting);

    const statesQueue = [startClosure];
    const processedStates = new Set([startName]);
    const alphabet = ['0', '1'];

    while (statesQueue.length > 0) {
        const currentClosure = statesQueue.shift();
        const currentName = `{${Array.from(currentClosure).sort().join(',')}}`;

        alphabet.forEach(symbol => {
            let nextStates = new Set();
            currentClosure.forEach(state => {
                const transitions = sim2_3_2_nfa.getTransitions(state, symbol);
                transitions.forEach(t => nextStates.add(t));
            });

            const nextClosure = getEpsilonClosure(sim2_3_2_nfa, nextStates);
            if (nextClosure.size > 0) {
                const nextName = `{${Array.from(nextClosure).sort().join(',')}}`;
                
                if (!processedStates.has(nextName)) {
                    dfa.addState(nextName);
                    processedStates.add(nextName);
                    statesQueue.push(nextClosure);
                    
                    let isAccepting = Array.from(nextClosure).some(s => sim2_3_2_nfa.acceptStates.has(s));
                    dfa.setAccept(nextName, isAccepting);
                }
                
                dfa.addTransition(currentName, symbol, nextName);
            } else {
                // Trap state
                if (!processedStates.has('∅')) {
                    dfa.addState('∅');
                    dfa.addTransition('∅', '0', '∅');
                    dfa.addTransition('∅', '1', '∅');
                    processedStates.add('∅');
                }
                dfa.addTransition(currentName, symbol, '∅');
            }
        });
    }

    document.getElementById('cy-2-3-2-dfa').innerHTML = '';
    CytoManager.init('cy-2-3-2-dfa', dfa);
}

// ==========================================
// Sim 2.3.3: Closure Proofs Workbench
// ==========================================
function initSim2_3_3() {
    const container = document.getElementById('cy-2-3-3');
    if (!container) return;

    document.getElementById('btn-closure-union').addEventListener('click', () => renderClosure('union'));
    document.getElementById('btn-closure-concat').addEventListener('click', () => renderClosure('concat'));
    document.getElementById('btn-closure-star').addEventListener('click', () => renderClosure('star'));
    
    renderClosure('union');
}

function renderClosure(type) {
    const nfa = new Automaton(true);
    
    // N1 definition (0s)
    nfa.addState('1_q0');
    nfa.addState('1_q1');
    nfa.addTransition('1_q0', '0', '1_q1');
    nfa.addTransition('1_q1', '0', '1_q0');
    nfa.setAccept('1_q1', true); // Removed later if concat

    // N2 definition (1s)
    nfa.addState('2_q0');
    nfa.addState('2_q1');
    nfa.addTransition('2_q0', '1', '2_q1');
    nfa.addTransition('2_q1', '1', '2_q0');
    nfa.setAccept('2_q1', true);

    const title = document.getElementById('closure-title');

    if (type === 'union') {
        nfa.addState('Start');
        nfa.setStart('Start');
        nfa.addTransition('Start', 'ε', '1_q0');
        nfa.addTransition('Start', 'ε', '2_q0');
        title.innerHTML = 'הוכחת סגירות לאיחוד: $N_1 \\cup N_2$';
    } 
    else if (type === 'concat') {
        nfa.setStart('1_q0');
        nfa.setAccept('1_q1', false); // No longer accepting
        nfa.addTransition('1_q1', 'ε', '2_q0'); // Jump to N2
        title.innerHTML = 'הוכחת סגירות לשרשור: $N_1 \\circ N_2$';
    }
    else if (type === 'star') {
        // Just N1 for star
        const starNfa = new Automaton(true);
        starNfa.addState('1_q0');
        starNfa.addState('1_q1');
        starNfa.addTransition('1_q0', '0', '1_q1');
        starNfa.addTransition('1_q1', '0', '1_q0');
        starNfa.setAccept('1_q1', true);
        
        starNfa.addState('Start');
        starNfa.setStart('Start');
        starNfa.setAccept('Start', true); // Accept empty string
        starNfa.addTransition('Start', 'ε', '1_q0');
        
        // Loop back
        starNfa.addTransition('1_q1', 'ε', '1_q0');

        document.getElementById('cy-2-3-3').innerHTML = '';
        CytoManager.init('cy-2-3-3', starNfa);
        title.innerHTML = 'הוכחת סגירות לכוכב קליני: $N_1^*$';
        if (window.MathJax && typeof MathJax.typesetPromise === 'function') { MathJax.typesetPromise([title]).catch(e => {}); }
        return;
    }

    document.getElementById('cy-2-3-3').innerHTML = '';
    CytoManager.init('cy-2-3-3', nfa);
    if (window.MathJax && typeof MathJax.typesetPromise === 'function') { MathJax.typesetPromise([title]).catch(e => {}); }
}
