// sim4_1_pendulum.js
// Visualizes the "Pendulum" strategy: finding the middle of a string (e.g. for palindromes or division)
// The machine reads and crosses out a character on the left, goes all the way right to cross out one there, and repeats.

let sim4_1_pen_state = "IDLE";
let sim4_1_pen_tape_arr = ['0', '0', '0', '0', '0', '0', '0', '0', ' ', ' '];
let sim4_1_pen_head_pos = 0;
let sim4_1_pen_interval = null;

function sim4_1_pen_init() {
    if (sim4_1_pen_interval) {
        clearInterval(sim4_1_pen_interval);
        sim4_1_pen_interval = null;
    }
    
    sim4_1_pen_state = "DEL_LEFT"; 
    sim4_1_pen_tape_arr = ['0', '0', '0', '0', '0', '0', '0', '0', ' ', ' '];
    sim4_1_pen_head_pos = 0;
    
    sim4_1_pen_update_ui();
    document.getElementById('sim4-1-pen-btn-run').disabled = false;
    
    // Clear SVG paths
    const svg = document.getElementById('sim4-1-pendulum-svg');
    if (svg) svg.innerHTML = '';
}

function sim4_1_pen_update_ui() {
    const tapeContainer = document.getElementById('sim4-1-pendulum-tape');
    if (!tapeContainer) return;
    
    // Render tape
    tapeContainer.innerHTML = '';
    const cellWidth = 48; // w-12 = 48px + margins. Let's use 48px + 8px gap? No gap in previous ones.
    
    sim4_1_pen_tape_arr.forEach((char, i) => {
        const cell = document.createElement('div');
        cell.className = `w-12 h-16 shrink-0 border-2 border-slate-600 flex items-center justify-center text-2xl font-bold bg-slate-800 transition-colors relative z-10`;
        
        if (char === 'X') {
            cell.classList.add('text-teal-500');
        } else if (char === 'Y') {
            cell.classList.add('text-rose-500'); // Let's use X for left cross, Y for right cross
        } else {
            cell.classList.add('text-slate-200');
        }
        
        cell.innerText = char === ' ' ? '' : char;
        
        // Add head marker if this is head pos
        if (i === sim4_1_pen_head_pos) {
            const head = document.createElement('div');
            head.className = `absolute -bottom-3 w-4 h-4 rounded-full shadow-[0_0_10px_rgba(45,212,191,0.8)] z-20 transition-all ${sim4_1_pen_state === 'ACCEPT' ? 'bg-emerald-400' : 'bg-teal-400'}`;
            cell.appendChild(head);
        }
        
        tapeContainer.appendChild(cell);
    });
}

function sim4_1_pen_draw_arc(fromPos, toPos, isTop) {
    const svg = document.getElementById('sim4-1-pendulum-svg');
    if (!svg) return;
    
    // calculate pixel positions
    const tapeContainer = document.getElementById('sim4-1-pendulum-tape');
    if (!tapeContainer) return;
    
    const cellWidth = 48;
    const totalWidth = sim4_1_pen_tape_arr.length * cellWidth;
    const startX = (svg.clientWidth / 2) - (totalWidth / 2) + (fromPos * cellWidth) + (cellWidth / 2);
    const endX = (svg.clientWidth / 2) - (totalWidth / 2) + (toPos * cellWidth) + (cellWidth / 2);
    
    // Control point for arc
    const midX = (startX + endX) / 2;
    const distance = Math.abs(endX - startX);
    const arcHeight = Math.min(distance * 0.4, 60); // Max height 60px
    const cpY = isTop ? (svg.clientHeight/2 - 30 - arcHeight) : (svg.clientHeight/2 + 30 + arcHeight);
    const startY = isTop ? (svg.clientHeight/2 - 30) : (svg.clientHeight/2 + 30);
    
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute('d', `M ${startX} ${startY} Q ${midX} ${cpY} ${endX} ${startY}`);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', isTop ? '#14b8a6' : '#f43f5e'); // teal or rose
    path.setAttribute('stroke-width', '2');
    path.setAttribute('stroke-dasharray', '5,5');
    path.classList.add('animate-pulse');
    
    svg.appendChild(path);
}

function sim4_1_pen_step() {
    if (sim4_1_pen_state === 'ACCEPT') return;
    const char = sim4_1_pen_tape_arr[sim4_1_pen_head_pos];
    let prevPos = sim4_1_pen_head_pos;
    
    if (sim4_1_pen_state === 'DEL_LEFT') {
        if (char === '0') {
            sim4_1_pen_tape_arr[sim4_1_pen_head_pos] = 'X';
            sim4_1_pen_state = 'SEEK_RIGHT';
            sim4_1_pen_head_pos++;
        } else if (char === 'X') {
            sim4_1_pen_head_pos++; // Keep going right until 0
        } else if (char === 'Y' || char === ' ') {
            sim4_1_pen_state = 'ACCEPT'; // Middle reached!
        }
    } else if (sim4_1_pen_state === 'SEEK_RIGHT') {
        if (char === '0') {
            sim4_1_pen_head_pos++;
        } else if (char === 'Y' || char === ' ') {
            // Reached right bound. The character before was the last 0.
            sim4_1_pen_state = 'DEL_RIGHT';
            sim4_1_pen_draw_arc(prevPos, sim4_1_pen_head_pos - 1, true); // draw arc from left del to right
            sim4_1_pen_head_pos--;
        }
    } else if (sim4_1_pen_state === 'DEL_RIGHT') {
        if (char === '0') {
            sim4_1_pen_tape_arr[sim4_1_pen_head_pos] = 'Y';
            sim4_1_pen_state = 'SEEK_LEFT';
            sim4_1_pen_head_pos--;
        } else if (char === 'X') {
            sim4_1_pen_state = 'ACCEPT';
        }
    } else if (sim4_1_pen_state === 'SEEK_LEFT') {
        if (char === '0') {
            sim4_1_pen_head_pos--;
        } else if (char === 'X') {
            // Reached left bound
            sim4_1_pen_state = 'DEL_LEFT';
            sim4_1_pen_draw_arc(prevPos, sim4_1_pen_head_pos + 1, false); // draw arc from right del to left
            sim4_1_pen_head_pos++;
        }
    }
    
    sim4_1_pen_update_ui();
}

function sim4_1_pen_run() {
    if (sim4_1_pen_interval) return;
    document.getElementById('sim4-1-pen-btn-run').disabled = true;
    
    sim4_1_pen_interval = setInterval(() => {
        sim4_1_pen_step();
        if (sim4_1_pen_state === 'ACCEPT') {
            clearInterval(sim4_1_pen_interval);
            sim4_1_pen_interval = null;
        }
    }, 250); // Faster for pendulum effect
}

window.sim_init_sim_wrapper_4_1_pendulum = sim4_1_pen_init;
