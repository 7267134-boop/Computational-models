function initSim_sim7_2_np_verifier() {
    const wrapperId = 'sim-wrapper-7-2';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    // Graph definition
    const nodes = [
        { id: 0, x: 150, y: 50, color: null },
        { id: 1, x: 250, y: 150, color: null },
        { id: 2, x: 200, y: 250, color: null },
        { id: 3, x: 100, y: 250, color: null },
        { id: 4, x: 50, y: 150, color: null }
    ];
    
    // Edges (node pairs)
    const edges = [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 0], // Outer pentagon
        [0, 2], [0, 3] // Inner chords to make it require 3 colors
    ];

    const colors = ['bg-slate-200', 'bg-rose-500', 'bg-emerald-500', 'bg-blue-500'];
    const colorNames = ['ללא צבע', 'אדום', 'ירוק', 'כחול'];

    let state = {
        nodes: JSON.parse(JSON.stringify(nodes)),
        phase: 'input', // 'input', 'verifying', 'result'
        currentEdgeIdx: 0,
        isValid: true,
        log: []
    };

    function reset() {
        state.nodes.forEach(n => n.color = 0);
        state.phase = 'input';
        state.currentEdgeIdx = 0;
        state.isValid = true;
        state.log = [];
        render();
    }

    function autoSolve() {
        // A valid 3-coloring for this specific graph
        state.nodes[0].color = 1; // Red
        state.nodes[1].color = 2; // Green
        state.nodes[2].color = 3; // Blue
        state.nodes[3].color = 2; // Green
        state.nodes[4].color = 3; // Blue
        render();
    }

    function toggleNodeColor(id) {
        if (state.phase !== 'input') return;
        state.nodes[id].color = (state.nodes[id].color + 1) % colors.length;
        if (state.nodes[id].color === 0) state.nodes[id].color = 1; // Skip 'no color' once started
        render();
    }

    function verify() {
        // Check if all nodes are colored
        if (state.nodes.some(n => n.color === 0 || n.color === null)) {
            alert('יש לצבוע את כל הקודקודים קודם (לחיצה עליהם)!');
            return;
        }
        
        state.phase = 'verifying';
        state.currentEdgeIdx = 0;
        state.isValid = true;
        state.log = ['המוודא (Verifier) מתחיל לרוץ... פולינומי ביחס לגודל הגרף $O(|V|+|E|)$.'];
        render();
        
        verifyStep();
    }

    function verifyStep() {
        if (state.currentEdgeIdx >= edges.length || !state.isValid) {
            state.phase = 'result';
            if (state.isValid) {
                state.log.push('<span class="text-emerald-600 font-bold">אימות הושלם בהצלחה! העדות תקינה. הפתרון נמצא ב-NP.</span>');
            }
            render();
            return;
        }

        const [u, v] = edges[state.currentEdgeIdx];
        const c1 = state.nodes[u].color;
        const c2 = state.nodes[v].color;

        if (c1 === c2) {
            state.isValid = false;
            state.log.push(\`<span class="text-rose-600 font-bold">שגיאה! קודקוד \${u} וקודקוד \${v} באותו צבע. העדות נדחתה.</span>\`);
        } else {
            state.log.push(\`בדיקת קשת (\${u},\${v}): צבעים שונים. תקין.\`);
        }

        render();

        setTimeout(() => {
            if (state.isValid) {
                state.currentEdgeIdx++;
                verifyStep();
            } else {
                state.phase = 'result';
                render();
            }
        }, 800);
    }

    function render() {
        let svgEdges = '';
        edges.forEach((edge, idx) => {
            const u = state.nodes[edge[0]];
            const v = state.nodes[edge[1]];
            
            let edgeClass = "stroke-slate-300 stroke-2";
            if (state.phase === 'verifying' || state.phase === 'result') {
                if (idx < state.currentEdgeIdx) {
                    edgeClass = "stroke-emerald-400 stroke-[4px]"; // Verified OK
                } else if (idx === state.currentEdgeIdx && !state.isValid && state.phase === 'result') {
                    edgeClass = "stroke-rose-500 stroke-[4px]"; // Failed here
                } else if (idx === state.currentEdgeIdx) {
                    edgeClass = "stroke-blue-500 stroke-[4px] animate-pulse"; // Currently checking
                }
            }
            
            svgEdges += \`<line x1="\${u.x}" y1="\${u.y}" x2="\${v.x}" y2="\${v.y}" class="\${edgeClass} transition-all duration-300"></line>\`;
        });

        wrapper.innerHTML = \`
            <div class="font-sans p-6 bg-slate-50 min-h-[600px] rounded-2xl flex flex-col gap-6" dir="rtl">
                
                <div class="bg-teal-900 text-white p-6 rounded-2xl shadow-lg relative overflow-hidden shrink-0">
                    <h2 class="text-3xl font-black mb-2 text-teal-100">המוודא של NP: קל לבדוק, קשה למצוא</h2>
                    <p class="text-teal-300 text-sm mb-0">בעיית 3-צביעה (3COLOR) היא NP-Complete. קשה מאוד למצוא צביעה חוקית כשהגרף ענק (אקספוננציאלי). אבל אם מישהו מספק לכם פתרון מוצע ("עדות"), קל מאוד לבדוק אותו - פשוט עוברים על כל הקשתות (פולינומי).</p>
                </div>

                <div class="flex flex-col lg:flex-row gap-6 flex-1">
                    
                    <!-- Graph UI -->
                    <div class="w-full lg:w-1/2 flex flex-col gap-4">
                        <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center">
                            
                            <h3 class="text-xl font-bold text-slate-800 mb-2 w-full text-right">הלקוח (Prover): מספק את העדות</h3>
                            <p class="text-sm text-slate-500 w-full text-right mb-6">לחץ על הקודקודים כדי למצוא פתרון לצביעה, ואז הגש למוודא.</p>
                            
                            <div class="relative w-[300px] h-[300px] border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 mb-6">
                                <svg width="300" height="300" class="absolute inset-0 z-0">
                                    \${svgEdges}
                                </svg>
                                
                                \${state.nodes.map(n => \`
                                    <div class="absolute w-12 h-12 -ml-6 -mt-6 rounded-full border-4 border-white shadow-md flex items-center justify-center font-bold text-white cursor-pointer hover:scale-110 transition-transform z-10 \${colors[n.color || 0]}" 
                                         style="left: \${n.x}px; top: \${n.y}px;"
                                         onclick="toggleNodeColor(\${n.id})">
                                         \${n.id}
                                    </div>
                                \`).join('')}
                            </div>

                            <div class="flex gap-4">
                                <button class="px-6 py-2 bg-slate-600 text-white font-bold rounded-lg hover:bg-slate-500 disabled:opacity-50 transition" onclick="autoSolve()" \${state.phase !== 'input' ? 'disabled' : ''}>
                                    פתור אוטומטית (כוח גס)
                                </button>
                                <button class="px-6 py-2 bg-rose-600 text-white font-bold rounded-lg hover:bg-rose-500 transition" onclick="reset()">
                                    נקה
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Verifier UI -->
                    <div class="w-full lg:w-1/2 flex flex-col gap-4">
                        <div class="bg-white p-6 rounded-xl border-t-4 border-t-teal-500 shadow-sm flex-1 flex flex-col">
                            <h3 class="text-xl font-bold text-teal-800 mb-2">המוודא (Verifier)</h3>
                            <p class="text-sm text-slate-500 mb-6">המוודא מקבל את העדות ומבצע בדיקה דטרמיניסטית פולינומית.</p>
                            
                            <button class="w-full py-4 bg-teal-600 text-white font-black text-xl rounded-xl hover:bg-teal-500 disabled:opacity-50 disabled:bg-slate-400 transition shadow-lg mb-6" onclick="verify()" \${state.phase !== 'input' ? 'disabled' : ''}>
                                השתמש במוודא (Verify!)
                            </button>

                            <div class="flex-1 bg-slate-900 rounded-xl p-4 font-mono text-sm overflow-y-auto" style="min-height: 150px;">
                                \${state.log.length === 0 ? '<span class="text-slate-500">ממתין לעדות...</span>' : ''}
                                \${state.log.map((entry, i) => \`
                                    <div class="mb-2 \${i === state.log.length-1 ? 'text-white' : 'text-slate-400'} animate-fade-in">\${entry}</div>
                                \`).join('')}
                            </div>
                        </div>
                    </div>

                </div>
            </div>
            <style>
                @keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-in { animation: fadeIn 0.3s ease-out forwards; }
            </style>
        \`;

        // We attach inline DOM onclick handlers to window.toggleNodeColor etc for this specific instance to keep it self-contained
        window.toggleNodeColor = toggleNodeColor;
        window.autoSolve = autoSolve;
        window.reset = reset;
        window.verify = verify;

        if (window.MathJax) {
            MathJax.typesetPromise([wrapper]);
        }
    }

    render();
}
