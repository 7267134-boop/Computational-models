class SimKleene {
    constructor() {
        this.container = document.getElementById('sim4-math-container');
        this.btnStep = document.getElementById('sim4-btn-step');
        this.title = document.getElementById('sim4-title');
        this.inputL = document.getElementById('sim4-l');
        this.currentLayer = -1;
        this.wordsByLayer = {};
        this.accumulatedWords = new Set();
        this.isAnimating = false;
    }

    parseLang(str) {
        if (!str || str.trim() === '') return [];
        return [...new Set(str.split(',').map(s => s.trim()).filter(s => s !== '').map(s => (s === 'e' || s === 'E' || s === 'ε') ? 'ε' : s))];
    }

    reset() {
        if (this.isAnimating) return;
        this.currentLayer = -1;
        this.wordsByLayer = {};
        this.accumulatedWords = new Set();
        
        // Keep the title
        this.container.innerHTML = '';
        this.container.appendChild(this.title);
        this.title.style.display = 'block';
        
        this.btnStep.innerText = 'חשב את L^0';
        this.btnStep.disabled = false;
    }

    async addLayer() {
        if (this.isAnimating) return;
        
        const L = this.parseLang(this.inputL.value).filter(w => w !== 'ε');
        if(L.length === 0) {
            alert('הכנס מילים לשפה המקורית (שאינן ריקות).');
            return;
        }

        if (this.currentLayer >= 2) {
            alert('הסימולציה מוגבלת ל-3 צעדים כדי למנוע פיצוץ מעריכי באורך ההסבר.');
            return;
        }

        this.isAnimating = true;
        this.title.style.display = 'none';

        if (this.currentLayer === -1) {
            this.currentLayer = 0;
            this.wordsByLayer[0] = ['ε'];
            this.accumulatedWords.add('ε');
            
            await this.renderStep(
                `L^0 = \\{\\epsilon\\}`, 
                `L^* = L^0 \\dots = \\{\\epsilon\\} \\dots`,
                `התחלנו מהבסיס: החזקה האפסית תמיד מכילה רק את המילה הריקה.`
            );
            
            this.btnStep.innerText = 'חשב את L^1';
        } else if (this.currentLayer === 0) {
            this.currentLayer = 1;
            this.wordsByLayer[1] = L;
            L.forEach(w => this.accumulatedWords.add(w));
            
            const l1Str = `{${L.join(', ')}}`;
            const accStr = `{${[...this.accumulatedWords].join(', ')}}`;
            
            await this.renderStep(
                `L^1 = L^0 \\circ L = \\{\\epsilon\\} \\circ L = ${l1Str}`,
                `L^* = L^0 \\cup L^1 \\dots = ${accStr} \\dots`,
                `שרשרנו את התוצאה הקודמת בשפה L. הוספנו את כל המילים באורך 1 (במונחי בלוקים של L).`
            );
            
            this.btnStep.innerText = 'חשב את L^2';
        } else if (this.currentLayer === 1) {
            this.currentLayer = 2;
            const prevWords = this.wordsByLayer[1];
            const newWordsSet = new Set();
            
            for (let w1 of prevWords) {
                for (let w2 of L) {
                    newWordsSet.add(w1 + w2);
                }
            }
            
            const newWords = [...newWordsSet];
            this.wordsByLayer[2] = newWords;
            newWords.forEach(w => this.accumulatedWords.add(w));
            
            const l2Str = `{${newWords.join(', ')}}`;
            const accStr = `{${[...this.accumulatedWords].join(', ')}}`;
            
            await this.renderStep(
                `L^2 = L^1 \\circ L = ${l2Str}`,
                `L^* = L^0 \\cup L^1 \\cup L^2 \\dots = ${accStr} \\dots`,
                `שרשרנו שוב ב-L (כל מילה מ-L^1 קיבלה עוד מילה מ-L בסוף). וכך ממשיכים עד אינסוף!`
            );
            
            this.btnStep.innerText = 'הגעת למקסימום';
            this.btnStep.disabled = true;
        }
        
        this.isAnimating = false;
    }
    
    async renderStep(calcMath, accMath, explanation) {
        const block = document.createElement('div');
        block.className = 'bg-slate-800 border border-slate-700 rounded-lg p-4 opacity-0 transform translate-y-4 transition-all duration-500 shadow-md';
        
        block.innerHTML = `
            <div class="text-emerald-400 font-serif italic text-lg mb-2">
                $${calcMath}$
            </div>
            <div class="text-white font-serif italic text-xl font-bold mb-3 pb-3 border-b border-slate-700">
                $${accMath}$
            </div>
            <div class="text-slate-400 text-sm font-bold" dir="rtl">
                💡 ${explanation}
            </div>
        `;
        
        this.container.appendChild(block);
        if (window.MathJax) MathJax.typesetPromise([block]);
        
        await this.sleep(50);
        block.style.opacity = '1';
        block.style.transform = 'translate-y-0';
        await this.sleep(500);
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.simKleene = new SimKleene();
});
