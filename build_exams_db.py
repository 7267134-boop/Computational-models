import os
import json

HTML_TEMPLATE = """<!DOCTYPE html>
<html lang="he" dir="rtl" class="h-full overflow-x-hidden">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>מאגר מבחנים ופתרונות - מודלים חישוביים</title>
    <link href="https://fonts.googleapis.com/css2?family=Heebo:wght@300;400;500;700;800;900&family=Assistant:wght@300;400;600;700&display=swap" rel="stylesheet">
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        calmBg: '#f4f7fb',
                        cardBg: '#ffffff',
                        textMain: '#334155',
                        textMuted: '#64748b',
                    },
                    fontFamily: {
                        sans: ['Heebo', 'Assistant', 'sans-serif']
                    }
                }
            }
        }
    </script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        body {
            background-color: #f4f7fb;
            background-image: radial-gradient(#cbd5e1 1px, transparent 1px), linear-gradient(135deg, #f8fafc 0%, #f0f9ff 50%, #e0f2fe 100%);
            background-size: 32px 32px, cover;
            background-attachment: fixed;
            font-family: 'Heebo', 'Assistant', 'sans-serif';
            zoom: 0.8;
        }
    </style>
    <script src="theme-manager.js"></script>
</head>
<body class="text-textMain min-h-screen relative flex flex-col overflow-y-auto">
    <header class="sticky top-0 bg-white/70 backdrop-blur-md border-b border-slate-200/50 z-50 px-6 py-4 flex items-center justify-between">
        <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center text-white shadow-md shadow-violet-500/20">
                <i class="fa-solid fa-file-invoice text-lg"></i>
            </div>
            <div>
                <h1 class="text-lg font-black text-slate-800 tracking-tight leading-none font-sans">מאגר מבחנים ופתרונות</h1>
            </div>
        </div>
        <nav class="flex items-center gap-1 sm:gap-3">
            <a href="module_8_epilogue.html" class="px-4 py-2 rounded-xl text-xs font-bold transition-all text-slate-500 hover:text-slate-800 hover:bg-slate-100 border border-transparent hover:border-slate-200/50">
                <i class="fa-solid fa-arrow-right ml-1.5"></i>חזרה להכנה למבחן
            </a>
            <a href="index.html" class="px-4 py-2 rounded-xl text-xs font-bold transition-all text-slate-500 hover:text-slate-800 hover:bg-slate-100 border border-transparent hover:border-slate-200/50">
                <i class="fa-solid fa-house ml-1.5"></i>חזרה לתפריט הראשי
            </a>
        </nav>
    </header>

    <main class="flex-grow relative z-10 flex flex-col py-12 px-6">
        <div class="max-w-6xl mx-auto w-full">
            <div class="mb-10 text-center md:text-right">
                <h2 class="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-800 to-fuchsia-600 tracking-tight mb-2 font-sans">
                    מאגר מבחנים 2024-2026
                </h2>
                <p class="text-lg text-slate-600 font-medium">כל המבחנים מהשנים האחרונות מסודרים ובתוספת פתרונות, מועדים ומחברות בחינה.
                </p>
            </div>

            <!-- CONTENT_PLACEHOLDER -->

        </div>
    </main>
</body>
</html>
"""

def make_link(href, title, is_questionnaire):
    if is_questionnaire:
        color = "emerald"
        icon = "fa-file-pdf"
        label = "שאלון בחינה"
    else:
        color = "rose"
        icon = "fa-file-pen"
        label = "מחברת בחינה"

    if title:
        label += f" ({title})"

    return f"""
    <a href="{href}" target="_blank"
        class="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-{color}-50/60 to-white/60 border border-{color}-200/50 hover:from-{color}-100/60 hover:to-white/80 hover:border-{color}-300/60 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 group cursor-pointer shadow-sm mt-1.5">
        <div class="flex items-center gap-2.5">
            <span class="w-6 h-6 rounded-lg flex items-center justify-center font-black text-[10px] bg-{color}-500/10 text-{color}-700 border border-{color}-500/25">
                <i class="fa-solid {icon}"></i>
            </span>
            <span class="text-xs font-bold text-slate-800 group-hover:text-{color}-900">{label}</span>
        </div>
        <i class="fa-solid fa-chevron-left text-{color}-400/70 group-hover:text-{color}-600 transition-colors text-[9px]"></i>
    </a>
    """

