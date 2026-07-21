const link_placeholder = "https://all-the-courses.pages.dev/";

const originalNodes = [
    { "id": "q0", "q": "q0", "title": "מבוא ומושגי יסוד", "icon": "book-open", "desc": "היכרות עם מושגי הבסיס: אלפבית, מחרוזות, שפות פורמליות ופעולות יסודיות כמו שרשור וסגור קליני.", "topics": ["אלפבית ומחרוזות", "שפות פורמליות", "הקדמה לאוטומטים"], "url": "module_1_foundations.html" },
    { "id": "q1", "q": "q1", "title": "אוטומט דטרמיניסטי (DFA)", "icon": "circle-dot", "desc": "המכונה הבסיסית ביותר. נלמד על פונקציית מעברים, מצבים מקבלים ותכונות הסגירות של שפות רגולריות.", "topics": ["פונקציית מעבר δ", "מצבים מקבלים", "שפות רגולריות"], "url": "module_2_automata.html" },
    { "id": "q2", "q": "q2", "title": "אי-דטרמיניזם (NFA)", "icon": "git-commit", "desc": "אוטומט בעל יכולת 'לנחש' מעברים חופשיים (ε). נלמד את בניית אוטומט החזקה ונוכיח ששקול לחלוטין ל-DFA.", "topics": ["אי-דטרמיניזם", "מעברי ε (Epsilon)", "אלגוריתם המרת NFA ל-DFA"], "url": "module_3_context_free.html" },
    { "id": "q3", "q": "q3", "title": "ביטויים רגולריים", "icon": "regex", "desc": "ייצוג אלגברי של שפות פורמליות. נלמד על מודל ה-GNFA, ונוכיח את שקילותם לאוטומטים בעזרת משפט קליני.", "topics": ["פעולות כוכב, שרשור ואיחוד", "משפט קליני", "יצירת ביטוי מאוטומט"], "url": "module_4_turing.html" },
    { "id": "q4", "q": "q4", "title": "גבולות הכוח ולמת הניפוח", "icon": "expand", "desc": "שימוש בלמת הניפוח כדי להוכיח ששפה אינה רגולרית, ויחס מייהיל-נרוד למציאת אוטומט סופי מינימלי.", "topics": ["עקרון שובך היונים", "משחק השד והמנפח", "הוכחות אי-רגולריות"], "url": "module_5_decidability.html" },
    { "id": "q5", "q": "q5", "title": "אוטומט מחסנית (PDA) ו-CFG", "icon": "layers", "desc": "הוספת זיכרון LIFO למכונה! נלמד על דקדוקים חופשי הקשר, עצי גזירה, ולמת הניפוח לשפות חופשיות הקשר.", "topics": ["דקדוק חסר הקשר (CFG)", "עצי גזירה (Parse Trees)", "אוטומט מחסנית (PDA)"], "url": "module_6_reductions.html" },
    { "id": "q6", "q": "q6", "title": "מכונות טיורינג וסיבוכיות", "icon": "cpu", "desc": "המודל האולטימטיבי. כריעות, בעיית העצירה, משפט רייס, הגדרת מחלקות הסיבוכיות P ו-NP ורדוקציות ל-NPC.", "topics": ["אדריכלות המכונה", "תזת צ'רץ'-טיורינג", "שפות כריעות וניתנות למניה"], "url": "module_7_complexity.html" },
    { "id": "q_prep", "q": "הכנה למבחן", "title": "הכנה למבחן", "icon": "pen-tool", "desc": "פתרון מבחנים, אסטרטגיות פתרון, טיפים לרדוקציות בגרפים, והתמודדות עם שאלות הוכחה מתקדמות למבחן.", "topics": ["פתרון מבחנים"], "color": "#fde047", "url": "module_8_epilogue.html" },
    { "id": "q_sum", "q": "סיכום", "title": "סיכום הקורס", "icon": "award", "desc": "תמונת המצב המלאה של הקורס. אינטגרציה של כל המודלים אל היררכיית חומסקי, וטבלאות סגירות מלאות.", "topics": ["סיכום והיררכיית חומסקי"], "color": "#cbd5e1", "url": "module_8_epilogue.html" }
];

const automatonGames = [];

