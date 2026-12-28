/**
 * ==============================================================================
 * course-modals.js — מנוע ההדרכה והפצת הקורס
 * מודלים חישוביים (20604) • האוניברסיטה הפתוחה
 * ==============================================================================
 * 1. חלון מדריך ומפת האתר (מוצג אוטומטית בכניסה ראשונה אי-פעם לעמוד הראשי בלבד)
 * 2. חלון שיתוף ומאגר הקורסים (מוצג בעמוד הראשי בלבד החל מ-24 שעות לאחר כניסה ראשונה וכל 5 ימים)
 * מנוהל במלואו באמצעות localStorage ללא איסוף מידע וללא שרת.
 * ==============================================================================
 */

(function () {
    'use strict';

    if (window.__COMPMODELS_MODALS_INITIALIZED__) return;
    window.__COMPMODELS_MODALS_INITIALIZED__ = true;

    const COURSE_URL = 'https://computational-models.pages.dev/';
    const PORTAL_URL = 'https://all-the-courses.pages.dev/';

    const STORAGE_KEYS = {
        FIRST_VISIT: 'compmodels_modal_first_seen_ts',
        WELCOME_SHOWN: 'compmodels_welcome_modal_shown',
        SHARE_LAST_SHOWN: 'compmodels_last_share_popup_ts'
    };

    const ONE_DAY_MS = 24 * 60 * 60 * 1000;
    const FIVE_DAYS_MS = 5 * ONE_DAY_MS;

    let activeWelcomeEscHandler = null;
    let activeShareEscHandler = null;

    function isMainPage() {
        try {
            const pathname = (window.location.pathname || '').toLowerCase().replace(/\\/g, '/');
            if (pathname === '' || pathname === '/' || pathname.endsWith('/')) return true;
            const segments = pathname.split('/').filter(Boolean);
            if (segments.length === 0) return true;
            const lastSegment = segments[segments.length - 1];
            return lastSegment === 'index.html' || lastSegment === 'index.htm' || lastSegment === 'index';
        } catch (e) {
            return false;
        }
    }

    function isStorageAvailable() {
        try {
            const testKey = '__compmodels_ls_test__';
            localStorage.setItem(testKey, '1');
            localStorage.removeItem(testKey);
            return true;
        } catch (e) {
            return false;
        }
    }

    function injectStyles() {
        if (document.getElementById('compmodels-modals-styles')) return;

        const styleEl = document.createElement('style');
        styleEl.id = 'compmodels-modals-styles';
        styleEl.textContent = `
            @keyframes compmodelsFadeInBackdrop {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            @keyframes compmodelsScaleInModal {
                from { opacity: 0; transform: scale(0.94) translateY(16px); }
                to { opacity: 1; transform: scale(1) translateY(0); }
            }
            @keyframes compmodelsToastSlide {
                from { opacity: 0; transform: translate(-50%, -20px); }
                to { opacity: 1; transform: translate(-50%, 0); }
            }

            .compmodels-backdrop {
                position: fixed;
                inset: 0;
                background: rgba(15, 23, 42, 0.72);
                backdrop-filter: blur(4px);
                -webkit-backdrop-filter: blur(4px);
                z-index: 99999;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 16px;
                opacity: 0;
                animation: compmodelsFadeInBackdrop 0.25s ease-out forwards;
                font-family: 'Heebo', 'Rubik', system-ui, -apple-system, sans-serif;
                direction: rtl;
                text-align: right;
                box-sizing: border-box;
                -webkit-font-smoothing: antialiased;
                -moz-osx-font-smoothing: grayscale;
            }
            .compmodels-backdrop * {
                box-sizing: border-box;
            }

            .compmodels-modal-card {
                position: relative;
                width: 100%;
                background: #ffffff;
                color: #0f172a;
                border: 1.5px solid #fed7aa;
                border-radius: 22px;
                box-shadow: 0 24px 54px -12px rgba(15, 23, 42, 0.42), 0 0 28px rgba(234, 88, 12, 0.22);
                display: flex;
                flex-direction: column;
                max-height: 88vh;
                opacity: 0;
                animation: compmodelsScaleInModal 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                overflow: hidden;
            }
            .compmodels-modal-card.welcome-size {
                max-width: 800px;
            }
            .compmodels-modal-card.share-size {
                max-width: 560px;
            }

            .compmodels-close-btn {
                position: absolute;
                top: 14px;
                left: 14px;
                width: 36px;
                height: 36px;
                border-radius: 50%;
                background: #f1f5f9;
                border: 1px solid #cbd5e1;
                color: #334155;
                font-size: 17px;
                font-weight: 700;
                line-height: 1;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.2s ease;
                z-index: 10;
            }
            .compmodels-close-btn:hover {
                background: #ef4444;
                color: #ffffff;
                border-color: #ef4444;
                transform: rotate(90deg);
            }

            .compmodels-header {
                padding: 20px 26px 14px 56px;
                border-bottom: 1px solid #fed7aa;
                background: linear-gradient(180deg, #fff7ed 0%, #ffffff 100%);
                position: relative;
                flex-shrink: 0;
            }
            .compmodels-badge {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 4px 12px;
                border-radius: 9999px;
                font-size: 12.5px;
                font-weight: 800;
                background: #fff7ed;
                color: #c2410c;
                border: 1px solid #fed7aa;
                margin-bottom: 8px;
            }
            .compmodels-title {
                margin: 0 0 4px 0;
                font-size: 20px;
                font-weight: 900;
                color: #c2410c;
                line-height: 1.3;
            }
            .compmodels-subtitle {
                margin: 0;
                font-size: 13.5px;
                color: #475569;
                line-height: 1.45;
            }

            .compmodels-body {
                padding: 18px 26px;
                overflow-y: auto;
                -webkit-overflow-scrolling: touch;
                flex-grow: 1;
            }

            .compmodels-guide-card {
                background: linear-gradient(135deg, #fff7ed 0%, #ffffff 100%);
                border: 1px solid #fed7aa;
                border-radius: 14px;
                padding: 14px 16px;
                margin-bottom: 16px;
            }
            .compmodels-guide-title {
                font-size: 14.5px;
                font-weight: 800;
                color: #c2410c;
                margin-bottom: 4px;
                display: flex;
                align-items: center;
                gap: 8px;
            }
            .compmodels-guide-text {
                font-size: 13.5px;
                color: #334155;
                line-height: 1.55;
                margin: 0;
            }

            .compmodels-acc-container {
                display: flex;
                flex-direction: column;
                gap: 10px;
                margin-bottom: 10px;
            }
            .compmodels-acc-item {
                border: 1.5px solid #e2e8f0;
                background: #ffffff;
                border-radius: 14px;
                transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
                overflow: hidden;
                flex-shrink: 0;
            }
            .compmodels-acc-item:hover {
                border-color: #fed7aa;
                background: #fff7ed;
                box-shadow: 0 4px 14px rgba(234, 88, 12, 0.16);
            }
            .compmodels-acc-item.open {
                border-color: #ea580c;
                box-shadow: 0 4px 18px rgba(234, 88, 12, 0.18);
                background: #ffffff;
            }
            .compmodels-acc-header {
                width: 100%;
                background: none;
                border: none;
                padding: 13px 16px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                cursor: pointer;
                text-align: right;
                gap: 12px;
                font-family: inherit;
            }
            .compmodels-acc-header-left {
                display: flex;
                align-items: center;
                gap: 12px;
                flex: 1;
                min-width: 0;
            }
            .compmodels-acc-icon {
                font-size: 20px;
                width: 38px;
                height: 38px;
                border-radius: 10px;
                background: #fff7ed;
                border: 1px solid #fed7aa;
                display: flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
            }
            .compmodels-acc-header-text {
                flex: 1;
                min-width: 0;
            }
            .compmodels-acc-name {
                font-size: 14.5px;
                font-weight: 800;
                color: #0f172a;
                line-height: 1.35;
                margin-bottom: 2px;
            }
            .compmodels-acc-item.open .compmodels-acc-name {
                color: #c2410c;
            }
            .compmodels-acc-snippet {
                font-size: 12.5px;
                color: #64748b;
                line-height: 1.4;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            .compmodels-acc-chevron {
                font-size: 12px;
                color: #94a3b8;
                width: 28px;
                height: 28px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: transform 0.25s ease, color 0.2s ease, background 0.2s ease;
                flex-shrink: 0;
            }
            .compmodels-acc-item.open .compmodels-acc-chevron {
                transform: rotate(180deg);
                color: #ea580c;
                background: #fff7ed;
            }

            .compmodels-acc-content {
                display: none;
                padding: 0 18px 16px 18px;
                animation: compmodelsFadeInBackdrop 0.2s ease-out forwards;
            }
            .compmodels-acc-item.open .compmodels-acc-content {
                display: block;
            }
            .compmodels-acc-desc {
                font-size: 13.5px;
                color: #0f172a;
                line-height: 1.65;
                padding-top: 12px;
                border-top: 1px dashed #fed7aa;
            }
            .compmodels-acc-desc code {
                background: #f1f5f9;
                padding: 1px 5px;
                border-radius: 5px;
                font-size: 12px;
                color: #0f172a;
                direction: ltr;
                unicode-bidi: isolate;
            }
            .compmodels-acc-tags {
                display: flex;
                flex-wrap: wrap;
                gap: 6px;
                margin: 12px 0 8px 0;
            }
            .compmodels-tag {
                font-size: 11.5px;
                font-weight: 700;
                background: #fff7ed;
                color: #c2410c;
                border: 1px solid #fed7aa;
                padding: 2px 10px;
                border-radius: 9999px;
            }
            .compmodels-acc-action-btn {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                font-size: 12.5px;
                font-weight: 800;
                color: #ffffff;
                background: #ea580c;
                padding: 7px 14px;
                border-radius: 9px;
                text-decoration: none;
                margin-top: 6px;
                transition: background 0.15s ease, transform 0.15s ease;
            }
            .compmodels-acc-action-btn:hover {
                background: #c2410c;
                transform: translateX(-2px);
            }

            .compmodels-footer {
                padding: 14px 26px;
                border-top: 1px solid #e2e8f0;
                background: #f8fafc;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                flex-wrap: wrap;
                flex-shrink: 0;
            }
            .compmodels-footer-notice {
                font-size: 12.5px;
                color: #475569;
                font-weight: 600;
                line-height: 1.45;
                flex: 1;
                min-width: 200px;
            }
            .compmodels-btn-row {
                display: flex;
                gap: 8px;
                align-items: center;
            }
            .compmodels-btn-primary {
                background: #ea580c;
                color: #ffffff;
                border: none;
                padding: 8px 18px;
                border-radius: 10px;
                font-size: 13.5px;
                font-weight: 800;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 6px;
                text-decoration: none;
                transition: background 0.15s ease, transform 0.15s ease;
            }
            .compmodels-btn-primary:hover {
                background: #c2410c;
                transform: translateY(-1px);
            }
            .compmodels-btn-secondary {
                background: #ffffff;
                border: 1.5px solid #cbd5e1;
                color: #334155;
                padding: 8px 14px;
                border-radius: 10px;
                font-size: 13px;
                font-weight: 700;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 6px;
                text-decoration: none;
                transition: all 0.15s ease;
            }
            .compmodels-btn-secondary:hover {
                background: #f1f5f9;
                border-color: #94a3b8;
            }
            .compmodels-btn-success {
                background: #10b981 !important;
                border-color: #10b981 !important;
                color: #ffffff !important;
            }

            .compmodels-share-box {
                background: #fff7ed;
                border: 1.5px solid #fed7aa;
                border-radius: 14px;
                padding: 14px 16px;
                margin-bottom: 14px;
            }
            .compmodels-share-text {
                margin: 0;
                font-size: 13.5px;
                color: #1e293b;
                line-height: 1.6;
                font-weight: 600;
            }
            .compmodels-share-hub-card {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 14px;
                padding: 14px 16px;
                background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
                border: 1.5px solid #bbf7d0;
                border-radius: 14px;
                flex-wrap: wrap;
            }
            .compmodels-hub-btn {
                padding: 8px 16px;
                background: #16a34a;
                color: #ffffff;
                text-decoration: none;
                border-radius: 10px;
                font-weight: 800;
                font-size: 13px;
                display: inline-flex;
                align-items: center;
                gap: 6px;
                box-shadow: 0 4px 12px rgba(22, 163, 74, 0.25);
                white-space: nowrap;
                transition: background 0.15s ease, transform 0.15s ease;
            }
            .compmodels-hub-btn:hover {
                background: #15803d;
                transform: translateY(-1px);
            }

            .compmodels-toast {
                position: fixed;
                top: 24px;
                left: 50%;
                transform: translateX(-50%);
                background: #0f172a;
                color: #ffffff;
                padding: 11px 22px;
                border-radius: 9999px;
                font-size: 13.5px;
                font-weight: 700;
                display: flex;
                align-items: center;
                gap: 8px;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
                border: 1px solid #ea580c;
                z-index: 100000;
                animation: compmodelsToastSlide 0.3s cubic-bezier(0.16, 1, 0.3, 1);
            }

            @media (max-width: 640px) {
                .compmodels-header {
                    padding: 18px 18px 12px 52px;
                }
                .compmodels-title {
                    font-size: 17.5px;
                }
                .compmodels-body {
                    padding: 14px 16px;
                }
                .compmodels-footer {
                    padding: 12px 16px 16px 16px;
                }
                .compmodels-btn-row {
                    flex-direction: column;
                    width: 100%;
                }
                .compmodels-btn-primary, .compmodels-btn-secondary {
                    width: 100%;
                }
            }
        `;
        document.head.appendChild(styleEl);
    }

    function showToast(message, emoji) {
        const existing = document.querySelector('.compmodels-toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.className = 'compmodels-toast no-invert';
        toast.innerHTML = `<span>${emoji || '✅'}</span><span>${message}</span>`;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.25s ease';
            setTimeout(() => toast.remove(), 260);
        }, 3000);
    }

    function copyCourseLink(btnElement) {
        const handleSuccess = () => {
            showToast('הקישור הועתק ללוח: ' + COURSE_URL, '📋');
            if (btnElement) {
                const origHtml = btnElement.innerHTML;
                btnElement.classList.add('compmodels-btn-success');
                btnElement.innerHTML = '<span>✓</span><span>הקישור הועתק!</span>';
                setTimeout(() => {
                    btnElement.classList.remove('compmodels-btn-success');
                    btnElement.innerHTML = origHtml;
                }, 2200);
            }
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(COURSE_URL).then(handleSuccess).catch(() => {
                fallbackCopy(COURSE_URL, handleSuccess);
            });
        } else {
            fallbackCopy(COURSE_URL, handleSuccess);
        }
    }

    function fallbackCopy(text, callback) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.top = '-9999px';
        textArea.style.left = '-9999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
            document.execCommand('copy');
            if (callback) callback();
        } catch (e) {
            showToast('הקישור הישיר: ' + text, '🔗');
        }
        document.body.removeChild(textArea);
    }

    function removeWelcomeModal() {
        if (activeWelcomeEscHandler) {
            document.removeEventListener('keydown', activeWelcomeEscHandler);
            activeWelcomeEscHandler = null;
        }
        const existing = document.getElementById('compmodels-welcome-backdrop');
        if (existing) existing.remove();
    }

    function removeShareModal() {
        if (activeShareEscHandler) {
            document.removeEventListener('keydown', activeShareEscHandler);
            activeShareEscHandler = null;
        }
        const existing = document.getElementById('compmodels-share-backdrop');
        if (existing) existing.remove();
    }

    function createWelcomeModal() {
        try { localStorage.setItem(STORAGE_KEYS.WELCOME_SHOWN, 'true'); } catch (e) {}

        injectStyles();
        removeWelcomeModal();

        const backdrop = document.createElement('div');
        backdrop.id = 'compmodels-welcome-backdrop';
        backdrop.className = 'compmodels-backdrop no-invert';

        backdrop.innerHTML = `
            <div class="compmodels-modal-card welcome-size" role="dialog" aria-modal="true" aria-labelledby="compmodels-welcome-title">
                <button type="button" class="compmodels-close-btn" id="compmodels-welcome-close-x" aria-label="סגור חלון">✕</button>

                <div class="compmodels-header">
                    <div class="compmodels-badge">
                        <span>♾️</span>
                        <span>מדריך התמצאות ולמידה בקורס</span>
                    </div>
                    <h2 class="compmodels-title" id="compmodels-welcome-title">מודלים חישוביים (20604)</h2>
                    <p class="compmodels-subtitle">מפת האתר העדכנית: פרקי הלימוד, סימולציות אינטראקטיביות, תרגול ומאגרי בחינות</p>
                </div>

                <div class="compmodels-body">
                    <div class="compmodels-guide-card">
                        <div class="compmodels-guide-title">
                            <span>🧭</span>
                            <span>ברוכים הבאים! איך מפיקים את המקסימום מהאתר:</span>
                        </div>
                        <p class="compmodels-guide-text">
                            כל אחד מ-5 הכלים והמרכזים מטה סגור ומסודר לנוחיותכם. לחצו על כל סעיף כדי לפתוח פירוט מלא ולקפוץ ישר לחלק הרלוונטי באתר:
                        </p>
                    </div>

                    <div class="compmodels-acc-container">
                        <!-- פריט 1 (סגור בהתחלה) -->
                        <div class="compmodels-acc-item" id="compmodels-acc-1">
                            <button type="button" class="compmodels-acc-header" onclick="window.__compmodelsToggleAcc(1)">
                                <div class="compmodels-acc-header-left">
                                    <div class="compmodels-acc-icon">📚</div>
                                    <div class="compmodels-acc-header-text">
                                        <div class="compmodels-acc-name">1. יחידת הפתיחה Q0, 7 מודולי הליבה ומודול 8 אפילוג</div>
                                        <div class="compmodels-acc-snippet">הקדמה לקורס המאוחד 20604 (q0_intro.html) + 7 מודולי ליבה ומודול אפילוג מסכם</div>
                                    </div>
                                </div>
                                <div class="compmodels-acc-chevron">▼</div>
                            </button>
                            <div class="compmodels-acc-content">
                                <div class="compmodels-acc-desc">
                                    מפת הלמידה השלמה של הקורס המאוחד 20604:
                <ul style="margin: 6px 0; padding-right: 18px; line-height: 1.6; font-size: 12.5px; color: #1e293b;">
                    <li><strong>Q0 (<a href="q0_intro.html" style="color: #ea580c; font-weight: 700; text-decoration: underline;">q0_intro.html</a>):</strong> קצת על הקורס המאוחד, על האתר ועל הבחינה.</li>
                    <li><strong>מודולים 1–7:</strong> (1) תשתית מתמטית (<code>module_1_foundations.html</code>), (2) אוטומטים סופיים DFA/NFA ושפות רגולריות, (3) CFG ואוטומט מחסנית PDA, (4) מכונות טיורינג ותזת צ׳רץ׳-טיורינג, (5) כריעות, זיהוי ו-R/RE, (6) רדוקציות ומשפט רייס, (7) סיבוכיות זמן P/NP/NPC.</li>
                    <li><strong>מודול 8 אפילוג (<a href="module_8_epilogue.html" style="color: #ea580c; font-weight: 700; text-decoration: underline;">module_8_epilogue.html</a>):</strong> סיכום על והיררכיית השפות של חומסקי.</li>
                </ul>
                                </div>
                                <div class="compmodels-acc-tags">
                                    <span class="compmodels-tag">Q0 + 7 מודולים + אפילוג</span>
                                    <span class="compmodels-tag">כיסוי מלא של 20604</span>
                                    <span class="compmodels-tag">היררכיית השפות</span>
                                </div>
                                <a href="module_1_foundations.html" class="compmodels-acc-action-btn">
                                    <span>כניסה למודול 1: תשתית מתמטית</span>
                                    <span>←</span>
                                </a>
                            </div>
                        </div>

                        <!-- פריט 2 (סגור בהתחלה) -->
                        <div class="compmodels-acc-item" id="compmodels-acc-2">
                            <button type="button" class="compmodels-acc-header" onclick="window.__compmodelsToggleAcc(2)">
                                <div class="compmodels-acc-header-left">
                                    <div class="compmodels-acc-icon">🌊</div>
                                    <div class="compmodels-acc-header-text">
                                        <div class="compmodels-acc-name">2. סימולטורים אינטראקטיביים 🕹️ וארגז הכלים 🛠️</div>
                                        <div class="compmodels-acc-snippet">אוטומט חי בדף הבית + מעבדות 🕹️ (DFA/PDA/TM/ניפוח/רדוקציות) וארגז הכלים 🛠️ למלכודות</div>
                                    </div>
                                </div>
                                <div class="compmodels-acc-chevron">▼</div>
                            </button>
                            <div class="compmodels-acc-content">
                                <div class="compmodels-acc-desc">
                                    התנסות חיה במקום שינון מופשט:
                <ul style="margin: 6px 0; padding-right: 18px; line-height: 1.6; font-size: 12.5px; color: #1e293b;">
                    <li><strong>🕹️ סימולטורים בכל מודול (+ אוטומט אינטראקטיבי בדף הבית):</strong> הרצת אוטומטים סופיים ומעקב מצבים, סימולטור למת הניפוח וגזירות, מעקב מחסנית ב-PDA, מכונת טיורינג, טבלת האלכסון של קנטור וסימולטור רדוקציות.</li>
                    <li><strong>🛠️ כפתור ארגז הכלים:</strong> לחיצה עליו בנקודות מורכבות פותחת טיפים והבהרות המונעים טעויות נפוצות במלכודות של שפות פורמליות וטיורינג.</li>
                </ul>
                                </div>
                                <div class="compmodels-acc-tags">
                                    <span class="compmodels-tag">סימולטורים 🕹️</span>
                                    <span class="compmodels-tag">ארגז כלים 🛠️</span>
                                    <span class="compmodels-tag">מעקב צעד-אחר-צעד</span>
                                </div>
                                <a href="module_1_foundations.html" class="compmodels-acc-action-btn">
                                    <span>לסימולציות במודול 1</span>
                                    <span>←</span>
                                </a>
                            </div>
                        </div>

                        <!-- פריט 3 (סגור בהתחלה) -->
                        <div class="compmodels-acc-item" id="compmodels-acc-3">
                            <button type="button" class="compmodels-acc-header" onclick="window.__compmodelsToggleAcc(3)">
                                <div class="compmodels-acc-header-left">
                                    <div class="compmodels-acc-icon">🎯</div>
                                    <div class="compmodels-acc-header-text">
                                        <div class="compmodels-acc-name">3. תרגול שאלות (?) בסרגל הצד וניתוח מסיחים</div>
                                        <div class="compmodels-acc-snippet">שאלות תרגול ? (אמריקאיות ופתוחות) בכל נושא עם משוב מיידי ופירוק מסיחים</div>
                                    </div>
                                </div>
                                <div class="compmodels-acc-chevron">▼</div>
                            </button>
                            <div class="compmodels-acc-content">
                                <div class="compmodels-acc-desc">
                                    לצד כל נושא במודולים משולב תרגול מיידי בסרגל הצד:
                <ul style="margin: 6px 0; padding-right: 18px; line-height: 1.6; font-size: 12.5px; color: #1e293b;">
                    <li><strong>? תרגול שוטף בכל נושא:</strong> שאלות אמריקאיות ופתוחות הבודקות הבנה לפני שממשיכים לנושא הבא.</li>
                    <li><strong>🧠 משוב מיידי וניתוח מסיחים:</strong> הסבר מדויק מדוע תשובה נכונה ואיזה כשל לוגי או מקרה קצה הפיל את המסיחים האחרים.</li>
                    <li><strong>🎚️ פתרונות ב-3 שכבות במאגרי הבחינות:</strong> רמז, שלד פתרון ופתרון פורמלי מלא.</li>
                </ul>
                                </div>
                                <div class="compmodels-acc-tags">
                                    <span class="compmodels-tag">שאלות ? בכל נושא</span>
                                    <span class="compmodels-tag">ניתוח מסיחים</span>
                                    <span class="compmodels-tag">3 שכבות פתרון</span>
                                </div>
                                <a href="module_1_foundations.html" class="compmodels-acc-action-btn">
                                    <span>לתרגול במודולים</span>
                                    <span>←</span>
                                </a>
                            </div>
                        </div>

                        <!-- פריט 4 (סגור בהתחלה) -->
                        <div class="compmodels-acc-item" id="compmodels-acc-4">
                            <button type="button" class="compmodels-acc-header" onclick="window.__compmodelsToggleAcc(4)">
                                <div class="compmodels-acc-header-left">
                                    <div class="compmodels-acc-icon">📑</div>
                                    <div class="compmodels-acc-header-text">
                                        <div class="compmodels-acc-name">4. מדריך המבחן ו-3 מאגרי הבחינות (159 בחינות • 800 שאלות!)</div>
                                        <div class="compmodels-acc-snippet">מדריך אסטרטגי + מאגרי 20604 (40), 20440 (74) ו-20585 (45) במצב מיקוד ו-416 קישורי דרייב</div>
                                    </div>
                                </div>
                                <div class="compmodels-acc-chevron">▼</div>
                            </button>
                            <div class="compmodels-acc-content">
                                <div class="compmodels-acc-desc">
                                    היכנסו ישירות לארבעת דפי הבחינות המלאים של הקורס:
                <ul style="margin: 6px 0; padding-right: 18px; line-height: 1.6; font-size: 12.5px; color: #1e293b;">
                    <li><strong>📋 <a href="module_8_about_exam.html" style="color: #ea580c; font-weight: 700; text-decoration: underline;">קצת על המבחן (module_8_about_exam.html)</a>:</strong> מבנה השאלון, דף הנוסחאות והאסטרטגיה למבחן.</li>
                    <li><strong>🎯 <a href="module_8_exams_database.html" style="color: #ea580c; font-weight: 700; text-decoration: underline;">מאגר מודלים חישוביים 20604</a>:</strong> 40 מבחנים ו-166 שאלות (2023–2026ב + סימולציות מדורגות).</li>
                    <li><strong>🔁 <a href="module_8_exams_automata.html" style="color: #ea580c; font-weight: 700; text-decoration: underline;">מאגר אוטומטים 20440</a>:</strong> 74 מבחנים ו-367 שאלות (2001א–2023ב + דוגמה).</li>
                    <li><strong>⏱️ <a href="module_8_exams_complexity.html" style="color: #ea580c; font-weight: 700; text-decoration: underline;">מאגר חישוביות וסיבוכיות 20585</a>:</strong> 45 מבחנים ו-267 שאלות (2012ב–2026א) כולל טיימר ומצב מיקוד.</li>
                    <li><strong>📁 416 קישורי Google Drive:</strong> שאלונים, פתרונות רשמיים ומחברות בחינה (91–100) משולבים בכל המאגרים.</li>
                </ul>
                                </div>
                                <div class="compmodels-acc-tags">
                                    <span class="compmodels-tag">159 בחינות • 800 שאלות</span>
                                    <span class="compmodels-tag">3 מאגרים מסווגים</span>
                                    <span class="compmodels-tag">416 קישורי Google Drive</span>
                                </div>
                                <a href="module_8_about_exam.html" class="compmodels-acc-action-btn">
                                    <span>למדריך המבחן ולמאגרי הבחינות</span>
                                    <span>←</span>
                                </a>
                            </div>
                        </div>

                        <!-- פריט 5 (סגור בהתחלה) -->
                        <div class="compmodels-acc-item" id="compmodels-acc-5">
                            <button type="button" class="compmodels-acc-header" onclick="window.__compmodelsToggleAcc(5)">
                                <div class="compmodels-acc-header-left">
                                    <div class="compmodels-acc-icon">📝</div>
                                    <div class="compmodels-acc-header-text">
                                        <div class="compmodels-acc-name">5. סיכום הקורס המקיף, טבלאות סגירות ועוזר AI</div>
                                        <div class="compmodels-acc-snippet">מחברת סיכום דיגיטלית עם מרקרים וטבלאות סגירות של כל מחלקות השפות + עוזר AI</div>
                                    </div>
                                </div>
                                <div class="compmodels-acc-chevron">▼</div>
                            </button>
                            <div class="compmodels-acc-content">
                                <div class="compmodels-acc-desc">
                                    כלי החזרה המסכמים לפני הבחינה:
                <ul style="margin: 6px 0; padding-right: 18px; line-height: 1.6; font-size: 12.5px; color: #1e293b;">
                    <li><strong>📝 <a href="full_summary.html" style="color: #ea580c; font-weight: 700; text-decoration: underline;">סיכום הקורס המקיף (full_summary.html)</a>:</strong> מחברת סיכום דיגיטלית מסודרת עם הדגשות מרקר ו<strong>טבלאות סגירות</strong> והשוואה בין מחלקות השפות (רגולריות, CFL, R, RE).</li>
                    <li><strong>🤖 עוזר AI מובנה:</strong> זמין בכל עמודי הקורס לבירור רדוקציות, שקילויות ותכונות סגירות.</li>
                </ul>
                                </div>
                                <div class="compmodels-acc-tags">
                                    <span class="compmodels-tag">סיכום מקיף</span>
                                    <span class="compmodels-tag">טבלאות סגירות</span>
                                    <span class="compmodels-tag">עוזר AI מובנה</span>
                                </div>
                                <a href="full_summary.html" class="compmodels-acc-action-btn">
                                    <span>לסיכום הקורס המקיף</span>
                                    <span>←</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="compmodels-footer">
                    <div class="compmodels-footer-notice">
                        💬 מכירים חברים שלומדים את הקורס? נשמח שתשתפו אותם בקישור הישיר לאתר.
                    </div>
                    <div class="compmodels-btn-row">
                        <button type="button" class="compmodels-btn-secondary" id="compmodels-welcome-copy-btn">
                            📋 העתקת קישור לאתר
                        </button>
                        <button type="button" class="compmodels-btn-primary" id="compmodels-welcome-start-btn">
                            🚀 הבנתי, בואו נתחיל
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(backdrop);

        const closeBtnX = document.getElementById('compmodels-welcome-close-x');
        const startBtn = document.getElementById('compmodels-welcome-start-btn');
        const copyBtn = document.getElementById('compmodels-welcome-copy-btn');

        if (closeBtnX) closeBtnX.addEventListener('click', window.closeCourseWelcomeModal);
        if (startBtn) startBtn.addEventListener('click', window.closeCourseWelcomeModal);
        if (copyBtn) {
            copyBtn.addEventListener('click', function () {
                copyCourseLink(this);
            });
        }

        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) window.closeCourseWelcomeModal();
        });

        activeWelcomeEscHandler = (e) => {
            if (e.key === 'Escape') window.closeCourseWelcomeModal();
        };
        document.addEventListener('keydown', activeWelcomeEscHandler);
    }

    function createShareModal() {
        injectStyles();
        removeShareModal();

        const backdrop = document.createElement('div');
        backdrop.id = 'compmodels-share-backdrop';
        backdrop.className = 'compmodels-backdrop no-invert';

        backdrop.innerHTML = `
            <div class="compmodels-modal-card share-size" role="dialog" aria-modal="true" aria-labelledby="compmodels-share-title">
                <button type="button" class="compmodels-close-btn" id="compmodels-share-close-x" aria-label="סגור חלון">✕</button>

                <div class="compmodels-header">
                    <div class="compmodels-badge">
                        <span>💙</span>
                        <span>לומדים ונהנים? עוזרים גם לחברים!</span>
                    </div>
                    <h2 class="compmodels-title" id="compmodels-share-title">נהנים מהלימוד במודלים חישוביים? שתפו והמליצו! 😊</h2>
                    <p class="compmodels-subtitle">שיתוף קורס מודלים חישוביים (20604) ומאגר הקורסים החינמי</p>
                </div>

                <div class="compmodels-body">
                    <div class="compmodels-share-box">
                        <p class="compmodels-share-text">מאגר הקורסים והסיכומים שלנו מתעדכן באופן שוטף לרווחת הסטודנטים. אם האתר עוזר לכם להבין אוטומטים, שפות חסרות הקשר, מכונות טיורינג, רדוקציות וסיבוכיות — נשמח שתשתפו את הקישור הישיר בקבוצות הקורס!</p>
                    </div>

                    <div style="background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 14px; padding: 12px 14px; margin-bottom: 14px;">
                        <label for="compmodels-share-link-input" style="display: block; font-size: 13px; font-weight: 800; color: #0f172a; margin-bottom: 8px;">
                            📋 קישור ישיר לאתר (נטו קישור):
                        </label>
                        <div style="display: flex; gap: 8px; align-items: center;">
                            <input id="compmodels-share-link-input" type="text" readonly value="https://computational-models.pages.dev/"
                                style="flex: 1; padding: 9px 12px; border: 1.5px solid #94a3b8; border-radius: 8px; font-size: 12.5px; background: #f8fafc; color: #0f172a; direction: ltr; text-align: left; font-family: monospace; font-weight: 600; outline: none;">
                            <button type="button" class="compmodels-btn-primary" id="compmodels-share-copy-btn" style="padding: 9px 15px; font-size: 13px; white-space: nowrap;">
                                <span>📋</span>
                                <span>העתק קישור</span>
                            </button>
                        </div>
                    </div>

                    <div class="compmodels-share-hub-card">
                        <div style="flex: 1; min-width: 210px;">
                            <h4 style="margin: 0; font-size: 14px; font-weight: 800; color: #166534;">
                                🌐 מחפשים קורסים נוספים במדעי המחשב ומתמטיקה?
                            </h4>
                            <p style="margin: 4px 0 0 0; font-size: 12.5px; color: #15803d; line-height: 1.45;">
                                כל 11 הקורסים בפורטל הראשי: מתמטיקה (אינפי 1–2, ליניארית 1–2), שפות תכנות, OOP, מודלים חישוביים, בינה מלאכותית, מערכות הפעלה, רשתות וסייבר!
                            </p>
                        </div>
                        <a href="https://all-the-courses.pages.dev/" target="_blank" rel="noopener noreferrer" class="compmodels-hub-btn">
                            <span>למאגר הקורסים הראשי</span>
                            <span>←</span>
                        </a>
                    </div>
                </div>

                <div class="compmodels-footer">
                    <div class="compmodels-footer-notice">
                        הכל פתוח וחינמי לחלוטין לטובת כל הסטודנטים באוניברסיטה הפתוחה.
                    </div>
                    <div class="compmodels-btn-row">
                        <button type="button" class="compmodels-btn-secondary" id="compmodels-share-dismiss-btn">
                            סגור חלון
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(backdrop);

        const closeBtnX = document.getElementById('compmodels-share-close-x');
        const dismissBtn = document.getElementById('compmodels-share-dismiss-btn');
        const copyBtn = document.getElementById('compmodels-share-copy-btn');

        if (closeBtnX) closeBtnX.addEventListener('click', window.closeCourseShareModal);
        if (dismissBtn) dismissBtn.addEventListener('click', window.closeCourseShareModal);
        if (copyBtn) {
            copyBtn.addEventListener('click', function () {
                const input = document.getElementById('compmodels-share-link-input');
                if (input) {
                    input.select();
                    if (input.setSelectionRange) input.setSelectionRange(0, 99999);
                }
                copyCourseLink(this);
            });
        }

        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) window.closeCourseShareModal();
        });

        activeShareEscHandler = (e) => {
            if (e.key === 'Escape') window.closeCourseShareModal();
        };
        document.addEventListener('keydown', activeShareEscHandler);
    }

    window.__compmodelsToggleAcc = function (index) {
        const item = document.getElementById(`compmodels-acc-${index}`);
        if (!item) return;
        const isOpen = item.classList.contains('open');

        document.querySelectorAll('.compmodels-acc-item').forEach(el => {
            if (el !== item) el.classList.remove('open');
        });

        if (isOpen) {
            item.classList.remove('open');
        } else {
            item.classList.add('open');
        }
    };

    window.showCourseWelcomeModal = function () {
        createWelcomeModal();
    };

    window.closeCourseWelcomeModal = function () {
        try { localStorage.setItem(STORAGE_KEYS.WELCOME_SHOWN, 'true'); } catch (e) {}
        if (activeWelcomeEscHandler) {
            document.removeEventListener('keydown', activeWelcomeEscHandler);
            activeWelcomeEscHandler = null;
        }
        const backdrop = document.getElementById('compmodels-welcome-backdrop');
        if (!backdrop) return;
        backdrop.style.opacity = '0';
        backdrop.style.transition = 'opacity 0.22s ease';
        setTimeout(() => {
            if (backdrop.parentNode) backdrop.remove();
        }, 220);
    };

    window.showCourseShareModal = function () {
        createShareModal();
    };

    window.closeCourseShareModal = function () {
        try { localStorage.setItem(STORAGE_KEYS.SHARE_LAST_SHOWN, Date.now().toString()); } catch (e) {}
        if (activeShareEscHandler) {
            document.removeEventListener('keydown', activeShareEscHandler);
            activeShareEscHandler = null;
        }
        const backdrop = document.getElementById('compmodels-share-backdrop');
        if (!backdrop) return;
        backdrop.style.opacity = '0';
        backdrop.style.transition = 'opacity 0.22s ease';
        setTimeout(() => {
            if (backdrop.parentNode) backdrop.remove();
        }, 220);
    };


    function isChromeExtPopupBlocking() {
        try {
            if (window.__chromeExtPopupShownThisLoad === true) return true;
            const extEl = document.getElementById('modal-chrome-extension');
            return !!(extEl && !extEl.classList.contains('hidden'));
        } catch (e) {
            return false;
        }
    }

    function evaluateTriggers() {
        try {
            if (!isMainPage()) return;
            if (!isStorageAvailable()) return;

            const now = Date.now();
            let firstVisitTs = parseInt(localStorage.getItem(STORAGE_KEYS.FIRST_VISIT) || '0', 10);
            if (!firstVisitTs || isNaN(firstVisitTs)) {
                firstVisitTs = now;
                localStorage.setItem(STORAGE_KEYS.FIRST_VISIT, firstVisitTs.toString());
            }

            // מניעת התנגשות: אם הודעת תוסף ה-Chrome מוצגת/מתוכננת בכניסה זו, דחה את המודאל לכניסה הבאה
            if (isChromeExtPopupBlocking()) return;

            const welcomeShown = localStorage.getItem(STORAGE_KEYS.WELCOME_SHOWN) === 'true';

            // תרחיש 1: כניסה ראשונה אי-פעם לעמוד הראשי של האתר בלבד
            if (!welcomeShown) {
                window.__courseModalScheduledThisLoad = true;
                setTimeout(() => {
                    if (isChromeExtPopupBlocking()) return;
                    try { localStorage.setItem(STORAGE_KEYS.WELCOME_SHOWN, 'true'); } catch (e) {}
                    createWelcomeModal();
                }, 800);
                return;
            }

            // תרחיש 2: משתמש חוזר (לאחר 24 שעות ומחזורי כל 5 ימים) - בעמוד הראשי בלבד
            const timeSinceFirstVisit = now - firstVisitTs;
            const lastShareTs = parseInt(localStorage.getItem(STORAGE_KEYS.SHARE_LAST_SHOWN) || '0', 10);

            if (timeSinceFirstVisit >= ONE_DAY_MS) {
                const timeSinceLastShare = now - lastShareTs;
                if (!lastShareTs || isNaN(lastShareTs) || timeSinceLastShare >= FIVE_DAYS_MS) {
                    window.__courseModalScheduledThisLoad = true;
                    setTimeout(() => {
                        if (isChromeExtPopupBlocking()) return;
                        try { localStorage.setItem(STORAGE_KEYS.SHARE_LAST_SHOWN, Date.now().toString()); } catch (e) {}
                        createShareModal();
                    }, 1200);
                }
            }
        } catch (e) {
            console.error('[compmodelsModals] Error evaluating triggers:', e);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', evaluateTriggers);
    } else {
        evaluateTriggers();
    }
})();
