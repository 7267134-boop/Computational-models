class LanguageOperationsSimulator {
    constructor() {
        this.alphabet = ['a', 'b', 'c'];
        this.isAnimating = false;
        
        // Bind functions to global for HTML buttons
        window.simLangOps = this;
    }

    // Initialize or Reset
    reset() {
        if(this.isAnimating) return;
        document.getElementById('sim-ops-l1').value = 'a, ab';
        document.getElementById('sim-ops-l2').value = 'b, ε';
        document.getElementById('sim-ops-result-math').innerHTML = '$\\text{התוצאה תופיע כאן}$';
        document.getElementById('sim-ops-result-visual').innerHTML = '';
        document.getElementById('sim-ops-status').innerText = 'מצב: ממתין לפעולה...';
        if (window.MathJax) MathJax.typesetPromise([document.getElementById('sim-ops-result-math')]);
    }

    generateRandom(id) {
        if(this.isAnimating) return;
        const numWords = Math.floor(Math.random() * 4) + 1; // 1 to 4 words
        const lang = new Set();
        for(let i=0; i<numWords; i++) {
            const wordLen = Math.floor(Math.random() * 3); // 0 to 2 length
            if(wordLen === 0) {
                lang.add('ε');
            } else {
                let w = '';
                for(let j=0; j<wordLen; j++) w += this.alphabet[Math.floor(Math.random() * this.alphabet.length)];
                lang.add(w);
            }
        }
        document.getElementById(id).value = Array.from(lang).join(', ');
        
        // Add a small pulse animation to the input
        const inputEl = document.getElementById(id);
        inputEl.classList.remove('animate-pulse');
        void inputEl.offsetWidth; // trigger reflow
        inputEl.classList.add('animate-pulse');
        setTimeout(() => inputEl.classList.remove('animate-pulse'), 500);
    }

    parseLang(str) {
        if (!str || str.trim() === '' || str.trim() === '∅') return [];
        return Array.from(new Set(str.split(',').map(s => s.trim()).filter(s => s !== '').map(s => s.toLowerCase() === 'e' ? 'ε' : s)));
    }

    // --- Math Operations ---
    opUnion(l1, l2) { return Array.from(new Set([...l1, ...l2])); }
    opIntersect(l1, l2) { return l1.filter(x => l2.includes(x)); }
    opDiff(l1, l2) { return l1.filter(x => !l2.includes(x)); }
    opReverse(l1) { return Array.from(new Set(l1.map(w => w === 'ε' ? 'ε' : w.split('').reverse().join('')))); }
    opConcat(l1, l2) {
        if(l1.length === 0 || l2.length === 0) return [];
        const res = new Set();
        for(let w1 of l1) {
            for(let w2 of l2) {
                let p1 = w1 === 'ε' ? '' : w1;
                let p2 = w2 === 'ε' ? '' : w2;
                res.add((p1 + p2) === '' ? 'ε' : (p1 + p2));
            }
        }
        return Array.from(res);
    }
    
    // Bounded complement relative to Sigma <= 3 (for 'a', 'b')
    opComplement(l1) {
        const universe = new Set(['ε']);
        const letters = ['a', 'b'];
        // Length 1
        for(let c of letters) universe.add(c);
        // Length 2
        for(let c1 of letters) for(let c2 of letters) universe.add(c1+c2);
        // Length 3
        for(let c1 of letters) for(let c2 of letters) for(let c3 of letters) universe.add(c1+c2+c3);
        
        const res = [];
        for(let w of universe) {
            if(!l1.includes(w)) res.push(w);
        }
        return res; // Note: For visual brevity, we'll cap the output if it's too big
    }

    // Main Execution
    async runOperation(op) {
        if(this.isAnimating) return;
        this.isAnimating = true;
        
        const l1Str = document.getElementById('sim-ops-l1').value;
        const l2Str = document.getElementById('sim-ops-l2').value;
        const l1 = this.parseLang(l1Str);
        const l2 = this.parseLang(l2Str);
        
        const statusEl = document.getElementById('sim-ops-status');
        const visualBox = document.getElementById('sim-ops-result-visual');
        const mathBox = document.getElementById('sim-ops-result-math');
        
        visualBox.innerHTML = '';
        mathBox.style.opacity = 0;
        
        let result = [];
        let prefixMath = '';
        
        statusEl.innerText = 'מחשב תוצאה ומכין אנימציה...';
        
        // Wait a beat for UI
        await new Promise(r => setTimeout(r, 400));
        
        switch(op) {
            case 'union':
                result = this.opUnion(l1, l2);
                prefixMath = 'L_1 \\cup L_2';
                break;
            case 'intersect':
                result = this.opIntersect(l1, l2);
                prefixMath = 'L_1 \\cap L_2';
                break;
            case 'diff':
                result = this.opDiff(l1, l2);
                prefixMath = 'L_1 \\setminus L_2';
                break;
            case 'concat':
                result = this.opConcat(l1, l2);
                prefixMath = 'L_1 \\circ L_2';
                break;
            case 'reverse':
                result = this.opReverse(l1);
                prefixMath = 'L_1^R';
                break;
            case 'complement':
                result = this.opComplement(l1);
                prefixMath = '\\overline{L_1} \\cap \\Sigma^{\\le 3}_{a,b}';
                // Show bounded universe warning
                statusEl.innerHTML = '<span class="text-amber-600 font-bold">המשלים אינסופי - חותך לשפה מוגבלת אורך 3 מעל {a,b}...</span>';
                await new Promise(r => setTimeout(r, 1500));
                break;
        }
        
        // Cap visual results at 15 words to prevent overwhelming the DOM
        const isCapped = result.length > 15;
        const visualResult = isCapped ? result.slice(0, 15) : result;
        
        statusEl.innerText = 'מרכיב את השפה החדשה...';
        
        // Staggered DOM Animation
        for(let i=0; i<visualResult.length; i++) {
            const w = visualResult[i];
            const tile = document.createElement('div');
            tile.className = 'inline-flex items-center justify-center min-w-[3rem] px-3 py-2 m-1 bg-gradient-to-br from-indigo-500 to-blue-600 text-white font-mono font-bold text-xl rounded-xl shadow-lg border border-indigo-400 opacity-0 transform scale-50 transition-all duration-300';
            if(w === 'ε') {
                tile.className = 'inline-flex items-center justify-center min-w-[3rem] px-3 py-2 m-1 bg-gradient-to-br from-rose-400 to-rose-500 text-white font-mono font-bold text-xl rounded-xl shadow-lg border border-rose-300 opacity-0 transform scale-50 transition-all duration-300';
            }
            tile.innerText = w;
            visualBox.appendChild(tile);
            
            // Trigger animation
            await new Promise(r => setTimeout(r, 100)); // Delay between tiles
            tile.classList.remove('opacity-0', 'scale-50');
            tile.classList.add('opacity-100', 'scale-100');
        }
        
        if (isCapped) {
            const dots = document.createElement('div');
            dots.className = 'inline-flex items-center justify-center px-3 py-2 m-1 bg-slate-200 text-slate-600 font-bold rounded-xl opacity-0 transform scale-50 transition-all duration-300';
            dots.innerText = '... ועוד';
            visualBox.appendChild(dots);
            setTimeout(() => {
                dots.classList.remove('opacity-0', 'scale-50');
                dots.classList.add('opacity-100', 'scale-100');
            }, 100);
        }

        if(result.length === 0) {
            visualBox.innerHTML = '<span class="text-3xl font-black text-slate-400 p-4 border-2 border-dashed border-slate-300 rounded-2xl">$\\emptyset$</span>';
        }
        
        // Final Math String
        statusEl.innerText = 'פעולה הושלמה.';
        
        let mathResStr = '';
        if(result.length === 0) {
            mathResStr = `$${prefixMath} = \\emptyset$`;
        } else {
            const resArrStrs = visualResult.map(w => w === 'ε' ? '\\epsilon' : `\\text{${w}}`);
            if(isCapped) resArrStrs.push('\\dots');
            mathResStr = `$${prefixMath} = \\{ ${resArrStrs.join(', ')} \\}$`;
        }
        
        mathBox.innerHTML = mathResStr;
        if(window.MathJax) {
            await MathJax.typesetPromise([mathBox, visualBox]).catch(() => {});
        }
        mathBox.style.opacity = 1;
        
        this.isAnimating = false;
    }
}

// Auto-initialize when script loads
document.addEventListener('DOMContentLoaded', () => {
    window.simOperationsEngine = new LanguageOperationsSimulator();
});
