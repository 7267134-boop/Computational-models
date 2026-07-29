function initSim_vc_hampath() {
    const wrapperId = 'sim-wrapper-7-12';
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    let state = {
        uInCover: true,
        vInCover: false,
        traversal: null, // null, 'u_only', 'v_only', 'both'
        animating: false,
        step: 0
    };

    function render() {
        // Evaluate valid traversal paths
        let pathDesc = "";
        if (state.uInCover && !state.vInCover) {
            pathDesc = "המסלול חייב לעבור דרך הגאדג'ט מצד $u$ בלבד ולכסות את כל צומתי הגאדג'ט.";
        } else if (!state.uInCover && state.vInCover) {
            pathDesc = "המסלול חייב לעבור דרך הגאדג'ט מצד $v$ בלבד ולכסות את כל צומתי הגאדג'ט.";
        } else if (state.uInCover && state.vInCover) {
            pathDesc = "ניתן להיכנס לגאדג'ט גם מצד $u$ (ולכסות חלק מהצמתים) וגם מצד $v$ (ולכסות את השאר).";
        } else {
            pathDesc = "שגיאה! אין כיסוי לקשת. אי אפשר לכסות את כל צומתי הגאדג'ט בלי להיתקע.";
        }

        wrapper.innerHTML = `
            <div class="font-sans flex flex-col gap-6 p-8 bg-gradient-to-br from-emerald-50 to-teal-50 min-h-[600px] rounded-2xl shadow-inner border border-slate-200" dir="rtl">
                
                <div class="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-emerald-200">
                    <div>
                        <h2 class="text-2xl font-black text-emerald-900 mb-2">גאדג'ט הקשת: $VERTEX-COVER \\leq_p HAMPATH$</h2>
                        <p class="text-emerald-800">איך הופכים קשת (שדורשת כיסוי מצד $u$ או $v$) לרכיב במסלול המילטון? הגאדג'ט מאפשר מעבר תקין <b>רק אם</b> נכנסנו אליו לפחות מאחד הצדדים.</p>
                    </div>
                </div>

                <div class="flex flex-col md:flex-row gap-6 flex-1">
                    
                    <!-- Controls -->
                    <div class="w-full md:w-1/3 flex flex-col gap-4">
                        <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex-1 flex flex-col relative overflow-hidden">
                            <div class="absolute top-0 right-0 w-2 h-full bg-emerald-500"></div>
                            
                            <h3 class="font-bold text-slate-800 mb-4 text-lg">קבע האם הצמתים בכיסוי ה-$VC$:</h3>
                            
                            <div class="flex flex-col gap-4 mb-6">
                                <label class="flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${state.uInCover ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-200'}">
                                    <input type="checkbox" class="w-5 h-5 accent-emerald-600" data-node="u" ${state.uInCover ? 'checked' : ''} ${state.animating ? 'disabled' : ''}>
                                    <span class="font-bold text-lg">צומת $u$ נמצא בכיסוי</span>
                                </label>
                                
                                <label class="flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${state.vInCover ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-200'}">
                                    <input type="checkbox" class="w-5 h-5 accent-emerald-600" data-node="v" ${state.vInCover ? 'checked' : ''} ${state.animating ? 'disabled' : ''}>
                                    <span class="font-bold text-lg">צומת $v$ נמצא בכיסוי</span>
                                </label>
                            </div>

                            <button class="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-lg rounded-xl shadow-lg shadow-emerald-200 transition-transform transform hover:-translate-y-1 mt-auto" data-action="run" ${state.animating ? 'disabled' : ''}>
                                נסה למצוא מסלול המילטון
                            </button>
                        </div>
                    </div>

                    <!-- Gadget Visualization -->
                    <div class="w-full md:w-2/3 bg-slate-900 rounded-2xl shadow-xl relative overflow-hidden flex flex-col items-center justify-center p-6 min-h-[400px]">
                        
                        <div class="text-center mb-8 relative z-10">
                            <h4 class="text-xl font-bold ${(!state.uInCover && !state.vInCover) ? 'text-rose-400' : 'text-emerald-400'}">${pathDesc}</h4>
                        </div>
                        
                        <div class="relative w-full max-w-[500px] h-[300px]">
                            <!-- SVG drawing of the gadget -->
                            <svg class="absolute inset-0 w-full h-full" viewBox="0 0 500 300">
                                
                                <!-- Background lines (all possible paths) -->
                                <g stroke="#334155" stroke-width="4" stroke-dasharray="8 4" fill="none">
                                    <!-- U to V transitions -->
                                    <path d="M 100,50 L 150,250" />
                                    <path d="M 150,250 L 200,50" />
                                    <path d="M 200,50 L 250,250" />
                                    <path d="M 250,250 L 300,50" />
                                    <path d="M 300,50 L 350,250" />
                                    <path d="M 350,250 L 400,50" />
                                    
                                    <!-- Horizontal U path -->
                                    <path d="M 50,50 L 100,50 L 200,50 L 300,50 L 400,50 L 450,50" />
                                    <!-- Horizontal V path -->
                                    <path d="M 50,250 L 150,250 L 250,250 L 350,250 L 450,250" />
                                </g>

                                <!-- Active Animated Path -->
                                ${renderAnimatedPath()}

                                <!-- Nodes -->
                                <circle cx="50" cy="50" r="16" fill="${state.uInCover ? '#10b981' : '#475569'}" stroke="#fff" stroke-width="2"/>
                                <text x="50" y="40" fill="#fff" text-anchor="middle" font-weight="bold" font-size="14" transform="translate(0, -15)">$u_{in}$</text>
                                
                                <circle cx="450" cy="50" r="16" fill="${state.uInCover ? '#10b981' : '#475569'}" stroke="#fff" stroke-width="2"/>
                                <text x="450" y="40" fill="#fff" text-anchor="middle" font-weight="bold" font-size="14" transform="translate(0, -15)">$u_{out}$</text>

                                <circle cx="50" cy="250" r="16" fill="${state.vInCover ? '#10b981' : '#475569'}" stroke="#fff" stroke-width="2"/>
                                <text x="50" y="290" fill="#fff" text-anchor="middle" font-weight="bold" font-size="14">$v_{in}$</text>

                                <circle cx="450" cy="250" r="16" fill="${state.vInCover ? '#10b981' : '#475569'}" stroke="#fff" stroke-width="2"/>
                                <text x="450" y="290" fill="#fff" text-anchor="middle" font-weight="bold" font-size="14">$v_{out}$</text>

                                <!-- Inner Gadget Nodes -->
                                <circle cx="100" cy="50" r="12" fill="#64748b" />
                                <circle cx="200" cy="50" r="12" fill="#64748b" />
                                <circle cx="300" cy="50" r="12" fill="#64748b" />
                                <circle cx="400" cy="50" r="12" fill="#64748b" />

                                <circle cx="150" cy="250" r="12" fill="#64748b" />
                                <circle cx="250" cy="250" r="12" fill="#64748b" />
                                <circle cx="350" cy="250" r="12" fill="#64748b" />

                            </svg>
                        </div>
                    </div>
                </div>
            </div>
        `;

        if (window.MathJax) {
            MathJax.typesetPromise([wrapper]);
        }
        attachEvents();
    }

    function renderAnimatedPath() {
        if (!state.traversal) return '';

        let pathStr = '';
        let color = '#10b981'; // emerald
        
        if (state.traversal === 'u_only') {
            pathStr = "M 50,50 L 100,50 L 150,250 L 200,50 L 250,250 L 300,50 L 350,250 L 400,50 L 450,50";
        } else if (state.traversal === 'v_only') {
            pathStr = "M 50,250 L 150,250 L 100,50 L 200,50 L 250,250 L 300,50 L 350,250 L 400,50 L 450,250"; 
            // Correcting V path left to right
            pathStr = "M 50,250 L 150,250 L 100,50 L 200,50 L 250,250 L 300,50 L 400,50 L 350,250 L 450,250";
            // Wait, zig-zag from V goes through all.
            pathStr = "M 50,250 L 150,250 L 100,50 L 200,50 L 250,250 L 300,50 L 400,50 L 350,250 L 450,250";
        } else if (state.traversal === 'both') {
            pathStr = "M 50,50 L 100,50 L 200,50 L 300,50 L 400,50 L 450,50 M 50,250 L 150,250 L 250,250 L 350,250 L 450,250";
            color = '#3b82f6'; // blue
        } else if (state.traversal === 'error') {
            pathStr = "M 50,50 L 100,50 M 50,250 L 150,250";
            color = '#f43f5e'; // rose
        }

        return `
            <path d="${pathStr}" stroke="${color}" stroke-width="6" fill="none" class="animated-line" stroke-linecap="round" stroke-linejoin="round" />
            <style>
                .animated-line {
                    stroke-dasharray: 2000;
                    stroke-dashoffset: 2000;
                    animation: draw 2s ease-in-out forwards;
                }
                @keyframes draw {
                    to { stroke-dashoffset: 0; }
                }
            </style>
        `;
    }

    function attachEvents() {
        wrapper.querySelectorAll('input[type="checkbox"]').forEach(cb => {
            cb.addEventListener('change', (e) => {
                const node = e.currentTarget.getAttribute('data-node');
                if (node === 'u') state.uInCover = e.currentTarget.checked;
                if (node === 'v') state.vInCover = e.currentTarget.checked;
                state.traversal = null;
                render();
            });
        });

        wrapper.querySelector('[data-action="run"]').addEventListener('click', () => {
            if (state.animating) return;
            state.animating = true;
            
            if (state.uInCover && !state.vInCover) {
                state.traversal = 'u_only';
            } else if (!state.uInCover && state.vInCover) {
                state.traversal = 'v_only';
            } else if (state.uInCover && state.vInCover) {
                state.traversal = 'both';
            } else {
                state.traversal = 'error';
            }

            render();

            setTimeout(() => {
                state.animating = false;
            }, 2100);
        });
    }

    render();
}
