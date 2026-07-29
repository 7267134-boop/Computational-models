function initSim_sim6_1_eq_tm() {
    const wrapperId = 'sim-wrapper-6-1-4';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    let state = {
        mIsEmpty: true,
        currentInputX: '101',
        animating: false,
        activeStep: 0,
        result: null
    };

    function render() {
        wrapper.innerHTML = `
            <div class="font-sans flex flex-col gap-6 p-8 bg-gradient-to-br from-blue-50 to-indigo-50 min-h-[600px] rounded-2xl shadow-inner border border-slate-200" dir="rtl">
                
                <div class="flex flex-col md:flex-row gap-6">
                    <!-- Control Panel -->
                    <div class="w-full md:w-1/3 flex flex-col gap-4">
                        <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 relative overflow-hidden">
                            <div class="absolute top-0 right-0 w-2 h-full bg-blue-500"></div>
                            <h3 class="text-xl font-black text-slate-800 mb-4 flex items-center gap-2">
                                <span class="text-2xl">⚙️</span> פונקציית הרדוקציה $f(M)$
                            </h3>
                            
                            <p class="text-sm text-slate-600 mb-4">פונקציית הרדוקציה מייצרת אוטומטית שתי מכונות חדשות מתוך $M$, ומוסרת אותן לבדיקת שקילות.</p>

                            <div class="mb-6">
                                <label class="block text-sm font-bold text-slate-700 mb-2">נניח כי השפה של $M$ המקורית היא:</label>
                                <div class="flex gap-2">
                                    <button class="flex-1 py-2 px-3 rounded-xl border-2 transition-all font-bold ${state.mIsEmpty ? 'border-amber-500 bg-amber-50 text-amber-700' : 'border-slate-200 text-slate-500 hover:border-slate-300'}" data-action="set-m" data-val="true" ${state.animating ? 'disabled' : ''}>
                                        שפה ריקה ($\\emptyset$)
                                    </button>
                                    <button class="flex-1 py-2 px-3 rounded-xl border-2 transition-all font-bold ${!state.mIsEmpty ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-500 hover:border-slate-300'}" data-action="set-m" data-val="false" ${state.animating ? 'disabled' : ''}>
                                        שפה שאינה ריקה
                                    </button>
                                </div>
                            </div>

                            <button class="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-black text-lg rounded-xl shadow-lg shadow-blue-200 transition-transform transform hover:-translate-y-1" data-action="run" ${state.animating ? 'disabled' : ''}>
                                הפעל רדוקציה והשווה
                            </button>
                        </div>

                        <!-- Analysis Panel -->
                        <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                            <h4 class="font-bold text-slate-800 mb-2">מסקנת המכריע המדומה ($EQ_{TM}$)</h4>
                            <div class="p-4 rounded-xl font-bold text-center transition-all ${state.result === 'equal' ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' : (state.result === 'not_equal' ? 'bg-rose-50 border border-rose-200 text-rose-800' : 'bg-slate-50 border border-slate-200 text-slate-500')}">
                                ${!state.result ? 'ממתין להשוואה...' : (state.result === 'equal' ? 'המכונות שקולות!' : 'המכונות אינן שקולות!')}
                            </div>
                            ${state.result ? `
                                <p class="text-xs text-slate-600 mt-3 font-bold bg-slate-50 p-2 rounded text-center">
                                    לכן, השפה המקורית $L(M)$ היא: ${state.result === 'equal' ? 'ריקה' : 'אינה ריקה'}
                                </p>
                            ` : ''}
                        </div>
                    </div>

                    <!-- Visualization Panel -->
                    <div class="w-full md:w-2/3 flex flex-col gap-4">
                        <div class="bg-slate-900 text-white p-8 rounded-2xl shadow-xl relative overflow-hidden flex-1 flex flex-col min-h-[400px]">
                            
                            <h2 class="text-2xl font-black mb-6 relative z-10 text-blue-300">השוואת המכונות שיוצרו</h2>
                            
                            <div class="flex-1 flex items-center justify-center gap-8 relative z-10">
                                
                                <!-- M1 (Original M) -->
                                <div class="flex-1 flex flex-col items-center">
                                    <div class="bg-slate-800 border-4 ${state.activeStep >= 1 ? 'border-blue-500 shadow-[0_0_15px_#3b82f6]' : 'border-slate-600 opacity-50'} transition-all w-full aspect-square rounded-2xl flex flex-col p-4 relative">
                                        <div class="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white px-3 py-1 rounded-full font-bold text-sm shadow-md">מכונה $M_1$</div>
                                        <p class="text-center text-xs text-slate-400 mt-2 mb-2">העתק מדויק של $M$</p>
                                        
                                        <div class="flex-1 flex items-center justify-center">
                                            <div class="text-center">
                                                <div class="text-xl font-bold text-slate-300 mb-2">קוד המקור של $M$</div>
                                                <div class="w-16 h-16 bg-slate-700 rounded-full mx-auto flex items-center justify-center border-2 border-slate-500">
                                                    $M$
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div class="mt-auto bg-slate-900 p-2 rounded text-center text-sm font-mono border border-slate-700 transition-all ${state.activeStep >= 2 ? 'bg-blue-900/50 text-blue-200 border-blue-500' : 'text-slate-500'}">
                                            $L(M_1) = ${state.activeStep >= 2 ? (state.mIsEmpty ? '\\emptyset' : 'L(M)') : '???'}$
                                        </div>
                                    </div>
                                </div>
                                
                                <!-- Equals Sign -->
                                <div class="flex flex-col items-center justify-center transition-all ${state.activeStep >= 3 ? 'scale-110 opacity-100' : 'opacity-0 scale-50'}">
                                    <div class="bg-white text-slate-900 w-12 h-12 rounded-full flex items-center justify-center font-black text-2xl shadow-[0_0_20px_#fff]">
                                        ${state.result === 'equal' ? '=' : (state.result === 'not_equal' ? '≠' : '?')}
                                    </div>
                                </div>

                                <!-- M2 (Dummy) -->
                                <div class="flex-1 flex flex-col items-center">
                                    <div class="bg-slate-800 border-4 ${state.activeStep >= 1 ? 'border-amber-500 shadow-[0_0_15px_#f59e0b]' : 'border-slate-600 opacity-50'} transition-all w-full aspect-square rounded-2xl flex flex-col p-4 relative">
                                        <div class="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-amber-600 text-white px-3 py-1 rounded-full font-bold text-sm shadow-md">מכונת דמי $M_2$</div>
                                        <p class="text-center text-xs text-slate-400 mt-2 mb-2">מכונה פיקטיבית חדשה</p>
                                        
                                        <div class="flex-1 flex items-center justify-center w-full">
                                            <div class="w-full bg-slate-900 rounded-lg p-3 text-xs font-mono text-left border border-slate-700 relative overflow-hidden">
                                                <div class="text-emerald-400">function M2(x) {</div>
                                                <div class="text-rose-400 ml-4 font-bold my-2">&nbsp;&nbsp;return REJECT;</div>
                                                <div class="text-emerald-400">}</div>
                                                ${state.activeStep >= 1 ? '<div class="absolute inset-0 border-2 border-rose-500 rounded-lg shadow-[inset_0_0_10px_#f43f5e] pointer-events-none animate-pulse"></div>' : ''}
                                            </div>
                                        </div>
                                        
                                        <div class="mt-auto bg-slate-900 p-2 rounded text-center text-sm font-mono border border-slate-700 transition-all ${state.activeStep >= 2 ? 'bg-amber-900/50 text-amber-200 border-amber-500' : 'text-slate-500'}">
                                            $L(M_2) = \\emptyset$
                                        </div>
                                    </div>
                                </div>

                            </div>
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
        wrapper.querySelectorAll('[data-action="set-m"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (state.animating) return;
                state.mIsEmpty = e.currentTarget.getAttribute('data-val') === 'true';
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
                render();
                
                setTimeout(() => {
                    state.activeStep = 3;
                    state.result = state.mIsEmpty ? 'equal' : 'not_equal';
                    state.animating = false;
                    render();
                }, 1000);
            }, 1000);
        });
    }

    render();
}