// 1. Ends in '1'
automatonGames.push({
    language: "רמה 1: כל המחרוזות המסתימות ב-'1'",
    path: "L = { w | w ends with 1 }",
    nodes: [
        { id: "q0", q: "q0", title: "התחלה / 0", icon: "cpu", desc: "אוטומט שממתין ל-1", topics: [], pos: {x: 35, y: 55}, isAccept: false, url: link_placeholder },
        { id: "q1", q: "q1", title: "ראה 1", icon: "cpu", desc: "מצב מקבל", topics: [], pos: {x: 65, y: 55}, isAccept: true, url: link_placeholder }
    ],
    connections: [
        { from: "q0", to: "q0", label: "0", curve: -50, dashed: false },
        { from: "q0", to: "q1", label: "1", curve: -20, dashed: false },
        { from: "q1", to: "q1", label: "1", curve: -50, dashed: false },
        { from: "q1", to: "q0", label: "0", curve: -20, dashed: false }
    ]
});

// 2. Even '0'
automatonGames.push({
    language: "רמה 2: מספר זוגי של '0'",
    path: "L = { w | count(0) is even }",
    nodes: [
        { id: "q0", q: "q0", title: "זוגי 0", icon: "cpu", desc: "מצב התחלתי ומקבל", topics: [], pos: {x: 35, y: 55}, isAccept: true, url: link_placeholder },
        { id: "q1", q: "q1", title: "אי-זוגי 0", icon: "cpu", desc: "חסר עוד 0 אחד לזוגיות", topics: [], pos: {x: 65, y: 55}, isAccept: false, url: link_placeholder }
    ],
    connections: [
        { from: "q0", to: "q0", label: "1", curve: -50, dashed: false },
        { from: "q0", to: "q1", label: "0", curve: -20, dashed: false },
        { from: "q1", to: "q1", label: "1", curve: -50, dashed: false },
        { from: "q1", to: "q0", label: "0", curve: -20, dashed: false }
    ]
});

// 3. Contains '101'
automatonGames.push({
    language: "רמה 3: מכילות את הרצף '101'",
    path: "L = { w | w contains '101' }",
    nodes: [
        { id: "q0", q: "q0", title: "התחלה", icon: "cpu", desc: "ממתין ל-1", topics: [], pos: {x: 20, y: 55}, isAccept: false, url: link_placeholder },
        { id: "q1", q: "q1", title: "ראה 1", icon: "cpu", desc: "מחכה ל-0", topics: [], pos: {x: 40, y: 55}, isAccept: false, url: link_placeholder },
        { id: "q2", q: "q2", title: "ראה 10", icon: "cpu", desc: "מחכה ל-1", topics: [], pos: {x: 60, y: 55}, isAccept: false, url: link_placeholder },
        { id: "q3", q: "q3", title: "מכיל 101", icon: "cpu", desc: "מלכודת מקבלת", topics: [], pos: {x: 80, y: 55}, isAccept: true, url: link_placeholder }
    ],
    connections: [
        { from: "q0", to: "q0", label: "0", curve: -40, dashed: false },
        { from: "q0", to: "q1", label: "1", curve: -15, dashed: false },
        { from: "q1", to: "q1", label: "1", curve: -40, dashed: false },
        { from: "q1", to: "q2", label: "0", curve: -15, dashed: false },
        { from: "q2", to: "q0", label: "0", curve: 40, dashed: false },
        { from: "q2", to: "q3", label: "1", curve: -15, dashed: false },
        { from: "q3", to: "q3", label: "0,1", curve: -40, dashed: false }
    ]
});

// 4. Does not contain '00'
automatonGames.push({
    language: "רמה 4: אינן מכילות את הרצף '00'",
    path: "L = { w | '00' ∉ w }",
    nodes: [
        { id: "q0", q: "q0", title: "התחלה/ראה 1", icon: "cpu", desc: "חוקי", topics: [], pos: {x: 25, y: 45}, isAccept: true, url: link_placeholder },
        { id: "q1", q: "q1", title: "ראה 0", icon: "cpu", desc: "סכנה אם יבוא 0", topics: [], pos: {x: 50, y: 45}, isAccept: true, url: link_placeholder },
        { id: "q2", q: "q_trap", title: "מלכודת", icon: "cpu", desc: "נראה פעמיים 0", topics: [], pos: {x: 75, y: 45}, isAccept: false, color: "#ef4444", url: link_placeholder }
    ],
    connections: [
        { from: "q0", to: "q0", label: "1", curve: -50, dashed: false },
        { from: "q0", to: "q1", label: "0", curve: -15, dashed: false },
        { from: "q1", to: "q0", label: "1", curve: 30, dashed: false },
        { from: "q1", to: "q2", label: "0", curve: -15, dashed: false },
        { from: "q2", to: "q2", label: "0,1", curve: -50, dashed: false }
    ]
});

