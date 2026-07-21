// sim4_2_multi_tape.js
// Multi-tape to Single-tape Abstraction Simulator

(function() {
    let multiTapes = [
        ['1', '0', '1', ' '],
        [' ', ' ', ' ', ' '],
        [' ', ' ', ' ', ' ']
    ];
    let heads = [0, 0, 0];
    let singleTape = [];
    let singleHeadPos = 0;
    
    let isRunning = false;
    let timeoutId = null;
    let memoryRegisters = ['?', '?', '?'];

    function initTapes() {
        // Build the single tape corresponding to multiTapes
        singleTape = ['#'];
        for(let i=0; i<3; i++) {
            for(let j=0; j<multiTapes[i].length; j++) {
                let char = multiTapes[i][j];
                // Add dot if head is here
                if(j === heads[i]) {
                    singleTape.push(char + '̇'); // Using combining dot above
                } else {
                    singleTape.push(char);
                }
            }
            singleTape.push('#');
        }
        
        singleHeadPos = 0;
        memoryRegisters = ['?', '?', '?'];
        
        renderMulti();
        renderSingle();
        renderMemory();
        document.getElementById('sim4-2-multi-status').innerHTML = '<span class="text-slate-400">מוכן. לחץ על "בצע סריקה אמיתית בסרט היחיד"</span>';
        document.getElementById('sim4-2-btn-scan').disabled = false;
    }

    function renderMulti() {
        const container = document.getElementById('sim4-2-multi-tapes');
        if(!container) return;
        
        container.innerHTML = '';
        for(let i=0; i<3; i++) {
            const row = document.createElement('div');
            row.className = 'flex items-center gap-2 mb-2';
            
            const label = document.createElement('div');
            label.className = 'text-blue-300 font-bold w-20 text-sm';
            label.innerText = `Tape ${i+1}:`;
            row.appendChild(label);
            
            for(let j=0; j<Math.max(4, multiTapes[i].length); j++) {
                const char = multiTapes[i][j] || ' ';
                const cell = document.createElement('div');
                cell.className = `w-10 h-10 border-2 flex items-center justify-center font-mono font-bold text-lg rounded ${j === heads[i] ? 'border-yellow-400 bg-slate-700' : 'border-slate-600 bg-slate-800'}`;
                cell.innerHTML = char === ' ' ? '<span class="text-slate-600">␣</span>' : `<span class="text-white">${char}</span>`;
                row.appendChild(cell);
            }
            
            container.appendChild(row);
        }
    }
    
    function renderSingle() {
        const container = document.getElementById('sim4-2-single-tape');
        if(!container) return;
        
        container.innerHTML = '';
        for(let i=0; i<singleTape.length; i++) {
            const char = singleTape[i];
            const isSeparator = char === '#';
            const isDotted = char.includes('̇');
            const cleanChar = char.replace('̇', '');
            
            const cell = document.createElement('div');
            cell.className = `w-12 h-12 flex-shrink-0 flex flex-col items-center justify-center font-mono font-bold text-xl rounded-md transition-all duration-300 relative ${i === singleHeadPos ? 'ring-4 ring-yellow-400 z-10 scale-110' : ''}`;
            
            if(isSeparator) {
                cell.style.backgroundColor = '#475569';
                cell.style.borderColor = '#1e293b';
                cell.style.color = '#94a3b8';
            } else {
                cell.style.backgroundColor = '#1e293b';
                cell.style.borderColor = '#334155';
                cell.style.color = '#e2e8f0';
                cell.style.border = '2px solid #334155';
            }
            
            let displayHtml = cleanChar === ' ' ? '<span class="text-slate-600">␣</span>' : cleanChar;
            if(isDotted) {
                displayHtml += '<div class="absolute top-1 w-2 h-2 bg-yellow-400 rounded-full shadow-[0_0_8px_#facc15]"></div>';
            }
            cell.innerHTML = displayHtml;
            
            container.appendChild(cell);
        }
        
        const scrollOffset = (singleHeadPos * 48) - (container.clientWidth / 2) + 24;
        container.scrollTo({ left: scrollOffset, behavior: 'smooth' });
    }
    
    function renderMemory() {
        for(let i=0; i<3; i++) {
            const el = document.getElementById(`sim4-2-mem-${i}`);
            if(el) {
                el.innerText = memoryRegisters[i] === ' ' ? '␣' : memoryRegisters[i];
                el.className = `w-8 h-8 rounded border flex items-center justify-center font-mono font-bold ${memoryRegisters[i] === '?' ? 'border-slate-600 text-slate-500' : 'border-blue-500 text-blue-300 bg-blue-900/50 shadow-[0_0_10px_rgba(59,130,246,0.5)] scale-110 transition-all'}`;
            }
        }
    }

    window.sim4_2_multi_init = function() {
        if(timeoutId) clearTimeout(timeoutId);
        multiTapes = [
            ['1', '0', '1', ' '],
            [' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ']
        ];
        heads = [0, 0, 0];
        initTapes();
    };

    window.sim4_2_multi_scan = function() {
        if(isRunning) return;
        isRunning = true;
        document.getElementById('sim4-2-btn-scan').disabled = true;
        document.getElementById('sim4-2-multi-status').innerHTML = '<span class="text-yellow-400 font-bold animate-pulse">המכונה סורקת את הסרט מימין לשמאל $O(n)$...</span>';
        
        let targetIndex = 0;
        let foundDots = 0;
        
        function scanNext() {
            if(foundDots < 3 && singleHeadPos < singleTape.length - 1) {
                singleHeadPos++;
                
                const char = singleTape[singleHeadPos];
                if(char && char.includes('̇')) {
                    const cleanChar = char.replace('̇', '');
                    memoryRegisters[foundDots] = cleanChar;
                    foundDots++;
                    renderMemory();
                }
                
                renderSingle();
                timeoutId = setTimeout(scanNext, 150);
            } else {
                // Return to start
                document.getElementById('sim4-2-multi-status').innerHTML = '<span class="text-blue-400 font-bold">חזור להתחלה ושנה ערכים...</span>';
                returnToStart();
            }
        }
        
        function returnToStart() {
            if(singleHeadPos > 0) {
                singleHeadPos--;
                renderSingle();
                timeoutId = setTimeout(returnToStart, 50); // fast rewind
            } else {
                applyChanges();
            }
        }
        
        function applyChanges() {
            // Simulated theoretical update:
            // Tape 1: write 'x', move R
            // Tape 2: write '1', move R
            // Tape 3: write '0', move R
            document.getElementById('sim4-2-multi-status').innerHTML = '<span class="text-emerald-400 font-bold">מבצע פעולת $O(1)$ במכונה המדומה (העליונה)...</span>';
            
            setTimeout(() => {
                multiTapes[0][heads[0]] = 'x'; heads[0]++;
                multiTapes[1][heads[1]] = '1'; heads[1]++;
                multiTapes[2][heads[2]] = '0'; heads[2]++;
                
                renderMulti();
                
                setTimeout(() => {
                    initTapes(); // re-sync single tape
                    document.getElementById('sim4-2-multi-status').innerHTML = '<span class="text-emerald-400 font-bold drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]">סריקה הושלמה! פעולה אחת של ה-Multi-Tape דרשה סריקה מלאה.</span>';
                    isRunning = false;
                }, 1000);
            }, 1000);
        }
        
        scanNext();
    };

})();
