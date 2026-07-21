// sim4_1_ping_pong.js
// Visualizes the "Ping Pong" strategy (state as memory) for recognizing w#w
// The machine reads a character on the left, remembers it (ghost icon), runs right to find it, crosses it out, and repeats.

let sim4_1_pp_state = "IDLE";
let sim4_1_pp_tape_arr = ['0', '1', '1', '#', '0', '1', '1', ' ', ' '];
let sim4_1_pp_head_pos = 0;
let sim4_1_pp_ghost_char = null;
let sim4_1_pp_interval = null;

function sim4_1_pp_init() {
    if (sim4_1_pp_interval) {
        clearInterval(sim4_1_pp_interval);
        sim4_1_pp_interval = null;
    }
    
    sim4_1_pp_state = "FIND_LEFT"; // FIND_LEFT, SEEK_RIGHT, MATCH, SEEK_LEFT, ACCEPT, REJECT
    sim4_1_pp_tape_arr = ['0', '1', '1', '#', '0', '1', '1', ' ', ' '];
    sim4_1_pp_head_pos = 0;
    sim4_1_pp_ghost_char = null;
    
    sim4_1_pp_update_ui();
    document.getElementById('sim4-1-pp-btn-run').disabled = false;
    document.getElementById('sim4-1-pp-btn-step').disabled = false;
}

function sim4_1_pp_update_ui() {
    const tapeContainer = document.getElementById('sim4-1-pp-tape');
    const head = document.getElementById('sim4-1-pp-head');
    const ghost = document.getElementById('sim4-1-pp-ghost');
    const ghostChar = document.getElementById('sim4-1-pp-ghost-char');
    
    if (!tapeContainer || !head || !ghost) return;

    // Render tape
    tapeContainer.innerHTML = '';
    sim4_1_pp_tape_arr.forEach((char, i) => {
        const cell = document.createElement('div');
        cell.className = `w-12 h-16 shrink-0 border-2 border-slate-600 flex items-center justify-center text-2xl font-bold bg-slate-800 transition-colors ${char === 'X' ? 'text-rose-500' : 'text-slate-200'}`;
        if (char === '#') cell.classList.add('bg-slate-700', 'text-yellow-400');
        
        cell.innerText = char === ' ' ? '' : char;
        tapeContainer.appendChild(cell);
    });
    
    const cellWidth = 48; // w-12 is 48px
    head.style.left = `calc(50% - ${(sim4_1_pp_tape_arr.length * cellWidth)/2}px + ${sim4_1_pp_head_pos * cellWidth}px + ${cellWidth/2}px)`;
    
    // Update Ghost
    if (sim4_1_pp_ghost_char) {
        ghost.style.opacity = '1';
        ghostChar.innerText = sim4_1_pp_ghost_char;
        ghostChar.className = sim4_1_pp_ghost_char === '0' ? 'text-blue-400 font-mono' : 'text-emerald-400 font-mono';
    } else {
        ghost.style.opacity = '0';
    }
    
    if (sim4_1_pp_state === 'ACCEPT') {
        head.classList.replace('bg-yellow-400/80', 'bg-emerald-500/80');
        head.querySelector('div').classList.replace('bg-yellow-200', 'bg-emerald-200');
        ghost.style.opacity = '1';
        ghostChar.innerText = "ACCEPTED";
        ghostChar.className = "text-emerald-400 font-bold";
    } else if (sim4_1_pp_state === 'REJECT') {
        head.classList.replace('bg-yellow-400/80', 'bg-rose-500/80');
        head.querySelector('div').classList.replace('bg-yellow-200', 'bg-rose-200');
        ghost.style.opacity = '1';
        ghostChar.innerText = "REJECTED";
        ghostChar.className = "text-rose-400 font-bold";
    } else {
        head.classList.remove('bg-emerald-500/80', 'bg-rose-500/80');
        head.classList.add('bg-yellow-400/80');
        head.querySelector('div').classList.remove('bg-emerald-200', 'bg-rose-200');
        head.querySelector('div').classList.add('bg-yellow-200');
    }
}

function sim4_1_pp_step() {
    if (sim4_1_pp_state === 'ACCEPT' || sim4_1_pp_state === 'REJECT') return;
    const char = sim4_1_pp_tape_arr[sim4_1_pp_head_pos];
    
    if (sim4_1_pp_state === 'FIND_LEFT') {
        if (char === '0' || char === '1') {
            sim4_1_pp_ghost_char = char;
            sim4_1_pp_tape_arr[sim4_1_pp_head_pos] = 'X';
            sim4_1_pp_state = 'SEEK_RIGHT';
            sim4_1_pp_head_pos++;
        } else if (char === 'X') {
            sim4_1_pp_head_pos++;
        } else if (char === '#') {
            sim4_1_pp_state = 'CHECK_FINISH';
            sim4_1_pp_head_pos++;
        } else {
            sim4_1_pp_state = 'REJECT';
        }
    } else if (sim4_1_pp_state === 'SEEK_RIGHT') {
        if (char === '0' || char === '1' || char === 'X') {
            sim4_1_pp_head_pos++;
        } else if (char === '#') {
            sim4_1_pp_state = 'MATCH';
            sim4_1_pp_head_pos++;
        } else if (char === ' ') {
            sim4_1_pp_state = 'REJECT';
        }
    } else if (sim4_1_pp_state === 'MATCH') {
        if (char === 'X') {
            sim4_1_pp_head_pos++;
        } else if (char === sim4_1_pp_ghost_char) {
            sim4_1_pp_tape_arr[sim4_1_pp_head_pos] = 'X';
            sim4_1_pp_ghost_char = null;
            sim4_1_pp_state = 'SEEK_LEFT';
            sim4_1_pp_head_pos--;
        } else {
            sim4_1_pp_state = 'REJECT';
        }
    } else if (sim4_1_pp_state === 'SEEK_LEFT') {
        let hashPos = sim4_1_pp_tape_arr.indexOf('#');
        if (sim4_1_pp_head_pos < hashPos && char === 'X') {
            sim4_1_pp_state = 'FIND_LEFT';
            sim4_1_pp_head_pos++;
        } else if (sim4_1_pp_head_pos === 0 && char !== 'X') {
            sim4_1_pp_state = 'FIND_LEFT';
        } else {
            sim4_1_pp_head_pos--;
        }
    } else if (sim4_1_pp_state === 'CHECK_FINISH') {
        if (char === 'X') {
            sim4_1_pp_head_pos++;
        } else if (char === ' ') {
            sim4_1_pp_state = 'ACCEPT';
        } else {
            sim4_1_pp_state = 'REJECT';
        }
    }
    
    sim4_1_pp_update_ui();
}

function sim4_1_pp_run() {
    if (sim4_1_pp_interval) return;
    document.getElementById('sim4-1-pp-btn-run').disabled = true;
    document.getElementById('sim4-1-pp-btn-step').disabled = true;
    
    sim4_1_pp_interval = setInterval(() => {
        sim4_1_pp_step();
        if (sim4_1_pp_state === 'ACCEPT' || sim4_1_pp_state === 'REJECT') {
            clearInterval(sim4_1_pp_interval);
            sim4_1_pp_interval = null;
        }
    }, 300);
}

window.sim_init_sim_wrapper_4_1_pingpong = sim4_1_pp_init;
