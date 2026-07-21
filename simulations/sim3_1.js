initSim3_1();

function initSim3_1() {
    window.regPumpState = {
        i: 1,
        splits: {
            valid: { x: '0', y: '00', z: '01111' },
            invalid: { x: '000', y: '01', z: '111' }
        },
        changeI: function(delta) {
            this.i += delta;
            if (this.i < 0) this.i = 0;
            if (this.i > 5) this.i = 5; 
            this.update();
        },
        update: function() {
            const valEl = document.getElementById('reg-pump-i-value');
            if(valEl) valEl.innerText = this.i;
            
            const splitInput = document.querySelector('input[name="reg-pump-split"]:checked');
            if(!splitInput) return;
            const splitType = splitInput.value;
            const parts = this.splits[splitType];
            
            let yRepeated = '';
            for(let k=0; k<this.i; k++) {
                yRepeated += parts.y;
            }
            
            const fullWord = parts.x + yRepeated + parts.z;
            
            const displayEl = document.getElementById('reg-pump-word-display');
            if(displayEl) {
                const renderPart = (str, isPumped, pumpVarName) => {
                    let res = '';
                    if(isPumped) {
                        if(this.i === 0) {
                            for(let ch of str) res += `<div class="bg-rose-50 text-rose-400 w-10 h-12 flex items-center justify-center rounded-xl text-2xl line-through border border-rose-200 relative group m-1 shadow-sm"><span class="absolute -top-6 text-xs text-rose-400 font-bold opacity-0 group-hover:opacity-100 transition-opacity">${pumpVarName}</span>${ch}</div>`;
                        } else {
                            for(let k=0; k<this.i; k++) {
                                for(let ch of str) res += `<div class="bg-blue-50 text-blue-600 w-10 h-12 flex items-center justify-center rounded-xl text-2xl border border-blue-200 shadow-sm relative group m-1"><span class="absolute -top-6 text-xs text-blue-500 font-bold opacity-0 group-hover:opacity-100 transition-opacity">${pumpVarName}</span>${ch}</div>`;
                            }
                        }
                    } else {
                        for(let ch of str) res += `<div class="bg-white text-slate-600 w-10 h-12 flex items-center justify-center rounded-xl text-2xl border border-slate-200 shadow-sm m-1"><span class="absolute -top-6 text-xs text-slate-400 font-bold opacity-0 group-hover:opacity-100 transition-opacity">${pumpVarName}</span>${ch}</div>`;
                    }
                    return res;
                }
                
                let html = '<div class="flex flex-wrap justify-center items-center gap-1 mt-6">';
                html += renderPart(parts.x, false, 'x');
                html += renderPart(parts.y, true, 'y');
                html += renderPart(parts.z, false, 'z');
                html += '</div>';
                
                displayEl.innerHTML = html;
            }
            
            let isValid = false;
            let reason = '';
            
            const formatMatch = fullWord.match(/^(0*)(1*)$/);
            
            if (!formatMatch) {
                isValid = false;
                reason = 'המילה מכילה אפסים ואחדות מעורבבים (לא תואמת לתבנית $0^*1^*$)';
            } else {
                const numZeros = formatMatch[1].length;
                const numOnes = formatMatch[2].length;
                if (numZeros === numOnes) {
                    isValid = true;
                    reason = `יש בדיוק ${numZeros} אפסים ו-${numOnes} אחדות.`;
                } else {
                    isValid = false;
                    reason = `כמות האפסים (${numZeros}) שונה מכמות האחדות (${numOnes}).`;
                }
            }
            
            const resultBox = document.getElementById('reg-pump-result');
            if(resultBox) {
                if (this.i === 1) {
                    resultBox.className = 'font-bold text-xl p-3 rounded-xl border-2 transition-all duration-300 bg-slate-100 border-slate-300 text-slate-700';
                    resultBox.innerHTML = `$\\in L$ &mdash; זו המילה המקורית ב-$i=1$.`;
                }
                else if (isValid) {
                    resultBox.className = 'font-bold text-xl p-3 rounded-xl border-2 transition-all duration-300 bg-rose-100 border-rose-300 text-rose-800';
                    resultBox.innerHTML = `$\\in L$ &mdash; רגע, המילה נשארה בשפה! השד ניצח! <div class="text-sm mt-1">${reason} (החלוקה רמאית או לא מספקת כדי לשבור)</div>`;
                } else {
                    resultBox.className = 'font-bold text-xl p-3 rounded-xl border-2 transition-all duration-300 bg-emerald-100 border-emerald-300 text-emerald-800';
                    resultBox.innerHTML = `$\\notin L$ &mdash; שברנו את המילה! ניצחנו את השד! <div class="text-sm mt-1">${reason}</div>`;
                }
                
                if(window.MathJax && window.MathJax.typesetPromise) {
                    window.MathJax.typesetPromise([resultBox]).catch(err => console.log('MathJax error', err));
                }
            }
        }
    };
    
    // Slight delay to ensure DOM is ready
    setTimeout(() => {
        if(window.regPumpState) window.regPumpState.update();
    }, 100);
}
