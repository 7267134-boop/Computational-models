function initSim_sim5_4_closure_factory() {
    const wrapperId = 'sim-wrapper-5-4-2';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    wrapper.innerHTML = `
        <div class="flex flex-col items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-200 w-full" dir="rtl">
            <h3 class="text-2xl font-black text-slate-800 mb-4 text-center">פס הייצור של משפחות שפות (Closure Factory)</h3>
            <p class="text-slate-600 mb-6 text-center max-w-3xl">
                בחר משפחת שפות ופעולה מתמטית. "פס הייצור" ינסה לייצר שפה חדשה ויבדוק האם התוצר עדיין שייך לאותה משפחה (תכונת סגירות).
            </p>

            <div class="flex flex-col w-full max-w-4xl bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-inner mb-6">
                <!-- Controls -->
                <div class="bg-slate-800 p-6 flex flex-col md:flex-row justify-center gap-8 items-center text-white">
                    <div class="flex flex-col gap-2">
                        <label class="text-sm font-bold text-slate-400">בחר משפחת שפות:</label>
                        <select id="cf-family" class="bg-slate-700 border border-slate-600 rounded-lg px-4 py-2 font-bold outline-none text-white focus:border-indigo-400 transition-colors">
                            <option value="REG">רגולריות (Regular)</option>
                            <option value="CFG">חסרות הקשר (CFG)</option>
                            <option value="R">כריעות (R / Decidable)</option>
                            <option value="RE">ניתנות לזיהוי (RE)</option>
                        </select>
                    </div>
                    
                    <div class="flex flex-col gap-2">
                        <label class="text-sm font-bold text-slate-400">בחר פעולה (אופרטור):</label>
                        <select id="cf-op" class="bg-slate-700 border border-slate-600 rounded-lg px-4 py-2 font-bold outline-none text-white focus:border-indigo-400 transition-colors">
                            <option value="UNION">איחוד (∪)</option>
                            <option value="INTERSECT">חיתוך (∩)</option>
                            <option value="COMPLEMENT">משלים (A̅)</option>
                            <option value="STAR">כוכב קליני (*)</option>
                            <option value="CONCAT">שרשור (∘)</option>
                        </select>
                    </div>
                    
                    <button id="btn-run-cf" class="mt-6 md:mt-0 px-8 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold shadow-md transition-transform hover:scale-105 flex items-center gap-2">
                        <span>⚙️</span> הפעל מכונה
                    </button>
                </div>
                
                <!-- Factory Animation -->
                <div class="p-8 h-80 relative overflow-hidden bg-slate-100 flex items-center justify-center">
                    <!-- Conveyor Belt -->
                    <div class="absolute bottom-12 w-[120%] h-8 bg-slate-800 transform -skew-x-12 border-t-4 border-slate-600 shadow-xl overflow-hidden flex" style="background-image: repeating-linear-gradient(90deg, transparent, transparent 40px, #475569 40px, #475569 80px);">
                    </div>
                    <div class="absolute bottom-10 w-[120%] h-4 bg-slate-900 transform -skew-x-12 border-b-2 border-slate-950"></div>

                    <!-- Input 1 -->
                    <div id="cf-input-1" class="absolute left-10 bottom-24 w-16 h-16 bg-blue-500 rounded-lg border-4 border-blue-300 shadow-lg flex items-center justify-center font-bold text-white text-xl transition-all duration-[1500ms] ease-in-out opacity-0 translate-x-[-100px]">
                        L₁
                    </div>
                    
                    <!-- Input 2 -->
                    <div id="cf-input-2" class="absolute left-32 bottom-24 w-16 h-16 bg-blue-500 rounded-lg border-4 border-blue-300 shadow-lg flex items-center justify-center font-bold text-white text-xl transition-all duration-[1500ms] ease-in-out opacity-0 translate-x-[-100px] delay-200">
                        L₂
                    </div>

                    <!-- The Machine -->
                    <div id="cf-machine" class="absolute left-1/2 transform -translate-x-1/2 bottom-20 w-48 h-40 bg-slate-300 rounded-t-3xl border-4 border-slate-400 shadow-2xl flex flex-col items-center justify-start pt-4 z-10 transition-transform">
                        <div class="w-32 h-16 bg-slate-800 rounded-lg border-4 border-slate-600 flex items-center justify-center mb-2 overflow-hidden relative">
                            <span id="cf-machine-op" class="font-black text-4xl text-emerald-400">∪</span>
                        </div>
                        <div class="flex gap-2 mt-2">
                            <div class="w-4 h-4 rounded-full bg-rose-500" id="cf-light-1"></div>
                            <div class="w-4 h-4 rounded-full bg-yellow-400" id="cf-light-2"></div>
                            <div class="w-4 h-4 rounded-full bg-emerald-500" id="cf-light-3"></div>
                        </div>
                    </div>

                    <!-- Output -->
                    <div id="cf-output" class="absolute right-1/4 bottom-24 w-20 h-20 rounded-lg border-4 shadow-xl flex items-center justify-center font-black text-white text-2xl transition-all duration-[1500ms] ease-out opacity-0 translate-x-0 z-20">
                        ?
                    </div>
                </div>
            </div>

            <div id="cf-feedback" class="p-6 rounded-2xl text-xl font-bold transition-all duration-500 text-center w-full max-w-4xl bg-slate-100 text-slate-500 border border-slate-200">
                בחר הגדרות ולחץ על התחל.
            </div>
        </div>
    `;

    if (window.MathJax) {
        MathJax.typesetPromise([wrapper]).catch(console.error);
    }

    const data = {
        'REG': {
            'UNION': { closed: true, text: 'סגורה. ניתן לבנות אוטומט עם מעברי אפסילון ממצב התחלה חדש לשני האוטומטים המקוריים.' },
            'INTERSECT': { closed: true, text: 'סגורה. ניתן לבנות אוטומט מכפלה קרטזית (DFA).' },
            'COMPLEMENT': { closed: true, text: 'סגורה. הופכים מצבים מקבלים לדוחים ולהיפך ב-DFA.' },
            'STAR': { closed: true, text: 'סגורה. מוספים מעברי אפסילון ממצבים מקבלים חזרה למצב ההתחלה, ומוסיפים מצב התחלה חדש שמקבל.' },
            'CONCAT': { closed: true, text: 'סגורה. מעברי אפסילון ממצבים מקבלים של L1 למצב התחלה של L2.' }
        },
        'CFG': {
            'UNION': { closed: true, text: 'סגורה. הוסף כלל התחלה חדש: S → S1 | S2.' },
            'INTERSECT': { closed: false, text: 'לא סגורה. דוגמה נגדית: החיתוך של a^n b^n c^* ו-a^* b^n c^n ייתן את a^n b^n c^n שאינה CFG!' },
            'COMPLEMENT': { closed: false, text: 'לא סגורה. לפי כללי דה-מורגן, אם הייתה סגורה למשלים (וסגורה לאיחוד), הייתה סגורה לחיתוך. ואנחנו יודעים שהיא לא!' },
            'STAR': { closed: true, text: 'סגורה. הוסף כלל התחלה חדש: S → S1 S | ε.' },
            'CONCAT': { closed: true, text: 'סגורה. הוסף כלל התחלה חדש: S → S1 S2.' }
        },
        'R': {
            'UNION': { closed: true, text: 'סגורה. המכריע יריץ את L1, ואם דחה יריץ את L2. מובטח שיעצור תמיד.' },
            'INTERSECT': { closed: true, text: 'סגורה. המכריע יריץ את L1, ואם קיבל יריץ את L2.' },
            'COMPLEMENT': { closed: true, text: 'סגורה! פשוט הופכים את התשובה של המכריע (מקבל ↔ דוחה). מובטח שיעצור.' },
            'STAR': { closed: true, text: 'סגורה. כריעה על ידי חלוקה לכל התת-מחרוזות האפשריות.' },
            'CONCAT': { closed: true, text: 'סגורה. כריעה על ידי בדיקת כל נקודות הפיצול האפשריות במילה.' }
        },
        'RE': {
            'UNION': { closed: true, text: 'סגורה. נריץ את שתי המכונות במקביל (Dovetailing). אם לפחות אחת מקבלת, נעצור ונקבל.' },
            'INTERSECT': { closed: true, text: 'סגורה. נריץ את L1. אם עוצרת ומקבלת, נריץ את L2.' },
            'COMPLEMENT': { closed: false, text: 'לא סגורה! הרי אם שפה היא RE וגם המקלימה שלה היא RE, משפט מפתח קובע שהיא כריעה. אבל יש שפות RE שאינן כריעות (למשל בעיית העצירה), ולכן המשלים שלהן מחוץ ל-RE!' },
            'STAR': { closed: true, text: 'סגורה. גסיסה זהירה מקבילה (Dovetailing) על כל הפיצולים האפשריים.' },
            'CONCAT': { closed: true, text: 'סגורה. הרצה מקבילה על כל נקודות הפיצול (Dovetailing).' }
        }
    };

    const opSymbols = {
        'UNION': '∪',
        'INTERSECT': '∩',
        'COMPLEMENT': 'C',
        'STAR': '*',
        'CONCAT': '∘'
    };

    let isRunning = false;

    async function runFactory() {
        if(isRunning) return;
        isRunning = true;

        const btn = document.getElementById('btn-run-cf');
        btn.innerHTML = '<span>⏳</span> מעבד...';
        btn.disabled = true;
        btn.classList.replace('bg-emerald-500', 'bg-slate-500');

        const family = document.getElementById('cf-family').value;
        const op = document.getElementById('cf-op').value;
        const resultData = data[family][op];
        const isUnary = (op === 'COMPLEMENT' || op === 'STAR');

        // Setup Machine
        document.getElementById('cf-machine-op').innerText = opSymbols[op];
        
        // Reset inputs/outputs
        const in1 = document.getElementById('cf-input-1');
        const in2 = document.getElementById('cf-input-2');
        const out = document.getElementById('cf-output');
        const feedback = document.getElementById('cf-feedback');
        
        in1.style.transition = 'none';
        in2.style.transition = 'none';
        out.style.transition = 'none';
        
        in1.style.transform = 'translateX(-100px)';
        in2.style.transform = 'translateX(-100px)';
        in1.style.opacity = '0';
        in2.style.opacity = '0';
        
        out.style.transform = 'translateX(0)';
        out.style.opacity = '0';
        out.className = 'absolute right-1/4 bottom-24 w-20 h-20 rounded-lg border-4 shadow-xl flex items-center justify-center font-black text-white text-2xl transition-all duration-[1500ms] ease-out opacity-0 translate-x-0 z-20';
        
        feedback.className = 'p-6 rounded-2xl text-xl font-bold transition-all duration-500 text-center w-full max-w-4xl bg-slate-100 text-slate-500 border border-slate-200';
        feedback.innerText = 'טוען חומרי גלם...';

        // Trigger reflow
        void in1.offsetWidth;

        // 1. Move inputs in
        in1.style.transition = 'all 1.5s linear';
        in1.style.opacity = '1';
        in1.style.transform = 'translateX(350px)';
        
        if (!isUnary) {
            in2.style.transition = 'all 1.5s linear';
            in2.style.opacity = '1';
            in2.style.transform = 'translateX(350px)';
        }

        await new Promise(r => setTimeout(r, 1500));
        
        // 2. Machine processing
        in1.style.opacity = '0';
        if(!isUnary) in2.style.opacity = '0';
        
        document.getElementById('cf-machine').classList.add('scale-110', 'animate-[bounce_0.5s_infinite]');
        feedback.innerText = 'מעבד ובונה את השפה החדשה...';
        
        let lightsInterval = setInterval(() => {
            const l1 = document.getElementById('cf-light-1');
            const l2 = document.getElementById('cf-light-2');
            const l3 = document.getElementById('cf-light-3');
            l1.classList.toggle('opacity-30');
            l2.classList.toggle('opacity-30');
            l3.classList.toggle('opacity-30');
        }, 100);

        await new Promise(r => setTimeout(r, 1500));
        
        // 3. Stop processing, show output
        clearInterval(lightsInterval);
        document.querySelectorAll('#cf-machine div.rounded-full').forEach(l => l.classList.remove('opacity-30'));
        document.getElementById('cf-machine').classList.remove('scale-110', 'animate-[bounce_0.5s_infinite]');
        
        out.style.transition = 'all 1.5s linear';
        out.style.opacity = '1';
        out.style.transform = 'translateX(250px)';
        
        if (resultData.closed) {
            out.classList.add('bg-emerald-500', 'border-emerald-300');
            out.innerText = '✅ V';
            feedback.innerHTML = `<span class="text-emerald-600 text-2xl font-black">סגורה! (Closed)</span><br><br>${resultData.text}`;
            feedback.className = 'p-6 rounded-2xl text-xl font-bold transition-all duration-500 text-center w-full max-w-4xl bg-emerald-50 text-emerald-900 border-4 border-emerald-400 shadow-lg';
        } else {
            out.classList.add('bg-rose-500', 'border-rose-300');
            out.innerText = '❌ X';
            feedback.innerHTML = `<span class="text-rose-600 text-2xl font-black">לא סגורה! (Not Closed)</span><br><br>${resultData.text}`;
            feedback.className = 'p-6 rounded-2xl text-xl font-bold transition-all duration-500 text-center w-full max-w-4xl bg-rose-50 text-rose-900 border-4 border-rose-400 shadow-lg';
        }

        await new Promise(r => setTimeout(r, 1500));
        
        isRunning = false;
        btn.innerHTML = '<span>⚙️</span> הפעל שוב';
        btn.disabled = false;
        btn.classList.replace('bg-slate-500', 'bg-emerald-500');
    }

    document.getElementById('btn-run-cf').addEventListener('click', runFactory);
}
