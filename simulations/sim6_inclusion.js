class SimInclusion {
    constructor() {
        this.pipeAtoB = document.getElementById('sim6-pipe-ab');
        this.pipeBtoA = document.getElementById('sim6-pipe-ba');
        this.statusAtoB = document.getElementById('sim6-status-ab');
        this.statusBtoA = document.getElementById('sim6-status-ba');
        this.finalStatus = document.getElementById('sim6-final-status');
        
        this.btnAtoB = document.getElementById('sim6-btn-ab');
        this.btnBtoA = document.getElementById('sim6-btn-ba');
        
        this.isAtoBDone = false;
        this.isBtoADone = false;
        this.isAnimating = false;
    }

    async runAtoB() {
        if (this.isAnimating || this.isAtoBDone) return;
        this.isAnimating = true;
        this.btnAtoB.disabled = true;
        this.btnAtoB.classList.add('opacity-50', 'cursor-not-allowed');
        
        this.statusAtoB.innerHTML = '<span class="animate-pulse text-indigo-500">מוכיח...</span>';
        await this.animateWords(this.pipeAtoB, 'left');
        
        this.statusAtoB.innerHTML = 'הוכח ✓';
        this.statusAtoB.classList.add('text-emerald-500');
        this.isAtoBDone = true;
        
        this.checkFinal();
        this.isAnimating = false;
    }

    async runBtoA() {
        if (this.isAnimating || this.isBtoADone) return;
        this.isAnimating = true;
        this.btnBtoA.disabled = true;
        this.btnBtoA.classList.add('opacity-50', 'cursor-not-allowed');
        
        this.statusBtoA.innerHTML = '<span class="animate-pulse text-rose-500">מוכיח...</span>';
        await this.animateWords(this.pipeBtoA, 'right');
        
        this.statusBtoA.innerHTML = 'הוכח ✓';
        this.statusBtoA.classList.add('text-emerald-500');
        this.isBtoADone = true;
        
        this.checkFinal();
        this.isAnimating = false;
    }

    async animateWords(container, direction) {
        const words = ['w_1', 'w_2', 'w_3'];
        
        for(let i=0; i<words.length; i++) {
            const wordObj = document.createElement('div');
            const colorClass = direction === 'left' ? 'bg-indigo-600' : 'bg-rose-600';
            wordObj.className = `absolute top-1/2 transform -translate-y-1/2 ${colorClass} text-white font-mono font-bold px-3 py-1.5 rounded-lg text-sm shadow-md`;
            wordObj.innerHTML = `$${words[i]}$`;
            
            if (direction === 'left') {
                wordObj.style.right = '0%';
            } else {
                wordObj.style.left = '0%';
            }
            
            container.appendChild(wordObj);
            if (window.MathJax) MathJax.typesetPromise([wordObj]);
            
            await this.sleep(100);
            
            wordObj.style.transition = 'all 1s ease-in-out';
            
            void wordObj.offsetWidth; // Force reflow
            
            if (direction === 'left') {
                wordObj.style.right = 'calc(100% - 40px)';
            } else {
                wordObj.style.left = 'calc(100% - 40px)';
            }
            
        this.step1Count = 0;
        this.step2Count = 0;
        
        this.proof1Steps = [
            { math: 'יהי $w \\in L \\circ \\{\\epsilon\\}$', desc: 'תמיד מתחילים מלקיחת איבר שרירותי מצד שמאל.' },
            { math: 'לכן $w = uv$ כאשר $u \\in L$ ו-$v \\in \\{\\epsilon\\}$', desc: 'פתיחת ההגדרה של שרשור שפות.' },
            { math: 'מכיוון ש-$v \\in \\{\\epsilon\\}$, בהכרח $v = \\epsilon$', desc: 'הקבוצה $\\{\\epsilon\\}$ מכילה רק את המילה הריקה.' },
            { math: 'לכן $w = u\\epsilon = u$', desc: 'הצבה חזרה. שרשור עם מילה ריקה לא משנה את המילה.' },
            { math: 'מכיוון ש-$u \\in L$, אז $w \\in L$', desc: 'סגירת הטיעון! התחלנו ב-$w$ מצד שמאל והראינו שהוא בימין.' },
            { math: 'מסקנה: $L \\circ \\{\\epsilon\\} \\subseteq L$', desc: 'הוכחנו את הכיוון הראשון.' }
        ];

        this.proof2Steps = [
            { math: 'יהי $w \\in L$', desc: 'לוקחים איבר שרירותי מהצד השמאלי של כיוון זה.' },
            { math: 'נוכל לכתוב את $w$ בצורה: $w = w\\epsilon$', desc: 'טריק נפוץ: הכפלה באיבר ניטרלי.' },
            { math: 'ידוע כי $w \\in L$ (מהנתון) ו-$\\epsilon \\in \\{\\epsilon\\}$', desc: 'חלוקת המילה לשני חלקים שכל אחד מהם שייך לקבוצה הרלוונטית.' },
            { math: 'לכן השרשור $w\\epsilon$ שייך לקבוצה $L \\circ \\{\\epsilon\\}$', desc: 'לפי ההגדרה של שרשור שפות.' },
            { math: 'כלומר $w \\in L \\circ \\{\\epsilon\\}$', desc: 'סגירת הטיעון לכיוון השני.' },
            { math: 'מסקנה: $L \\subseteq L \\circ \\{\\epsilon\\}$', desc: 'הוכחנו את הכיוון השני.' }
        ];
    }

    async stepProof1() {
        if (this.step1Count >= this.proof1Steps.length) return;
        
        const step = this.proof1Steps[this.step1Count];
        await this.addProofStep(this.container1, step, this.step1Count);
        
        this.step1Count++;
        
        if (this.step1Count >= this.proof1Steps.length) {
            this.btn1.innerText = 'הוכחה הושלמה';
            this.btn1.disabled = true;
            this.btn1.classList.add('opacity-50', 'cursor-not-allowed');
            this.btn1.classList.remove('hover:bg-indigo-200');
            this.checkCompletion();
        }
    }

    async stepProof2() {
        if (this.step2Count >= this.proof2Steps.length) return;
        
        const step = this.proof2Steps[this.step2Count];
        await this.addProofStep(this.container2, step, this.step2Count);
        
        this.step2Count++;
        
        if (this.step2Count >= this.proof2Steps.length) {
            this.btn2.innerText = 'הוכחה הושלמה';
            this.btn2.disabled = true;
            this.btn2.classList.add('opacity-50', 'cursor-not-allowed');
            this.btn2.classList.remove('hover:bg-rose-200');
            this.checkCompletion();
        }
    }

    async addProofStep(container, stepData, index) {
        const block = document.createElement('div');
        block.className = 'bg-slate-50 border border-slate-200 p-3 rounded-lg shadow-sm opacity-0 transform translate-x-4 transition-all duration-500 relative group cursor-pointer hover:border-slate-400';
        
        const isFinal = index === this.proof1Steps.length - 1;
        if (isFinal) {
            block.classList.add('bg-emerald-50', 'border-emerald-200', 'border-2');
        }

        block.innerHTML = `
            <div class="font-serif font-bold text-lg text-slate-800 ${isFinal ? 'text-emerald-700' : ''}">
                ${stepData.math}
            </div>
            <div class="absolute -top-10 right-0 bg-slate-800 text-white text-xs font-bold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50" dir="rtl">
                ${stepData.desc}
            </div>
        `;
        
        container.appendChild(block);
        if (window.MathJax) MathJax.typesetPromise([block]);
        
        await this.sleep(50);
        block.classList.remove('opacity-0', 'translate-x-4');
    }

    checkCompletion() {
        if (this.step1Count === this.proof1Steps.length && this.step2Count === this.proof2Steps.length) {
            this.finalStatus.innerHTML = `
                <div class="bg-emerald-100 border-2 border-emerald-400 p-6 rounded-2xl shadow-xl flex items-center justify-center gap-6">
                    <div class="w-16 h-16 bg-emerald-500 text-white rounded-full flex items-center justify-center text-3xl font-black shadow-lg">✓</div>
                    <div>
                        <h4 class="text-2xl font-black text-emerald-800 mb-2">מש"ל (מה שהיה להוכיח)</h4>
                        <p class="text-emerald-700 font-bold text-lg">הוכחנו גם ש-$L_A \\subseteq L_B$ וגם ש-$L_A \\supseteq L_B$.<br>לכן נובע שוויון הקבוצות: <span class="bg-emerald-200 px-2 py-0.5 rounded font-mono font-black">$L_A = L_B$</span></p>
                    </div>
                </div>
            `;
            this.finalStatus.classList.remove('opacity-0', 'scale-90');
            if (window.MathJax) MathJax.typesetPromise([this.finalStatus]);
        }
    }

    reset() {
        this.container1.innerHTML = '';
        this.container2.innerHTML = '';
        this.step1Count = 0;
        this.step2Count = 0;
        
        this.btn1.innerText = 'הצג צעד הבא';
        this.btn1.disabled = false;
        this.btn1.classList.remove('opacity-50', 'cursor-not-allowed');
        this.btn1.classList.add('hover:bg-indigo-200');
        
        this.btn2.innerText = 'הצג צעד הבא';
        this.btn2.disabled = false;
        this.btn2.classList.remove('opacity-50', 'cursor-not-allowed');
        this.btn2.classList.add('hover:bg-rose-200');

        this.finalStatus.innerHTML = '';
        this.finalStatus.classList.add('opacity-0', 'scale-90');
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.simInclusion = new SimInclusion();
});
