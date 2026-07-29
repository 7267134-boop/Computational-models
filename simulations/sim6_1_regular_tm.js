function initSim_sim6_1_regular_tm() {
    const wrapperId = 'sim-wrapper-6-1-3';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    let state = {
        mAcceptsW: true,
        currentInputX: '0011',
        history: [],
        animating: false,
        activeStep: 0,
        result: null
    };

    const inputs = [
        { label: 'מילה תקינה $0^n1^n$', val: '000111', is0n1n: true },
        { label: 'מילה ריקה', val: '', is0n1n: true },
        { label: 'מילה מעורבת', val: '0101', is0n1n: false },
        { label: 'רצף אפסים', val: '0000', is0n1n: false }
    ];

    function render() {
        wrapper.innerHTML = `
            <div class="font-sans flex flex-col gap-6 p-8 bg-gradient-to-br from-indigo-50 to-slate-100 min-h-[600px] rounded-2xl shadow-inner border border-slate-200" dir="rtl">
                
                <div class="flex flex-col md:flex-row gap-6">
                    <!-- Control Panel -->
                    <div class="w-full md:w-1/3 flex flex-col gap-4">
                        <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 relative overflow-hidden">
                            <div class="absolute top-0 right-0 w-2 h-full bg-indigo-500"></div>
                            <h3 class="text-xl font-black text-slate-800 mb-4 flex items-center gap-2">
                                <span class="text-2xl">⚙️</span> הגדרות המערכת
                            </h3>
                            
                            <div class="mb-6">
                                <label class="block text-sm font-bold text-slate-700 mb-2">1. מה מצבה של $M$ על $w$?</label>
                                <div class="flex gap-2">
                                    <button class="flex-1 py-2 px-3 rounded-xl border-2 transition-all font-bold ${state.mAcceptsW ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-500 hover:border-slate-300'}" data-action="set-m" data-val="true" ${state.animating ? 'disabled' : ''}>
                                        $M$ מקבלת את $w$
                                    </button>
                                    <button class="flex-1 py-2 px-3 rounded-xl border-2 transition-all font-bold ${!state.mAcceptsW ? 'border-rose-500 bg-rose-50 text-rose-700' : 'border-slate-200 text-slate-500 hover:border-slate-300'}" data-action="set-m" data-val="false" ${state.animating ? 'disabled' : ''}>
                                        $M$ לא מקבלת
                                    </button>
                                </div>
                                <p class="text-xs text-slate-500 mt-2">הנחה זו תשפיע על ההתנהגות של המכונה המותנית שלנו.</p>
                            </div>

                            <div>
                                <label class="block text-sm font-bold text-slate-700 mb-2">2. הזן קלט $x$ למכונה $M'$:</label>
                                <div class="grid grid-cols-2 gap-2 mb-3">
                                    ${inputs.map(inp => `
                                        <button class="py-2 px-2 text-xs font-bold rounded-lg border transition-all ${state.currentInputX === inp.val ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}" data-action="set-x" data-val="${inp.val}" ${state.animating ? 'disabled' : ''}>
                                            ${inp.label} <span class="font-mono bg-white/20 px-1 rounded">${inp.val === '' ? 'ε' : inp.val}</span>
                                        </button>
                                    `).join('')}
                                </div>
                            </div>
                            
                            <button class="w-full py-4 mt-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-lg rounded-xl shadow-lg shadow-indigo-200 transition-transform transform hover:-translate-y-1" data-action="run" ${state.animating ? 'disabled' : ''}>
                                הפעל את $M'$
                            </button>
                        </div>

                        <!-- Language Result Panel -->
                        <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                            <h4 class="font-bold text-slate-800 mb-2">מסקנת השפה: $L(M')$</h4>
                            <div class="p-4 rounded-xl font-bold text-center transition-all ${state.mAcceptsW ? 'bg-blue-50 border border-blue-200 text-blue-800' : 'bg-amber-50 border border-amber-200 text-amber-800'}">
                                ${state.mAcceptsW ? '$\\Sigma^*$ (רגולרית)' : '$\\{0^n1^n\\}$ (לא רגולרית)'}
                            </div>
                            <p class="text-xs text-slate-600 mt-2 text-center">
                                ${state.mAcceptsW ? 'מכיוון ש-$M$ מקבלת, כל קלט שאינו $0^n1^n$ יתקבל גם הוא.' : 'מכיוון ש-$M$ דוחה, רק המילים שעוקפות את הבדיקה (כלומר $0^n1^n$) יתקבלו.'}
                            </p>
                        </div>
                    </div>

                    <!-- Visualization Panel -->
                    <div class="w-full md:w-2/3 flex flex-col gap-4">
                        <div class="bg-slate-900 text-white p-8 rounded-2xl shadow-xl relative overflow-hidden flex-1 flex flex-col min-h-[400px]">
                            <!-- Grid background -->
                            <div class="absolute inset-0" style="background-image: linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px); background-size: 20px 20px;"></div>
                            
                            <h2 class="text-2xl font-black mb-6 relative z-10 text-indigo-300">אנימציית ריצה של $M'$</h2>
                            
                            <!-- Flowchart -->
                            <div class="relative z-10 flex-1 flex flex-col items-center justify-center gap-6">
                                
                                <!-- Input node -->
                                <div class="flex items-center gap-4 transition-opacity ${state.activeStep >= 0 ? 'opacity-100' : 'opacity-30'}">
                                    <div class="bg-slate-800 border-2 border-slate-600 px-6 py-3 rounded-full font-mono text-xl shadow-lg">
                                        קלט $x$: <span class="text-indigo-400 font-bold">${state.currentInputX === '' ? 'ε' : state.currentInputX}</span>
                                    </div>
                                </div>
                                
                                <div class="w-0.5 h-8 bg-slate-600 transition-all ${state.activeStep >= 1 ? 'bg-indigo-500 shadow-[0_0_10px_#6366f1]' : ''}"></div>

                                <!-- Condition 1 -->
                                <div class="bg-slate-800 border-2 ${state.activeStep === 1 ? 'border-indigo-500 shadow-[0_0_20px_#6366f1] scale-110' : 'border-slate-600'} transition-all px-8 py-4 rounded-xl flex flex-col items-center shadow-lg">
                                    <span class="text-sm text-slate-400 mb-1">בדיקה מוקדמת</span>
                                    <span class="font-bold text-lg">האם $x \\in 0^n1^n$?</span>
                                </div>

                                <div class="flex w-full max-w-md justify-between px-10 relative">
                                    <div class="w-1/2 h-8 border-r-2 border-t-2 rounded-tr-xl absolute right-1/2 top-0 ${state.activeStep >= 2 && inputs.find(i => i.val === state.currentInputX).is0n1n ? 'border-emerald-500 shadow-[0_0_10px_#10b981]' : 'border-slate-600'} transition-all"></div>
                                    <div class="w-1/2 h-8 border-l-2 border-t-2 rounded-tl-xl absolute left-1/2 top-0 ${state.activeStep >= 2 && !inputs.find(i => i.val === state.currentInputX).is0n1n ? 'border-amber-500 shadow-[0_0_10px_#f59e0b]' : 'border-slate-600'} transition-all"></div>
                                    
                                    <div class="pt-10 w-full flex justify-between z-10 relative text-sm font-bold">
                                        <span class="${state.activeStep >= 2 && inputs.find(i => i.val === state.currentInputX).is0n1n ? 'text-emerald-400' : 'text-slate-500'} bg-slate-900 px-2">כן (עוקף)</span>
                                        <span class="${state.activeStep >= 2 && !inputs.find(i => i.val === state.currentInputX).is0n1n ? 'text-amber-400' : 'text-slate-500'} bg-slate-900 px-2">לא (ממשיך)</span>
                                    </div>
                                </div>

                                <div class="flex w-full justify-between items-start mt-2">
                                    <!-- Accept Path -->
                                    <div class="flex-1 flex justify-center">
                                        <div class="bg-emerald-900/50 border-2 ${state.result === 'accept_early' || (state.result === 'accept_m') ? 'border-emerald-500 shadow-[0_0_20px_#10b981] scale-110' : 'border-slate-700 opacity-40'} transition-all px-6 py-4 rounded-xl flex flex-col items-center gap-2">
                                            <span class="text-2xl">✅</span>
                                            <span class="font-bold text-emerald-300">קבל</span>
                                        </div>
                                    </div>
                                    
                                    <!-- M Run Path -->
                                    <div class="flex-1 flex justify-center">
                                        <div class="bg-amber-900/50 border-2 ${state.activeStep === 2 && !inputs.find(i => i.val === state.currentInputX).is0n1n ? 'border-amber-500 shadow-[0_0_20px_#f59e0b] scale-110' : 'border-slate-700 opacity-40'} transition-all px-6 py-4 rounded-xl flex flex-col items-center relative">
                                            <span class="text-xs text-amber-200 mb-1">קופסה שחורה</span>
                                            <span class="font-bold text-amber-400">הרץ את $M$ על $w$</span>
                                            
                                            ${state.activeStep >= 3 && !inputs.find(i => i.val === state.currentInputX).is0n1n ? `
                                                <div class="mt-4 flex flex-col items-center animate-fade-in-up">
                                                    <div class="w-0.5 h-6 bg-slate-500 mb-2"></div>
                                                    <div class="bg-${state.mAcceptsW ? 'emerald' : 'rose'}-900/80 border border-${state.mAcceptsW ? 'emerald' : 'rose'}-500 px-4 py-2 rounded-lg text-sm font-bold text-${state.mAcceptsW ? 'emerald' : 'rose'}-300 flex items-center gap-2 shadow-lg z-20">
                                                        <span>${state.mAcceptsW ? '✅' : '❌'}</span>
                                                        <span>$M$ ${state.mAcceptsW ? 'מקבלת' : 'לא מקבלת'}</span>
                                                    </div>
                                                </div>
                                            ` : ''}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <style>
                @keyframes fadeInUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-in-up { animation: fadeInUp 0.4s ease-out forwards; }
            </style>
        `;

        if (window.MathJax) {
            MathJax.typesetPromise([wrapper]);
        }
        attachEvents();
    }

    function attachEvents() {
        wrapper.querySelectorAll('[data-action="set-m"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (state.animating) return;
                state.mAcceptsW = e.currentTarget.getAttribute('data-val') === 'true';
                state.activeStep = 0;
                state.result = null;
                render();
            });
        });

        wrapper.querySelectorAll('[data-action="set-x"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (state.animating) return;
                state.currentInputX = e.currentTarget.getAttribute('data-val');
                state.activeStep = 0;
                state.result = null;
                render();
            });
        });

        wrapper.querySelector('[data-action="run"]').addEventListener('click', () => {
            if (state.animating) return;
            state.animating = true;
            state.activeStep = 1;
            state.result = null;
            render();

            setTimeout(() => {
                state.activeStep = 2;
                const is0n1n = inputs.find(i => i.val === state.currentInputX).is0n1n;
                if (is0n1n) {
                    state.result = 'accept_early';
                    state.animating = false;
                    render();
                } else {
                    render();
                    setTimeout(() => {
                        state.activeStep = 3;
                        if (state.mAcceptsW) {
                            state.result = 'accept_m';
                        } else {
                            state.result = 'reject_m';
                        }
                        state.animating = false;
                        render();
                    }, 1000);
                }
            }, 1000);
        });
    }

    render();
}