def make_card(title, links_html):
    return f"""
    <div class="bg-white/40 backdrop-blur-md rounded-2xl border-2 border-slate-200/60 p-5 shadow-sm hover:shadow-md hover:bg-white/50 transition-all duration-300 flex flex-col">
        <div class="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-200/60">
            <h3 class="text-base font-black text-slate-800">{title}</h3>
        </div>
        <div class="space-y-1.5 flex-grow">
            {links_html}
        </div>
    </div>
    """

def make_section(year, cards_html):
    return f"""
    <div class="mb-12 w-full">
        <div class="flex items-center gap-4 mb-6">
            <h3 class="text-2xl font-black text-slate-700 bg-white/60 px-4 py-1.5 rounded-xl border border-slate-200/50 shadow-sm">{year}</h3>
            <div class="h-px bg-slate-300/70 flex-grow"></div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cards_html}
        </div>
    </div>
    """

# Data structure for exams
data = [
    {
        "year": "2026",
        "cards": [
            {
                "title": "2026א מועד א1",
                "links": [
                    {"href": "Exams/2026א/A/א1/20604_2026a_moedA1.pdf", "is_q": True, "title": ""},
                    {"href": "Exams/2026א/A/א1/2026א1 -ציון 92.pdf", "is_q": False, "title": "ציון 92"},
                    {"href": "Exams/2026א/A/א1/N102557494_S101075384 (1).pdf", "is_q": False, "title": "מחברת נוספת"}
                ]
            },
            {
                "title": "2026א מועד א2",
                "links": [
                    {"href": "Exams/2026א/A/א2/check_dl_shelon (1).pdf", "is_q": True, "title": ""},
                    {"href": "Exams/2026א/A/א2/N102577933_S101075634.pdf", "is_q": False, "title": ""}
                ]
            },
            {
                "title": "2026א מועד ב",
                "links": [
                    {"href": "Exams/2026א/A/ב/N102602429_S101075937.pdf", "is_q": False, "title": ""}
                ]
            },
            {
                "title": "2026א נוספים",
                "links": [
                    {"href": "Exams/26 - a - 88.pdf", "is_q": False, "title": "מועד 88"},
                    {"href": "Exams/26 a - mod 82-1.pdf", "is_q": False, "title": "מועד 82"},
                    {"href": "Exams/26 a - moed 96.pdf", "is_q": False, "title": "מועד 96"}
                ]
            },
            {
                "title": "2026ב מועד א1",
                "links": [
                    {"href": "Exams/2026ב/א1/N102577933_S101075634.pdf", "is_q": False, "title": ""}
                ]
            },
            {
                "title": "2026ב מועד א2",
                "links": [
                    {"href": "Exams/2026ב/א2/downloadScanned.pdf", "is_q": False, "title": ""}
                ]
            }
        ]
    },
    {
        "year": "2025",
        "cards": [
            {
                "title": "2025א מועד 64,84",
                "links": [
                    {"href": "Exams/2025א/מועד א1/2025א מועד 64.84.pdf", "is_q": True, "title": ""},
                    {"href": "Exams/2025א/מועד א1/2025א מועד 64.84 - פתרון 1.pdf", "is_q": False, "title": "פתרון 1"},
                    {"href": "Exams/2025א/מועד א1/2025א מועד 64.84 - פתרון 2.pdf", "is_q": False, "title": "פתרון 2"}
                ]
            },
            {
                "title": "2025א מועד א2",
                "links": [
                    {"href": "Exams/2025א/מועד א2/2025 מועד א2 - פתרון 1.pdf", "is_q": False, "title": "פתרון 1"},
                    {"href": "Exams/2025א/מועד א2/2025א מועד א2 - פתרון 2.pdf", "is_q": False, "title": "פתרון 2"}
                ]
            },
            {
                "title": "2025א מועד ב",
                "links": [
                    {"href": "Exams/2025א/מועד ב/2025א מועד 95 - פתרון.pdf", "is_q": False, "title": "מועד 95"}
                ]
            },
            {
                "title": "2025ב",
                "links": [
                    {"href": "Exams/2025ב/questionnaire (2) (1).pdf", "is_q": True, "title": "שאלון 1"},
                    {"href": "Exams/2025ב/questionnaire (2).pdf", "is_q": True, "title": "שאלון 2"},
                    {"href": "Exams/2025ב/2025b-b-94-sol.pdf", "is_q": False, "title": "מועד ב 94"}
                ]
            }
        ]
    },
    {
        "year": "2024",
        "cards": [
            {
                "title": "2024ב מועד 65",
                "links": [
                    {"href": "Exams/2024ב/2024ב מועד 65.pdf", "is_q": True, "title": ""}
                ]
            },
            {
                "title": "2024ב מועד 84",
                "links": [
                    {"href": "Exams/2024ב/2024ב מועד 84 - פתרון.pdf", "is_q": False, "title": ""}
                ]
            },
            {
                "title": "2024ב מועד 94",
                "links": [
                    {"href": "Exams/2024ב/2024ב מועד 94 - פתרון.pdf", "is_q": False, "title": ""}
                ]
            }
        ]
    },
    {
        "year": "מבחנים לדוגמא ומסכמים",
        "cards": [
            {
                "title": "מבחנים לדוגמא - האוניברסיטה הפתוחה",
                "links": [
                    {"href": "Exams/מבחנים_לדוגמא/EXAM_EXAMPLE_final.pdf", "is_q": True, "title": "מבחן לדוגמא סופי"},
                    {"href": "Exams/מבחנים_לדוגמא/openu_exam1_example1_modelim_v1.pdf", "is_q": True, "title": "מבחן לדוגמא 1"},
                    {"href": "Exams/מבחנים_לדוגמא/openu_exam1_example1_modelim_v1_and_sol.pdf", "is_q": False, "title": "מבחן לדוגמא 1 + פתרון"},
                    {"href": "Exams/מבחנים_לדוגמא/openu_exam_example2.pdf", "is_q": True, "title": "מבחן לדוגמא 2"},
                    {"href": "Exams/מבחנים_לדוגמא/openu_examsol2_helplesson_2024_bet.pdf", "is_q": False, "title": "פתרון שיעור חזרה 2024ב"}
                ]
            },
            {
                "title": "מבחן מסכם",
                "links": [
                    {"href": "Exams/מבחן מסכם_ מודלים חישוביים, חישוביות וסיבוכיות.pdf", "is_q": True, "title": "מבחן מסכם - מודלים וחישוביות"}
                ]
            }
        ]
    }
]

html_sections = []
for year_data in data:
    year = year_data["year"]
    cards_html = []
    for card in year_data["cards"]:
        links_html = []
        for link in card["links"]:
            links_html.append(make_link(link["href"], link["title"], link["is_q"]))
        cards_html.append(make_card(card["title"], "".join(links_html)))
    html_sections.append(make_section(year, "".join(cards_html)))

final_html = HTML_TEMPLATE.replace("<!-- CONTENT_PLACEHOLDER -->", "".join(html_sections))

with open(r"c:\Users\72671\Desktop\קורסי עבר\מודלים חישוביים\module_8_exams_database.html", "w", encoding="utf-8") as f:
    f.write(final_html)
