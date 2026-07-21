class SimEpsilon {
    constructor() {
        this.step1Empty = document.getElementById('sim2-step1-empty');
        this.step2Empty = document.getElementById('sim2-step2-empty');
        this.resEmpty = document.getElementById('sim2-res-empty');
        
        this.step1Epsilon = document.getElementById('sim2-step1-epsilon');
        this.step2Epsilon = document.getElementById('sim2-step2-epsilon');
        this.resEpsilon = document.getElementById('sim2-res-epsilon');
        
        this.btnEmpty = document.getElementById('sim2-btn-empty');
        this.btnEpsilon = document.getElementById('sim2-btn-epsilon');
        
        this.isAnimating = false;
    }

    resetEmpty() {
        this.step1Empty.style.opacity = '0';
        this.step2Empty.style.opacity = '0';
        this.resEmpty.style.opacity = '0';
    }

    resetEpsilon() {
        this.step1Epsilon.style.opacity = '0';
        this.step2Epsilon.style.opacity = '0';
        this.resEpsilon.style.opacity = '0';
    }

    async runEmpty() {
        if(this.isAnimating) return;
        this.isAnimating = true;
        this.btnEmpty.disabled = true;
        
        this.resetEmpty();
        
        await this.sleep(300);
        this.step1Empty.innerHTML = `L &nbsp;&#8728;&nbsp; &empty; &nbsp;=&nbsp; { xy | x &isin; L, y &isin; &empty; }`;
        this.step1Empty.style.opacity = '1';
        
        await this.sleep(1200);
        this.step2Empty.innerHTML = `L &nbsp;&#8728;&nbsp; &empty; &nbsp;=&nbsp; { xy | x &isin; {a, b}, <span class="text-rose-600 font-bold border-b-2 border-rose-600">y &isin; &empty;</span> }`;
        this.step2Empty.style.opacity = '1';
        
        await this.sleep(1200);
        this.resEmpty.innerHTML = `מכיוון שאין אף איבר ב-&empty; שנוכל להציב במקום y, התנאי קורס ואי אפשר לייצר אף מילה.<br/> התוצאה הסופית: <span class="font-mono bg-rose-200 px-2 py-0.5 rounded text-rose-900">&empty;</span>`;
        this.resEmpty.style.opacity = '1';
        
        this.isAnimating = false;
        this.btnEmpty.disabled = false;
    }

    async runEpsilon() {
        if(this.isAnimating) return;
        this.isAnimating = true;
        this.btnEpsilon.disabled = true;
        
        this.resetEpsilon();
        
        await this.sleep(300);
        this.step1Epsilon.innerHTML = `L &nbsp;&#8728;&nbsp; {&epsilon;} &nbsp;=&nbsp; { xy | x &isin; {a, b}, y &isin; {&epsilon;} }`;
        this.step1Epsilon.style.opacity = '1';
        
        await this.sleep(1200);
        this.step2Epsilon.innerHTML = `L &nbsp;&#8728;&nbsp; {&epsilon;} &nbsp;=&nbsp; { x<span class="text-emerald-600 font-bold">&epsilon;</span> | x &isin; {a, b} } &nbsp;=&nbsp; { a<span class="text-emerald-600 font-bold">&epsilon;</span>, b<span class="text-emerald-600 font-bold">&epsilon;</span> }`;
        this.step2Epsilon.style.opacity = '1';
        
        await this.sleep(1200);
        this.resEpsilon.innerHTML = `מכיוון ש- x&epsilon; = x לכל מילה, מתקיים ש- {a&epsilon;, b&epsilon;} = {a, b}.<br/> התוצאה הסופית: <span class="font-mono bg-emerald-200 px-2 py-0.5 rounded text-emerald-900">L</span> (ללא שינוי!)`;
        this.resEpsilon.style.opacity = '1';
        
        this.isAnimating = false;
        this.btnEpsilon.disabled = false;
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.simEpsilon = new SimEpsilon();
});
