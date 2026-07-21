// sim4_3_code_printer.js
// Visualizes an Enumerator generating strings and a TM matching them.

let sim4_3_print_interval = null;
let sim4_3_print_counter = 0;
let sim4_3_target_str = "";

function sim4_3_print_init() {
    if (sim4_3_print_interval) {
        clearInterval(sim4_3_print_interval);
        sim4_3_print_interval = null;
    }
    
    sim4_3_print_counter = 0;
    
    // Generate random target (e.g. 5-7 chars of 0 and 1)
    const len = Math.floor(Math.random() * 3) + 4;
    sim4_3_target_str = "";
    for (let i = 0; i < len; i++) {
        sim4_3_target_str += Math.random() > 0.5 ? '1' : '0';
    }
    
    document.getElementById('sim4-3-printer-target').innerText = sim4_3_target_str;
    document.getElementById('sim4-3-printer-current').innerText = "-";
    document.getElementById('sim4-3-printer-output').innerHTML = '';
    
    const status = document.getElementById('sim4-3-printer-status');
    status.innerText = "ממתין להתאמה...";
    status.className = "w-full text-center font-bold py-2 rounded-lg bg-slate-700 text-slate-400";
    
    document.getElementById('sim4-3-btn-print').disabled = false;
}

// Generate binary string for integer (lexicographical order: e, 0, 1, 00, 01, 10, 11...)
function getLexicographicalString(n) {
    if (n === 0) return "ε";
    // This is basically binary representation without the leading 1
    // Offset n by 1 so 1->0, 2->1, 3->00, 4->01, 5->10, 6->11
    let bin = (n + 1).toString(2);
    return bin.substring(1);
}

function sim4_3_print_run() {
    if (sim4_3_print_interval) return;
    document.getElementById('sim4-3-btn-print').disabled = true;
    
    const outputContainer = document.getElementById('sim4-3-printer-output');
    const currentDisplay = document.getElementById('sim4-3-printer-current');
    const status = document.getElementById('sim4-3-printer-status');
    
    sim4_3_print_interval = setInterval(() => {
        const str = getLexicographicalString(sim4_3_print_counter);
        
        // Add to output
        const line = document.createElement('div');
        line.innerText = `> הדפס: ${str}`;
        outputContainer.appendChild(line);
        outputContainer.scrollTop = outputContainer.scrollHeight;
        
        // Update matcher
        currentDisplay.innerText = str;
        
        if (str === sim4_3_target_str) {
            clearInterval(sim4_3_print_interval);
            sim4_3_print_interval = null;
            
            status.innerText = "נמצאה התאמה! המכונה מקבלת.";
            status.className = "w-full text-center font-bold py-2 rounded-lg bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.5)]";
            currentDisplay.className = "bg-slate-900 px-4 py-2 rounded-lg border border-emerald-500 font-mono text-emerald-400 text-lg mb-4";
        } else {
            sim4_3_print_counter++;
            // Failsafe so it doesn't run forever if somehow missed
            if (sim4_3_print_counter > 500) {
                clearInterval(sim4_3_print_interval);
                sim4_3_print_interval = null;
            }
        }
    }, 150); // Fast printing
}

window.sim_init_sim_wrapper_4_3_printer = sim4_3_print_init;
