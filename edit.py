import base64
import os
import re

def edit_html():
    work_dir = r'c:\Users\72671\Desktop\קורסי עבר\מודלים חישוביים\סיכום'
    html_path = os.path.join(work_dir, 'index.html')
    img_path = os.path.join(work_dir, 'Gemini_Generated_Image_oc1ykkoc1ykkoc1y.png')
    
    with open(img_path, 'rb') as f:
        img_data = f.read()
    b64_str = base64.b64encode(img_data).decode('utf-8')
    
    with open(html_path, 'r', encoding='utf-8') as f:
        html = f.read()
        
    html = re.sub(r'overflow:\s*hidden;\s*/\*\s*Force single screen\s*\*/', '', html)
    
    style_addition = f"""
        body::before {{
            content: "";
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-image: url('data:image/png;base64,{b64_str}');
            background-size: cover;
            background-position: center top;
            background-repeat: no-repeat;
            opacity: 0.22;
            z-index: -1;
            pointer-events: none;
        }}

        @keyframes silver-waves {{
            0% {{ background-position: 200% center; }}
            100% {{ background-position: -200% center; }}
        }}

        .silver-waves-bg {{
            background: linear-gradient(105deg,
                    transparent 20%, rgba(255, 255, 255, 0.4) 25%,
                    transparent 30%, rgba(255, 255, 255, 0.8) 45%,
                    rgba(255, 255, 255, 0.4) 50%, transparent 55%,
                    rgba(255, 255, 255, 0.3) 70%, transparent 75%);
            background-size: 200% 100%;
            animation: silver-waves 3s linear infinite;
        }}

        @keyframes spin-rainbow {{
            0% {{ transform: rotate(0deg); }}
            100% {{ transform: rotate(360deg); }}
        }}

        .rainbow-spin-bg {{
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
        }}
"""
    html = html.replace('</style>', style_addition + '\n    </style>')
    
    html = html.replace('<body class="antialiased h-screen flex flex-col selection:bg-primary/20 text-slate-800">',
                        '<body class="antialiased min-h-screen flex flex-col selection:bg-primary/20 text-slate-800 overflow-x-hidden">')
    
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
    html = html.replace(bg_divs, bg_divs + '\n' + hero_section)
    
    html = html.replace('<nav class="relative z-30 border-b border-slate-200 bg-white/70 backdrop-blur-2xl h-16 shrink-0 flex items-center px-6 shadow-sm">', '<!-- <nav class="relative z-30 border-b border-slate-200 bg-white/70 backdrop-blur-2xl h-16 shrink-0 flex items-center px-6 shadow-sm">')
    html = html.replace('</nav>', '</nav> -->')
    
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
    html = html.replace("document.addEventListener('DOMContentLoaded', () => {", 
                        "document.addEventListener('DOMContentLoaded', () => {" + script_addition)
    
    with open(html_path, 'w', encoding='utf-8') as f:
        f.write(html)
        
    print("Done editing index.html")

if __name__ == '__main__':
    edit_html()
