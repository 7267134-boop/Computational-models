/**
 * Module 2.2 Simulations:
 * 1. Extended Function (\hat{\delta}) Train Cart
 * 2. Complement Toggle
 * 3. Cartesian Product Synthesizer
 */

document.addEventListener('DOMContentLoaded', () => {
    if (typeof CytoManager === 'undefined') return;

    initSim2_2_1();
    initSim2_2_2();
    initSim2_2_3();
});

// ==========================================
// Sim 2.2.1: Extended Function \hat{\delta}
// ==========================================
let sim2_2_1_automaton;
let sim2_2_1_cy;
let sim2_2_1_animating = false;

function initSim2_2_1() {
    const container = document.getElementById('cy-2-2-1');
    if (!container) return;

    sim2_2_1_automaton = new Automaton(false);
    sim2_2_1_automaton.setStart('q0');
    sim2_2_1_automaton.addTransition('q0', '1', 'q0');
    sim2_2_1_automaton.addTransition('q0', '0', 'q1');
    sim2_2_1_automaton.addTransition('q1', '0', 'q1');
    sim2_2_1_automaton.addTransition('q1', '1', 'q2');
    sim2_2_1_automaton.addTransition('q2', '0', 'q2');
    sim2_2_1_automaton.addTransition('q2', '1', 'q2');
    sim2_2_1_automaton.setAccept('q2', true);

    sim2_2_1_cy = CytoManager.init('cy-2-2-1', sim2_2_1_automaton);
    window.runSim2_2_1 = runSim2_2_1;
}

async function runSim2_2_1() {
    if (sim2_2_1_animating) return;
    const inputStr = document.getElementById('sim2-1-input').value;
    const feed = document.getElementById('sim2-1-feed');
    if (!/^[01]*$/.test(inputStr)) {
        feed.innerHTML = '<span class="text-rose-500">נא להזין רק 0 או 1</span>';
        return;
    }

    sim2_2_1_animating = true;
    sim2_2_1_cy.elements().removeClass('active');
    
    let currentState = sim2_2_1_automaton.startState;
    sim2_2_1_cy.getElementById(currentState).addClass('active');
    
    feed.innerHTML = `התחלה מ-$q_0$`;

    for (let i = 0; i < inputStr.length; i++) {
        await new Promise(r => setTimeout(r, 800));
        const symbol = inputStr[i];
        const nextStates = Array.from(sim2_2_1_automaton.getTransitions(currentState, symbol));
        
        if (nextStates.length === 0) {
            feed.innerHTML = `נתקע! אין מעבר עבור ${symbol} מ-${currentState}`;
            sim2_2_1_animating = false;
            return;
        }

        const nextState = nextStates[0];
        
        // Highlight edge
        const edgeId = `${currentState}->${nextState}`;
        const edge = sim2_2_1_cy.getElementById(edgeId);
        if (edge.length > 0) edge.addClass('active');

        feed.innerHTML = `קורא '${symbol}': $\\delta(${currentState}, ${symbol}) = ${nextState}$`;
        
        await new Promise(r => setTimeout(r, 600));
        if (edge.length > 0) edge.removeClass('active');
        sim2_2_1_cy.getElementById(currentState).removeClass('active');
        sim2_2_1_cy.getElementById(nextState).addClass('active');
        
        currentState = nextState;
    }

    await new Promise(r => setTimeout(r, 500));
    const accepted = sim2_2_1_automaton.acceptStates.has(currentState);
    if (accepted) {
        feed.innerHTML = `<span class="text-emerald-600">סיים במצב מקבל ${currentState}. המחרוזת התקבלה!</span>`;
    } else {
        feed.innerHTML = `<span class="text-rose-600">סיים במצב דוחה ${currentState}. המחרוזת נדחתה.</span>`;
    }
    
    setTimeout(() => {
        sim2_2_1_cy.elements().removeClass('active');
        sim2_2_1_animating = false;
    }, 3000);
}

// ==========================================
// Sim 2.2.2: Complement Toggle
// ==========================================
let sim2_2_2_automaton;
let sim2_2_2_cy;
let isComplement = false;

