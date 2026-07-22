function initSim_sim6_2_rice_analyzer() {
    const wrapperId = 'sim-wrapper-6-2';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    // State
    let state = {
        phase: 1, // 1: identify property type, 2: sort machines
        selectedPropId: null,
        propertyTypeFeedback: null,
        machines: [],
        sortedYes: [],
        sortedNo: [],
        explosion: false
    };

    const properties = [
        { id: 'p1', text: 'המכונה מקבלת את המחרוזת "01"', type: 'behavioral', isTrivial: false, desc: 'תכונה זו תלויה רק בשפה שהמכונה מקבלת, ולכן היא תכונה של שפות.' },
        { id: 'p2', text: 'למכונה יש בדיוק 5 מצבים', type: 'structural', isTrivial: false, desc: 'זוהי תכונה מבנית! יש מכונות שקולות לחלוטין (מקבלות אותה שפה) שלחלקן יש 5 מצבים ולחלקן 6. לכן רייס לא חל פה.' },
        { id: 'p3', text: 'המכונה לא מקבלת אף קלט', type: 'behavioral', isTrivial: false, desc: 'התכונה L(M) = ∅ תלויה רק בשפה. אינה טריוויאלית ולכן לא כריעה.' },
        { id: 'p4', text: 'המכונה מבצעת 100 צעדים ועוצרת', type: 'structural', isTrivial: false, desc: 'סיבוכיות/זמן ריצה הם לא תכונה של השפה עצמה אלא של מנגנון החישוב הספציפי.' },
    ];

    const currentMachines = [
        { id: 'm1', name: '$M_1$', desc: 'מקבלת הכל', lang: '$\\Sigma^*$' },
        { id: 'm2', name: '$M_2$', desc: 'דוחה הכל', lang: '$\\emptyset$' },
        { id: 'm3', name: '$M_3$', desc: 'מקבלת "01"', lang: '{"01"}' }
    ];

    function render() {
        wrapper.innerHTML = `
            <div class="font-sans p-6 bg-slate-50 min-h-[600px] rounded-2xl flex flex-col gap-6" dir="rtl">
                
                <div class="bg-purple-900 text-white p-6 rounded-2xl shadow-lg relative overflow-hidden shrink-0">
                    <div class="absolute -left-10 -top-10 opacity-10">
                        <svg width="200" height="200" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
                    </div>
                    <h2 class="text-3xl font-black mb-2 relative z-10 text-purple-100">מנתח התכונות ומכונת משפט רייס</h2>
                    <p class="text-purple-300 text-sm mb-0 relative z-10 w-4/5">גלה מתי משפט רייס פועל, וראה במו עיניך מדוע אי אפשר להכריע תכונות לא טריוויאליות של שפות!</p>
                </div>

                ${state.phase === 1 ? renderPhase1() : renderPhase2()}
                
            </div>
            
            <style>
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-5px) rotate(-2deg); }
                    75% { transform: translateX(5px) rotate(2deg); }
                }
                .shake-anim { animation: shake 0.4s ease-in-out; }
                
                @keyframes explode {
                    0% { transform: scale(1); opacity: 1; filter: brightness(1); }
                    50% { transform: scale(1.3); opacity: 0.8; filter: brightness(2) hue-rotate(90deg); }
                    100% { transform: scale(0); opacity: 0; }
                }
                .explode-anim { animation: explode 1s forwards ease-in; }
                
                @keyframes popIn {
                    0% { transform: scale(0.8); opacity: 0; }
                    100% { transform: scale(1); opacity: 1; }
                }
                .pop-in { animation: popIn 0.3s ease-out forwards; }
            </style>
        `;

        if (window.MathJax) {
            MathJax.typesetPromise([wrapper]).catch(() => {});
        }
        attachEvents();
    }

    function renderPhase1() {
        return `
            <div class="flex-1 flex flex-col gap-4 pop-in">
                <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 class="text-xl font-bold text-slate-800 mb-4">שלב 1: זיהוי סוג התכונה</h3>
                    <p class="text-slate-600 mb-6">משפט רייס חל <b>אך ורק</b> על תכונות התנהגותיות (של השפה). לחץ על תכונה כדי לבדוק האם היא מבנית או התנהגותית.</p>
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        ${properties.map(p => `
                            <button class="p-4 rounded-xl border-2 text-right transition-all ${state.selectedPropId === p.id ? 'border-purple-500 bg-purple-50 shadow-md' : 'border-slate-200 hover:border-purple-300 bg-slate-50'}" data-action="select-prop" data-id="${p.id}">
                                <div class="font-bold text-slate-800">${p.text}</div>
                            </button>
                        `).join('')}
                    </div>
                </div>
                
                ${state.selectedPropId ? `
                    <div class="bg-white p-6 rounded-xl border-2 ${state.propertyTypeFeedback === 'behavioral' ? 'border-emerald-400 bg-emerald-50' : 'border-amber-400 bg-amber-50'} shadow-sm pop-in">
                        <h4 class="font-bold text-lg mb-2 ${state.propertyTypeFeedback === 'behavioral' ? 'text-emerald-800' : 'text-amber-800'}">
                            ${state.propertyTypeFeedback === 'behavioral' ? '✅ תכונה של שפה (התנהגותית)' : '⚠️ תכונה של מכונה (מבנית/סיבוכיות)'}
                        </h4>
                        <p class="text-slate-700">${properties.find(p => p.id === state.selectedPropId).desc}</p>
                        
                        ${state.propertyTypeFeedback === 'behavioral' ? `
                            <button class="mt-4 px-6 py-2 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-500 transition shadow" data-action="next-phase">
                                המשך לשלב 2: הוכחת אי-כריעות במיון
                            </button>
                        ` : `
                            <div class="mt-4 text-sm font-bold text-amber-700">משפט רייס אינו תקף על תכונה זו. בחר תכונה אחרת.</div>
                        `}
                    </div>
                ` : ''}
            </div>
        `;
    }

    function renderPhase2() {
        const prop = properties.find(p => p.id === state.selectedPropId);
        
        return `
            <div class="flex-1 flex flex-col gap-4 pop-in">
                <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mb-2 relative">
                    <h3 class="text-xl font-bold text-slate-800 mb-2">שלב 2: מכונת רייס מתפוצצת</h3>
                    <p class="text-slate-600 mb-4">הנח שיש לנו מכריע $D$ לתכונה: <b>"${prop.text}"</b>. <br>מיין את המכונות למטה אל הקערות הנכונות (האם המכונה מקיימת את התכונה או לא?).</p>
                    
                    ${state.explosion ? `
                        <div class="absolute inset-0 z-50 flex items-center justify-center bg-white/90 backdrop-blur-sm rounded-xl">
                            <div class="text-center">
                                <div class="text-6xl mb-4 animate-bounce">💥</div>
                                <h2 class="text-3xl font-black text-rose-600 mb-2">פרדוקס! המכריע התפוצץ!</h2>
                                <p class="text-slate-700 max-w-md mx-auto font-bold">ברגע ששמנו מכונה אחת בצד ה"כן" ואחת בצד ה"לא" (תכונה לא טריוויאלית), ניתן בקלות להראות שקיום מכריע לתכונה זו פותר את בעיית העצירה (באמצעות רדוקציה). מכאן, מכריע כזה אינו יכול להיות קיים!</p>
                                <button class="mt-6 px-6 py-2 bg-rose-600 text-white font-bold rounded-lg hover:bg-rose-500" data-action="reset">התחל מחדש</button>
                            </div>
                        </div>
                    ` : ''}

                    <!-- Unsorted Machines -->
                    <div class="flex justify-center gap-4 mb-8 min-h-[60px]">
                        ${state.machines.map(m => `
                            <div class="bg-blue-100 border-2 border-blue-400 text-blue-900 px-4 py-2 rounded-lg font-bold shadow-sm cursor-pointer hover:bg-blue-200 transition-colors flex flex-col items-center" data-action="sort-machine" data-id="${m.id}">
                                <span>${m.name}</span>
                                <span class="text-xs font-normal">${m.desc}</span>
                            </div>
                        `).join('')}
                        ${state.machines.length === 0 ? '<div class="text-slate-400 text-sm italic flex items-center">כל המכונות מוינו!</div>' : ''}
                    </div>

                    <!-- Bowls -->
                    <div class="grid grid-cols-2 gap-8">
                        <!-- YES Bowl -->
                        <div class="bg-emerald-50 border-4 border-emerald-200 rounded-3xl p-6 relative min-h-[150px] flex flex-col items-center transition-all ${state.machines.length>0 ? 'hover:border-emerald-400' : ''}">
                            <div class="absolute -top-4 bg-emerald-500 text-white font-black px-4 py-1 rounded-full text-sm">כן (מקיימות את התכונה)</div>
                            <div class="flex flex-wrap gap-2 mt-4 w-full justify-center">
                                ${state.sortedYes.map(m => `
                                    <div class="bg-emerald-100 border border-emerald-400 text-emerald-900 px-3 py-1 rounded font-bold text-sm" data-action="unsort" data-id="${m.id}" data-from="yes">
                                        ${m.name}
                                    </div>
                                `).join('')}
                            </div>
                            <button class="mt-auto pt-4 text-emerald-600 text-sm font-bold opacity-50 hover:opacity-100 transition-opacity" data-action="force-sort" data-target="yes">העבר לכאן</button>
                        </div>
                        
                        <!-- NO Bowl -->
                        <div class="bg-rose-50 border-4 border-rose-200 rounded-3xl p-6 relative min-h-[150px] flex flex-col items-center transition-all ${state.machines.length>0 ? 'hover:border-rose-400' : ''}">
                            <div class="absolute -top-4 bg-rose-500 text-white font-black px-4 py-1 rounded-full text-sm">לא (אינן מקיימות)</div>
                            <div class="flex flex-wrap gap-2 mt-4 w-full justify-center">
                                ${state.sortedNo.map(m => `
                                    <div class="bg-rose-100 border border-rose-400 text-rose-900 px-3 py-1 rounded font-bold text-sm" data-action="unsort" data-id="${m.id}" data-from="no">
                                        ${m.name}
                                    </div>
                                `).join('')}
                            </div>
                            <button class="mt-auto pt-4 text-rose-600 text-sm font-bold opacity-50 hover:opacity-100 transition-opacity" data-action="force-sort" data-target="no">העבר לכאן</button>
                        </div>
                    </div>
                    
                </div>
            </div>
        `;
    }

    function attachEvents() {
        // Phase 1
        wrapper.querySelectorAll('[data-action="select-prop"]').forEach(b => {
            b.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                const p = properties.find(x => x.id === id);
                state.selectedPropId = id;
                state.propertyTypeFeedback = p.type;
                render();
            });
        });

        wrapper.querySelectorAll('[data-action="next-phase"]').forEach(b => {
            b.addEventListener('click', () => {
                state.phase = 2;
                state.machines = [...currentMachines];
                state.sortedYes = [];
                state.sortedNo = [];
                state.explosion = false;
                render();
            });
        });

        // Phase 2
        let selectedMachineForSort = null;

        wrapper.querySelectorAll('[data-action="sort-machine"]').forEach(b => {
            b.addEventListener('click', (e) => {
                // visual selection
                wrapper.querySelectorAll('[data-action="sort-machine"]').forEach(el => el.classList.remove('ring-4', 'ring-blue-500'));
                e.currentTarget.classList.add('ring-4', 'ring-blue-500');
                selectedMachineForSort = e.currentTarget.getAttribute('data-id');
            });
        });

        wrapper.querySelectorAll('[data-action="force-sort"]').forEach(b => {
            b.addEventListener('click', (e) => {
                if(!selectedMachineForSort) return;
                const target = e.currentTarget.getAttribute('data-target');
                const mIdx = state.machines.findIndex(x => x.id === selectedMachineForSort);
                if(mIdx === -1) return;
                
                const m = state.machines.splice(mIdx, 1)[0];
                if(target === 'yes') {
                    state.sortedYes.push(m);
                } else {
                    state.sortedNo.push(m);
                }
                
                selectedMachineForSort = null;
                checkExplosion();
                render();
            });
        });

        wrapper.querySelectorAll('[data-action="unsort"]').forEach(b => {
            b.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                const from = e.currentTarget.getAttribute('data-from');
                
                let list = from === 'yes' ? state.sortedYes : state.sortedNo;
                const idx = list.findIndex(x => x.id === id);
                if(idx !== -1) {
                    const m = list.splice(idx, 1)[0];
                    state.machines.push(m);
                    render();
                }
            });
        });

        wrapper.querySelectorAll('[data-action="reset"]').forEach(b => {
            b.addEventListener('click', () => {
                state.phase = 1;
                state.selectedPropId = null;
                state.propertyTypeFeedback = null;
                state.explosion = false;
                render();
            });
        });
    }

    function checkExplosion() {
        if(state.sortedYes.length > 0 && state.sortedNo.length > 0) {
            // Both bowls have something -> non-trivial property -> BOOM
            setTimeout(() => {
                state.explosion = true;
                render();
            }, 600);
        }
    }

    render();
}
