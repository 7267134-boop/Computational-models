// sim4_1_config_decoder.js
// Visualizes how a configuration string (e.g. 101q_2 001) translates to physical tape and head state.

function sim4_1_config_init() {
    sim4_1_config_decode();
}

function sim4_1_config_decode() {
    const inputEl = document.getElementById('sim4-1-config-input');
    const tapeContainer = document.getElementById('sim4-1-config-tape');
    const stateBadge = document.getElementById('sim4-1-config-state');

    if (!inputEl || !tapeContainer || !stateBadge) return;

    const rawStr = inputEl.value.trim();
    // Match state pattern like q_accept, q_reject, q_0, q123, q_2, q0, etc.
    const stateMatch = rawStr.match(/(q_[a-zA-Z0-9_]+|q[a-zA-Z0-9_]*)/);

    if (!stateMatch) {
        stateBadge.innerText = "שגיאה: לא נמצא מצב (q_...)";
        stateBadge.className = "absolute top-4 left-6 bg-rose-500/20 text-rose-300 px-4 py-1 rounded-lg border border-rose-500/50 font-bold tracking-wider";
        return;
    }

    const stateName = stateMatch[1];
    const splitIndex = rawStr.indexOf(stateName);
    const leftTape = rawStr.substring(0, splitIndex).replace(/\s+/g, '');
    const rightTape = rawStr.substring(splitIndex + stateName.length).replace(/\s+/g, '');

    stateBadge.innerText = `מצב: ${stateName}`;
    stateBadge.className = "absolute top-4 left-6 bg-indigo-500/20 text-indigo-300 px-4 py-1 rounded-lg border border-indigo-500/50 font-bold tracking-wider";

    let leftArr = leftTape ? leftTape.split('') : [];
    let rightArr = rightTape ? rightTape.split('') : [];
    if (rightArr.length === 0) {
        rightArr = [' ']; // blank if head is at empty position
    }

    const tapeArr = [...leftArr, ...rightArr];
    const headPos = leftArr.length;

    tapeContainer.innerHTML = '';

    // Add padding blanks
    const displayArr = [' ', ' ', ...tapeArr, ' ', ' '];
    const displayHeadPos = headPos + 2;

    displayArr.forEach((char, i) => {
        const cell = document.createElement('div');
        cell.className = `w-12 h-16 shrink-0 border-2 border-slate-600 flex items-center justify-center text-2xl font-bold bg-slate-800 text-slate-200 relative`;
        cell.innerText = char === ' ' ? '' : char;

        if (i === displayHeadPos) {
            const head = document.createElement('div');
            head.className = `absolute -bottom-6 w-full flex flex-col items-center justify-center animate-bounce`;

            const pointer = document.createElement('div');
            pointer.className = "w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-b-[12px] border-b-yellow-400 mb-1";

            const badge = document.createElement('div');
            badge.className = "bg-yellow-400 text-yellow-900 text-[10px] font-black px-2 py-0.5 rounded-full shadow-[0_0_10px_rgba(250,204,21,0.5)]";
            badge.innerText = stateName;

            head.appendChild(pointer);
            head.appendChild(badge);
            cell.appendChild(head);

            cell.classList.replace('border-slate-600', 'border-yellow-400');
            cell.classList.replace('bg-slate-800', 'bg-slate-700');
        }

        tapeContainer.appendChild(cell);
    });

    // Add visual feedback to show responsiveness
    tapeContainer.classList.remove('opacity-50', 'scale-95');
    void tapeContainer.offsetWidth; // trigger reflow
    tapeContainer.classList.add('transition-all', 'duration-300');
    tapeContainer.classList.add('scale-105');
    setTimeout(() => {
        tapeContainer.classList.remove('scale-105');
    }, 200);
}

// Global window assignment
window.sim4_1_config_init = sim4_1_config_init;
window.sim4_1_config_decode = sim4_1_config_decode;

// Add event listener to input
document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('sim4-1-config-input');
    if (input) {
        input.addEventListener('input', () => {
            sim4_1_config_decode();
        });
        input.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') {
                sim4_1_config_decode();
            }
        });
    }
    sim4_1_config_decode();
});

window.sim_init_sim_wrapper_4_1_config = sim4_1_config_init;
