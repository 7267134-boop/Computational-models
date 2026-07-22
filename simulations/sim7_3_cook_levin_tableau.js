function initSim7_3() {
    const wrapperId = 'sim-wrapper-7-3';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    let state = {
        grid: [
            ['#', 'q0', '0', '0', '#'],
            ['#', '1', 'q1', '0', '#'],
            ['#', '1', '1', 'qA', '#'],
            ['#', '1', '1', 'qA', '#']
        ],
        // The transition function: delta(q0, 0) = (q1, 1, R)
        // delta(q1, 0) = (qA, 1, R)
        // delta(qA, any) = (qA, any, R/L/S)
        windowPos: { r: 0, c: 1 }, // top-left of the 2x3 window
        errorCell: null // {r, c} if the user tampered with it
    };

    function checkWindowValid(r, c) {
        // A simple hardcoded check for the specific cells in our tiny TM
        // Valid 2x3 windows must obey the transition rule.
        let topRow = state.grid[r].slice(c, c+3);
        let botRow = state.grid[r+1].slice(c, c+3);
        
        // If head is not in top row (no state symbol starts with q), then bottom row must be exactly identical
        let headInTop = topRow.some(s => s.startsWith('q'));
        if (!headInTop) {
            return topRow[0] === botRow[0] && topRow[1] === botRow[1] && topRow[2] === botRow[2];
        }

        // Hardcoded logic for our specific trace
        if (r === 0 && c === 0) return topRow.join('') === '#q00' && botRow.join('') === '#1q1';
        if (r === 0 && c === 1) return topRow.join('') === 'q000' && botRow.join('') === '1q10';
        if (r === 0 && c === 2) return topRow.join('') === '00#' && botRow.join('') === 'q10#';
        
        if (r === 1 && c === 0) return topRow.join('') === '#1q1' && botRow.join('') === '#11';
        if (r === 1 && c === 1) return topRow.join('') === '1q10' && botRow.join('') === '11qA';
        if (r === 1 && c === 2) return topRow.join('') === 'q10#' && botRow.join('') === '1qA#';

        if (r === 2 && c === 0) return topRow.join('') === '#11' && botRow.join('') === '#11';
        if (r === 2 && c === 1) return topRow.join('') === '11qA' && botRow.join('') === '11qA';
        if (r === 2 && c === 2) return topRow.join('') === '1qA#' && botRow.join('') === '1qA#';

        return false;
    }

    function render() {
        wrapper.innerHTML = `
            <div class="font-sans flex flex-col gap-6 p-6 bg-slate-50 min-h-[600px] rounded-2xl" dir="rtl">
                <div class="text-center">
                    <h2 class="text-3xl font-black text-slate-800 mb-2">משפט קוק-לוין: בדיקת גאדג'ט 2x3</h2>
                    <p class="text-slate-600">גרור/לחץ כדי למקם את חלון הבדיקה על טבלת ההיסטוריה (Tableau). נסה ללחוץ על תא בתוך החלון כדי לזייף את החישוב ולראות כיצד הלוגיקה נשברת.</p>
                </div>

                <div class="flex flex-col md:flex-row gap-6 h-[450px]">
                    <!-- Tableau Side -->
                    <div class="w-full md:w-1/2 flex flex-col gap-4">
                        <div class="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex-1 flex flex-col items-center justify-center">
                            <h3 class="font-bold text-slate-800 mb-4 text-lg">טבלת היסטוריית החישוב (Tableau)</h3>
                            
                            <div class="grid grid-cols-5 gap-1 bg-slate-200 p-2 rounded-lg relative" id="tableau-grid">
                                ${state.grid.map((row, r) => row.map((cell, c) => `
                                    <div class="w-12 h-12 flex items-center justify-center font-mono font-bold text-lg bg-white border border-slate-300 rounded cursor-pointer hover:bg-indigo-50 relative ${state.errorCell && state.errorCell.r===r && state.errorCell.c===c ? 'text-rose-600 border-rose-500' : 'text-slate-700'}"
                                         data-r="${r}" data-c="${c}">
                                        ${cell}
                                    </div>
                                `).join('')).join('')}
                                
                                <!-- 2x3 Window Highlight -->
                                <div class="absolute border-4 border-indigo-500 rounded-lg pointer-events-none transition-all duration-300 shadow-[0_0_15px_rgba(99,102,241,0.5)] z-10"
                                     style="width: calc(3 * 3rem + 3 * 0.25rem + 0.125rem); height: calc(2 * 3rem + 2 * 0.25rem + 0.125rem);
                                            left: auto; right: calc(${state.windowPos.c} * 3rem + ${state.windowPos.c} * 0.25rem + 0.5rem);
                                            top: calc(${state.windowPos.r} * 3rem + ${state.windowPos.r} * 0.25rem + 0.5rem);">
                                </div>
                            </div>
                            
                            <p class="text-sm text-slate-500 mt-4 text-center">
                                כל שורה מייצגת קונפיגורציה בזמן נתון.<br>לחץ על תא כדי להציב עליו את הפינה הימנית-עליונה של חלון הבדיקה.
                            </p>
                        </div>
                    </div>

                    <!-- Gadget Inspector Side -->
                    <div class="w-full md:w-1/2 bg-slate-800 p-6 rounded-2xl shadow-inner relative flex flex-col text-white">
                        <h3 class="font-bold text-indigo-300 mb-6 text-xl border-b border-slate-700 pb-2">זכוכית מגדלת - בדיקת חוקיות מעבר</h3>
                        
                        <div class="flex flex-col items-center justify-center gap-6 flex-1">
                            
                            <!-- The 2x3 extracted grid -->
                            <div class="bg-slate-900 p-4 rounded-xl border border-slate-700 shadow-lg">
                                <div class="grid grid-cols-3 gap-2" dir="ltr">
                                    ${[0,1,2].map(dc => {
                                        let c = state.windowPos.c + dc; let r = state.windowPos.r;
                                        return `<div class="w-14 h-14 bg-slate-800 border border-slate-600 rounded flex flex-col items-center justify-center font-mono font-bold text-xl cursor-pointer hover:bg-slate-700 transition-colors" data-tamper-r="${r}" data-tamper-c="${c}">
                                            ${state.grid[r][c]}
                                            <span class="text-[0.5rem] text-slate-500 absolute -mt-10 opacity-50">(${r},${c})</span>
                                        </div>`;
                                    }).join('')}
                                    ${[0,1,2].map(dc => {
                                        let c = state.windowPos.c + dc; let r = state.windowPos.r + 1;
                                        let isErr = state.errorCell && state.errorCell.r===r && state.errorCell.c===c;
                                        return `<div class="w-14 h-14 bg-slate-800 border ${isErr ? 'border-rose-500 bg-rose-900/30' : 'border-slate-600'} rounded flex flex-col items-center justify-center font-mono font-bold text-xl cursor-pointer hover:bg-slate-700 transition-colors ${isErr ? 'text-rose-400' : ''}" data-tamper-r="${r}" data-tamper-c="${c}">
                                            ${state.grid[r][c]}
                                            <span class="text-[0.5rem] text-slate-500 absolute -mt-10 opacity-50">(${r},${c})</span>
                                        </div>`;
                                    }).join('')}
                                </div>
                                <div class="text-center mt-2 text-xs text-slate-400">לחץ על תא כדי לזייף את הערך שבו</div>
                            </div>

                            <!-- Boolean Logic Translation -->
                            <div class="bg-slate-700 p-4 rounded-xl w-full border border-slate-600 relative overflow-hidden">
                                ${checkWindowValid(state.windowPos.r, state.windowPos.c) ? `
                                    <div class="absolute inset-0 bg-emerald-500/10 z-0 pointer-events-none"></div>
                                    <h4 class="text-emerald-400 font-bold mb-2 relative z-10">✅ חלון תקין</h4>
                                    <div class="font-mono text-xs text-emerald-200 opacity-80 relative z-10 leading-relaxed">
                                        (X_i,j,${state.grid[state.windowPos.r][state.windowPos.c]} ∧ X_i,j+1,${state.grid[state.windowPos.r][state.windowPos.c+1]} ∧ X_i,j+2,${state.grid[state.windowPos.r][state.windowPos.c+2]})<br>
                                        &nbsp;⟹<br>
                                        (X_i+1,j,${state.grid[state.windowPos.r+1][state.windowPos.c]} ∧ X_i+1,j+1,${state.grid[state.windowPos.r+1][state.windowPos.c+1]} ∧ X_i+1,j+2,${state.grid[state.windowPos.r+1][state.windowPos.c+2]})<br>
                                        <br>
                                        <span class="font-bold text-emerald-300">הפסוקית מוחזרת כ-TRUE. התאים בשורה התחתונה נובעים באופן חוקי משורת המקור (או שהם פשוט העתקה כי הראש איננו).</span>
                                    </div>
                                ` : `
                                    <div class="absolute inset-0 bg-rose-500/10 z-0 pointer-events-none animate-pulse"></div>
                                    <h4 class="text-rose-400 font-bold mb-2 relative z-10">❌ חלון שגוי (סתירה)</h4>
                                    <div class="font-mono text-xs text-rose-200 opacity-80 relative z-10 leading-relaxed">
                                        (X_i,j,${state.grid[state.windowPos.r][state.windowPos.c]} ∧ X_i,j+1,${state.grid[state.windowPos.r][state.windowPos.c+1]} ∧ X_i,j+2,${state.grid[state.windowPos.r][state.windowPos.c+2]})<br>
                                        &nbsp;⟹<br>
                                        <span class="line-through opacity-50">(X_i+1,j,${state.grid[state.windowPos.r+1][state.windowPos.c]} ∧ X_i+1,j+1,${state.grid[state.windowPos.r+1][state.windowPos.c+1]} ∧ X_i+1,j+2,${state.grid[state.windowPos.r+1][state.windowPos.c+2]})</span><br>
                                        <br>
                                        <span class="font-bold text-rose-300">הפסוקית מוחזרת כ-FALSE (0). לא קיים כלל מעבר $\\delta$ המאפשר מעבר משלשה זו לשלשה התחתונה. לכן הנוסחה כולה, שמכילה AND על כל החלונות, תחזיר 0.</span>
                                    </div>
                                `}
                            </div>
                            
                            ${state.errorCell ? `
                                <button class="px-4 py-2 bg-slate-600 text-white rounded hover:bg-slate-500 transition" data-action="fix">תקן זיוף</button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;

        if (window.MathJax) {
            MathJax.typesetPromise([wrapper]);
        }
        attachEvents();
    }

    function attachEvents() {
        wrapper.querySelectorAll('[data-r]').forEach(cell => {
            cell.addEventListener('click', (e) => {
                let r = parseInt(e.target.getAttribute('data-r'));
                let c = parseInt(e.target.getAttribute('data-c'));
                
                // Ensure window doesn't go out of bounds
                if (r > state.grid.length - 2) r = state.grid.length - 2;
                if (c > state.grid[0].length - 3) c = state.grid[0].length - 3;
                
                state.windowPos = {r, c};
                render();
            });
        });

        wrapper.querySelectorAll('[data-tamper-r]').forEach(cell => {
            cell.addEventListener('click', (e) => {
                let r = parseInt(e.currentTarget.getAttribute('data-tamper-r'));
                let c = parseInt(e.currentTarget.getAttribute('data-tamper-c'));
                
                // Toggle error cell logic
                if (state.errorCell && state.errorCell.r === r && state.errorCell.c === c) {
                    fixError();
                } else {
                    fixError(); // Fix previous if any
                    // Tamper by changing character to 'X'
                    state.originalChar = state.grid[r][c];
                    state.grid[r][c] = 'X';
                    state.errorCell = {r, c};
                    render();
                }
            });
        });

        wrapper.querySelector('[data-action="fix"]')?.addEventListener('click', fixError);
    }

    function fixError() {
        if (state.errorCell) {
            state.grid[state.errorCell.r][state.errorCell.c] = state.originalChar;
            state.errorCell = null;
            render();
        }
    }

    render();
}
