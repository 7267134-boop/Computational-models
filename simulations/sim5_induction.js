class SimInduction {
    constructor() {
        this.input = document.getElementById('sim5-word-input');
        this.display = document.getElementById('sim5-word-display');
        this.resX = document.getElementById('sim5-res-x');
        this.resSigma = document.getElementById('sim5-res-sigma');
        this.lenX = document.getElementById('sim5-len-x');
        this.mathBreakdown = document.getElementById('sim5-math-breakdown');
        this.equation = document.getElementById('sim5-equation');
        this.isAnimating = false;
        
        if (this.input) {
            this.input.addEventListener('input', () => this.renderWord());
            this.renderWord();
        }
    }

    renderWord() {
        if (this.isAnimating) return;
        const word = this.input.value;
        this.display.innerHTML = '';
        if (this.mathBreakdown) this.mathBreakdown.classList.add('hidden');
        
        if (!word) {
            this.resX.innerText = '?';
            this.resSigma.innerText = '?';
            return;
        }

        for (let i = 0; i < word.length; i++) {
            const span = document.createElement('span');
            span.className = 'inline-block w-12 h-16 mx-1 bg-slate-100 border-2 border-slate-300 rounded-lg flex items-center justify-center text-2xl font-mono font-black text-slate-700 shadow-sm transition-all duration-300';
            span.innerText = word[i];
            span.id = `sim5-char-${i}`;
            this.display.appendChild(span);
        }
        
        this.resX.innerText = '?';
        this.resSigma.innerText = '?';
        this.resX.className = 'font-mono font-black text-3xl text-slate-300 transition-all duration-300';
        this.resSigma.className = 'font-mono font-black text-3xl text-slate-300 transition-all duration-300';
    }

    async runSplit() {
        if (this.isAnimating) return;
        const word = this.input.value;
        if (!word) return;
        
        if (word.length === 0) {
            return;
        }

        this.isAnimating = true;
        this.mathBreakdown.classList.remove('hidden');
        this.resX.innerText = '?';
        this.resSigma.innerText = '?';
        this.equation.innerHTML = '';

        const chars = this.display.children;
        const lastIdx = chars.length - 1;

        for (let i = 0; i < lastIdx; i++) {
            chars[i].classList.remove('bg-slate-100', 'border-slate-300', 'text-slate-700');
            chars[i].classList.add('bg-blue-100', 'border-blue-400', 'text-blue-800', 'scale-110', 'shadow-md');
        }
        
        const xStr = word.substring(0, lastIdx);
        this.resX.innerText = xStr === '' ? 'ε' : xStr;
        this.resX.classList.remove('text-slate-300');
        this.resX.classList.add('text-blue-600', 'scale-110');
        this.lenX.innerText = xStr.length;
        
        await this.sleep(1000);

        chars[lastIdx].classList.remove('bg-slate-100', 'border-slate-300', 'text-slate-700');
        chars[lastIdx].classList.add('bg-rose-100', 'border-rose-400', 'text-rose-800', 'scale-125', 'shadow-lg', 'translate-x-2');
        
        const sigmaStr = word.substring(lastIdx);
        this.resSigma.innerText = sigmaStr;
        this.resSigma.classList.remove('text-slate-300');
        this.resSigma.classList.add('text-rose-600', 'scale-125');
        
        await this.sleep(1000);
        
        for (let i = 0; i < lastIdx; i++) {
            chars[i].classList.remove('scale-110');
        }
        chars[lastIdx].classList.remove('scale-125');
        this.resX.classList.remove('scale-110');
        this.resSigma.classList.remove('scale-125');

        const eqStr = xStr === '' ? 'ε' : xStr;
        this.equation.innerHTML = `$w = x\\sigma = \\text{"${eqStr}"} \\circ \\text{"${sigmaStr}"}$`;
        if (window.MathJax) MathJax.typesetPromise([this.equation]);

        this.isAnimating = false;
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.simInduction = new SimInduction();
});
