// sim4_3_ram_vs_tm.js
// Compares O(1) RAM access with O(n) TM tape access.

let sim4_3_ram_target = 0;
let sim4_3_tm_head_pos = 0;
let sim4_3_interval = null;

function sim4_3_ram_init() {
    if (sim4_3_interval) {
        clearInterval(sim4_3_interval);
        sim4_3_interval = null;
    }
    
    sim4_3_ram_target = 0;
    sim4_3_tm_head_pos = 0;
    
    document.getElementById('sim4-3-btn-ram').disabled = false;
    
    // Generate cells
    const ramCells = document.getElementById('sim4-3-ram-cells');
    const tmCells = document.getElementById('sim4-3-tm-cells');
    if (!ramCells || !tmCells) return;
    
    ramCells.innerHTML = '';
    tmCells.innerHTML = '';
    
    for (let i = 0; i < 15; i++) {
        const val = Math.floor(Math.random() * 99);
        
        const rCell = document.createElement('div');
        rCell.className = "flex-1 text-center border-l border-slate-600 last:border-0";
        rCell.innerText = val;
        ramCells.appendChild(rCell);
        
        const tCell = document.createElement('div');
        tCell.className = "flex-1 text-center border-l border-slate-600 last:border-0";
        tCell.innerText = val;
        tmCells.appendChild(tCell);
    }
    
    sim4_3_ram_update_ui();
}

function sim4_3_ram_update_ui() {
    const ramPointer = document.getElementById('sim4-3-ram-pointer');
    const tmHead = document.getElementById('sim4-3-tm-head');
    const container = document.getElementById('sim4-3-ram-cells'); // same width as TM
    
    if (!ramPointer || !tmHead || !container) return;
    
    const cellWidth = container.offsetWidth / 15;
    
    // Position RAM pointer
    ramPointer.style.width = `${cellWidth}px`;
    ramPointer.style.left = `${16 + (sim4_3_ram_target * cellWidth)}px`; // 16px is the px-4 padding
    
    // Position TM head
    tmHead.style.left = `${16 + (sim4_3_tm_head_pos * cellWidth) + (cellWidth/2) - 20}px`; // 20px is half width of head
}

function sim4_3_ram_go() {
    if (sim4_3_interval) return;
    
    document.getElementById('sim4-3-btn-ram').disabled = true;
    
    // Pick random target far away
    let newTarget = Math.floor(Math.random() * 10) + 5; // 5 to 14
    if (newTarget === sim4_3_ram_target) newTarget = 14;
    
    sim4_3_ram_target = newTarget;
    sim4_3_ram_update_ui(); // RAM jumps immediately! O(1)
    
    // TM crawls O(n)
    sim4_3_interval = setInterval(() => {
        if (sim4_3_tm_head_pos < sim4_3_ram_target) {
            sim4_3_tm_head_pos++;
        } else if (sim4_3_tm_head_pos > sim4_3_ram_target) {
            sim4_3_tm_head_pos--;
        } else {
            clearInterval(sim4_3_interval);
            sim4_3_interval = null;
            document.getElementById('sim4-3-btn-ram').disabled = false;
        }
        sim4_3_ram_update_ui();
    }, 200);
}

window.sim_init_sim_wrapper_4_3_ram = sim4_3_ram_init;
