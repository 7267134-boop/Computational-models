function initSim_sim6_3_mpcp_interleaving() {
    const wrapperId = 'sim-wrapper-6-3-2';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    let state = {
        tiles: [
            { id: 1, top: 'ab', bottom: 'a', isStart: true },
            { id: 2, top: 'b', bottom: 'a' },
            { id: 3, top: 'a', bottom: 'ba' }
        ],
        selectedTiles: [],
        animating: false,
        zipping: false,
        zipIndex: 0
    };

    function transformTop(str, type) {
        if (type === 'start') return '*' + str.split('').join('*') + '*'; // *a*b*
        if (type === 'normal') return '*' + str.split('').join('*'); // *a*b
        if (type === 'end') return '*$';
        return str;
    }

    function transformBottom(str, type) {
        if (type === 'start') return '*' + str.split('').join('*'); // *a*
        if (type === 'normal') return str.split('').join('*') + '*'; // a*b*
        if (type === 'end') return '$';
        return str;
    }

    function render() {
        wrapper.innerHTML = `
            <div class="font-sans flex flex-col gap-6 p-6 bg-slate-50 min-h-[600px] rounded-2xl" dir="rtl">
                <div class="text-center">
                    <h2 class="text-3xl font-black text-slate-800 mb-2">מטריצת התרגום מ-MPCP ל-PCP</h2>
                    <p class="text-slate-600">כיצד נכריח את הפותר להשתמש באבן ההתחלה $t_1$? על ידי שיטת ה-"רוכסן" (Interleaving) של כוכביות.</p>
                </div>

                <div class="flex flex-col md:flex-row gap-6">
                    <div class="w-full md:w-1/3 flex flex-col gap-4">
                        <div class="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
                            <h3 class="font-bold text-slate-800 mb-3 text-lg">בנק האבנים המקורי (MPCP)</h3>
                            <div class="flex flex-wrap gap-4 mb-4 justify-center">
                                ${state.tiles.map(t => `
                                    <div class="flex flex-col items-center">
                                        ${t.isStart ? '<span class="text-xs font-bold text-emerald-600 mb-1">אבן פתיחה</span>' : '<span class="text-xs font-bold text-slate-400 mb-1">אבן רגילה</span>'}
                                        <div class="w-16 h-24 bg-white border-2 border-slate-400 rounded-lg shadow-md flex flex-col items-center justify-center overflow-hidden">
                                            <div class="h-1/2 w-full border-b-2 border-slate-300 flex items-center justify-center font-mono font-bold text-lg bg-sky-50 text-sky-800">${t.top}</div>
                                            <div class="h-1/2 w-full flex items-center justify-center font-mono font-bold text-lg bg-amber-50 text-amber-800">${t.bottom}</div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>

                        <div class="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
                            <h3 class="font-bold text-slate-800 mb-3 text-lg">פעולות הטרנספורמציה</h3>
                            <button class="w-full py-2 bg-indigo-100 text-indigo-800 font-bold rounded-lg border border-indigo-200 hover:bg-indigo-200 transition-colors mb-2 text-sm" data-action="add-start" ${state.animating ? 'disabled' : ''}>
                                1. הוסף את אבן הפתיחה המותמרת ($\\star t_1$)
                            </button>
                            <button class="w-full py-2 bg-slate-100 text-slate-800 font-bold rounded-lg border border-slate-200 hover:bg-slate-200 transition-colors mb-2 text-sm" data-action="add-normal" ${state.animating ? 'disabled' : ''}>
                                2. הוסף אבן רגילה מותמרת ($\\star t$)
                            </button>
                            <button class="w-full py-2 bg-purple-100 text-purple-800 font-bold rounded-lg border border-purple-200 hover:bg-purple-200 transition-colors mb-4 text-sm" data-action="add-end" ${state.animating ? 'disabled' : ''}>
                                3. הוסף את אבן הסיום ($t_\\diamond$)
                            </button>
                            
                            <div class="flex gap-2 mt-4">
                                <button class="flex-1 py-3 bg-slate-800 text-white font-black rounded-xl hover:bg-slate-700 transition-colors shadow-md disabled:opacity-50" data-action="run-zip" ${state.animating || state.selectedTiles.length === 0 ? 'disabled' : ''}>
                                    סגור רוכסן (Zip)
                                </button>
                                <button class="py-3 px-4 bg-rose-100 text-rose-800 font-bold rounded-xl border border-rose-200 hover:bg-rose-200 transition-colors disabled:opacity-50" data-action="clear" ${state.animating ? 'disabled' : ''}>
                                    נקה
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="w-full md:w-2/3 bg-slate-800 p-6 rounded-2xl shadow-inner relative flex flex-col items-center justify-center min-h-[400px] overflow-hidden">
                        <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LD 255LCAyNTUsIDAuMSkiLz48L3N2Zz4=')] opacity-20"></div>
                        
                        <h3 class="absolute top-6 text-white/50 font-bold tracking-widest uppercase">רצף האבנים המותמרות ב-PCP</h3>

                        <div class="flex gap-1 overflow-x-auto max-w-full pb-8 pt-16 px-4" id="zipper-container">
                            ${state.selectedTiles.map((t, i) => `
                                <div class="w-20 h-32 bg-white rounded-lg shadow-lg flex flex-col items-center justify-center overflow-hidden flex-shrink-0 animate-drop-in border-4 ${t.type === 'start' ? 'border-emerald-400' : t.type === 'end' ? 'border-purple-400' : 'border-slate-400'}" style="animation-delay: ${0.1 * i}s">
                                    <div class="h-1/2 w-full border-b-2 border-slate-300 flex items-center justify-center font-mono font-bold text-lg bg-sky-100 text-sky-900 tracking-[0.2em] relative">
                                        <div class="absolute inset-0 flex items-center justify-center">${highlightStars(t.topTransformed)}</div>
                                    </div>
                                    <div class="h-1/2 w-full flex items-center justify-center font-mono font-bold text-lg bg-amber-100 text-amber-900 tracking-[0.2em] relative">
                                        <div class="absolute inset-0 flex items-center justify-center">${highlightStars(t.bottomTransformed)}</div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>

                        ${state.zipping ? `
                            <div class="absolute bottom-6 left-6 right-6 bg-slate-900/80 backdrop-blur border border-slate-600 rounded-xl p-6 text-center animate-slide-up">
                                <h4 class="text-xl font-bold text-white mb-4">בדיקת התאמה (Zipping)</h4>
                                <div class="font-mono text-2xl font-black tracking-[0.3em] flex flex-col items-center justify-center gap-2">
                                    <div class="text-sky-300 relative flex h-10 w-full overflow-hidden justify-center items-center">
                                        <div class="flex transition-transform duration-300" style="transform: translateX(${calculateZipOffset()}px)" id="zip-top-str">
                                            ${getZippedTop()}
                                        </div>
                                    </div>
                                    <div class="w-full max-w-[300px] h-1 bg-slate-600 rounded-full my-1 relative">
                                        <div class="absolute inset-y-0 right-0 bg-emerald-500 rounded-full transition-all duration-300" style="width: ${(state.zipIndex / Math.max(1, getTotalLength())) * 100}%"></div>
                                    </div>
                                    <div class="text-amber-300 relative flex h-10 w-full overflow-hidden justify-center items-center">
                                        <div class="flex transition-transform duration-300" style="transform: translateX(${calculateZipOffset()}px)" id="zip-bottom-str">
                                            ${getZippedBottom()}
                                        </div>
                                    </div>
                                </div>
                                ${state.zipIndex > 0 && state.zipIndex >= getTotalLength() ? `
                                    <div class="mt-4 text-emerald-400 font-bold text-lg animate-fade-in-up">ההתאמה הצליחה! המחרוזות זהות לחלוטין.</div>
                                ` : ''}
                                ${isZipFailed() ? `
                                    <div class="mt-4 text-rose-400 font-bold text-lg animate-fade-in-up">שגיאת התאמה! התווים לא תואמים. לכן חייבים להתחיל מאבן פתיחה חוקית.</div>
                                ` : ''}
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
            <style>
                @keyframes dropIn { 0% { transform: scale(1.5) translateY(-50px); opacity: 0; } 100% { transform: scale(1) translateY(0); opacity: 1; } }
                .animate-drop-in { animation: dropIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; opacity: 0; }
                @keyframes slideUp { from { transform: translateY(50px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
                .animate-slide-up { animation: slideUp 0.5s ease-out forwards; }
                @keyframes fadeInUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-in-up { animation: fadeInUp 0.3s ease-out forwards; }
                .char-match { animation: pulseGreen 0.5s forwards; }
                .char-mismatch { animation: pulseRed 0.5s forwards; }
                @keyframes pulseGreen { 0% { transform: scale(1); color: inherit; } 50% { transform: scale(1.5); color: #10b981; } 100% { transform: scale(1); color: #34d399; } }
                @keyframes pulseRed { 0% { transform: scale(1); color: inherit; } 50% { transform: scale(1.5); color: #f43f5e; } 100% { transform: scale(1); color: #fb7185; } }
            </style>
        `;

        if (window.MathJax) {
            MathJax.typesetPromise([wrapper]);
        }
        attachEvents();
    }

    function highlightStars(str) {
        return str.split('').map(c => c === '*' ? `<span class="text-rose-500 font-black">*</span>` : c).join('');
    }

    function getCombinedTop() {
        return state.selectedTiles.map(t => t.topTransformed).join('');
    }

    function getCombinedBottom() {
        return state.selectedTiles.map(t => t.bottomTransformed).join('');
    }

    function getTotalLength() {
        let t = getCombinedTop();
        let b = getCombinedBottom();
        return Math.min(t.length, b.length);
    }

    function isZipFailed() {
        if (!state.zipping) return false;
        let t = getCombinedTop();
        let b = getCombinedBottom();
        for (let i = 0; i < state.zipIndex; i++) {
            if (t[i] !== b[i]) return true;
        }
        return false;
    }

    function calculateZipOffset() {
        // Shift right to keep the current index centered
        // 1 char = roughly 20px
        return state.zipIndex * 15;
    }

    function getZippedTop() {
        let t = getCombinedTop();
        return t.split('').map((c, i) => {
            let cl = '';
            if (i < state.zipIndex) {
                cl = t[i] === getCombinedBottom()[i] ? 'text-emerald-400' : 'text-rose-500 font-black';
            }
            return `<span class="${cl} inline-block w-[15px] text-center">${c}</span>`;
        }).join('');
    }

    function getZippedBottom() {
        let b = getCombinedBottom();
        return b.split('').map((c, i) => {
            let cl = '';
            if (i < state.zipIndex) {
                cl = b[i] === getCombinedTop()[i] ? 'text-emerald-400' : 'text-rose-500 font-black';
            }
            return `<span class="${cl} inline-block w-[15px] text-center">${c}</span>`;
        }).join('');
    }

    function attachEvents() {
        wrapper.querySelectorAll('[data-action="add-start"]').forEach(b => {
            b.addEventListener('click', () => {
                if(state.animating) return;
                let t = state.tiles[0];
                state.selectedTiles.push({
                    type: 'start',
                    topTransformed: transformTop(t.top, 'start'),
                    bottomTransformed: transformBottom(t.bottom, 'start')
                });
                state.zipping = false;
                render();
            });
        });

        wrapper.querySelectorAll('[data-action="add-normal"]').forEach(b => {
            b.addEventListener('click', () => {
                if(state.animating) return;
                // Add a random normal tile
                let t = state.tiles[Math.floor(Math.random() * 2) + 1];
                state.selectedTiles.push({
                    type: 'normal',
                    topTransformed: transformTop(t.top, 'normal'),
                    bottomTransformed: transformBottom(t.bottom, 'normal')
                });
                state.zipping = false;
                render();
            });
        });

        wrapper.querySelectorAll('[data-action="add-end"]').forEach(b => {
            b.addEventListener('click', () => {
                if(state.animating) return;
                state.selectedTiles.push({
                    type: 'end',
                    topTransformed: transformTop('', 'end'),
                    bottomTransformed: transformBottom('', 'end')
                });
                state.zipping = false;
                render();
            });
        });

        wrapper.querySelectorAll('[data-action="clear"]').forEach(b => {
            b.addEventListener('click', () => {
                state.selectedTiles = [];
                state.zipping = false;
                state.animating = false;
                render();
            });
        });

        wrapper.querySelectorAll('[data-action="run-zip"]').forEach(b => {
            b.addEventListener('click', () => {
                state.animating = true;
                state.zipping = true;
                state.zipIndex = 0;
                render();
                doZipStep();
            });
        });
    }

    function doZipStep() {
        if (!state.zipping) return;
        
        if (isZipFailed() || state.zipIndex >= getTotalLength()) {
            setTimeout(() => {
                state.animating = false;
                render();
            }, 1000);
            return;
        }

        state.zipIndex++;
        render();

        setTimeout(() => {
            doZipStep();
        }, 150);
    }

    render();
}
