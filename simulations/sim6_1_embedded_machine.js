function initSim_sim6_1_embedded_machine() {
    const wrapperId = 'sim-wrapper-6-1-2';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    let state = {
        rule1: null,
        rule2: null,
        animating: false,
        testResult: null,
        mAcceptsW: true,
        currentStringIndex: 0,
        stringsToTest: ['0011', '010', '110', '000111'],
        stringResults: []
    };

    function render() {
        wrapper.innerHTML = `
            <div class="font-sans flex flex-col gap-6 p-6 bg-slate-50 min-h-[600px] rounded-2xl" dir="rtl">
                <div class="text-center">
                    <h2 class="text-3xl font-black text-slate-800 mb-2">סימולטור הנדסת המכונות המשובצות</h2>
                    <p class="text-slate-600">בניית רדוקציה ל-$REGULAR_{TM}$: הרכב את $M'$ כך שתקבל שפה רגולרית רק אם $M$ מקבלת את $w$.</p>
                </div>

                <div class="flex flex-col md:flex-row gap-6">
                    <div class="w-full md:w-1/3 flex flex-col gap-4">
                        <div class="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
                            <h3 class="font-bold text-slate-800 mb-3 text-lg">שלב 1: אם הקלט $x$ שייך לשפה $0^n1^n$</h3>
                            <select id="sim612-rule1" class="w-full p-2 border rounded-lg bg-slate-50 mb-4 font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none" ${state.animating ? 'disabled' : ''}>
                                <option value="null" ${state.rule1 === null ? 'selected' : ''}>-- בחר פעולה --</option>
                                <option value="accept" ${state.rule1 === 'accept' ? 'selected' : ''}>קבל מיד (Accept)</option>
                                <option value="reject" ${state.rule1 === 'reject' ? 'selected' : ''}>דחה מיד (Reject)</option>
                                <option value="run" ${state.rule1 === 'run' ? 'selected' : ''}>הרץ את M על w</option>
                            </select>

                            <h3 class="font-bold text-slate-800 mb-3 text-lg">שלב 2: אחרת (אם $x \\notin 0^n1^n$)</h3>
                            <select id="sim612-rule2" class="w-full p-2 border rounded-lg bg-slate-50 mb-4 font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none" ${state.animating ? 'disabled' : ''}>
                                <option value="null" ${state.rule2 === null ? 'selected' : ''}>-- בחר פעולה --</option>
                                <option value="accept" ${state.rule2 === 'accept' ? 'selected' : ''}>קבל מיד (Accept)</option>
                                <option value="reject" ${state.rule2 === 'reject' ? 'selected' : ''}>דחה מיד (Reject)</option>
                                <option value="run" ${state.rule2 === 'run' ? 'selected' : ''}>הרץ את M על w</option>
                            </select>
                        </div>
                        
                        <div class="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
                            <h3 class="font-bold text-slate-800 mb-3 text-lg">הגדרת מצב הקלט $w$ המקורי</h3>
                            <div class="flex gap-2">
                                <button class="flex-1 py-2 rounded-lg font-bold border-2 transition-colors ${state.mAcceptsW ? 'bg-indigo-100 border-indigo-500 text-indigo-800' : 'bg-slate-50 border-slate-200 text-slate-500'}" data-action="set-m-acc" ${state.animating ? 'disabled' : ''}>M מקבלת את w</button>
                                <button class="flex-1 py-2 rounded-lg font-bold border-2 transition-colors ${!state.mAcceptsW ? 'bg-indigo-100 border-indigo-500 text-indigo-800' : 'bg-slate-50 border-slate-200 text-slate-500'}" data-action="set-m-rej" ${state.animating ? 'disabled' : ''}>M לא מקבלת</button>
                            </div>
                        </div>

                        <button class="w-full py-4 bg-slate-800 text-white font-black rounded-xl hover:bg-slate-700 transition-colors shadow-md disabled:opacity-50" data-action="run-sim" ${state.animating ? 'disabled' : ''}>
                            הפעל צילום רנטגן (X-Ray)
                        </button>
                    </div>

                    <div class="w-full md:w-2/3 bg-slate-800 p-6 rounded-2xl shadow-inner relative flex flex-col items-center justify-center min-h-[400px] overflow-hidden">
                        <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LD 255LCAyNTUsIDAuMSkiLz48L3N2Zz4=')] opacity-30"></div>
                        
                        <!-- M' outer box -->
                        <div class="relative w-full max-w-[400px] h-[300px] border-4 border-dashed border-slate-400 rounded-2xl p-4 flex flex-col items-center bg-slate-900/50">
                            <div class="absolute -top-4 bg-slate-800 px-4 text-white font-bold tracking-widest text-lg rounded-full border border-slate-600">מכונה M'</div>
                            
                            <div class="w-full h-12 bg-slate-700 rounded-lg flex items-center justify-center text-white font-mono text-2xl relative overflow-hidden mb-6 shadow-inner" id="input-belt">
                                ${state.animating && state.currentStringIndex < state.stringsToTest.length ? 
                                    `<div class="animate-slide-in text-sky-300 font-bold tracking-widest bg-slate-800 px-4 py-1 rounded shadow">${state.stringsToTest[state.currentStringIndex]}</div>` : 
                                    '<span class="text-slate-500 text-sm">ממתין לקלט x...</span>'}
                            </div>

                            <div class="flex w-full gap-4 relative flex-1">
                                <!-- M inner box -->
                                <div class="flex-1 bg-indigo-900/50 border-2 border-indigo-500 rounded-xl p-4 flex flex-col items-center justify-center relative transition-all duration-500 ${state.animating && isMRunning() ? 'shadow-[0_0_25px_rgba(99,102,241,0.8)] bg-indigo-800' : ''}">
                                    <div class="absolute -top-3 bg-indigo-800 px-2 text-indigo-200 text-xs rounded border border-indigo-500">מכונה M</div>
                                    <div class="text-indigo-300 text-sm mb-2 font-bold">קלט: w</div>
                                    <div class="w-10 h-10 rounded-full ${state.animating && isMRunning() ? (state.mAcceptsW ? 'bg-emerald-500' : 'bg-rose-500') : 'bg-slate-700'} flex items-center justify-center text-white text-xl font-black transition-colors duration-500 shadow-inner">
                                        ${state.animating && isMRunning() ? (state.mAcceptsW ? 'V' : 'X') : 'M'}
                                    </div>
                                </div>

                                <div class="flex-1 flex flex-col justify-between py-2">
                                    <div class="w-full h-10 bg-slate-800 border border-slate-600 rounded flex items-center justify-center text-xs font-bold text-slate-300 transition-colors duration-500 ${state.animating && check0n1n(state.stringsToTest[state.currentStringIndex]) ? 'bg-sky-900 border-sky-400 text-white shadow-[0_0_15px_rgba(56,189,248,0.5)]' : ''}">
                                        שייך ל- $0^n1^n$?
                                    </div>
                                    <div class="flex justify-around w-full mt-4">
                                        <div class="w-12 h-12 rounded-full border-2 border-emerald-500 bg-emerald-900/30 flex items-center justify-center text-emerald-500 font-bold transition-all duration-300 ${state.animating && currentResult() === true ? 'bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.8)] scale-110' : ''}">Acc</div>
                                        <div class="w-12 h-12 rounded-full border-2 border-rose-500 bg-rose-900/30 flex items-center justify-center text-rose-500 font-bold transition-all duration-300 ${state.animating && currentResult() === false ? 'bg-rose-500 text-white shadow-[0_0_20px_rgba(244,63,94,0.8)] scale-110' : ''}">Rej</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        ${state.stringResults.length > 0 ? `
                        <div class="absolute bottom-4 left-4 right-4 flex justify-center gap-3 z-10 flex-wrap">
                            ${state.stringResults.map(r => `
                                <div class="px-4 py-2 rounded-lg bg-slate-800 text-white font-mono text-sm border-2 ${r.acc ? 'border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]' : 'border-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.4)]'} animate-fade-in-up">
                                    ${r.str} <span class="${r.acc ? 'text-emerald-400' : 'text-rose-400'} ml-1 font-black">${r.acc ? '✓' : '✗'}</span>
                                </div>
                            `).join('')}
                        </div>
                        ` : ''}

                        ${!state.animating && state.stringResults.length > 0 ? `
                        <div class="absolute inset-0 bg-slate-900/90 flex items-center justify-center z-30 animate-fade-in-up p-4 backdrop-blur-sm">
                            <div class="bg-white p-8 rounded-3xl w-full max-w-lg text-center shadow-2xl transform transition-transform hover:scale-105 duration-300">
                                <h4 class="text-3xl font-black text-slate-800 mb-2">תוצאת השפה המשתמעת</h4>
                                <div class="text-4xl font-mono font-black text-indigo-600 mb-6 bg-indigo-50 py-4 rounded-2xl border-2 border-indigo-100 shadow-inner" dir="ltr">
                                    L(M') = ${calculateLanguage()}
                                </div>
                                <p class="text-slate-600 mb-8 text-lg bg-slate-50 p-4 rounded-xl border border-slate-100">
                                    ${calculateLanguage() === '\\Sigma^*' || calculateLanguage() === '\\emptyset' ? '<strong>זוהי שפה רגולרית!</strong>' : '<strong>זוהי שפה לא רגולרית!</strong>'} 
                                    <br><br>
                                    ${checkReduction() ? '<span class="text-emerald-600 font-bold flex items-center justify-center gap-2 text-xl"><svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path></svg>הרדוקציה עובדת!</span>' : '<span class="text-rose-600 font-bold flex items-center justify-center gap-2 text-xl"><svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path></svg>הרדוקציה שגויה!</span><br><span class="text-sm mt-2 block">המטרה היא לקבל שפה רגולרית אך ורק כש-M מקבלת. פה התוצאה לא תואמת.</span>'}
                                </p>
                                <button class="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-colors shadow-lg" data-action="reset-sim">המשך לנסות</button>
                            </div>
                        </div>
                        ` : ''}
                    </div>
                </div>
            </div>
            <style>
                @keyframes slideInX { from { transform: translateX(200%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
                .animate-slide-in { animation: slideInX 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
                @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-in-up { animation: fadeInUp 0.4s ease-out forwards; }
            </style>
        `;

        if (window.MathJax) {
            MathJax.typesetPromise([wrapper]);
        }
        attachEvents();
    }

    function isMRunning() {
        if (!state.animating || state.currentStringIndex >= state.stringsToTest.length) return false;
        let str = state.stringsToTest[state.currentStringIndex];
        let is0n1n = check0n1n(str);
        let rule = is0n1n ? state.rule1 : state.rule2;
        return rule === 'run';
    }

    function currentResult() {
        if (!state.animating || state.currentStringIndex >= state.stringsToTest.length) return null;
        let str = state.stringsToTest[state.currentStringIndex];
        let is0n1n = check0n1n(str);
        let rule = is0n1n ? state.rule1 : state.rule2;
        if (rule === 'accept') return true;
        if (rule === 'reject') return false;
        if (rule === 'run') return state.mAcceptsW;
        return null;
    }

    function check0n1n(str) {
        if (str === '') return true;
        if (str.length % 2 !== 0) return false;
        const n = str.length / 2;
        if (n === 0) return true;
        return str === '0'.repeat(n) + '1'.repeat(n);
    }

    function calculateLanguage() {
        let acc1 = state.rule1 === 'accept' || (state.rule1 === 'run' && state.mAcceptsW);
        let acc2 = state.rule2 === 'accept' || (state.rule2 === 'run' && state.mAcceptsW);
        
        if (acc1 && acc2) return '\\Sigma^*';
        if (!acc1 && !acc2) return '\\emptyset';
        if (acc1 && !acc2) return '0^n1^n';
        if (!acc1 && acc2) return '\\overline{0^n1^n}';
        return '???';
    }

    function isRegular(lang) {
        return lang === '\\Sigma^*' || lang === '\\emptyset';
    }

    function checkReduction() {
        let langYes = getLangFor(true);
        let langNo = getLangFor(false);
        let yesRegular = isRegular(langYes);
        let noRegular = isRegular(langNo);
        return (yesRegular && !noRegular);
    }

    function getLangFor(mAccepts) {
        let acc1 = state.rule1 === 'accept' || (state.rule1 === 'run' && mAccepts);
        let acc2 = state.rule2 === 'accept' || (state.rule2 === 'run' && mAccepts);
        if (acc1 && acc2) return '\\Sigma^*';
        if (!acc1 && !acc2) return '\\emptyset';
        if (acc1 && !acc2) return '0^n1^n';
        return '\\overline{0^n1^n}';
    }

    function attachEvents() {
        const r1 = wrapper.querySelector('#sim612-rule1');
        if (r1) {
            r1.addEventListener('change', (e) => {
                state.rule1 = e.target.value === 'null' ? null : e.target.value;
            });
        }
        const r2 = wrapper.querySelector('#sim612-rule2');
        if (r2) {
            r2.addEventListener('change', (e) => {
                state.rule2 = e.target.value === 'null' ? null : e.target.value;
            });
        }

        wrapper.querySelectorAll('[data-action="set-m-acc"]').forEach(b => {
            b.addEventListener('click', () => {
                if(state.animating) return;
                state.mAcceptsW = true;
                state.stringResults = [];
                render();
            });
        });

        wrapper.querySelectorAll('[data-action="set-m-rej"]').forEach(b => {
            b.addEventListener('click', () => {
                if(state.animating) return;
                state.mAcceptsW = false;
                state.stringResults = [];
                render();
            });
        });

        wrapper.querySelectorAll('[data-action="run-sim"]').forEach(b => {
            b.addEventListener('click', runSim);
        });

        wrapper.querySelectorAll('[data-action="reset-sim"]').forEach(b => {
            b.addEventListener('click', () => {
                state.animating = false;
                state.stringResults = [];
                state.currentStringIndex = 0;
                render();
            });
        });
    }

    function runSim() {
        if (state.rule1 === null || state.rule2 === null) {
            alert('אנא בחר את שתי הפעולות בתפריטים לפני הפעלת הסימולציה.');
            return;
        }
        
        state.animating = true;
        state.stringResults = [];
        state.currentStringIndex = 0;
        render();

        setTimeout(() => {
            processNextString();
        }, 500);
    }

    function processNextString() {
        if (state.currentStringIndex >= state.stringsToTest.length) {
            setTimeout(() => {
                state.animating = false;
                render();
            }, 1000);
            return;
        }

        render(); 
        setTimeout(() => {
            let res = currentResult();
            state.stringResults.push({ str: state.stringsToTest[state.currentStringIndex], acc: res });
            state.currentStringIndex++;
            render();
            
            setTimeout(() => {
                processNextString();
            }, 500);
        }, 1500);
    }

    render();
}
