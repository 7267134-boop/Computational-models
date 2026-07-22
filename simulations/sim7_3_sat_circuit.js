function initSim_sim7_3_sat_circuit() {
    const wrapperId = 'sim-wrapper-7-3';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    // Formula: (x1 OR x2) AND (NOT x1 OR x3)
    let inputs = { x1: false, x2: false, x3: false };

    function calculate() {
        const notX1 = !inputs.x1;
        const or1 = inputs.x1 || inputs.x2;
        const or2 = notX1 || inputs.x3;
        const and1 = or1 && or2;
        return { notX1, or1, or2, and1 };
    }

    function toggleInput(key) {
        inputs[key] = !inputs[key];
        render();
    }

    function render() {
        const state = calculate();

        const colorTrue = 'stroke-emerald-400';
        const colorFalse = 'stroke-rose-500';
        const textTrue = 'text-emerald-500';
        const textFalse = 'text-rose-600';
        
        function getWireColor(val) { return val ? colorTrue : colorFalse; }
        function getTextColor(val) { return val ? textTrue : textFalse; }

        wrapper.innerHTML = \`
            <div class="font-sans p-6 bg-slate-50 min-h-[600px] rounded-2xl flex flex-col gap-6" dir="rtl">
                
                <div class="bg-blue-900 text-white p-6 rounded-2xl shadow-lg relative overflow-hidden shrink-0">
                    <h2 class="text-3xl font-black mb-2 text-blue-100">משפט קוק-לוין: מבעיה חישובית למעגל חשמלי (SAT)</h2>
                    <p class="text-blue-300 text-sm mb-0">משפט קוק-לוין מראה שכל חישוב של מכונת טיורינג לא-דטרמיניסטית ב-NP ניתן לתרגום לנוסחה בוליאנית (Circuit SAT). המשתמש מנסה לספק את הנוסחה $(x_1 \\lor x_2) \\land (\\neg x_1 \\lor x_3)$ על ידי שינוי הקלטים.</p>
                </div>

                <div class="flex-1 bg-slate-900 p-8 rounded-xl border border-slate-700 shadow-2xl relative overflow-hidden flex flex-col items-center justify-center">
                    
                    <div class="absolute inset-0 opacity-20 pointer-events-none" style="background-image: radial-gradient(#3b82f6 1px, transparent 1px); background-size: 20px 20px;"></div>

                    <!-- Output Status -->
                    <div class="absolute top-6 left-1/2 transform -translate-x-1/2 bg-slate-800 px-8 py-3 rounded-full border-2 \${state.and1 ? 'border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.5)]' : 'border-rose-500'} transition-all z-10 flex items-center gap-3">
                        <div class="w-4 h-4 rounded-full \${state.and1 ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}"></div>
                        <span class="font-bold text-xl \${getTextColor(state.and1)}">\${state.and1 ? 'הנוסחה סופקה (SAT)!' : 'לא מסופקת (UNSAT)'}</span>
                    </div>

                    <div class="relative w-full max-w-[800px] h-[400px] mt-12">
                        <!-- Wires SVG -->
                        <svg width="100%" height="100%" class="absolute inset-0 pointer-events-none">
                            <defs>
                                <filter id="glowTrue">
                                    <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                                    <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
                                </filter>
                            </defs>
                            
                            <!-- x1 to OR1 -->
                            <path d="M 150 100 L 350 150" fill="none" stroke-width="4" class="\${getWireColor(inputs.x1)} transition-colors duration-300" filter="\${inputs.x1 ? 'url(#glowTrue)' : ''}"/>
                            <!-- x2 to OR1 -->
                            <path d="M 150 200 L 350 150" fill="none" stroke-width="4" class="\${getWireColor(inputs.x2)} transition-colors duration-300" filter="\${inputs.x2 ? 'url(#glowTrue)' : ''}"/>
                            
                            <!-- x1 to NOT -->
                            <path d="M 150 100 L 250 50 L 350 100" fill="none" stroke-width="4" class="\${getWireColor(inputs.x1)} transition-colors duration-300" filter="\${inputs.x1 ? 'url(#glowTrue)' : ''}"/>
                            <!-- NOT to OR2 -->
                            <path d="M 430 100 L 500 200" fill="none" stroke-width="4" class="\${getWireColor(state.notX1)} transition-colors duration-300" filter="\${state.notX1 ? 'url(#glowTrue)' : ''}"/>
                            
                            <!-- x3 to OR2 -->
                            <path d="M 150 300 L 500 200" fill="none" stroke-width="4" class="\${getWireColor(inputs.x3)} transition-colors duration-300" filter="\${inputs.x3 ? 'url(#glowTrue)' : ''}"/>
                            
                            <!-- OR1 to AND -->
                            <path d="M 430 150 L 650 150" fill="none" stroke-width="4" class="\${getWireColor(state.or1)} transition-colors duration-300" filter="\${state.or1 ? 'url(#glowTrue)' : ''}"/>
                            <!-- OR2 to AND -->
                            <path d="M 580 200 L 650 150" fill="none" stroke-width="4" class="\${getWireColor(state.or2)} transition-colors duration-300" filter="\${state.or2 ? 'url(#glowTrue)' : ''}"/>
                            
                            <!-- AND to OUT -->
                            <path d="M 730 150 L 850 150" fill="none" stroke-width="6" class="\${getWireColor(state.and1)} transition-colors duration-300" filter="\${state.and1 ? 'url(#glowTrue)' : ''}"/>
                        </svg>

                        <!-- Inputs -->
                        <div class="absolute left-[50px] top-[75px] flex flex-col items-center">
                            <div class="text-white font-bold mb-2">x₁</div>
                            <button class="w-16 h-12 rounded-lg font-black text-2xl shadow-lg border-b-4 active:border-b-0 active:translate-y-1 transition-all \${inputs.x1 ? 'bg-emerald-500 border-emerald-700 text-white' : 'bg-slate-700 border-slate-900 text-slate-400'}" onclick="toggleInput('x1')">
                                \${inputs.x1 ? '1' : '0'}
                            </button>
                        </div>
                        <div class="absolute left-[50px] top-[175px] flex flex-col items-center">
                            <div class="text-white font-bold mb-2">x₂</div>
                            <button class="w-16 h-12 rounded-lg font-black text-2xl shadow-lg border-b-4 active:border-b-0 active:translate-y-1 transition-all \${inputs.x2 ? 'bg-emerald-500 border-emerald-700 text-white' : 'bg-slate-700 border-slate-900 text-slate-400'}" onclick="toggleInput('x2')">
                                \${inputs.x2 ? '1' : '0'}
                            </button>
                        </div>
                        <div class="absolute left-[50px] top-[275px] flex flex-col items-center">
                            <div class="text-white font-bold mb-2">x₃</div>
                            <button class="w-16 h-12 rounded-lg font-black text-2xl shadow-lg border-b-4 active:border-b-0 active:translate-y-1 transition-all \${inputs.x3 ? 'bg-emerald-500 border-emerald-700 text-white' : 'bg-slate-700 border-slate-900 text-slate-400'}" onclick="toggleInput('x3')">
                                \${inputs.x3 ? '1' : '0'}
                            </button>
                        </div>

                        <!-- Gates -->
                        <div class="absolute left-[350px] top-[75px] w-20 h-12 bg-purple-600 rounded flex items-center justify-center font-bold text-white shadow-[0_0_15px_rgba(147,51,234,0.5)] border-2 border-purple-400 z-10">
                            NOT
                        </div>

                        <div class="absolute left-[350px] top-[125px] w-20 h-16 bg-blue-600 rounded-r-full rounded-l border-2 border-blue-400 flex items-center justify-center font-black text-white shadow-[0_0_15px_rgba(37,99,235,0.5)] z-10">
                            OR
                        </div>
                        
                        <div class="absolute left-[500px] top-[168px] w-20 h-16 bg-blue-600 rounded-r-full rounded-l border-2 border-blue-400 flex items-center justify-center font-black text-white shadow-[0_0_15px_rgba(37,99,235,0.5)] z-10">
                            OR
                        </div>

                        <div class="absolute left-[650px] top-[125px] w-20 h-16 bg-amber-600 rounded-r-full border-2 border-amber-400 flex items-center justify-center font-black text-white shadow-[0_0_15px_rgba(217,119,6,0.5)] z-10" style="border-radius: 8px 32px 32px 8px;">
                            AND
                        </div>

                    </div>
                </div>
            </div>
        \`;

        window.toggleInput = toggleInput;

        if (window.MathJax) {
            MathJax.typesetPromise([wrapper]);
        }
    }

    render();
}