// 5. Starts with 1 and ends with 0
automatonGames.push({
    language: "רמה 5: מתחילות ב-'1' ומסתיימות ב-'0'",
    path: "L = { 1w0 }",
    nodes: [
        { id: "q0", q: "q0", title: "התחלה", icon: "cpu", desc: "ממתין לאות ראשונה", topics: [], pos: {x: 15, y: 55}, isAccept: false, url: link_placeholder },
        { id: "q1", q: "q1", title: "התחיל 1", icon: "cpu", desc: "כרגע מסתיים ב-1", topics: [], pos: {x: 40, y: 35}, isAccept: false, url: link_placeholder },
        { id: "q2", q: "q2", title: "מסיים 0", icon: "cpu", desc: "התחיל ב-1 ומסתיים ב-0", topics: [], pos: {x: 70, y: 35}, isAccept: true, url: link_placeholder },
        { id: "q3", q: "q_trap", title: "מלכודת", icon: "cpu", desc: "התחיל ב-0 - נפסל!", topics: [], pos: {x: 40, y: 75}, isAccept: false, color: "#ef4444", url: link_placeholder }
    ],
    connections: [
        { from: "q0", to: "q1", label: "1", curve: -20, dashed: false },
        { from: "q0", to: "q3", label: "0", curve: 20, dashed: false },
        { from: "q1", to: "q1", label: "1", curve: -50, dashed: false },
        { from: "q1", to: "q2", label: "0", curve: -20, dashed: false },
        { from: "q2", to: "q2", label: "0", curve: -50, dashed: false },
        { from: "q2", to: "q1", label: "1", curve: 20, dashed: false },
        { from: "q3", to: "q3", label: "0,1", curve: 50, dashed: false }
    ]
});

// 6. Length even
automatonGames.push({
    language: "רמה 6: שפות שאורך המחרוזת הוא זוגי",
    path: "L = { w | |w| mod 2 = 0 }",
    nodes: [
        { id: "q0", q: "q0", title: "אורך זוגי", icon: "cpu", desc: "מקבל", topics: [], pos: {x: 35, y: 55}, isAccept: true, url: link_placeholder },
        { id: "q1", q: "q1", title: "אורך אי-זוגי", icon: "cpu", desc: "לא מקבל", topics: [], pos: {x: 65, y: 55}, isAccept: false, url: link_placeholder }
    ],
    connections: [
        { from: "q0", to: "q1", label: "0,1", curve: -20, dashed: false },
        { from: "q1", to: "q0", label: "0,1", curve: -20, dashed: false }
    ]
});

// 7. Length mod 3 = 0
automatonGames.push({
    language: "רמה 7: אורך המחרוזת מתחלק ב-3",
    path: "L = { w | |w| mod 3 = 0 }",
    nodes: [
        { id: "q0", q: "q0", title: "שארית 0", icon: "cpu", desc: "אורך מתחלק ב-3", topics: [], pos: {x: 25, y: 55}, isAccept: true, url: link_placeholder },
        { id: "q1", q: "q1", title: "שארית 1", icon: "cpu", desc: "", topics: [], pos: {x: 50, y: 55}, isAccept: false, url: link_placeholder },
        { id: "q2", q: "q2", title: "שארית 2", icon: "cpu", desc: "", topics: [], pos: {x: 75, y: 55}, isAccept: false, url: link_placeholder }
    ],
    connections: [
        { from: "q0", to: "q1", label: "0,1", curve: -20, dashed: false },
        { from: "q1", to: "q2", label: "0,1", curve: -20, dashed: false },
        { from: "q2", to: "q0", label: "0,1", curve: 40, dashed: false }
    ]
});

