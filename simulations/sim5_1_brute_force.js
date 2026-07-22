function initSim_sim5_1_brute_force() {
    const wrapperId = 'sim-wrapper-5-1-2';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    wrapper.innerHTML = `
        <div class="flex flex-col items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-200 w-full" dir="rtl">
            <h3 class="text-2xl font-black text-slate-800 mb-4 text-center">הכרעת ריקנות: כוח גס לעומת BFS</h3>
            <p class="text-slate-600 mb-6 text-center max-w-3xl">
                במקום לחפש מסלול בעזרת BFS, תיאורטית היינו יכולים לבדוק <b>את כל המחרוזות</b> עד אורך $n$ (כמספר המצבים באוטומט).
                אם השפה אינה ריקה, לפי למת הניפוח מובטח שתהיה בה מחרוזת קצרה מ-$n$.<br>
                הבעיה: באלפבית של 2 אותיות, מספר המחרוזות שצריך לבדוק גדל אקספוננציאלית ל-$O(2^n)$.
            </p>

            <div class="flex flex-col w-full max-w-3xl bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-inner mb-6">
                <!-- Control Panel -->
                <div class="bg-slate-800 p-4 flex justify-between items-center text-white">
                    <div class="flex items-center gap-4">
                        <label class="text-sm font-bold">מספר מצבים (n):</label>
                        <input type="number" id="bf-n-input" value="20" min="2" max="50" class="w-16 bg-slate-700 border border-slate-600 rounded px-2 py-1 text-center font-mono">
                    </div>
                    <button id="btn-start-bf" class="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded font-bold shadow-md transition-colors flex items-center gap-2">
                        <span>▶️</span> התחל סריקת כוח גס
                    </button>
                </div>
                
                <!-- Visualization -->
                <div class="p-6 flex flex-col items-center">
                    <div class="w-full flex justify-between text-sm text-slate-500 mb-2 px-2 font-bold">
                        <span>מחרוזות שנבדקו</span>
                        <span>סה"כ מחרוזות לבדיקה</span>
                    </div>
                    
                    <div class="w-full bg-slate-200 h-6 rounded-full overflow-hidden mb-6 relative shadow-inner">
                        <div id="bf-progress-bar" class="bg-emerald-500 h-full transition-all duration-75" style="width: 0%;"></div>
                        <div id="bf-progress-text" class="absolute inset-0 flex items-center justify-center text-xs font-black text-slate-800 mix-blend-overlay">0 / ?</div>
                    </div>

                    <div class="grid grid-cols-2 w-full gap-6">
                        <div class="bg-white border border-slate-200 rounded-lg p-4 flex flex-col items-center shadow-sm">
                            <h4 class="font-bold text-slate-700 mb-2">מחרוזת נבדקת כעת</h4>
                            <div id="bf-current-string" class="text-3xl font-mono text-blue-600 font-bold bg-blue-50 px-4 py-2 rounded-lg w-full text-center truncate">ε</div>
                        </div>
                        
                        <div class="bg-white border border-slate-200 rounded-lg p-4 flex flex-col items-center shadow-sm relative overflow-hidden group">
                            <h4 class="font-bold text-slate-700 mb-2">זמן מוערך (במיליון בדיקות/שניה)</h4>
                            <div id="bf-time-estimate" class="text-3xl font-mono text-rose-600 font-bold bg-rose-50 px-4 py-2 rounded-lg w-full text-center truncate transition-transform duration-300 group-hover:scale-105">0 שניות</div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="bg-blue-50 border-r-4 border-blue-500 p-4 rounded text-blue-800 w-full max-w-3xl">
                <b>מסקנה:</b> למרות שאלגוריתם הכוח הגס עובד ומוכיח שהבעיה <b>כריעה</b>, הוא אינו יעיל בעליל. אלגוריתם זה דורש זמן ריצה אקספוננציאלי. בעזרת BFS פשוט, הבעיה נפתרת בסיבוכיות של $O(|V|+|E|)$ בלבד!
            </div>
        </div>
    `;

    if (window.MathJax) {
        MathJax.typesetPromise([wrapper]).catch(console.error);
    }

    let intervalId = null;

    function formatTime(seconds) {
        if (seconds < 1) return "< 1 שנייה";
        if (seconds < 60) return seconds.toFixed(1) + " שניות";
        if (seconds < 3600) return (seconds / 60).toFixed(1) + " דקות";
        if (seconds < 86400) return (seconds / 3600).toFixed(1) + " שעות";
        if (seconds < 31536000) return (seconds / 86400).toFixed(1) + " ימים";
        if (seconds < 31536000 * 1000) return (seconds / 31536000).toFixed(1) + " שנים";
        return (seconds / (31536000 * 1000000)).toFixed(1) + " מיליון שנים!";
    }

    function startBruteForce() {
        if (intervalId) clearInterval(intervalId);
        
        let n = parseInt(document.getElementById('bf-n-input').value) || 20;
        if (n > 50) {
            n = 50; // cap to prevent BigInt overflow visual mess
            document.getElementById('bf-n-input').value = 50;
        }
        
        // Total strings = 2^(n+1) - 1
        const totalStringsBig = BigInt(2) ** BigInt(n + 1) - BigInt(1);
        const totalStrings = Number(totalStringsBig); // May lose precision for huge n but fine for visual
        
        const timeEstimate = Number(totalStringsBig) / 1_000_000;
        document.getElementById('bf-time-estimate').innerText = formatTime(timeEstimate);
        
        const btn = document.getElementById('btn-start-bf');
        btn.innerHTML = '<span>⏹️</span> עצור סריקה';
        btn.classList.replace('bg-emerald-500', 'bg-rose-500');
        btn.classList.replace('hover:bg-emerald-600', 'hover:bg-rose-600');
        
        let tested = 0;
        const progressEl = document.getElementById('bf-progress-bar');
        const progressText = document.getElementById('bf-progress-text');
        const currentStringEl = document.getElementById('bf-current-string');
        
        const startTime = Date.now();
        
        const getBinaryString = (num) => {
            if (num === 0) return "ε";
            let s = num.toString(2);
            return s.substring(1);
        };

        const updateUI = () => {
            const now = Date.now();
            const elapsedMs = now - startTime;
            
            // Speed: 1 million strings per second = 1000 strings per ms
            tested = elapsedMs * 1000;
            
            if (tested > totalStrings) tested = totalStrings;
            
            const percentage = Math.min((tested / totalStrings) * 100, 100);
            progressEl.style.width = percentage + "%";
            
            // Format big numbers
            let testedDisp = tested.toExponential(2);
            let totalDisp = totalStrings.toExponential(2);
            if (totalStrings < 1000000) {
                testedDisp = Math.floor(tested).toLocaleString();
                totalDisp = totalStrings.toLocaleString();
            }
            
            progressText.innerText = testedDisp + " / " + totalDisp;
            
            // Visual string is modulo to avoid huge strings
            currentStringEl.innerText = getBinaryString(Math.floor(tested) % 1000000);
            
            if (tested >= totalStrings) {
                progressEl.style.width = "100%";
                stopBruteForce();
            }
        };

        intervalId = setInterval(updateUI, 50);
        btn.onclick = stopBruteForce;
    }

    function stopBruteForce() {
        if (intervalId) {
            clearInterval(intervalId);
            intervalId = null;
        }
        const btn = document.getElementById('btn-start-bf');
        btn.innerHTML = '<span>▶️</span> התחל סריקת כוח גס';
        btn.classList.replace('bg-rose-500', 'bg-emerald-500');
        btn.classList.replace('hover:bg-rose-600', 'hover:bg-emerald-600');
        btn.onclick = startBruteForce;
    }

    document.getElementById('btn-start-bf').onclick = startBruteForce;
}
