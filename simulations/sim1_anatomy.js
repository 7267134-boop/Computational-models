class SimAnatomy {
    constructor() {
        this.input = document.getElementById('sim1-anatomy-input');
        this.slider = document.getElementById('sim1-anatomy-slider');
        this.blocksContainer = document.getElementById('sim1-anatomy-blocks');
        this.ticksContainer = document.getElementById('sim1-anatomy-ticks');
        this.mathConcat = document.getElementById('sim1-math-concat');
        this.mathLength = document.getElementById('sim1-math-length');
        this.mathWarning = document.getElementById('sim1-math-warning');
        
        if(this.input) {
            this.input.addEventListener('input', () => this.initSlider());
            this.slider.addEventListener('input', () => this.updateView());
            this.initSlider();
        }
    }

    initSlider() {
        const val = this.input.value;
        this.slider.max = val.length;
        if(parseInt(this.slider.value) > val.length) {
            this.slider.value = val.length;
        }
        
        this.ticksContainer.innerHTML = '';
        for(let i=0; i<=val.length; i++) {
            const span = document.createElement('span');
            span.innerText = i;
            this.ticksContainer.appendChild(span);
        }
        
        this.updateView();
    }

    updateView() {
        const word = this.input.value;
        const splitIdx = parseInt(this.slider.value);
        
        const prefix = word.substring(0, splitIdx);
        const suffix = word.substring(splitIdx);
        
        this.blocksContainer.innerHTML = '';
        
        if (splitIdx === 0) {
            const epsBlock = document.createElement('div');
            epsBlock.className = 'w-12 h-14 flex items-center justify-center rounded-lg border-2 border-rose-400 bg-rose-50 text-rose-500 font-serif italic text-2xl font-bold shadow-[0_0_15px_rgba(251,113,133,0.4)] animate-pulse';
            epsBlock.innerHTML = '&epsilon;';
            this.blocksContainer.appendChild(epsBlock);
        }
        
        for(let i=0; i<word.length; i++) {
            const block = document.createElement('div');
            block.className = 'w-12 h-14 flex items-center justify-center rounded-lg font-mono text-2xl font-bold transition-all duration-300 shadow-sm';
            
            if (i < splitIdx) {
                block.classList.add('bg-blue-500', 'text-white', 'border-blue-600', 'border', 'transform', 'scale-110', 'shadow-md', 'z-10');
            } else {
                block.classList.add('bg-slate-200', 'text-slate-500', 'opacity-70', 'border-slate-300', 'border');
            }
            block.innerText = word[i];
            this.blocksContainer.appendChild(block);
        }

        if (splitIdx === word.length && word.length > 0) {
            const epsBlock = document.createElement('div');
            epsBlock.className = 'w-12 h-14 flex items-center justify-center rounded-lg border-2 border-rose-400 bg-rose-50 text-rose-500 font-serif italic text-2xl font-bold shadow-[0_0_15px_rgba(251,113,133,0.4)] animate-pulse';
            epsBlock.innerHTML = '&epsilon;';
            this.blocksContainer.appendChild(epsBlock);
        }
        
        // Update Math Formulas
        const wStr = word === "" ? "&epsilon;" : `"${word}"`;
        const rStr = prefix === "" ? "<span class='text-rose-500 font-bold'>&epsilon;</span>" : `"<span class='text-blue-600'>${prefix}</span>"`;
        const sStr = suffix === "" ? "<span class='text-rose-500 font-bold'>&epsilon;</span>" : `"<span class='text-slate-500'>${suffix}</span>"`;
        
        this.mathConcat.innerHTML = `w = r &nbsp;&#8728;&nbsp; s &nbsp;&nbsp;&implies;&nbsp;&nbsp; ${wStr} = ${rStr} &nbsp;&#8728;&nbsp; ${sStr}`;
        
        const wLen = word.length;
        const rLen = prefix.length;
        const sLen = suffix.length;
        
        const rLenStr = rLen === 0 ? "<span class='text-rose-500 font-bold'>0</span>" : `<span class='text-blue-600'>${rLen}</span>`;
        const sLenStr = sLen === 0 ? "<span class='text-rose-500 font-bold'>0</span>" : `<span class='text-slate-500'>${sLen}</span>`;
        
        this.mathLength.innerHTML = `|w| = |r| + |s| &nbsp;&nbsp;&implies;&nbsp;&nbsp; ${wLen} = ${rLenStr} + ${sLenStr}`;
        
        // Contextual Warning / Edge Case
        if (splitIdx === 0) {
            this.mathWarning.className = "mt-4 p-3 rounded-lg text-sm font-bold bg-rose-50 text-rose-800 border border-rose-200 transition-opacity duration-300 opacity-100";
            this.mathWarning.innerHTML = `⚠️ מקרה קצה: הרישא היא המחרוזת הריקה (r = &epsilon;). שים לב שאורכה הוא בדיוק 0, למרות שהיא מסומנת באות.`;
        } else if (splitIdx === word.length) {
            this.mathWarning.className = "mt-4 p-3 rounded-lg text-sm font-bold bg-rose-50 text-rose-800 border border-rose-200 transition-opacity duration-300 opacity-100";
            this.mathWarning.innerHTML = `⚠️ מקרה קצה: הסיפא היא המחרוזת הריקה (s = &epsilon;). שים לב שאורכה הוא בדיוק 0. לכל מילה יש סיפא ריקה בקצה!`;
        } else {
            this.mathWarning.className = "mt-4 p-3 rounded-lg text-sm font-bold bg-slate-50 text-slate-500 border border-transparent transition-opacity duration-300 opacity-100";
            this.mathWarning.innerHTML = `💡 חלוקה רגילה: המחרוזת פוצלה לשני חלקים שאינם ריקים.`;
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.simAnatomy = new SimAnatomy();
});
