function initSim7_7() {
    const wrapper = document.getElementById('sim-wrapper-7-7');
    if (!wrapper) return;

    wrapper.innerHTML = `
        <div class="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden flex flex-col min-h-[600px] h-full font-sans">
            <!-- Header -->
            <div class="bg-slate-800 p-4 text-white flex justify-between items-center z-10">
                <div>
                    <h3 class="text-xl font-bold flex items-center gap-2">
                        <span class="text-teal-400">⚖️</span>
                        דו-קרב העדויות: חוקרי NP מול coNP
                    </h3>
                    <p class="text-slate-300 text-sm mt-1">
                        השפה $L$: "המספר $N$ מורכב מ-2 גורמים ראשוניים בדיוק". 
                        הזן מספר ונראה איזה חוקר ימצא עדות!
                    </p>
                </div>
                <div class="flex items-center gap-3 bg-slate-700/50 p-2 rounded-lg border border-slate-600">
                    <input type="number" id="sim7_7-input-n" placeholder="הזן מספר (למשל 15, 30, 7)" class="w-48 px-3 py-1.5 rounded-md text-slate-800 font-bold font-mono text-center" value="15" min="2" max="999999">
                    <button id="sim7_7-btn-run" class="px-5 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-md font-bold transition-colors shadow-sm flex items-center gap-1">
                        🔍 חפש עדות
                    </button>
                </div>
            </div>

            <!-- Content -->
            <div class="flex-1 flex flex-col md:flex-row relative bg-slate-50">
                <!-- Left: NP Verifier -->
                <div class="flex-1 border-b md:border-b-0 md:border-l border-slate-200 flex flex-col p-6">
                    <div class="flex items-center gap-3 mb-4">
                        <div class="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-2xl shadow-sm border-2 border-indigo-200">
                            🕵️‍♂️
                        </div>
                        <div>
                            <h4 class="font-bold text-indigo-800 text-lg">חוקר NP</h4>
                            <p class="text-xs text-indigo-600">מחפש עדות "כן" ($N \\in L$)</p>
                        </div>
                    </div>
                    <div id="sim7_7-np-panel" class="flex-1 bg-white rounded-xl border-2 border-dashed border-indigo-200 p-4 flex flex-col items-center justify-center text-center transition-all duration-300">
                        <span class="text-4xl mb-4 opacity-30">❓</span>
                        <p class="text-slate-500">מחכה לקלט...</p>
                    </div>
                </div>

                <!-- Right: coNP Verifier -->
                <div class="flex-1 flex flex-col p-6">
                    <div class="flex items-center gap-3 mb-4">
                        <div class="w-12 h-12 rounded-full bg-rose-100 flex items-center justify-center text-2xl shadow-sm border-2 border-rose-200">
                            🕵️‍♀️
                        </div>
                        <div>
                            <h4 class="font-bold text-rose-800 text-lg">חוקרת coNP</h4>
                            <p class="text-xs text-rose-600">מחפשת עדות "לא" ($N \\notin L$)</p>
                        </div>
                    </div>
                    <div id="sim7_7-conp-panel" class="flex-1 bg-white rounded-xl border-2 border-dashed border-rose-200 p-4 flex flex-col items-center justify-center text-center transition-all duration-300">
                        <span class="text-4xl mb-4 opacity-30">❓</span>
                        <p class="text-slate-500">מחכה לקלט...</p>
                    </div>
                </div>
            </div>
            
            <div class="bg-indigo-50 p-4 text-sm text-indigo-900 border-t border-indigo-200 flex items-start gap-3">
                <span class="text-2xl mt-1">💡</span>
                <div>
                    <strong class="text-indigo-800 text-base">הקסם של $NP \\cap coNP$</strong>
                    <p class="mt-1">
                        כאשר בעיה נמצאת בחיתוך, זה אומר שלא משנה אם התשובה היא "כן" או "לא" - <b>תמיד יש עדות קצרה שאפשר לוודא בזמן פולינומי</b>. 
                        ל-"כן" מביאים 2 גורמים ראשוניים. ל-"לא" מביאים את הפירוק המלא לגורמים, והמוודא בודק שהוא נכון ושאין בדיוק 2 גורמים.
                    </p>
                </div>
            </div>
        </div>
    `;

    const inputN = document.getElementById('sim7_7-input-n');
    const btnRun = document.getElementById('sim7_7-btn-run');
    const npPanel = document.getElementById('sim7_7-np-panel');
    const conpPanel = document.getElementById('sim7_7-conp-panel');

    function isPrime(num) {
        if (num <= 1) return false;
        if (num <= 3) return true;
        if (num % 2 === 0 || num % 3 === 0) return false;
        for (let i = 5; i * i <= num; i += 6) {
            if (num % i === 0 || num % (i + 2) === 0) return false;
        }
        return true;
    }

    function getPrimeFactors(n) {
        const factors = [];
        let d = 2;
        while (n > 1 && d * d <= n) {
            while (n % d === 0) {
                factors.push(d);
                n /= d;
            }
            d++;
        }
        if (n > 1) {
            factors.push(n);
        }
        return factors;
    }

    function renderPanel(panel, type, status, factors, num) {
        panel.className = 'flex-1 rounded-xl p-4 flex flex-col items-center justify-center text-center transition-all duration-500 transform shadow-inner';
        
        if (status === 'wait') {
            panel.classList.add('bg-white', 'border-2', 'border-dashed', 'border-slate-300');
            panel.innerHTML = `<span class="text-4xl mb-4 opacity-50 animate-pulse">⏳</span><p class="text-slate-500 font-bold">מחשב עדות...</p>`;
            return;
        }

        const isSuccess = status === 'success';
        const color = type === 'np' ? 'indigo' : 'rose';

        if (isSuccess) {
            if (type === 'np') {
                let message = 'מצאתי! המספר מורכב מ-2 ראשוניים.';
                panel.classList.add('bg-indigo-50', 'border-2', 'border-indigo-400', 'scale-105', 'z-10', 'shadow-lg');
                panel.innerHTML = `
                    <div class="w-16 h-16 bg-white rounded-full flex items-center justify-center text-3xl shadow-md border-4 border-indigo-400 mb-4 text-indigo-500">
                        ✅
                    </div>
                    <h5 class="font-bold text-indigo-900 text-xl mb-2">${message}</h5>
                    <div class="bg-white px-4 py-3 rounded-lg border border-indigo-200 shadow-sm w-full mt-2">
                        <p class="text-sm text-indigo-700 font-bold mb-2">העדות (Certificate):</p>
                        <div class="text-xl font-mono font-black text-slate-800 tracking-wider">
                            [${factors.join(', ')}]
                        </div>
                        <hr class="my-2 border-indigo-100">
                        <ul class="text-sm text-right text-slate-600 space-y-1 list-disc list-inside">
                            <li>המכפלה שווה ל-${num}: ${factors.join(' × ')} = ${num}</li>
                            <li>כל הגורמים ראשוניים</li>
                            <li>כמות הגורמים: <b>${factors.length}</b> (בדיוק 2)</li>
                        </ul>
                    </div>
                `;
            } else {
                let message = 'מצאתי! המספר אינו מורכב מ-2 ראשוניים.';
                panel.classList.add('bg-rose-50', 'border-2', 'border-rose-400', 'scale-105', 'z-10', 'shadow-lg');
                panel.innerHTML = `
                    <div class="w-16 h-16 bg-white rounded-full flex items-center justify-center text-3xl shadow-md border-4 border-rose-400 mb-4 text-rose-500">
                        ✅
                    </div>
                    <h5 class="font-bold text-rose-900 text-xl mb-2">${message}</h5>
                    <div class="bg-white px-4 py-3 rounded-lg border border-rose-200 shadow-sm w-full mt-2">
                        <p class="text-sm text-rose-700 font-bold mb-2">העדות (Certificate):</p>
                        <div class="text-xl font-mono font-black text-slate-800 tracking-wider">
                            [${factors.join(', ')}]
                        </div>
                        <hr class="my-2 border-rose-100">
                        <ul class="text-sm text-right text-slate-600 space-y-1 list-disc list-inside">
                            <li>המכפלה שווה ל-${num}: ${factors.join(' × ')} = ${num}</li>
                            <li>כל הגורמים ראשוניים</li>
                            <li>כמות הגורמים: <b>${factors.length}</b> (שונה מ-2)</li>
                        </ul>
                    </div>
                `;
            }
        } else {
            panel.classList.add('bg-slate-100', 'border-2', 'border-slate-200', 'opacity-70');
            panel.innerHTML = `
                <div class="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center text-2xl mb-4 text-slate-400 grayscale">
                    ❌
                </div>
                <h5 class="font-bold text-slate-500 text-lg mb-2">נכשל במציאת עדות</h5>
                <p class="text-sm text-slate-500 px-4">
                    הטענה שקרית, ולכן אין אף עדות חוקרית שאני יכול להציג למוודא.
                </p>
            `;
        }
    }

    async function runSimulation() {
        const n = parseInt(inputN.value);
        if (isNaN(n) || n < 2) {
            alert('אנא הזן מספר חיובי גדול מ-1');
            return;
        }

        btnRun.disabled = true;
        btnRun.innerHTML = '⏳ מעבד...';

        renderPanel(npPanel, 'np', 'wait');
        renderPanel(conpPanel, 'conp', 'wait');

        await new Promise(r => setTimeout(r, 800)); // Suspense

        const factors = getPrimeFactors(n);
        const hasTwoPrimeFactors = factors.length === 2;

        if (hasTwoPrimeFactors) {
            renderPanel(npPanel, 'np', 'success', factors, n);
            renderPanel(conpPanel, 'conp', 'fail');
        } else {
            renderPanel(npPanel, 'np', 'fail');
            renderPanel(conpPanel, 'conp', 'success', factors, n);
        }

        btnRun.disabled = false;
        btnRun.innerHTML = '🔍 חפש שוב';
    }

    btnRun.addEventListener('click', runSimulation);
    inputN.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') runSimulation();
    });

    // Run once on init
    setTimeout(runSimulation, 500);

    if (window.MathJax) {
        MathJax.typesetPromise([wrapper]).catch(() => {});
    }
}
