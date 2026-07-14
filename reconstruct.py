import os
import re

html_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "סיכום", "index.html")

print("Reading current HTML...")
with open(html_path, "r", encoding="utf-8") as f:
    content = f.read()

# ----------------- From edit.py -----------------
# 1. Remove overflow: hidden on body
content = re.sub(r'overflow:\s*hidden;\s*/\*\s*Force single screen\s*\*/', '', content)

# 2. Add custom animations
style_addition = """
        @keyframes silver-waves {
            0% { background-position: 200% center; }
            100% { background-position: -200% center; }
        }

        .silver-waves-bg {
            background: linear-gradient(105deg,
                    transparent 20%, rgba(255, 255, 255, 0.4) 25%,
                    transparent 30%, rgba(255, 255, 255, 0.8) 45%,
                    rgba(255, 255, 255, 0.4) 50%, transparent 55%,
                    rgba(255, 255, 255, 0.3) 70%, transparent 75%);
            background-size: 200% 100%;
            animation: silver-waves 3s linear infinite;
        }

        @keyframes spin-rainbow {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }

        .rainbow-spin-bg {
            position: absolute;
            inset: 0;
            border-radius: 50%;
            padding: 3px;
            background: conic-gradient(from 0deg, #ff0000, #ff8000, #ffff00, #00ff00, #0000ff, #8000ff, #ff0000);
            -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
            -webkit-mask-composite: xor;
            mask-composite: exclude;
            animation: spin-rainbow 4s linear infinite;
            pointer-events: none;
            z-index: 0;
        }
"""
if ".silver-waves-bg" not in content:
    content = content.replace('</style>', style_addition + '\n    </style>')

# 3. Update body class
old_body = '<body class="antialiased h-screen flex flex-col selection:bg-primary/20 text-slate-800">'
new_body = '<body class="antialiased min-h-screen flex flex-col selection:bg-primary/20 text-slate-800 overflow-x-hidden">'
content = content.replace(old_body, new_body)

# 4. Add Hero Section and Glass Button
hero_section = """
    <!-- Top Left Glass Button for Other Courses -->
    <a href="https://all-the-courses.pages.dev/"
        class="absolute top-4 left-4 sm:top-6 sm:left-6 z-50 group block bg-transparent rounded-full p-[3px] transition-all duration-500 hover:shadow-2xl hover:shadow-sky-300/30 hover:-translate-y-1 hover:scale-105 w-32 h-32 sm:w-40 sm:h-40 overflow-hidden">

        <!-- Spinning Rainbow Border -->
        <div class="rainbow-spin-bg"></div>

        <div class="bg-white/20 backdrop-blur-xl rounded-full w-full h-full relative z-10 flex flex-col items-center justify-center border border-white/30 hover:bg-white/30 transition-all duration-500 shadow-[0_8px_32px_rgba(255,255,255,0.05)] text-center p-2 overflow-hidden">
            <!-- Silver waves animation layer -->
            <div class="absolute inset-0 silver-waves-bg pointer-events-none z-0"></div>

            <div class="w-12 h-12 sm:w-14 sm:h-14 mb-2 rounded-full bg-white/30 flex items-center justify-center text-sky-700 group-hover:bg-gradient-to-br group-hover:from-sky-400 group-hover:to-indigo-500 group-hover:text-white transition-all duration-500 shadow-inner relative z-20">
                <i data-lucide="library" class="w-6 h-6 sm:w-8 sm:h-8"></i>
            </div>
            <span class="text-sm sm:text-base font-bold text-slate-700 group-hover:text-sky-800 transition-colors leading-tight relative z-20">לקורסים<br>נוספים</span>
        </div>
    </a>

    <!-- Hero Section -->
    <section class="relative w-full flex flex-col items-center justify-center overflow-hidden z-30 pt-16 pb-12" style="min-height: 60vh;">
        <div class="relative z-10 text-center px-4 w-full flex flex-col items-center max-w-4xl">
            <!-- Main Title Glass Bubble -->
            <div class="bg-white/45 backdrop-blur-xl rounded-3xl shadow-xl px-6 md:px-12 py-8 md:py-10 w-full border border-white/50 mb-8 transition-all duration-300 hover:shadow-2xl">
                <!-- Pill Badge (Hover Trigger) -->
                <div id="course-badge" class="inline-block cursor-pointer mb-4 px-4 py-1 rounded-full bg-blue-500/10 text-blue-600 font-bold tracking-wider text-xs border border-blue-500/20 shadow-sm transition-all duration-300 hover:bg-blue-500 hover:text-white">
                    ברוכים הבאים :) לחצו עלי לקבלת מידע על האתר
                </div>
                <h1 class="text-4xl md:text-6xl font-black tracking-tight mb-4 text-slate-800">
                    מודלים חישוביים
                </h1>
                <p class="text-base md:text-lg text-slate-600 max-w-2xl mx-auto font-normal leading-relaxed">
                    ברוכים הבאים לאתר הקורס מודלים חישוביים, באתר תמצאו לימוד באופן ויזואלי וחי של כל חומרי הקורס, ובנוסף סיכום מקיף וחזרה למבחן, בהצלחה!
                </p>
            </div>

            <!-- "Why do we need this course?" Separate Glass Bubble -->
            <div id="why-course-card" class="max-h-0 opacity-0 overflow-hidden w-full transition-all duration-500 ease-in-out">
                <div class="bg-white/35 backdrop-blur-lg rounded-2xl shadow-lg px-6 md:px-10 py-6 md:py-8 border border-white/40 text-right">
                    <h3 class="text-lg md:text-xl font-bold text-slate-800 mb-3 flex items-center justify-start gap-2">
                        <span class="inline-block w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                        אז למה צריך אתר לקורס? הסבר קצר על האתר:
                    </h3>
                    <p class="text-sm md:text-base text-slate-600 leading-relaxed font-normal">
                        הקורס מודלים חישוביים הוא אחד מהקורסים המעניינים ביותר בעיני, אבל מכיל המון חומר שבגלל מבנה הבחינה
                        כל החומר שכלול במדריך (ויותר...) חיוני לבחינה ולזה בדיוק נועד האתר - מעבר על המדריך זה די סיזיפי
                        ומתיש, ולכן לקחתי את חומר המדריך וסיכמתי אותו, הוספתי עזרים חזותיים ושאלות חזרה והתוצאה לפניכם:
                        כל פרק באתר מקיף פרק במדריך ובנוסף פרק בונוס על החומר של הממנים, סיכום כולל של הקורס ויחידת
                        תרגול מבחנים, בהצלחה :)
                    </p>
                </div>
            </div>

            <!-- Down Arrow Indicator -->
            <div class="mt-8 animate-bounce">
                <i data-lucide="chevron-down" class="w-8 h-8 text-slate-500"></i>
            </div>
        </div>
    </section>
"""
bg_divs = '<div class="pointer-events-none absolute inset-0 grid-dots z-0"></div>'
if 'id="course-badge"' not in content:
    content = content.replace(bg_divs, bg_divs + '\n' + hero_section)

