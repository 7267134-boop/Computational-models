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

// Game 1: Ends with '1'
automatonGames.push({
    language: "השפה: כל המחרוזות מעל {0,1} המסתיימות ב-'1'",
    path: "Start ➔ q0 --1--> q1 (Accept)",
    nodes: [
        { id: "q0", q: "q0", title: "ממתין ל-1", icon: "circle", desc: "מצב התחלתי", topics: [], pos: { x: 35, y: 55 }, isAccept: false },
        { id: "q1", q: "q1", title: "הסתיים ב-1", icon: "check-circle", desc: "מצב מקבל", topics: [], pos: { x: 65, y: 55 }, isAccept: true }
    ],
    connections: [
        { from: "q0", to: "q0", label: "0", curve: -50, dashed: false },
        { from: "q0", to: "q1", label: "1", curve: 0, dashed: false },
        { from: "q1", to: "q1", label: "1", curve: -50, dashed: false },
        { from: "q1", to: "q0", label: "0", curve: 50, dashed: false }
    ]
});

// Game 2: Even number of '0's
automatonGames.push({
    language: "השפה: כל המחרוזות מעל {0,1} בעלות מספר זוגי של '0'",
    path: "Start ➔ q0 (Accept) --0--> q1 --0--> q0 (Accept)",
    nodes: [
        { id: "q0", q: "q0", title: "זוגי 0", icon: "check-circle", desc: "מצב מקבל", topics: [], pos: { x: 35, y: 55 }, isAccept: true },
        { id: "q1", q: "q1", title: "אי-זוגי 0", icon: "circle", desc: "חסר 0", topics: [], pos: { x: 65, y: 55 }, isAccept: false }
    ],
    connections: [
        { from: "q0", to: "q0", label: "1", curve: -50, dashed: false },
        { from: "q0", to: "q1", label: "0", curve: -25, dashed: false },
        { from: "q1", to: "q1", label: "1", curve: -50, dashed: false },
        { from: "q1", to: "q0", label: "0", curve: -25, dashed: false }
    ]
});

// Game 3: Contains '101'
automatonGames.push({
    language: "השפה: כל המחרוזות מעל {0,1} המכילות את התת-מחרוזת '101'",
    path: "Start ➔ q0 --1--> q1 --0--> q2 --1--> q3 (Accept)",
    nodes: [
        { id: "q0", q: "q0", title: "התחלה", icon: "circle", desc: "", topics: [], pos: { x: 20, y: 55 }, isAccept: false },
        { id: "q1", q: "q1", title: "ראה 1", icon: "circle", desc: "", topics: [], pos: { x: 40, y: 55 }, isAccept: false },
        { id: "q2", q: "q2", title: "ראה 10", icon: "circle", desc: "", topics: [], pos: { x: 60, y: 55 }, isAccept: false },
        { id: "q3", q: "q3", title: "מכיל 101", icon: "check-circle", desc: "מצב מקבל", topics: [], pos: { x: 80, y: 55 }, isAccept: true }
    ],
    connections: [
        { from: "q0", to: "q0", label: "0", curve: -40, dashed: false },
        { from: "q0", to: "q1", label: "1", curve: 0, dashed: false },
        { from: "q1", to: "q1", label: "1", curve: -40, dashed: false },
        { from: "q1", to: "q2", label: "0", curve: 0, dashed: false },
        { from: "q2", to: "q0", label: "0", curve: 60, dashed: false },
        { from: "q2", to: "q3", label: "1", curve: 0, dashed: false },
        { from: "q3", to: "q3", label: "0, 1", curve: -40, dashed: false }
    ]
});

// Build highly structured, neat DFAs for levels 4 to 20
for (let level = 4; level <= 20; level++) {
    // Number of nodes ranges smoothly up to 20
    const num_nodes = Math.min(20, 5 + Math.floor((level - 3) * 0.9));
    
    let nodes = [];
    let connections = [];
    
    // We will lay them out in a perfect "Snake" formation (S-curve) to avoid overlapping lines
    // Max 5 nodes per row
    const cols = 5;
    const rows = Math.ceil(num_nodes / cols);
    
    for (let i = 0; i < num_nodes; i++) {
        let r = Math.floor(i / cols);
        let c = i % cols;
        // Invert column direction for odd rows to create the snake pattern
        if (r % 2 === 1) {
            c = (cols - 1) - c;
        }
        
        let x = 15 + c * (70 / (cols - 1));
        let y = 25 + r * (60 / Math.max(1, rows - 1));
        
        let n_data = i < originalNodes.length ? originalNodes[i] : null;
        
        let node_obj = {
            id: n_data ? n_data.id : `q${i}`,
            q: n_data ? n_data.q : `q${i}`,
            title: n_data ? n_data.title : `מצב מערכת ${i}`,
            icon: n_data ? n_data.icon : "cpu",
            desc: "מצב חדש ומבני באוטומט המורחב.",
            topics: n_data ? n_data.topics : [],
            pos: { x: Math.round(x), y: Math.round(y) },
            // Make the last state accepting, plus a few random others
            isAccept: (i === num_nodes - 1) || (i > 3 && Math.random() < 0.15),
            url: n_data && n_data.url ? n_data.url : link_placeholder
        };
        if (n_data && n_data.color) node_obj.color = n_data.color;
        
        nodes.push(node_obj);
    }
    
    // Create structured transitions
    // "0" always goes to the next state (creating a long chain)
    // "1" goes backwards (like a failure edge in KMP)
    for (let i = 0; i < nodes.length; i++) {
        // Forward edge
        let target_0 = (i < num_nodes - 1) ? i + 1 : i; 
        
        // Backward edge
        let target_1 = 0;
        if (i === num_nodes - 1) {
            target_1 = i; // Loop at end
        } else if (i > 0) {
            // Either go to start, or to previous row, or self loop
            const rand = Math.random();
            if (rand < 0.3) target_1 = i;
            else if (rand < 0.6) target_1 = 0;
            else target_1 = Math.max(0, i - Math.floor(Math.random() * 3) - 1);
        }
        
        // Generate connection for '0'
        let curve0 = 0; // Forward lines in snake are straight or slightly curved around corners
        let r1 = Math.floor(i / cols);
        let r2 = Math.floor(target_0 / cols);
        if (r1 !== r2) {
            // Going to next row, curve nicely
            curve0 = (r1 % 2 === 0) ? 40 : -40;
        } else if (target_0 === i) {
            curve0 = -40;
        }

        connections.push({
            from: nodes[i].id,
            to: nodes[target_0].id,
            label: '0',
            curve: curve0,
            dashed: false
        });
        
        // Generate connection for '1'
        let curve1 = -50 - Math.random() * 30; // Big curve for back-edges so they fly over the graph
        if (target_1 === i) {
            curve1 = 50; // loop below
        }
        
        // Make sure we don't duplicate the exact edge (e.g. at the end node where both go to self)
        if (target_0 === target_1 && i === num_nodes - 1) {
            // Combine labels
            connections[connections.length - 1].label = '0, 1';
        } else {
            connections.push({
                from: nodes[i].id,
                to: nodes[target_1].id,
                label: '1',
                curve: curve1,
                dashed: false
            });
        }
    }
    
    automatonGames.push({
        language: `רמה ${level}: אוטומט מובנה נקי - ${num_nodes} מצבים!`,
        path: `Start ➔ q0 --0--> ... --0--> ${nodes[nodes.length-1].q} (Accept)`,
        nodes: nodes,
        connections: connections
    });
}