function initSim2_2_2() {
    const container = document.getElementById('cy-2-2-2');
    if (!container) return;

    sim2_2_2_automaton = new Automaton(false);
    sim2_2_2_automaton.setStart('q0');
    // Language: Contains '11'
    sim2_2_2_automaton.addTransition('q0', '0', 'q0');
    sim2_2_2_automaton.addTransition('q0', '1', 'q1');
    sim2_2_2_automaton.addTransition('q1', '0', 'q0');
    sim2_2_2_automaton.addTransition('q1', '1', 'q2');
    sim2_2_2_automaton.addTransition('q2', '0', 'q2');
    sim2_2_2_automaton.addTransition('q2', '1', 'q2');
    sim2_2_2_automaton.setAccept('q2', true);

    sim2_2_2_cy = CytoManager.init('cy-2-2-2', sim2_2_2_automaton);

    document.getElementById('btn-toggle-complement').addEventListener('click', () => {
        isComplement = !isComplement;
        const allStates = Array.from(sim2_2_2_automaton.states);
        
        allStates.forEach(s => {
            const currentlyAccepts = sim2_2_2_automaton.acceptStates.has(s);
            sim2_2_2_automaton.setAccept(s, !currentlyAccepts);
        });

        // Re-render
        document.getElementById('cy-2-2-2').innerHTML = '';
        sim2_2_2_cy = CytoManager.init('cy-2-2-2', sim2_2_2_automaton);

        const statusLabel = document.getElementById('complement-status');
        if (isComplement) {
            statusLabel.innerHTML = 'השפה המשלימה $\\bar{L}$';
            statusLabel.classList.remove('text-emerald-600');
            statusLabel.classList.add('text-rose-600');
        } else {
            statusLabel.innerHTML = 'שפה מקורית $L$';
            statusLabel.classList.add('text-emerald-600');
            statusLabel.classList.remove('text-rose-600');
        }
    });
}

// ==========================================
// Sim 2.2.3: Cartesian Product
// ==========================================
let m1_automaton;
let m2_automaton;

function initSim2_2_3() {
    const container = document.getElementById('cy-2-2-3-prod');
    if (!container) return;

    // M1: Even 0s
    m1_automaton = new Automaton(false);
    m1_automaton.setStart('A');
    m1_automaton.addTransition('A', '1', 'A');
    m1_automaton.addTransition('A', '0', 'B');
    m1_automaton.addTransition('B', '1', 'B');
    m1_automaton.addTransition('B', '0', 'A');
    m1_automaton.setAccept('A', true);

    // M2: Ends with 1
    m2_automaton = new Automaton(false);
    m2_automaton.setStart('X');
    m2_automaton.addTransition('X', '0', 'X');
    m2_automaton.addTransition('X', '1', 'Y');
    m2_automaton.addTransition('Y', '0', 'X');
    m2_automaton.addTransition('Y', '1', 'Y');
    m2_automaton.setAccept('Y', true);

    CytoManager.init('cy-2-2-3-m1', m1_automaton);
    CytoManager.init('cy-2-2-3-m2', m2_automaton);

    document.getElementById('btn-product-union').addEventListener('click', () => renderProduct('union'));
    document.getElementById('btn-product-intersect').addEventListener('click', () => renderProduct('intersect'));
    
    // Render intersection by default
    renderProduct('intersect');
}

function renderProduct(type) {
    const prod = new Automaton(false);
    
    const s1 = Array.from(m1_automaton.states);
    const s2 = Array.from(m2_automaton.states);
    const alphabet = ['0', '1'];

    s1.forEach(q1 => {
        s2.forEach(q2 => {
            const stateName = `${q1}${q2}`;
            prod.addState(stateName);
            
            if (q1 === m1_automaton.startState && q2 === m2_automaton.startState) {
                prod.setStart(stateName);
            }

            const accept1 = m1_automaton.acceptStates.has(q1);
            const accept2 = m2_automaton.acceptStates.has(q2);

            let isAccept = false;
            if (type === 'union') isAccept = accept1 || accept2;
            if (type === 'intersect') isAccept = accept1 && accept2;

            prod.setAccept(stateName, isAccept);
        });
    });

    s1.forEach(q1 => {
        s2.forEach(q2 => {
            const from = `${q1}${q2}`;
            alphabet.forEach(sym => {
                const to1 = Array.from(m1_automaton.getTransitions(q1, sym))[0];
                const to2 = Array.from(m2_automaton.getTransitions(q2, sym))[0];
                const to = `${to1}${to2}`;
                prod.addTransition(from, sym, to);
            });
        });
    });

    document.getElementById('cy-2-2-3-prod').innerHTML = '';
    CytoManager.init('cy-2-2-3-prod', prod);
    
    const title = document.getElementById('product-title');
    if (type === 'union') {
        title.innerHTML = 'המכפלה הקרטזית $M_1 \\cup M_2$ (איחוד)';
    } else {
        title.innerHTML = 'המכפלה הקרטזית $M_1 \\cap M_2$ (חיתוך)';
    }
    if (window.MathJax && typeof MathJax.typesetPromise === 'function') { MathJax.typesetPromise([title]).catch(e => {}); }
}