// 8. Even 0 and Odd 1
automatonGames.push({
    language: "רמה 8: זוגי '0' ואי-זוגי '1'",
    path: "אוטומט מכפלה (4 מצבים)",
    nodes: [
        { id: "q00", q: "q00", title: "זוגי 0, זוגי 1", icon: "cpu", desc: "Start", topics: [], pos: {x: 35, y: 35}, isAccept: false, url: link_placeholder },
        { id: "q01", q: "q01", title: "זוגי 0, אי-זוגי 1", icon: "cpu", desc: "Accept", topics: [], pos: {x: 65, y: 35}, isAccept: true, color: "#34d399", url: link_placeholder },
        { id: "q10", q: "q10", title: "אי-זוגי 0, זוגי 1", icon: "cpu", desc: "Reject", topics: [], pos: {x: 35, y: 65}, isAccept: false, url: link_placeholder },
        { id: "q11", q: "q11", title: "אי-זוגי 0, אי-זוגי 1", icon: "cpu", desc: "Reject", topics: [], pos: {x: 65, y: 65}, isAccept: false, url: link_placeholder }
    ],
    connections: [
        { from: "q00", to: "q10", label: "0", curve: 10, dashed: false },
        { from: "q10", to: "q00", label: "0", curve: 10, dashed: false },
        { from: "q01", to: "q11", label: "0", curve: 10, dashed: false },
        { from: "q11", to: "q01", label: "0", curve: 10, dashed: false },
        
        { from: "q00", to: "q01", label: "1", curve: -10, dashed: false },
        { from: "q01", to: "q00", label: "1", curve: -10, dashed: false },
        { from: "q10", to: "q11", label: "1", curve: -10, dashed: false },
        { from: "q11", to: "q10", label: "1", curve: -10, dashed: false }
    ]
});

// 9. Every 0 is immediately followed by 1
automatonGames.push({
    language: "רמה 9: כל מופע של '0' מלווה מיד ב-'1'",
    path: "L = { w | no 00 and not ending in 0 }",
    nodes: [
        { id: "q0", q: "q0", title: "חוקי", icon: "cpu", desc: "התחלה", topics: [], pos: {x: 25, y: 45}, isAccept: true, url: link_placeholder },
        { id: "q1", q: "q1", title: "ראה 0", icon: "cpu", desc: "חייב 1 מיד", topics: [], pos: {x: 50, y: 45}, isAccept: false, url: link_placeholder },
        { id: "q2", q: "q_trap", title: "מלכודת", icon: "cpu", desc: "נראה 00 - נפסל", topics: [], pos: {x: 75, y: 45}, isAccept: false, color: "#ef4444", url: link_placeholder }
    ],
    connections: [
        { from: "q0", to: "q0", label: "1", curve: -50, dashed: false },
        { from: "q0", to: "q1", label: "0", curve: -20, dashed: false },
        { from: "q1", to: "q0", label: "1", curve: 20, dashed: false },
        { from: "q1", to: "q2", label: "0", curve: -20, dashed: false },
        { from: "q2", to: "q2", label: "0,1", curve: -50, dashed: false }
    ]
});

// 10. Contains exactly one '10'
automatonGames.push({
    language: "רמה 10: מכילה בדיוק פעם אחת את הרצף '10'",
    path: "מעקב אחר מופעי 10 - מצב מקבל אם נצפה 10 אחד בלבד",
    nodes: [
        { id: "q0", q: "q0", title: "0 פעמים", icon: "cpu", desc: "התחלה", topics: [], pos: {x: 20, y: 35}, isAccept: false, url: link_placeholder },
        { id: "q1", q: "q1", title: "ראה 1 (לפני 10)", icon: "cpu", desc: "פוטנציאל ל-10", topics: [], pos: {x: 50, y: 35}, isAccept: false, url: link_placeholder },
        { id: "q2", q: "q2", title: "1 פעם", icon: "cpu", desc: "הופיע 10", topics: [], pos: {x: 80, y: 35}, isAccept: true, url: link_placeholder },
        { id: "q3", q: "q3", title: "ראה 1 (אחרי 10)", icon: "cpu", desc: "סכנה לעוד 10", topics: [], pos: {x: 65, y: 65}, isAccept: true, url: link_placeholder },
        { id: "q4", q: "q_trap", title: "מלכודת", icon: "cpu", desc: "יותר מ-10 אחד", topics: [], pos: {x: 35, y: 65}, isAccept: false, color: "#ef4444", url: link_placeholder }
    ],
    connections: [
        { from: "q0", to: "q0", label: "0", curve: -50, dashed: false },
        { from: "q0", to: "q1", label: "1", curve: -15, dashed: false },
        { from: "q1", to: "q1", label: "1", curve: -50, dashed: false },
        { from: "q1", to: "q2", label: "0", curve: -15, dashed: false },
        { from: "q2", to: "q2", label: "0", curve: -50, dashed: false },
        { from: "q2", to: "q3", label: "1", curve: -15, dashed: false },
        { from: "q3", to: "q3", label: "1", curve: 50, dashed: false },
        { from: "q3", to: "q4", label: "0", curve: -15, dashed: false },
        { from: "q4", to: "q4", label: "0,1", curve: 50, dashed: false }
    ]
});

