const fs = require('fs');

function processFiles() {
    const part1 = fs.readFileSync('part_1.html', 'utf-8');
    const part2 = fs.readFileSync('part_2.html', 'utf-8');

    // Simple string extraction since we know the structure
    // Extract everything inside <main ...><div class="notebook-page min-h-screen"> 
    // And exclude the main title div <div class="mb-12 text-center">...</div>
    
    function extractContent(html) {
        const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/);
        if (!mainMatch) return "";
        let content = mainMatch[1];
        
        // Remove the notebook-page wrapper so we can just concat the inner sections
        const notebookMatch = content.match(/<div class="notebook-page[^>]*>([\s\S]*?)<\/div>\s*$/);
        if (notebookMatch) {
            content = notebookMatch[1];
        }
        
        // Remove the title div
        content = content.replace(/<div class="mb-12 text-center">[\s\S]*?<\/div>/, '');
        return content;
    }

    const content1 = extractContent(part1);
    let content2 = extractContent(part2);
    
    // Replace duplicate #intro id
    content2 = content2.replace(/id="intro"/g, 'id="part2-intro"');

    const html_template = `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>סיכום קורס: מודלים חישוביים</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Assistant:wght@300;400;600;700&family=Rubik:wght@500;700;900&display=swap" rel="stylesheet">
    <script>
        window.MathJax = { tex: { inlineMath: [['$', '$']], displayMath: [['$$', '$$']] } };
    </script>
    <script id="MathJax-script" async src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-chtml.js"></script>
    <style>
        body {
            background-color: #fdfbf7;
            background-image:
                linear-gradient(rgba(148, 163, 184, 0.12) 1px, transparent 1px),
                linear-gradient(90deg, rgba(148, 163, 184, 0.12) 1px, transparent 1px);
            background-size: 20px 20px;
            background-position: 0 0;
            font-family: 'Assistant', sans-serif;
            color: #1e293b;
            line-height: 1.8;
            font-size: 1.15rem;
            position: relative;
        }

        h1, h2, h3, h4, .font-heading { font-family: 'Rubik', sans-serif; }

        .notebook-page::before {
            content: '';
            position: absolute;
            top: 0;
            right: 60px;
            bottom: 0;
            width: 2px;
            background-color: rgba(220, 38, 38, 0.35);
            z-index: 1;
            pointer-events: none;
        }

        .notebook-page::after {
            content: '';
            position: absolute;
            top: 0;
            right: 65px;
            bottom: 0;
            width: 1px;
            background-color: rgba(220, 38, 38, 0.15);
            z-index: 1;
            pointer-events: none;
        }

        .notebook-page {
            max-width: 900px;
            margin: 0 auto;
            padding: 40px 80px 60px 80px;
            background-color: rgba(253, 251, 247, 0.95);
            position: relative;
        }

        .title-teal { color: #0f766e; font-weight: 700; font-size: 1.6rem; margin-top: 2rem; margin-bottom: 1rem; display: inline-block; border-bottom: 3px solid rgba(15, 118, 110, 0.2); padding-bottom: 2px; }
        .title-blue { color: #1d4ed8; font-weight: 700; font-size: 1.6rem; margin-top: 2rem; margin-bottom: 1rem; display: inline-block; border-bottom: 3px solid rgba(29, 78, 216, 0.2); padding-bottom: 2px; }
        .title-purple { color: #6d28d9; font-weight: 700; font-size: 1.6rem; margin-top: 2rem; margin-bottom: 1rem; display: inline-block; border-bottom: 3px solid rgba(109, 40, 217, 0.2); padding-bottom: 2px; }
        .title-rose { color: #e11d48; font-weight: 700; font-size: 1.6rem; margin-top: 2rem; margin-bottom: 1rem; display: inline-block; border-bottom: 3px solid rgba(225, 29, 72, 0.2); padding-bottom: 2px; }
        .title-orange { color: #c2410c; font-weight: 700; font-size: 1.6rem; margin-top: 2rem; margin-bottom: 1rem; display: inline-block; border-bottom: 3px solid rgba(194, 65, 12, 0.2); padding-bottom: 2px; }
        .title-green { color: #15803d; font-weight: 700; font-size: 1.6rem; margin-top: 2rem; margin-bottom: 1rem; display: inline-block; border-bottom: 3px solid rgba(21, 128, 61, 0.2); padding-bottom: 2px; }
        .title-red { color: #b91c1c; font-weight: 700; font-size: 1.6rem; margin-top: 2rem; margin-bottom: 1rem; display: inline-block; border-bottom: 3px solid rgba(185, 28, 28, 0.2); padding-bottom: 2px; }
        .title-indigo { color: #4338ca; font-weight: 700; font-size: 1.6rem; margin-top: 2rem; margin-bottom: 1rem; display: inline-block; border-bottom: 3px solid rgba(67, 56, 202, 0.2); padding-bottom: 2px; }

        .hand-drawn-box {
            border: 2px solid #334155;
            border-radius: 4px 255px 5px 25px / 255px 7px 225px 5px;
            padding: 1.5rem;
            margin: 1.5rem 0;
            background: rgba(255, 255, 255, 0.85);
            box-shadow: 4px 4px 0px #94a3b8;
        }

        .warning-box {
            border: 2px solid #dc2626;
            border-radius: 255px 15px 225px 15px / 15px 225px 15px 255px;
            padding: 1.2rem;
            margin: 1.5rem 0;
            background: rgba(254, 226, 226, 0.45);
            color: #7f1d1d;
        }

        .note-box-blue { border: 2px solid #2563eb; border-radius: 20px 15px 30px 10px / 10px 25px 12px 20px; padding: 1.25rem; margin: 1.5rem 0; background: rgba(239, 246, 255, 0.5); color: #1e3a8a; }
        .note-box-green { border: 2px solid #16a34a; border-radius: 15px 25px 10px 30px / 20px 10px 25px 12px; padding: 1.25rem; margin: 1.5rem 0; background: rgba(240, 253, 250, 0.5); color: #14532d; }
        .note-box-purple { border: 2px solid #9333ea; border-radius: 18px 22px 15px 25px / 15px 12px 22px 18px; padding: 1.25rem; margin: 1.5rem 0; background: rgba(250, 245, 255, 0.5); color: #581c87; }
        .note-box-orange { border: 2px solid #ea580c; border-radius: 25px 10px 20px 15px / 12px 20px 10px 25px; padding: 1.25rem; margin: 1.5rem 0; background: rgba(255, 247, 237, 0.5); color: #7c2d12; }

        /* Realistic Markers */
        .marker-yellow { background-color: transparent; background-image: linear-gradient(104deg, rgba(253,224,71,0) 0.9%, rgba(253,224,71,0.6) 2.4%, rgba(253,224,71,0.4) 5.8%, rgba(253,224,71,0.45) 50%, rgba(253,224,71,0.3) 93%, rgba(253,224,71,0.5) 96%, rgba(253,224,71,0) 98%); padding: 2px 0.6em; margin: 0 -0.2em; font-weight: bold; color: inherit; border-radius: 3px 5px 3px 5px; display: inline; box-decoration-break: clone; -webkit-box-decoration-break: clone; }
        .marker-orange { background-color: transparent; background-image: linear-gradient(104deg, rgba(253,186,116,0) 0.9%, rgba(253,186,116,0.6) 2.4%, rgba(253,186,116,0.4) 5.8%, rgba(253,186,116,0.45) 50%, rgba(253,186,116,0.3) 93%, rgba(253,186,116,0.5) 96%, rgba(253,186,116,0) 98%); padding: 2px 0.6em; margin: 0 -0.2em; font-weight: bold; color: inherit; border-radius: 3px 5px 3px 5px; display: inline; box-decoration-break: clone; -webkit-box-decoration-break: clone; }

        code { font-family: 'Consolas', 'Courier New', monospace; color: #0f172a; font-weight: 700; background-color: rgba(15, 23, 42, 0.06); padding: 1px 5px; border-radius: 4px; font-size: 0.9em; direction: ltr; display: inline-block; }
        
        .list-bullet { position: relative; padding-right: 1.5rem; margin-bottom: 0.75rem; }
        .list-bullet::before { content: '■'; position: absolute; right: 0; font-size: 0.8em; top: 0.25em; }
        .list-bullet-blue::before { color: #1d4ed8; }
        .list-bullet-red::before { color: #b91c1c; }
        .list-bullet-teal::before { color: #0f766e; }
        .list-bullet-purple::before { color: #6d28d9; }
        .list-bullet-green::before { color: #15803d; }
        .list-bullet-rose::before { color: #e11d48; }
        .list-bullet-orange::before { color: #c2410c; }
        .list-bullet-indigo::before { color: #4338ca; }
        
        .sidebar-nav { scrollbar-width: thin; scrollbar-color: #94a3b8 transparent; }
        .sidebar-nav::-webkit-scrollbar { width: 6px; }
        .sidebar-nav::-webkit-scrollbar-thumb { background-color: #cbd5e1; border-radius: 3px; }
    </style>
    <script src="theme-manager.js"></script>
</head>
<body class="bg-amber-50/20 min-h-screen text-slate-800 font-sans relative antialiased flex">

    <button id="toggle-sidebar-open" class="fixed right-4 top-4 z-30 bg-[#fdfbf7] text-slate-700 hover:text-amber-700 hover:bg-amber-50 border border-amber-200 shadow-lg rounded-full p-3 transition duration-300 ease-in-out hidden" title="הצג תפריט ניווט">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
    </button>
    <div id="sidebar-backdrop" class="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-10 transition-opacity duration-300 hidden lg:hidden"></div>

    <aside id="sidebar" class="w-80 max-w-[85vw] bg-[#fdfbf7] text-slate-800 fixed right-0 top-0 bottom-0 z-25 flex flex-col shadow-[-4px_0_24px_rgba(0,0,0,0.05)] border-l border-slate-200/80 transition-transform duration-300 ease-in-out transform translate-x-0">
        <div class="py-5 pr-5 pl-12 border-b border-slate-200/80 relative flex items-center justify-between">
            <div>
                <h2 class="text-xl font-bold font-heading text-slate-900 flex items-center gap-2"><span>📖</span> תוכן העניינים</h2>
                <p class="text-xs text-slate-500 mt-1 leading-snug">מודלים חישוביים - סיכום מלא</p>
            </div>
            <a href="index.html" class="flex flex-col items-center justify-center gap-1 bg-sky-500/15 hover:bg-sky-500/25 text-sky-800 px-3 py-2 rounded-2xl border border-sky-300/50 transition-all duration-200 font-heading text-[11px] font-bold group shrink-0 shadow-sm shadow-sky-900/5">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-sky-600 group-hover:-translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                <span class="leading-tight text-center tracking-wide">לחזרה<br>לתפריט<br>הראשי</span>
            </a>
            <button id="toggle-sidebar-close" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition lg:hidden" title="הסתר תפריט">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
        </div>
        <div class="flex-1 p-6 space-y-6 overflow-y-auto sidebar-nav">
            <div class="mb-4">
                <h3 class="font-bold text-blue-700 mb-1 border-b border-blue-200/80 pb-1">חלק א': אוטומטים ושפות פורמליות</h3>
                <ul class="space-y-1 text-sm list-none pr-2">
                    <li><a href="#intro" class="text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 block rounded px-2 py-1 transition font-medium">מבוא: אונטולוגיה ותורת החישוביות</a></li>
                    <li><a href="#chap1" class="text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 block rounded px-2 py-1 transition font-medium">פרק 1: התשתית המתמטית ואלגברה של מחרוזות</a></li>
                    <li><a href="#chap2" class="text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 block rounded px-2 py-1 transition font-medium">פרק 2: אוטומטים סופיים דטרמיניסטיים (DFA)</a></li>
                    <li><a href="#chap3" class="text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 block rounded px-2 py-1 transition font-medium">פרק 3: אוטומטים לא-דטרמיניסטיים (NFA)</a></li>
                    <li><a href="#chap4" class="text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 block rounded px-2 py-1 transition font-medium">פרק 4: ביטויים רגולריים ו-GNFA</a></li>
                    <li><a href="#chap5" class="text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 block rounded px-2 py-1 transition font-medium">פרק 5: גבולות הרגולריות ולמת הניפוח</a></li>
                    <li><a href="#chap6" class="text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 block rounded px-2 py-1 transition font-medium">פרק 6: שפות חסרות הקשר ודקדוקים (CFG)</a></li>
                    <li><a href="#chap7" class="text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 block rounded px-2 py-1 transition font-medium">פרק 7: אוטומטי מחסנית (PDA)</a></li>
                    <li><a href="#chap8" class="text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 block rounded px-2 py-1 transition font-medium">פרק 8: גבולות חסרות ההקשר והיררכיית חומסקי</a></li>
                </ul>
            </div>
            <div class="mb-4">
                <h3 class="font-bold text-teal-700 mb-1 border-b border-teal-200/80 pb-1">חלק ב': חישוביות וסיבוכיות</h3>
                <ul class="space-y-1 text-sm list-none pr-2">
                    <li><a href="#part2-intro" class="text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 block rounded px-2 py-1 transition font-medium">מבוא והמעבר למודלים אוניברסליים</a></li>
                    <li><a href="#turing" class="text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 block rounded px-2 py-1 transition font-medium">מודל מכונת טיורינג ותזת צ'רץ'-טיורינג</a></li>
                    <li><a href="#classes" class="text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 block rounded px-2 py-1 transition font-medium">מחלקות חישוביות: כריעות ואי-כריעות</a></li>
                    <li><a href="#halting" class="text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 block rounded px-2 py-1 transition font-medium">בעיית העצירה ושיטת האלכסון</a></li>
                    <li><a href="#reductions" class="text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 block rounded px-2 py-1 transition font-medium">רדוקציות מיפוי ומשפט רייס</a></li>
                    <li><a href="#complexity" class="text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 block rounded px-2 py-1 transition font-medium">תורת הסיבוכיות ומדידת יעילות</a></li>
                    <li><a href="#p-np" class="text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 block rounded px-2 py-1 transition font-medium">ארכיטקטורת המחלקות: P, NP ו-coNP</a></li>
                    <li><a href="#p-vs-np" class="text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 block rounded px-2 py-1 transition font-medium">שאלת המיליון דולר: P נגד NP</a></li>
                    <li><a href="#poly-reductions" class="text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 block rounded px-2 py-1 transition font-medium">רדוקציות פולינומיאליות ותופעת ה-NP-שלמות</a></li>
                    <li><a href="#cook-levin" class="text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 block rounded px-2 py-1 transition font-medium">משפט קוק-לוין (SAT)</a></li>
                    <li><a href="#np-zoo" class="text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 block rounded px-2 py-1 transition font-medium">גן החיות של ה-NP-שלמות (NP-Complete Zoo)</a>
                        <ul class="space-y-1 text-xs list-none pr-4 mt-1">
                            <li><a href="#zoo-1" class="text-slate-600 hover:text-blue-600 block rounded px-2 py-1 transition">1. בעיות גרפים</a></li>
                            <li><a href="#zoo-2" class="text-slate-600 hover:text-blue-600 block rounded px-2 py-1 transition">2. בעיות ניתוב</a></li>
                            <li><a href="#zoo-3" class="text-slate-600 hover:text-blue-600 block rounded px-2 py-1 transition">3. בעיות אריזה</a></li>
                            <li><a href="#zoo-4" class="text-slate-600 hover:text-blue-600 block rounded px-2 py-1 transition">4. צביעת גרפים</a></li>
                        </ul>
                    </li>
                    <li><a href="#conclusion" class="text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 block rounded px-2 py-1 transition font-medium">סוף דבר ואסטרטגיות מודרניות</a></li>
                </ul>
            </div>
        </div>
    </aside>

    <main id="main-content" class="flex-1 notebook-container relative transition-all duration-300 ease-in-out lg:mr-80 pb-12">
        <div class="notebook-page min-h-screen">
            <div class="mb-12 text-center">
                <h1 class="text-3xl md:text-5xl font-black text-slate-800 tracking-tight mb-2 font-heading">מודלים חישוביים</h1>
                <p class="text-slate-500 font-medium">סיכום מקיף: מאוטומטים סופיים ועד NP-שלמות</p>
            </div>
`;
    
    const separator = `
            <div class="my-16 border-t-4 border-double border-slate-300 relative">
                <div class="absolute left-1/2 -translate-x-1/2 -top-4 bg-[#fdfbf7] px-4 text-slate-400 font-heading">
                    חלק ב' - חישוביות וסיבוכיות
                </div>
            </div>
    `;

    const footer = `
        </div>
    </main>

    <script>
        document.addEventListener('DOMContentLoaded', () => {
            const sidebar = document.getElementById('sidebar');
            const mainContent = document.getElementById('main-content');
            const openBtn = document.getElementById('toggle-sidebar-open');
            const closeBtn = document.getElementById('toggle-sidebar-close');
            const backdrop = document.getElementById('sidebar-backdrop');

            const sidebarHidden = localStorage.getItem('sidebar-hidden') === 'true';

            function getVisibleSection() {
                const sections = document.querySelectorAll('section[id], div[id^="chap"], div[id^="part2-"], div[id^="turing"], div[id^="classes"], div[id^="halting"], div[id^="reductions"], div[id^="complexity"], div[id^="p-np"], div[id^="p-vs-np"], div[id^="poly-reductions"], div[id^="cook-levin"], div[id^="np-zoo"], div[id^="conclusion"]');
                let closest = null;
                let minDistance = Infinity;
                sections.forEach(sec => {
                    const rect = sec.getBoundingClientRect();
                    const distance = Math.abs(rect.top);
                    if (distance < minDistance) {
                        minDistance = distance;
                        closest = sec;
                    }
                });
                return closest;
            }

            function restoreScroll(el) {
                if (!el) return;
                el.scrollIntoView({ block: 'start', behavior: 'auto' });
                setTimeout(() => el.scrollIntoView({ block: 'start', behavior: 'auto' }), 100);
                setTimeout(() => el.scrollIntoView({ block: 'start', behavior: 'auto' }), 310);
            }

            function showSidebar() {
                const activeEl = getVisibleSection();
                sidebar.classList.remove('translate-x-full');
                sidebar.classList.add('translate-x-0');
                if (window.innerWidth >= 1024) { 
                    mainContent.classList.remove('lg:mr-0');
                    mainContent.classList.add('lg:mr-80');
                } else {
                    backdrop.classList.remove('hidden');
                    backdrop.classList.add('opacity-100');
                }
                openBtn.classList.add('hidden');
                localStorage.setItem('sidebar-hidden', 'false');
                restoreScroll(activeEl);
            }

            function hideSidebar() {
                const activeEl = getVisibleSection();
                sidebar.classList.remove('translate-x-0');
                sidebar.classList.add('translate-x-full');
                if (window.innerWidth >= 1024) { 
                    mainContent.classList.remove('lg:mr-80');
                    mainContent.classList.add('lg:mr-0');
                } else {
                    backdrop.classList.remove('opacity-100');
                    backdrop.classList.add('hidden');
                }
                openBtn.classList.remove('hidden');
                localStorage.setItem('sidebar-hidden', 'true');
                restoreScroll(activeEl);
            }

            openBtn.addEventListener('click', showSidebar);
            closeBtn.addEventListener('click', hideSidebar);
            backdrop.addEventListener('click', hideSidebar);

            window.addEventListener('resize', () => {
                const isHidden = sidebar.classList.contains('translate-x-full');
                const activeEl = getVisibleSection();
                if (window.innerWidth >= 1024) {
                    backdrop.classList.remove('opacity-100');
                    backdrop.classList.add('hidden');
                    if (isHidden) {
                        mainContent.classList.remove('lg:mr-80');
                        mainContent.classList.add('lg:mr-0');
                    } else {
                        mainContent.classList.remove('lg:mr-0');
                        mainContent.classList.add('lg:mr-80');
                    }
                } else {
                    mainContent.classList.remove('lg:mr-80', 'lg:mr-0');
                    if (!isHidden) {
                        backdrop.classList.remove('hidden');
                        backdrop.classList.add('opacity-100');
                    }
                }
                restoreScroll(activeEl);
            });

            if (window.innerWidth < 1024) {
                hideSidebar();
            } else if (sidebarHidden) {
                hideSidebar();
            } else {
                showSidebar();
            }
        });
    </script>
</body>
</html>
`;

    const full_html = html_template + content1 + separator + content2 + footer;
    
    fs.writeFileSync('full_summary.html', full_html, 'utf-8');
}

processFiles();
