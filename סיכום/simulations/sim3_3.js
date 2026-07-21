initSim3_3();

function initSim3_3() {

    window.pdaState = {
        input: '0011',
        currentIndex: 0,
        state: 'q1', // q1, q2, q3, error
        stack: ['$'],
        
        loadInput: function(val) {
            this.input = val;
            this.reset();
        },
        
        reset: function() {
            this.currentIndex = 0;
            this.state = 'q1';
            this.stack = ['$'];
            this.updateUI();
            this.setStatus("האוטומט אופס. מוכן להתחיל.", "text-slate-300");
            document.getElementById('btn-pda-step').disabled = false;
            document.getElementById('btn-pda-step').classList.remove('opacity-50', 'cursor-not-allowed');
            document.getElementById('arrow-1-2').style.width = '0%';
            document.getElementById('arrow-2-3').style.width = '0%';
        },
        
        setStatus: function(msg, colorClass) {
            const el = document.getElementById('pda-status');
            el.className = `mt-8 font-bold text-lg h-12 text-center flex items-center justify-center bg-white border border-slate-200 shadow-sm rounded-lg ${colorClass}`;
            el.innerText = msg;
        },
        
        step: function() {
            if (this.state === 'error' || this.state === 'q3') return;
            
            // If we finished input, we can do epsilon transition to accept if stack matches
            if (this.currentIndex >= this.input.length) {
                if (this.state === 'q2' && this.stack[this.stack.length - 1] === '$') {
                    // transition q2 -> q3 (accept)
                    this.state = 'q3';
                    this.stack.pop();
                    document.getElementById('arrow-2-3').style.width = '100%';
                    this.updateUI();
                    this.setStatus("מילה התקבלה! המחסנית התרוקנה והקלט הסתיים.", "text-emerald-700 bg-emerald-50 border border-emerald-200");
                    document.getElementById('btn-pda-step').disabled = true;
                    document.getElementById('btn-pda-step').classList.add('opacity-50', 'cursor-not-allowed');
                    return;
                } else {
                    this.state = 'error';
                    this.updateUI();
                    if (this.stack.length > 1) {
                        this.setStatus("שגיאה: הקלט הסתיים אך המחסנית אינה ריקה (יש יותר 0 מ-1). השפה דחתה את המילה.", "text-rose-700 bg-rose-50 border border-rose-200");
                    } else {
                        this.setStatus("שגיאה: הקלט הסתיים במצב הלא נכון. המילה נדחתה.", "text-rose-700 bg-rose-50 border border-rose-200");
                    }
                    return;
                }
            }
            
            const char = this.input[this.currentIndex];
            
            if (this.state === 'q1') {
                if (char === '0') {
                    this.stack.push('A');
                    this.currentIndex++;
                    this.updateUI();
                    this.setStatus("קורא '0'. דוחף למחסנית 'A' לטיוטה.", "text-blue-600 font-bold");
                } else if (char === '1') {
                    if (this.stack[this.stack.length - 1] === 'A') {
                        // transition to q2
                        document.getElementById('arrow-1-2').style.width = '100%';
                        this.state = 'q2';
                        this.stack.pop();
                        this.currentIndex++;
                        this.updateUI();
                        this.setStatus("זיהה '1'. שולף 'A' מהמחסנית ועובר ל-q2 (שלב הקיזוז).", "text-indigo-600 font-bold");
                    } else {
                        this.state = 'error';
                        this.updateUI();
                        this.setStatus("שגיאה: מנסה לקרוא '1' אך המחסנית ריקה מ-'A' (יש יותר 1 מ-0). נדחה.", "text-rose-700 bg-rose-50 border border-rose-200");
                    }
                } else {
                    this.state = 'error';
                    this.updateUI();
                }
            } else if (this.state === 'q2') {
                if (char === '1') {
                    if (this.stack[this.stack.length - 1] === 'A') {
                        this.stack.pop();
                        this.currentIndex++;
                        this.updateUI();
                        this.setStatus("קורא '1'. מתקזז עם 'A' מהמחסנית (שליפה).", "text-indigo-600 font-bold");
                    } else {
                        this.state = 'error';
                        this.updateUI();
                        this.setStatus("שגיאה: קורא '1' אבל אין מספיק 'A' במחסנית לקזז! נדחה.", "text-rose-700 bg-rose-50 border border-rose-200");
                    }
                } else if (char === '0') {
                    this.state = 'error';
                    this.updateUI();
                    this.setStatus("שגיאה: קורא '0' אחרי שכבר התחלנו לקרוא אחדות. סדר לא נכון. נדחה.", "text-rose-700 bg-rose-50 border border-rose-200");
                }
            }
        },
        
        updateUI: function() {
            // Update input string display
            let inputHtml = '';
            for (let i = 0; i < this.input.length; i++) {
                if (i < this.currentIndex) {
                    inputHtml += `<span class="text-slate-400">${this.input[i]}</span>`;
                } else if (i === this.currentIndex) {
                    inputHtml += `<span class="text-slate-800 border-b-4 border-emerald-500 pb-1">${this.input[i]}</span>`;
                } else {
                    inputHtml += `<span class="text-slate-400">${this.input[i]}</span>`;
                }
            }
            document.getElementById('pda-input-display').innerHTML = inputHtml;
            
            // Update states
            ['q1', 'q2', 'q3'].forEach(q => {
                const el = document.getElementById('pda-' + q);
                if (el) {
                    el.className = 'w-16 h-16 rounded-full border-2 flex items-center justify-center font-bold font-mono transition-all duration-300 border-slate-300 bg-white text-slate-600 text-xl z-10 relative';
                    if (q === 'q3') {
                        el.className = 'w-16 h-16 rounded-full border-4 border-double flex items-center justify-center font-bold font-mono transition-all duration-300 border-slate-300 bg-white text-slate-600 text-xl z-10 relative shadow-[0_0_15px_rgba(0,0,0,0)]';
                    }
                }
            });
            
            if (this.state !== 'error') {
                const activeEl = document.getElementById('pda-' + this.state);
                if (activeEl) {
                    if (this.state === 'q1') {
                        activeEl.className = 'w-16 h-16 rounded-full border-2 flex items-center justify-center font-bold font-mono transition-all duration-300 border-blue-400 bg-blue-100 text-blue-800 text-xl z-10 relative shadow-[0_0_20px_rgba(96,165,250,0.4)] scale-110';
                    } else if (this.state === 'q2') {
                        activeEl.className = 'w-16 h-16 rounded-full border-2 flex items-center justify-center font-bold font-mono transition-all duration-300 border-purple-400 bg-purple-100 text-purple-800 text-xl z-10 relative shadow-[0_0_20px_rgba(192,132,252,0.4)] scale-110';
                    } else if (this.state === 'q3') {
                        activeEl.className = 'w-16 h-16 rounded-full border-4 border-double flex items-center justify-center font-bold font-mono transition-all duration-300 border-emerald-400 bg-emerald-100 text-emerald-800 text-xl z-10 relative shadow-[0_0_30px_rgba(52,211,153,0.5)] scale-110';
                    }
                }
            } else {
                // error state highlight the current node in red
                let lastQ = this.currentIndex > 0 && this.input[this.currentIndex-1] === '1' ? 'q2' : 'q1';
                if(this.currentIndex === this.input.length) lastQ = 'q2';
                const activeEl = document.getElementById('pda-' + lastQ);
                if (activeEl) {
                    activeEl.className = 'w-16 h-16 rounded-full border-2 flex items-center justify-center font-bold font-mono transition-all duration-300 border-rose-400 bg-rose-100 text-rose-800 text-xl z-10 relative shadow-[0_0_20px_rgba(244,63,94,0.4)] scale-110 animate-pulse';
                }
            }
            
            // Update stack visual
            const stackEl = document.getElementById('pda-stack');
            stackEl.innerHTML = '';
            // Render from bottom to top, but flex-col-reverse makes first child bottom.
            this.stack.forEach((item, idx) => {
                const div = document.createElement('div');
                if (item === '$') {
                    div.className = 'w-full bg-slate-100 text-slate-400 font-mono text-center rounded-lg py-3 text-xl shrink-0 border border-slate-200 transition-all shadow-sm';
                } else {
                    // It's an A! Let's make it look like a cool glowing disk
                    div.className = 'w-full bg-blue-500 text-white font-mono font-bold text-center rounded-lg py-2 text-xl shrink-0 border border-blue-400 shadow-sm transition-all animate-[slideUp_0.3s_ease-out]';
                }
                div.innerText = item;
                stackEl.appendChild(div);
            });
        }
    };
    
    // Add slideUp animation to tailwind manually via style injected dynamically
    const style = document.createElement('style');
    style.innerHTML = `
        @keyframes slideUp {
            from { transform: translateY(-20px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    
    window.pdaState.reset();
}