// 11. Number of 1s divisible by 4
automatonGames.push({
    language: "רמה 11: מספר מופעי '1' מתחלק ב-4",
    path: "אוטומט מעגלי (Ring)",
    nodes: [
        { id: "q0", q: "q0", title: "שארית 0", icon: "cpu", desc: "מקבל", topics: [], pos: {x: 50, y: 20}, isAccept: true, url: link_placeholder },
        { id: "q1", q: "q1", title: "שארית 1", icon: "cpu", desc: "אחד", topics: [], pos: {x: 70, y: 50}, isAccept: false, url: link_placeholder },
        { id: "q2", q: "q2", title: "שארית 2", icon: "cpu", desc: "שתיים", topics: [], pos: {x: 50, y: 80}, isAccept: false, url: link_placeholder },
        { id: "q3", q: "q3", title: "שארית 3", icon: "cpu", desc: "שלוש", topics: [], pos: {x: 30, y: 50}, isAccept: false, url: link_placeholder }
    ],
    connections: [
        { from: "q0", to: "q0", label: "0", curve: -50, dashed: false },
        { from: "q1", to: "q1", label: "0", curve: -50, dashed: false },
        { from: "q2", to: "q2", label: "0", curve: 50, dashed: false },
        { from: "q3", to: "q3", label: "0", curve: 50, dashed: false },
        { from: "q0", to: "q1", label: "1", curve: -10, dashed: false },
        { from: "q1", to: "q2", label: "1", curve: -10, dashed: false },
        { from: "q2", to: "q3", label: "1", curve: -10, dashed: false },
        { from: "q3", to: "q0", label: "1", curve: -10, dashed: false }
    ]
});

// 12. Binary number divisible by 3
automatonGames.push({
    language: "רמה 12: ייצוג בינארי של מספר המתחלק ב-3",
    path: "L = { w | val(w) mod 3 = 0 }",
    nodes: [
        { id: "q0", q: "q0", title: "שארית 0", icon: "cpu", desc: "מקבל", topics: [], pos: {x: 20, y: 50}, isAccept: true, url: link_placeholder },
        { id: "q1", q: "q1", title: "שארית 1", icon: "cpu", desc: "לא מקבל", topics: [], pos: {x: 50, y: 50}, isAccept: false, url: link_placeholder },
        { id: "q2", q: "q2", title: "שארית 2", icon: "cpu", desc: "לא מקבל", topics: [], pos: {x: 80, y: 50}, isAccept: false, url: link_placeholder }
    ],
    connections: [
        { from: "q0", to: "q0", label: "0", curve: -50, dashed: false },
        { from: "q0", to: "q1", label: "1", curve: -20, dashed: false },
        { from: "q1", to: "q2", label: "0", curve: -20, dashed: false },
        { from: "q1", to: "q0", label: "1", curve: 20, dashed: false },
        { from: "q2", to: "q1", label: "0", curve: 20, dashed: false },
        { from: "q2", to: "q2", label: "1", curve: -50, dashed: false }
    ]
});

// 13. Does not contain '110'
automatonGames.push({
    language: "רמה 13: כל המחרוזות שאינן מכילות '110'",
    path: "L = { w | '110' ∉ w }",
    nodes: [
        { id: "q0", q: "q0", title: "התחלה", icon: "cpu", desc: "חוקי", topics: [], pos: {x: 20, y: 55}, isAccept: true, url: link_placeholder },
        { id: "q1", q: "q1", title: "ראה 1", icon: "cpu", desc: "חוקי", topics: [], pos: {x: 45, y: 55}, isAccept: true, url: link_placeholder },
        { id: "q2", q: "q2", title: "ראה 11", icon: "cpu", desc: "חוקי", topics: [], pos: {x: 70, y: 55}, isAccept: true, url: link_placeholder },
        { id: "q3", q: "q_trap", title: "מלכודת", icon: "cpu", desc: "נראה 110", topics: [], pos: {x: 70, y: 85}, isAccept: false, color: "#ef4444", url: link_placeholder }
    ],
    connections: [
        { from: "q0", to: "q0", label: "0", curve: -50, dashed: false },
        { from: "q0", to: "q1", label: "1", curve: -20, dashed: false },
        { from: "q1", to: "q0", label: "0", curve: 30, dashed: false },
        { from: "q1", to: "q2", label: "1", curve: -20, dashed: false },
        { from: "q2", to: "q2", label: "1", curve: -50, dashed: false },
        { from: "q2", to: "q3", label: "0", curve: -20, dashed: false },
        { from: "q3", to: "q3", label: "0,1", curve: 50, dashed: false }
    ]
});

