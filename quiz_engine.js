// quiz_engine.js
// Handles rendering of American Questions and Open Questions per tab.

document.addEventListener('DOMContentLoaded', () => {
    if (!window.COURSE_QUESTIONS) return;

    // Find all quiz containers
    const containers = document.querySelectorAll('.quiz-container');
    
    containers.forEach(container => {
        const moduleId = container.getAttribute('data-module');
        const tabId = container.getAttribute('data-tab');
        
        if (window.COURSE_QUESTIONS[moduleId] && window.COURSE_QUESTIONS[moduleId][tabId]) {
            renderQuiz(container, window.COURSE_QUESTIONS[moduleId][tabId]);
        }
    });
});

function renderQuiz(container, data) {
    let html = `
        <div class="mt-12 pt-8 border-t-2 border-slate-200/60">
            <h3 class="text-2xl font-black text-indigo-900 mb-6 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-indigo-500" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                תרגול מתקדם לשלב זה
            </h3>
            
            <div class="space-y-12">
                <!-- American Questions Section -->
                <div class="american-questions">
                    <h4 class="text-xl font-bold text-slate-800 mb-4 border-b pb-2">שאלות אמריקאיות (הערכה עצמית)</h4>
                    <div class="grid gap-6">
    `;

    // Render American Questions
    data.american.forEach((q, idx) => {
        const qId = `q_${Math.random().toString(36).substr(2, 9)}`;
        html += `
            <div class="bg-white/40 backdrop-blur-md border border-white/50 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all" id="${qId}_card">
                <p class="font-bold text-lg text-slate-800 mb-4">${idx + 1}. ${q.question}</p>
                <div class="space-y-3">
        `;
        
        q.options.forEach((opt, oIdx) => {
            const isCorrect = (oIdx === q.correct);
            html += `
                <button onclick="checkAnswer(this, '${qId}', ${isCorrect})" class="w-full text-right p-4 rounded-xl border-2 border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/50 transition-all font-medium text-slate-700 relative overflow-hidden group">
                    <span class="relative z-10">${opt}</span>
                </button>
            `;
        });

        html += `
                </div>
                <div id="${qId}_feedback" class="mt-4 hidden p-4 rounded-xl text-sm leading-relaxed border-l-4">
                    <strong class="block mb-1 text-base feedback-title"></strong>
                    <div class="feedback-text">${q.explanation}</div>
                </div>
            </div>
        `;
    });

    html += `
                    </div>
                </div>

                <!-- Open Questions Section -->
                <div class="open-questions">
                    <h4 class="text-xl font-bold text-slate-800 mb-4 border-b pb-2">שאלות פתוחות אקדמיות (ממ"נים ומבחנים)</h4>
                    <div class="space-y-4">
    `;

    // Render Open Questions
    data.open.forEach((q, idx) => {
        const qId = `open_${Math.random().toString(36).substr(2, 9)}`;
        html += `
            <div class="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div class="p-6">
                    <h5 class="font-bold text-lg text-slate-800 mb-3">שאלה ${idx + 1}</h5>
                    <p class="text-slate-700 leading-relaxed">${q.question}</p>
                </div>
                
                <button onclick="toggleOpenSolution('${qId}')" class="w-full p-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-sm flex justify-center items-center gap-2 transition-colors border-t border-slate-200">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                    </svg>
                    <span>הצג פתרון מודרך</span>
                </button>
                
                <div id="${qId}_solution" class="hidden border-t border-slate-200 bg-white p-6">
                    <div class="prose prose-indigo max-w-none text-slate-700 text-sm leading-loose">
                        ${q.solution}
                    </div>
                </div>
            </div>
        `;
    });

    html += `
                    </div>
                </div>
            </div>
        </div>
    `;

    container.innerHTML = html;
    
    // Process MathJax if available
    if (window.MathJax) {
        MathJax.typesetPromise([container]);
    }
}

// Global functions for inline handlers
window.checkAnswer = function(btn, qId, isCorrect) {
    const card = document.getElementById(`${qId}_card`);
    const feedback = document.getElementById(`${qId}_feedback`);
    const title = feedback.querySelector('.feedback-title');
    
    // Remove previous states from all buttons in this card
    const allBtns = card.querySelectorAll('button');
    allBtns.forEach(b => {
        b.classList.remove('border-emerald-500', 'bg-emerald-50', 'text-emerald-800', 'border-rose-500', 'bg-rose-50', 'text-rose-800');
    });

    if (isCorrect) {
        btn.classList.add('border-emerald-500', 'bg-emerald-50', 'text-emerald-800');
        feedback.className = 'mt-4 p-4 rounded-xl text-sm leading-relaxed border-l-4 border-emerald-500 bg-emerald-50 text-emerald-900 block';
        title.innerText = '✨ תשובה נכונה!';
        
        // Do not disable buttons so the user can explore other explanations
        // allBtns.forEach(b => { if(b !== btn) b.disabled = true; b.classList.add('opacity-50', 'cursor-not-allowed') });
    } else {
        btn.classList.add('border-rose-500', 'bg-rose-50', 'text-rose-800');
        feedback.className = 'mt-4 p-4 rounded-xl text-sm leading-relaxed border-l-4 border-rose-500 bg-rose-50 text-rose-900 block';
        title.innerText = '❌ תשובה שגויה, נסה שוב!';
    }
};

window.toggleOpenSolution = function(qId) {
    const sol = document.getElementById(`${qId}_solution`);
    if (sol.classList.contains('hidden')) {
        sol.classList.remove('hidden');
    } else {
        sol.classList.add('hidden');
    }
};
