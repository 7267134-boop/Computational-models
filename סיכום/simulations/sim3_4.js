initSim3_4();

function initSim3_4() {

    window.cflState = {
        i: 1,
        splits: {
            'ab': { u: 'aa', v: 'a', x: 'b', y: 'b', z: 'bccc', name: 'v,y contain a and b' },
            'bc': { u: 'aaabb', v: 'b', x: 'c', y: 'c', z: 'c', name: 'v,y contain b and c' },
            'c':  { u: 'aaabbb', v: 'c', x: 'c', y: 'c', z: '', name: 'v,y contain only c' }
        },
        
        changeI: function(delta) {
            this.i += delta;
            if (this.i < 0) this.i = 0;
            if (this.i > 4) this.i = 4;
            this.update();
        },
        
        update: function() {
            document.getElementById('cfl-pump-i').innerText = this.i;
            
            const splitInput = document.querySelector('input[name="cfl-split"]:checked');
            if(!splitInput) return;
            const splitType = splitInput.value;
            const parts = this.splits[splitType];
            
            // Build the string parts for display
            let vRepeated = '';
            let yRepeated = '';
            for(let k=0; k<this.i; k++) {
                vRepeated += parts.v;
                yRepeated += parts.y;
            }
            
            const displayEl = document.getElementById('cfl-word-display');
            displayEl.innerHTML = '';
            
            const renderPart = (str, isPumped, pumpVarName) => {
                let res = '';
                if(isPumped) {
                    if(this.i === 0) {
                        for(let ch of str) res += `<div class="bg-rose-50 text-rose-400 w-8 h-10 flex items-center justify-center rounded-xl text-xl line-through border border-rose-200 relative group m-[2px] shadow-sm"><span class="absolute -top-5 text-[10px] text-rose-400 font-bold opacity-0 group-hover:opacity-100 transition-opacity">${pumpVarName}</span>${ch}</div>`;
                    } else {
                        for(let k=0; k<this.i; k++) {
                            for(let ch of str) res += `<div class="bg-fuchsia-50 text-fuchsia-600 w-8 h-10 flex items-center justify-center rounded-xl text-xl border border-fuchsia-200 shadow-sm relative group m-[2px]"><span class="absolute -top-5 text-[10px] text-fuchsia-400 font-bold opacity-0 group-hover:opacity-100 transition-opacity">${pumpVarName}</span>${ch}</div>`;
                        }
                    }
                } else {
                    for(let ch of str) res += `<div class="bg-white text-slate-600 w-8 h-10 flex items-center justify-center rounded-xl text-xl border border-slate-200 shadow-sm m-[2px]"><span class="absolute -top-5 text-[10px] text-slate-400 font-bold opacity-0 group-hover:opacity-100 transition-opacity">${pumpVarName}</span>${ch}</div>`;
                }
                return res;
            }

            let html = '<div class="flex flex-wrap justify-center items-center gap-1 mt-6">';
            html += `<div class="flex flex-col items-center"><div class="text-xs font-bold text-slate-400 mb-1">u</div><div class="flex">${renderPart(parts.u, false, 'u')}</div></div>`;
            html += `<div class="flex flex-col items-center"><div class="text-xs font-bold text-fuchsia-400 mb-1">v</div><div class="flex">${renderPart(parts.v, true, 'v')}</div></div>`;
            html += `<div class="flex flex-col items-center"><div class="text-xs font-bold text-slate-400 mb-1">x</div><div class="flex">${renderPart(parts.x, false, 'x')}</div></div>`;
            html += `<div class="flex flex-col items-center"><div class="text-xs font-bold text-fuchsia-400 mb-1">y</div><div class="flex">${renderPart(parts.y, true, 'y')}</div></div>`;
            html += `<div class="flex flex-col items-center"><div class="text-xs font-bold text-slate-400 mb-1">z</div><div class="flex">${renderPart(parts.z, false, 'z')}</div></div>`;
            html += '</div>';
            
            displayEl.innerHTML = html;
            
            // Calculate total counts
            const fullWord = parts.u + vRepeated + parts.x + yRepeated + parts.z;
            const numA = (fullWord.match(/a/g) || []).length;
            const numB = (fullWord.match(/b/g) || []).length;
            const numC = (fullWord.match(/c/g) || []).length;
            
            let isValid = (numA === numB && numB === numC);
            // Also need to check if order is still a*b*c*, but pumping a valid substring inside a^3b^3c^3 
            // where v,y are homogenous or adjacent won't break order generally unless v or y spans 
            // a boundary and repeats it (e.g. v = 'ab' -> 'abab'). But our v and y are single letters.
            
            let reason = `a=${numA}, b=${numB}, c=${numC}.`;
            
            const resultBox = document.getElementById('cfl-result-box');
            const examContainer = document.getElementById('cfl-exam-text-container');
            const examText = document.getElementById('cfl-exam-text');
            
            if (this.i === 1) {
                resultBox.className = 'text-center font-bold text-xl p-4 rounded-xl border-2 transition-all duration-300 bg-white border-slate-200 text-slate-600 shadow-sm';
                resultBox.innerHTML = `$\\in L$ &mdash; זו המילה המקורית ב-$i=1$. <div class="text-sm mt-1 font-normal">${reason}</div>`;
                examContainer.classList.add('hidden');
            } else {
                if (isValid) {
                    resultBox.className = 'text-center font-bold text-xl p-4 rounded-xl border-2 transition-all duration-300 bg-rose-50 border-rose-200 text-rose-700 shadow-sm';
                    resultBox.innerHTML = `$\\in L$ &mdash; רגע, המילה נשארה בשפה! השד ניצח! <div class="text-sm mt-1 font-normal">${reason}</div>`;
                    examContainer.classList.add('hidden');
                } else {
                    resultBox.className = 'text-center font-bold text-xl p-4 rounded-xl border-2 transition-all duration-300 bg-emerald-50 border-emerald-200 text-emerald-700 shadow-sm';
                    resultBox.innerHTML = `$\\notin L$ &mdash; יצאנו מהשפה! ניצחנו את השד! <div class="text-sm mt-1 font-normal">${reason} \u2014 הכמויות אינן זהות!</div>`;
                    examContainer.classList.remove('hidden');
                    
                    let proof = `\\text{If the demon chooses } vxy \\text{ such that } ${parts.name}: \\\\`;
                    proof += `\\text{We pump with } i=${this.i}. \\\\`;
                    proof += `\\text{The new string has } ${numA} \\text{ a's, } ${numB} \\text{ b's, and } ${numC} \\text{ c's.} \\\\`;
                    proof += `\\text{Since the quantities are not all equal, the pumped string } \\notin L.`;
                    
                    examText.innerHTML = `$$${proof}$$`;
                }
            }
            
            if(window.MathJax && window.MathJax.typesetPromise) {
                window.MathJax.typesetPromise([document.getElementById('sim-wrapper-4')]).catch(err => console.log(err));
            }
        }
    };
    
    // Delay to let MathJax load
    setTimeout(() => {
        if(window.cflState) window.cflState.update();
    }, 100);
}