// 14. Length at least 4
automatonGames.push({
    language: "רמה 14: אורך המחרוזת הוא לפחות 4",
    path: "L = { w | |w| >= 4 }",
    nodes: [
        { id: "q0", q: "q0", title: "0 תווים", icon: "cpu", desc: "", topics: [], pos: {x: 10, y: 55}, isAccept: false, url: link_placeholder },
        { id: "q1", q: "q1", title: "1 תווים", icon: "cpu", desc: "", topics: [], pos: {x: 30, y: 55}, isAccept: false, url: link_placeholder },
        { id: "q2", q: "q2", title: "2 תווים", icon: "cpu", desc: "", topics: [], pos: {x: 50, y: 55}, isAccept: false, url: link_placeholder },
        { id: "q3", q: "q3", title: "3 תווים", icon: "cpu", desc: "", topics: [], pos: {x: 70, y: 55}, isAccept: false, url: link_placeholder },
        { id: "q4", q: "q4", title: "4+ תווים", icon: "cpu", desc: "מקבל", topics: [], pos: {x: 90, y: 55}, isAccept: true, url: link_placeholder }
    ],
    connections: [
        { from: "q0", to: "q1", label: "0,1", curve: -20, dashed: false },
        { from: "q1", to: "q2", label: "0,1", curve: -20, dashed: false },
        { from: "q2", to: "q3", label: "0,1", curve: -20, dashed: false },
        { from: "q3", to: "q4", label: "0,1", curve: -20, dashed: false },
        { from: "q4", to: "q4", label: "0,1", curve: -50, dashed: false }
    ]
});

// 15. At most two '0's
automatonGames.push({
    language: "רמה 15: המחרוזת מכילה לכל היותר פעמיים '0'",
    path: "סופר את מופעי 0 עד שנופל למלכודת",
    nodes: [
        { id: "q0", q: "q0", title: "0 פעמים '0'", icon: "cpu", desc: "מקבל", topics: [], pos: {x: 20, y: 55}, isAccept: true, url: link_placeholder },
        { id: "q1", q: "q1", title: "פעם אחת '0'", icon: "cpu", desc: "מקבל", topics: [], pos: {x: 45, y: 55}, isAccept: true, url: link_placeholder },
        { id: "q2", q: "q2", title: "פעמיים '0'", icon: "cpu", desc: "מקבל", topics: [], pos: {x: 70, y: 55}, isAccept: true, url: link_placeholder },
        { id: "q3", q: "q_trap", title: "מלכודת", icon: "cpu", desc: "3 פעמים '0'", topics: [], pos: {x: 70, y: 85}, isAccept: false, color: "#ef4444", url: link_placeholder }
    ],
    connections: [
        { from: "q0", to: "q0", label: "1", curve: -50, dashed: false },
        { from: "q0", to: "q1", label: "0", curve: -20, dashed: false },
        { from: "q1", to: "q1", label: "1", curve: -50, dashed: false },
        { from: "q1", to: "q2", label: "0", curve: -20, dashed: false },
        { from: "q2", to: "q2", label: "1", curve: -50, dashed: false },
        { from: "q2", to: "q3", label: "0", curve: -20, dashed: false },
        { from: "q3", to: "q3", label: "0,1", curve: 50, dashed: false }
    ]
});

