function initSim_3sat_subset_sum() {
    const wrapperId = 'sim-wrapper-7-11';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    let state = {
        assignment: { x1: true, x2: false, x3: true },
        animating: false
    };

    // The formula: C1 = (x1 v x2 v ~x3), C2 = (~x1 v ~x2 v x3)
    // Variables: x1, x2, x3. Clauses: C1, C2
    const target = '11133'; // Target t for [x1, x2, x3, C1, C2]

    function render() {
        // Calculate the selected rows
        const y1_sel = state.assignment.x1;
        const z1_sel = !state.assignment.x1;
        const y2_sel = state.assignment.x2;
        const z2_sel = !state.assignment.x2;
        const y3_sel = state.assignment.x3;
        const z3_sel = !state.assignment.x3;

        // C1 = x1 + x2 + ~x3. True literals in C1:
        let c1_sum = (y1_sel ? 1 : 0) + (y2_sel ? 1 : 0) + (z3_sel ? 1 : 0);
        
        // C2 = ~x1 + ~x2 + x3. True literals in C2:
        let c2_sum = (z1_sel ? 1 : 0) + (z2_sel ? 1 : 0) + (y3_sel ? 1 : 0);

        // Calculate slack variables needed to reach 3
        const g1_sel = (c1_sum === 1 || c1_sum === 2);
        const h1_sel = (c1_sum === 1);
        const g2_sel = (c2_sum === 1 || c2_sum === 2);
        const h2_sel = (c2_sum === 1);

        const isSatisfied = c1_sum > 0 && c2_sum > 0;

        wrapper.innerHTML = `
            <div class="font-sans flex flex-col gap-6 p-8 bg-gradient-to-br from-blue-50 to-sky-50 min-h-[600px] rounded-2xl shadow-inner border border-slate-200" dir="rtl">
                
                <!-- Header -->
                <div class="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-blue-200">
                    <div>
                        <h2 class="text-2xl font-black text-blue-900 mb-2">מטריצת 3SAT ל-SUBSET-SUM</h2>
                        <p class="text-blue-800">פסוקית היעד: $\\phi = (x_1 \\lor x_2 \\lor \\neg x_3) \\land (\\neg x_1 \\lor \\neg x_2 \\lor x_3)$</p>
                    </div>
                    <div class="bg-blue-100 text-blue-800 px-6 py-3 rounded-xl font-bold flex flex-col items-center justify-center border border-blue-300 shadow-inner">
                        <span class="text-xs uppercase">יעד נדרש ($t$)</span>
                        <span class="text-2xl tracking-[0.5em] font-mono">${target}</span>
                    </div>
                </div>

                <div class="flex flex-col md:flex-row gap-6 flex-1">
                    
                    <!-- Controls -->
                    <div class="w-full md:w-1/3 flex flex-col gap-4">
                        <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex-1 flex flex-col relative overflow-hidden">
                            <div class="absolute top-0 right-0 w-2 h-full bg-blue-500"></div>
                            
                            <h3 class="font-bold text-slate-800 mb-4 text-lg">קבע השמה למשתנים:</h3>
                            
                            <div class="flex flex-col gap-4 mb-6">
                                ${['x1', 'x2', 'x3'].map(x => `
                                    <div class="flex items-center justify-between p-3 rounded-lg border ${state.assignment[x] ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'}">
                                        <span class="font-bold font-mono text-lg">$${x}$</span>
                                        <div class="flex gap-2">
                                            <button class="px-4 py-1 rounded font-bold ${state.assignment[x] ? 'bg-emerald-500 text-white' : 'bg-white text-slate-400 border'} transition-all" data-action="toggle" data-var="${x}" data-val="true">T</button>
                                            <button class="px-4 py-1 rounded font-bold ${!state.assignment[x] ? 'bg-rose-500 text-white' : 'bg-white text-slate-400 border'} transition-all" data-action="toggle" data-var="${x}" data-val="false">F</button>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>

                            <div class="mt-auto p-4 rounded-xl ${isSatisfied ? 'bg-emerald-100 border border-emerald-300 text-emerald-800' : 'bg-rose-100 border border-rose-300 text-rose-800'}">
                                <h4 class="font-bold text-center mb-1">${isSatisfied ? 'הנוסחה מסופקת! ✅' : 'הנוסחה לא מסופקת! ❌'}</h4>
                                <p class="text-xs text-center">
                                    ${isSatisfied 
                                        ? 'ניתן לבחור קבוצת שורות (מספרים) שסכומה בדיוק $t$.' 
                                        : 'אי אפשר להגיע לסכום $t$ (אחת העמודות של הפסוקיות לא תגיע ל-3).'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <!-- Matrix Visualization -->
                    <div class="w-full md:w-2/3 bg-slate-900 rounded-2xl shadow-xl relative overflow-hidden flex flex-col p-6">
                        
                        <!-- Table header -->
                        <div class="flex border-b-2 border-slate-700 pb-2 mb-2 font-mono text-slate-400 font-bold text-center text-sm">
                            <div class="w-16"></div> <!-- Label -->
                            <div class="flex-1">$x_1$</div>
                            <div class="flex-1">$x_2$</div>
                            <div class="flex-1">$x_3$</div>
                            <div class="flex-1">$C_1$</div>
                            <div class="flex-1">$C_2$</div>
                            <div class="w-24 text-right">נבחר?</div>
                        </div>

                        <!-- Rows -->
                        <div class="flex-1 flex flex-col gap-1 font-mono text-lg overflow-y-auto pr-2 custom-scrollbar">
                            
                            <!-- Variables -->
                            ${renderRow('y1', [1,0,0, 1,0], y1_sel)}
                            ${renderRow('z1', [1,0,0, 0,1], z1_sel)}
                            
                            ${renderRow('y2', [0,1,0, 1,0], y2_sel)}
                            ${renderRow('z2', [0,1,0, 0,1], z2_sel)}
                            
                            ${renderRow('y3', [0,0,1, 0,1], y3_sel)}
                            ${renderRow('z3', [0,0,1, 1,0], z3_sel)}

                            <!-- Separator -->
                            <div class="h-4"></div>

                            <!-- Slacks -->
                            <div class="text-xs text-slate-500 mb-1">משתני עזר (Slack):</div>
                            ${renderRow('g1', [0,0,0, 1,0], isSatisfied ? g1_sel : false, true)}
                            ${renderRow('h1', [0,0,0, 1,0], isSatisfied ? h1_sel : false, true)}
                            ${renderRow('g2', [0,0,0, 0,1], isSatisfied ? g2_sel : false, true)}
                            ${renderRow('h2', [0,0,0, 0,1], isSatisfied ? h2_sel : false, true)}

                        </div>

                        <!-- Total sum -->
                        <div class="mt-4 pt-4 border-t-2 border-blue-500 flex font-mono text-2xl font-black text-white text-center">
                            <div class="w-16 text-slate-400 text-sm flex items-center">סה"כ:</div>
                            <div class="flex-1 ${isSatisfied ? 'text-emerald-400' : 'text-rose-400'}">1</div>
                            <div class="flex-1 ${isSatisfied ? 'text-emerald-400' : 'text-rose-400'}">1</div>
                            <div class="flex-1 ${isSatisfied ? 'text-emerald-400' : 'text-rose-400'}">1</div>
                            <div class="flex-1 ${c1_sum > 0 ? 'text-emerald-400' : 'text-rose-400'}">${isSatisfied ? '3' : c1_sum}</div>
                            <div class="flex-1 ${c2_sum > 0 ? 'text-emerald-400' : 'text-rose-400'}">${isSatisfied ? '3' : c2_sum}</div>
                            <div class="w-24"></div>
                        </div>

                    </div>
                </div>
            </div>
            <style>
                .custom-scrollbar::-webkit-scrollbar { width: 6px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255,255,255,0.05); border-radius: 4px; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 4px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.3); }
            </style>
        `;

        if (window.MathJax) {
            MathJax.typesetPromise([wrapper]);
        }
        attachEvents();
    }

    function renderRow(label, digits, isSelected, isSlack = false) {
        return `
            <div class="flex items-center text-center p-1 rounded transition-all ${isSelected ? 'bg-blue-900/40 text-blue-300' : 'text-slate-600'}">
                <div class="w-16 text-slate-500 font-bold">$${label}$</div>
                ${digits.map((d, i) => `
                    <div class="flex-1 ${d === 1 ? (isSelected ? 'text-blue-400 font-black' : 'text-slate-400') : 'opacity-20'}">${d}</div>
                `).join('')}
                <div class="w-24 text-right pr-4 text-sm font-sans flex items-center gap-2">
                    ${isSelected ? '<span class="text-emerald-400">✅</span>' : ''}
                </div>
            </div>
        `;
    }

    function attachEvents() {
        wrapper.querySelectorAll('[data-action="toggle"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const v = e.currentTarget.getAttribute('data-var');
                const val = e.currentTarget.getAttribute('data-val') === 'true';
                state.assignment[v] = val;
                render();
            });
        });
    }

    render();
}