# 5. Hide old nav
old_nav = '<nav class="relative z-30 border-b border-slate-200 bg-white/70 backdrop-blur-2xl h-16 shrink-0 flex items-center px-6 shadow-sm">'
if old_nav in content:
    content = content.replace(old_nav, '<!-- ' + old_nav)
    content = content.replace('</nav>', '</nav> -->', 1)

# 6. Add JS for hover logic
script_addition = """
            // Hover logic for the explanation badge
            const badge = document.getElementById('course-badge');
            const card = document.getElementById('why-course-card');
            if (badge && card) {
                badge.addEventListener('mouseenter', () => {
                    card.classList.remove('max-h-0', 'opacity-0');
                    card.classList.add('max-h-[500px]', 'opacity-100', 'mb-8');
                });
                badge.addEventListener('mouseleave', () => {
                    card.classList.remove('max-h-[500px]', 'opacity-100', 'mb-8');
                    card.classList.add('max-h-0', 'opacity-0');
                });
                badge.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const isHidden = card.classList.contains('max-h-0');
                    if (isHidden) {
                        card.classList.remove('max-h-0', 'opacity-0');
                        card.classList.add('max-h-[500px]', 'opacity-100', 'mb-8');
                    } else {
                        card.classList.remove('max-h-[500px]', 'opacity-100', 'mb-8');
                        card.classList.add('max-h-0', 'opacity-0');
                    }
                });
            }
"""
if "const badge = document.getElementById('course-badge');" not in content:
    content = content.replace("document.addEventListener('DOMContentLoaded', () => {", "document.addEventListener('DOMContentLoaded', () => {" + script_addition)


# ----------------- From final_fix.py -----------------
# 7. Update CSS for SVG Line Styles (Color animations)
css_to_replace = """        /* Flowing SVG Line Styles - Darker for Light Theme */
        .edge-path {
            stroke: #94a3b8; /* Slate 400 */
            stroke-width: 2.5;
            fill: none;
            stroke-dasharray: 6 8;
            animation: dash 2s linear infinite;
        }
        
        .edge-path-bg {
            stroke: #ffffff;
            stroke-width: 12;
            fill: none;
        }"""
new_css = """        /* Flowing SVG Line Styles with Color Animations */
        @keyframes path-color-change {
            0% { stroke: #a78bfa; }   /* Soft Purple */
            33% { stroke: #f472b6; }  /* Soft Pink */
            66% { stroke: #60a5fa; }  /* Soft Blue */
            100% { stroke: #a78bfa; }
        }
        @keyframes ripple-glow {
            0% { fill: #a78bfa; filter: drop-shadow(0 0 6px #a78bfa) drop-shadow(0 0 12px #a78bfa); transform: scale(1); }
            15% { transform: scale(1.5); }
            33% { fill: #f472b6; filter: drop-shadow(0 0 6px #f472b6) drop-shadow(0 0 12px #f472b6); transform: scale(1); }
            48% { transform: scale(1.5); }
            66% { fill: #60a5fa; filter: drop-shadow(0 0 6px #60a5fa) drop-shadow(0 0 12px #60a5fa); transform: scale(1); }
            81% { transform: scale(1.5); }
            100% { fill: #a78bfa; filter: drop-shadow(0 0 6px #a78bfa) drop-shadow(0 0 12px #a78bfa); transform: scale(1); }
        }
        .edge-path {
            stroke-width: 3.5;
            fill: none;
            animation: path-color-change 8s linear infinite;
            transition: all 0.3s ease;
        }
        
        .edge-path-bg {
            stroke: rgba(255, 255, 255, 0.2);
            stroke-width: 12;
            fill: none;
        }
        
        .moving-particle {
            animation: ripple-glow 8s linear infinite;
            transform-origin: center;
        }"""