// 16. Second letter from end is 1
automatonGames.push({
    language: "רמה 16: האות השנייה מהסוף היא '1'",
    path: "מעקב אחרי 2 האותיות האחרונות",
    nodes: [
        { id: "q00", q: "q00", title: "00", icon: "cpu", desc: "לא מקבל", topics: [], pos: {x: 35, y: 30}, isAccept: false, url: link_placeholder },
        { id: "q01", q: "q01", title: "01", icon: "cpu", desc: "לא מקבל", topics: [], pos: {x: 65, y: 30}, isAccept: false, url: link_placeholder },
        { id: "q10", q: "q10", title: "10", icon: "cpu", desc: "מקבל", topics: [], pos: {x: 35, y: 70}, isAccept: true, url: link_placeholder },
        { id: "q11", q: "q11", title: "11", icon: "cpu", desc: "מקבל", topics: [], pos: {x: 65, y: 70}, isAccept: true, url: link_placeholder }
    ],
    connections: [
        { from: "q00", to: "q00", label: "0", curve: -50, dashed: false },
        { from: "q00", to: "q01", label: "1", curve: -20, dashed: false },
        { from: "q01", to: "q10", label: "0", curve: -10, dashed: false },
        { from: "q01", to: "q11", label: "1", curve: -20, dashed: false },
        { from: "q10", to: "q00", label: "0", curve: 20, dashed: false },
        { from: "q10", to: "q01", label: "1", curve: -10, dashed: false },
        { from: "q11", to: "q10", label: "0", curve: 20, dashed: false },
        { from: "q11", to: "q11", label: "1", curve: 50, dashed: false }
    ]
});

// 17. Every block of 0s has an even length
automatonGames.push({
    language: "רמה 17: כל רצף של '0' הוא באורך זוגי",
    path: "L = { w | 0^n in w => n is even }",
    nodes: [
        { id: "q0", q: "q0", title: "זוגי 0 / 1", icon: "cpu", desc: "מקבל", topics: [], pos: {x: 30, y: 55}, isAccept: true, url: link_placeholder },
        { id: "q1", q: "q1", title: "אי-זוגי 0", icon: "cpu", desc: "לא מקבל", topics: [], pos: {x: 65, y: 55}, isAccept: false, url: link_placeholder },
        { id: "q_trap", q: "q_trap", title: "מלכודת", icon: "cpu", desc: "נקטע ע\"י 1", topics: [], pos: {x: 65, y: 85}, isAccept: false, color: "#ef4444", url: link_placeholder }
    ],
    connections: [
        { from: "q0", to: "q0", label: "1", curve: -50, dashed: false },
        { from: "q0", to: "q1", label: "0", curve: -20, dashed: false },
        { from: "q1", to: "q0", label: "0", curve: 30, dashed: false },
        { from: "q1", to: "q_trap", label: "1", curve: -20, dashed: false },
        { from: "q_trap", to: "q_trap", label: "0,1", curve: 50, dashed: false }
    ]
});

// 18. Starts and ends with the same letter
automatonGames.push({
    language: "רמה 18: מתחילה ומסתיימת באותה האות",
    path: "פיצול בתחילת המחרוזת ומעקב אחרי האות האחרונה",
    nodes: [
        { id: "qS", q: "qS", title: "התחלה", icon: "cpu", desc: "", topics: [], pos: {x: 20, y: 50}, isAccept: false, url: link_placeholder },
        { id: "q00", q: "q00", title: "מתחיל 0, מסיים 0", icon: "cpu", desc: "מקבל", topics: [], pos: {x: 50, y: 20}, isAccept: true, url: link_placeholder },
        { id: "q01", q: "q01", title: "מתחיל 0, מסיים 1", icon: "cpu", desc: "לא מקבל", topics: [], pos: {x: 80, y: 20}, isAccept: false, url: link_placeholder },
        { id: "q11", q: "q11", title: "מתחיל 1, מסיים 1", icon: "cpu", desc: "מקבל", topics: [], pos: {x: 50, y: 80}, isAccept: true, url: link_placeholder },
        { id: "q10", q: "q10", title: "מתחיל 1, מסיים 0", icon: "cpu", desc: "לא מקבל", topics: [], pos: {x: 80, y: 80}, isAccept: false, url: link_placeholder }
    ],
    connections: [
        { from: "qS", to: "q00", label: "0", curve: -10, dashed: false },
        { from: "qS", to: "q11", label: "1", curve: 10, dashed: false },
        { from: "q00", to: "q00", label: "0", curve: -50, dashed: false },
        { from: "q00", to: "q01", label: "1", curve: -20, dashed: false },
        { from: "q01", to: "q00", label: "0", curve: 30, dashed: false },
        { from: "q01", to: "q01", label: "1", curve: -50, dashed: false },
        { from: "q11", to: "q11", label: "1", curve: 50, dashed: false },
        { from: "q11", to: "q10", label: "0", curve: -20, dashed: false },
        { from: "q10", to: "q11", label: "1", curve: 30, dashed: false },
        { from: "q10", to: "q10", label: "0", curve: 50, dashed: false }
    ]
});

