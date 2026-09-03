class SimMatrix {
    constructor() {
        this.inputL1 = document.getElementById('sim3-l1');
        this.inputL2 = document.getElementById('sim3-l2');
        this.gridContainer = document.getElementById('sim3-matrix-grid');
        this.warningBox = document.getElementById('sim3-warning-box');
        this.isAnimating = false;
        this.isSwapped = false;
    }

    parseLang(str) {
        if (!str || str.trim() === '') return [];
        return [...new Set(str.split(',').map(s => s.trim()).filter(s => s !== '').map(s => (s === 'e' || s === 'E' || s === 'ε') ? 'ε' : s))];
    }

    async runConcat() {
        if (this.isAnimating) return;
        this.isAnimating = true;

        this.warningBox.classList.add('hidden');

        const rawL1 = this.parseLang(this.inputL1.value);
        const rawL2 = this.parseLang(this.inputL2.value);
        
        const L1 = this.isSwapped ? rawL2 : rawL1;
        const L2 = this.isSwapped ? rawL1 : rawL2;

        if (L1.length === 0 || L2.length === 0) {
            this.gridContainer.innerHTML = '<div class="text-center w-full text-rose-500 font-bold p-8 text-2xl">אחת השפות ריקה, התוצאה היא $\\emptyset$</div>';
            if (window.MathJax && typeof MathJax.typesetPromise === 'function') MathJax.typesetPromise([this.gridContainer]);
            this.isAnimating = false;
            return;
        }

        const displayL1 = L1.slice(0, 5);
        const displayL2 = L2.slice(0, 5);

        this.gridContainer.innerHTML = '';
        this.gridContainer.style.display = 'grid';
        this.gridContainer.style.gridTemplateColumns = `auto repeat(${displayL2.length}, 1fr)`;
        this.gridContainer.style.gap = '8px';

        const tl = document.createElement('div');
        tl.className = 'bg-slate-200 rounded-lg p-2 flex items-center justify-center font-bold text-slate-500 border border-slate-300 shadow-sm text-sm';
        tl.innerHTML = this.isSwapped ? '$L_2 \\circ L_1$' : '$L_1 \\circ L_2$';
        this.gridContainer.appendChild(tl);

        displayL2.forEach(w => {
            const el = document.createElement('div');
            el.className = 'bg-blue-100 text-blue-800 border-2 border-blue-300 rounded-lg p-3 text-center font-mono font-bold text-xl flex items-center justify-center shadow-sm';
            el.innerText = w;
            this.gridContainer.appendChild(el);
        });

        const cells = [];
        for (let r = 0; r < displayL1.length; r++) {
            const rhead = document.createElement('div');
            rhead.className = 'bg-rose-100 text-rose-800 border-2 border-rose-300 rounded-lg p-3 text-center font-mono font-bold text-xl flex items-center justify-center shadow-sm';
            rhead.innerText = displayL1[r];
            this.gridContainer.appendChild(rhead);

            for (let c = 0; c < displayL2.length; c++) {
                const cell = document.createElement('div');
                cell.className = 'bg-white border-2 border-slate-200 rounded-lg p-3 h-16 relative overflow-hidden shadow-inner flex items-center justify-center';
                this.gridContainer.appendChild(cell);
                cells.push({ cell, w1: displayL1[r], w2: displayL2[c] });
            }
        }
        
        if (window.MathJax && typeof MathJax.typesetPromise === 'function') MathJax.typesetPromise([tl]);

        let resultWords = new Set();

        for (let i = 0; i < cells.length; i++) {
            const data = cells[i];
            const word = await this.animateCell(data.cell, data.w1, data.w2);
            resultWords.add(word);
        }

        // Compare L1*L2 vs L2*L1
        let altResultWords = new Set();
        for (let w1 of (this.isSwapped ? rawL1 : rawL2)) {
            for (let w2 of (this.isSwapped ? rawL2 : rawL1)) {
                let s1 = w1 === 'ε' ? '' : w1;
                let s2 = w2 === 'ε' ? '' : w2;
                let res = s1 + s2;
                if(res === '') res = 'ε';
                altResultWords.add(res);
            }
        }

        const resArr = [...resultWords].sort();
        const altArr = [...altResultWords].sort();
        
        let isEqual = resArr.length === altArr.length && resArr.every((val, index) => val === altArr[index]);

        if (!isEqual) {
            this.warningBox.innerHTML = `שים לב! $L_1 \\circ L_2 \\neq L_2 \\circ L_1$. שרשור שפות <b>אינו חילופי</b>.`;
            this.warningBox.classList.remove('hidden');
            if (window.MathJax && typeof MathJax.typesetPromise === 'function') MathJax.typesetPromise([this.warningBox]);
        } else {
            this.warningBox.innerHTML = `במקרה הספציפי הזה, שתי התוצאות שוות, אך <b>באופן כללי שרשור אינו חילופי</b>.`;
            this.warningBox.classList.remove('hidden');
            if (window.MathJax && typeof MathJax.typesetPromise === 'function') MathJax.typesetPromise([this.warningBox]);
        }

        this.isAnimating = false;
    }

    async animateCell(cell, w1, w2) {
        return new Promise(resolve => {
            const str1 = w1 === 'ε' ? '' : w1;
            const str2 = w2 === 'ε' ? '' : w2;
            
            // Phase 1: Ordered Pair
            cell.innerHTML = `
                <div class="flex items-center text-xl font-mono">
                    <span class="text-slate-400 mr-1 transition-opacity duration-1000" id="paren-left">(</span>
                    <span class="text-rose-600 font-bold">${w1}</span>
                    <span class="text-slate-400 mx-1 transition-opacity duration-1000" id="comma">,</span>
                    <span class="text-blue-600 font-bold">${w2}</span>
                    <span class="text-slate-400 ml-1 transition-opacity duration-1000" id="paren-right">)</span>
                </div>
            `;
            
            setTimeout(() => {
                const pL = cell.querySelector('#paren-left');
                const pR = cell.querySelector('#paren-right');
                const comma = cell.querySelector('#comma');
                
                if (pL) pL.style.opacity = '0';
                if (pR) pR.style.opacity = '0';
                if (comma) comma.style.opacity = '0';
                
                setTimeout(() => {
                    const combined = str1 + str2;
                    const finalStr = combined === '' ? 'ε' : combined;
                    cell.innerHTML = `<span class="bg-purple-100 text-purple-900 border border-purple-300 font-mono text-xl font-bold px-2 py-1 rounded shadow-sm">${finalStr}</span>`;
                    resolve(finalStr);
                }, 1000);
            }, 800);
        });
    }

    swapLanguages() {
        if (this.isAnimating) return;
        this.isSwapped = !this.isSwapped;
        
        const l1Label = document.getElementById('sim3-l1-label');
        const l2Label = document.getElementById('sim3-l2-label');
        const swapIcon = document.getElementById('sim3-swap-icon');
        
        if (this.isSwapped) {
            l1Label.innerText = 'קבוצה 2 ($L_2$)';
            l2Label.innerText = 'קבוצה 1 ($L_1$)';
            l1Label.className = 'bg-blue-100 text-blue-700 px-3 py-1 rounded-lg text-sm font-bold shadow-sm inline-block mb-2';
            l2Label.className = 'bg-rose-100 text-rose-700 px-3 py-1 rounded-lg text-sm font-bold shadow-sm inline-block mb-2';
            swapIcon.style.transform = 'rotate(180deg)';
        } else {
            l1Label.innerText = 'קבוצה 1 ($L_1$)';
            l2Label.innerText = 'קבוצה 2 ($L_2$)';
            l1Label.className = 'bg-rose-100 text-rose-700 px-3 py-1 rounded-lg text-sm font-bold shadow-sm inline-block mb-2';
            l2Label.className = 'bg-blue-100 text-blue-700 px-3 py-1 rounded-lg text-sm font-bold shadow-sm inline-block mb-2';
            swapIcon.style.transform = 'rotate(0deg)';
        }
        
        if (window.MathJax && typeof MathJax.typesetPromise === 'function') MathJax.typesetPromise([l1Label, l2Label]);
        this.runConcat();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.simMatrix = new SimMatrix();
});
