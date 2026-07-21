// sim4_3_two_stack.js
// Visualizes a Turing Machine simulated by a 2-Stack Pushdown Automaton.
// Left stack holds the tape to the left of the head, right stack holds the tape to the right.

let sim4_3_ts_left_stack = ['#']; // Bottom of stack marker
let sim4_3_ts_right_stack = ['#', 'c', 'b', 'a']; // Top of stack is the end of array. 'a' is top.
let sim4_3_ts_head_char = 'start';

function sim4_3_ts_init() {
    sim4_3_ts_left_stack = ['#'];
    sim4_3_ts_right_stack = ['#', 'c', 'b', 'a'];
    sim4_3_ts_head_char = 'start';
    sim4_3_ts_update_ui();
}

function sim4_3_ts_update_ui() {
    const leftContainer = document.getElementById('sim4-3-ts-left');
    const rightContainer = document.getElementById('sim4-3-ts-right');
    const headChar = document.getElementById('sim4-3-ts-char');
    
    if (!leftContainer || !rightContainer || !headChar) return;
    
    // Render Left Stack (bottom of screen is bottom of stack, so render array normally if flex-col-reverse or just prepend)
    leftContainer.innerHTML = '';
    [...sim4_3_ts_left_stack].reverse().forEach((char, i) => {
        const div = document.createElement('div');
        div.className = "w-12 h-10 border-2 border-indigo-500 bg-indigo-900/80 flex items-center justify-center font-bold text-indigo-200 mt-1 first:mt-0 shadow-lg";
        div.innerText = char;
        leftContainer.appendChild(div);
    });
    
    // Render Right Stack
    rightContainer.innerHTML = '';
    [...sim4_3_ts_right_stack].reverse().forEach((char, i) => {
        const div = document.createElement('div');
        div.className = "w-12 h-10 border-2 border-indigo-500 bg-indigo-900/80 flex items-center justify-center font-bold text-indigo-200 mt-1 first:mt-0 shadow-lg";
        div.innerText = char;
        rightContainer.appendChild(div);
    });
    
    headChar.innerText = sim4_3_ts_head_char;
}

function sim4_3_ts_left() {
    if (sim4_3_ts_left_stack.length <= 1) {
        // Can't go left past bottom marker
        return;
    }
    
    // Push current head to right stack
    if (sim4_3_ts_head_char !== 'start') {
        sim4_3_ts_right_stack.push(sim4_3_ts_head_char);
    }
    
    // Pop from left stack to head
    sim4_3_ts_head_char = sim4_3_ts_left_stack.pop();
    sim4_3_ts_update_ui();
}

function sim4_3_ts_right() {
    if (sim4_3_ts_right_stack.length <= 1 && sim4_3_ts_head_char === 'start') {
        // Pop first element to start
        sim4_3_ts_head_char = sim4_3_ts_right_stack.pop();
        sim4_3_ts_update_ui();
        return;
    }
    
    if (sim4_3_ts_right_stack.length <= 1 && sim4_3_ts_head_char !== 'start') {
         // Can't go right past bottom marker
         // Actually TM has infinite tape. We could push blank ' '.
         sim4_3_ts_right_stack.push(' ');
    }
    
    // Push current head to left stack
    if (sim4_3_ts_head_char !== 'start') {
        sim4_3_ts_left_stack.push(sim4_3_ts_head_char);
    }
    
    // Pop from right stack to head
    sim4_3_ts_head_char = sim4_3_ts_right_stack.pop();
    sim4_3_ts_update_ui();
}

window.sim_init_sim_wrapper_4_3_twostack = sim4_3_ts_init;