// 19. Contains '00' OR '11'
automatonGames.push({
    language: "רמה 19: מכילה לפחות פעם אחת '00' או '11'",
    path: "איחוד שפות (NFA מומר ל-DFA)",
    nodes: [
        { id: "q0", q: "q0", title: "התחלה", icon: "cpu", desc: "", topics: [], pos: {x: 20, y: 50}, isAccept: false, url: link_placeholder },
        { id: "q1", q: "q1", title: "ראה 0", icon: "cpu", desc: "", topics: [], pos: {x: 45, y: 25}, isAccept: false, url: link_placeholder },
        { id: "q2", q: "q2", title: "ראה 1", icon: "cpu", desc: "", topics: [], pos: {x: 45, y: 75}, isAccept: false, url: link_placeholder },
        { id: "q3", q: "q3", title: "מכיל 00/11", icon: "cpu", desc: "מלכודת מקבלת!", topics: [], pos: {x: 80, y: 50}, isAccept: true, url: link_placeholder }
    ],
    connections: [
        { from: "q0", to: "q1", label: "0", curve: -10, dashed: false },
        { from: "q0", to: "q2", label: "1", curve: 10, dashed: false },
        { from: "q1", to: "q2", label: "1", curve: -10, dashed: false },
        { from: "q1", to: "q3", label: "0", curve: -10, dashed: false },
        { from: "q2", to: "q1", label: "0", curve: -10, dashed: false },
        { from: "q2", to: "q3", label: "1", curve: 10, dashed: false },
        { from: "q3", to: "q3", label: "0,1", curve: 50, dashed: false }
    ]
});

// 20. The Ultimate Boss
automatonGames.push({
    language: "רמה 20: מכילה '00' וגם מספר אי-זוגי של '1'",
    path: "אוטומט מכפלה משולב: חיפוש '00' במקביל לזוגיות",
    nodes: [
        { id: "q0_E", q: "q0_E", title: "חוקי, זוגי 1", icon: "cpu", desc: "", topics: [], pos: {x: 20, y: 20}, isAccept: false, url: link_placeholder },
        { id: "q0_O", q: "q0_O", title: "חוקי, אי-זוגי 1", icon: "cpu", desc: "", topics: [], pos: {x: 20, y: 80}, isAccept: false, url: link_placeholder },
        { id: "q1_E", q: "q1_E", title: "ראה 0, זוגי 1", icon: "cpu", desc: "", topics: [], pos: {x: 50, y: 20}, isAccept: false, url: link_placeholder },
        { id: "q1_O", q: "q1_O", title: "ראה 0, אי-זוגי 1", icon: "cpu", desc: "", topics: [], pos: {x: 50, y: 80}, isAccept: false, url: link_placeholder },
        { id: "qT_E", q: "qT_E", title: "מלכודת 00, זוגי", icon: "cpu", desc: "יש 00 אבל הזוגיות לא מתאימה", topics: [], pos: {x: 80, y: 20}, isAccept: false, url: link_placeholder },
        { id: "qT_O", q: "qT_O", title: "מלכודת 00, אי-זוגי", icon: "cpu", desc: "המצב המקבל היחיד!", topics: [], pos: {x: 80, y: 80}, isAccept: true, color: "#10b981", url: link_placeholder }
    ],
    connections: [
        { from: "q0_E", to: "q1_E", label: "0", curve: -20, dashed: false },
        { from: "q0_E", to: "q0_O", label: "1", curve: -10, dashed: false },
        { from: "q0_O", to: "q1_O", label: "0", curve: 20, dashed: false },
        { from: "q0_O", to: "q0_E", label: "1", curve: -10, dashed: false },
        { from: "q1_E", to: "qT_E", label: "0", curve: -20, dashed: false },
        { from: "q1_E", to: "q0_O", label: "1", curve: -10, dashed: false },
        { from: "q1_O", to: "qT_O", label: "0", curve: 20, dashed: false },
        { from: "q1_O", to: "q0_E", label: "1", curve: -10, dashed: false },
        { from: "qT_E", to: "qT_E", label: "0", curve: -50, dashed: false },
        { from: "qT_E", to: "qT_O", label: "1", curve: -10, dashed: false },
        { from: "qT_O", to: "qT_O", label: "0", curve: 50, dashed: false },
        { from: "qT_O", to: "qT_E", label: "1", curve: -10, dashed: false }
    ]
});