if "path-color-change" not in content:
    content = content.replace(css_to_replace, new_css)

# 8. Update JS Path Generation
# We want to replace the `if (conn.dashed)` logic entirely with just `.edge-path` and NO ARROWS!
js_path_target = """                if (conn.dashed) {
                    animPath.setAttribute("stroke", "#cbd5e1"); // slate-300
                    animPath.setAttribute("stroke-width", "2");
                    animPath.setAttribute("stroke-dasharray", "5 7");
                    animPath.setAttribute("fill", "none");
                } else {
                    animPath.setAttribute("class", "edge-path");
                    animPath.setAttribute("stroke", isAcceptEdge ? "#34d399" : "#8b5cf6"); // emerald-400 or violet-500
                }
                
                animPath.setAttribute("marker-end", isAcceptEdge && !conn.dashed ? "url(#arrow-accept)" : "url(#arrow)");"""
js_path_replacement = """                animPath.setAttribute("class", "edge-path");
                // Removed arrows to avoid scaling issues"""
if js_path_target in content:
    content = content.replace(js_path_target, js_path_replacement)

# 9. Update JS Particle Animation
js_particle_target = """                // Streaming Particle Animation (only on solid paths)
                if (!conn.dashed) {
                    const particle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                    particle.setAttribute("r", "3.5");
                    particle.setAttribute("fill", isAcceptEdge ? "#10b981" : "#6366f1"); // emerald-500 or indigo-500
                    particle.style.filter = "url(#soft-glow)";
                    
                    const mpath = document.createElementNS("http://www.w3.org/2000/svg", "mpath");
                    mpath.setAttribute("href", `#${pathId}`);
                    
                    const animateMotion = document.createElementNS("http://www.w3.org/2000/svg", "animateMotion");
                    const duration = 4 + (Math.random() * 2);
                    animateMotion.setAttribute("dur", `${duration}s`);
                    animateMotion.setAttribute("repeatCount", "indefinite");
                    
                    animateMotion.appendChild(mpath);
                    particle.appendChild(animateMotion);
                    edgesCanvas.appendChild(particle);
                }"""
js_particle_replacement = """                // Streaming Particle Animation with Ripple
                const particle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                particle.setAttribute("r", "5");
                particle.setAttribute("class", "moving-particle");
                
                const mpath = document.createElementNS("http://www.w3.org/2000/svg", "mpath");
                mpath.setAttribute("href", `#${pathId}`);
                
                const animateMotion = document.createElementNS("http://www.w3.org/2000/svg", "animateMotion");
                const duration = 5 + (Math.random() * 3);
                animateMotion.setAttribute("dur", `${duration}s`);
                animateMotion.setAttribute("repeatCount", "indefinite");
                
                animateMotion.appendChild(mpath);
                particle.appendChild(animateMotion);
                edgesCanvas.appendChild(particle);"""
if js_particle_target in content:
    content = content.replace(js_particle_target, js_particle_replacement)

# 10. Shrink automaton container
old_container = '<div id="graph-container" class="relative w-full h-[calc(100vh-8rem)] min-h-[600px] max-w-[1280px] rounded-[2rem] border border-white/60 bg-white/40 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] overflow-hidden">'
new_container = '<div id="graph-container" class="relative w-11/12 max-w-6xl mx-auto h-[calc(100vh-8rem)] min-h-[550px] rounded-[2rem] border border-white/60 bg-white/40 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] overflow-hidden">'
if old_container in content:
    content = content.replace(old_container, new_container)

# 11. Shrink node sizes and add framing
content = content.replace('border-[1.5px]', 'border-[3px] bg-white/95 backdrop-blur-sm')
content = content.replace('w-20 h-20 md:w-24 md:h-24 group-hover:w-48 group-hover:h-48 md:group-hover:w-56 md:group-hover:h-56',
                          'w-16 h-16 md:w-20 md:h-20 group-hover:w-40 group-hover:h-40 md:group-hover:w-48 md:group-hover:h-48')

# 12. Fix shadows for nodes
content = content.replace('shadow-[0_8px_20px_rgba(0,0,0,0.06)]', 'shadow-[0_6px_25px_rgba(99,102,241,0.25)]')
content = content.replace('shadow-[0_8px_20px_rgba(52,211,153,0.15)]', 'shadow-[0_6px_25px_rgba(52,211,153,0.35)]')

print("Writing reconstructed HTML...")
with open(html_path, "w", encoding="utf-8") as f:
    f.write(content)

print("Reconstruction complete!")
