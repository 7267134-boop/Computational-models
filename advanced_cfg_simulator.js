/**
 * Advanced Context-Free Grammar (CFG) Parse Tree Simulator
 * A highly interactive simulator for demonstrating leftmost derivations
 * and generating beautiful parse trees using a custom SVG/DOM engine.
 */

class AdvancedParseTreeSim {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        this.svgEdges = null;
        this.nodesContainer = null;
        this.yieldContainer = null;
        this.rulesDisplay = null;
        this.grammarTitle = null;
        this.scrollArea = null;
        this.canvasWrapper = null;
        this._resizeTimer = null;
        this._lastVpWidth = 0;
        this._lastVpHeight = 0;

        this.treeRoot = null;
        this.currentGrammar = null;
        this.activeNodes = [];
        this.leafNodes = [];

        this.isAutoRunning = false;
        this.autoRunInterval = null;

        this.grammars = {
            'arithmetic': {
                name: 'ביטויים אריתמטיים (עדיפות אופרטורים)',
                description: 'דקדוק מתקדם המאכף סדר פעולות חשבון (כפל קודם לחיבור) בעזרת 3 רמות משתנים: EXPR, TERM, FACTOR.',
                startSymbol: 'E',
                rules: {
                    'E': ['E + T', 'T'],
                    'T': ['T * F', 'F'],
                    'F': ['( E )', 'n']
                },
                scenario: ['E + T', 'T', 'F', 'n', 'T * F', 'F', 'n', 'F', 'n']
            },
            'boolean': {
                name: 'לוגיקה בוליאנית פשוטה',
                description: 'דקדוק לשפת ביטויים לוגיים עם אופרטורים AND, OR, NOT, וקבועים T/F.',
                startSymbol: 'B',
                rules: {
                    'B': ['B v C', 'C'],
                    'C': ['C ^ D', 'D'],
                    'D': ['~ D', '( B )', 'T', 'F']
                },
                scenario: ['B v C', 'C', 'D', '~ D', 'T', 'C ^ D', 'D', 'F', 'D', 'T']
            },
            'dyck': {
                name: 'שפת דייק (Dyck) - סוגריים מאוזנים',
                description: 'שפת כל הסוגריים המאוזנים חוקית. הדקדוק יוצר מבנים מקוננים ששומרים על איזון מושלם.',
                startSymbol: 'S',
                rules: {
                    'S': ['( S )', 'S S', 'ε']
                },
                scenario: ['S S', '( S )', '( S )', 'ε', '( S )', 'ε']
            },
            'palindromes': {
                name: 'פלינדרומים (זוגיים ואי-זוגיים)',
                description: 'שפת המילים שנקראות אותו הדבר משני הכיוונים. הדקדוק בונה את המילה מבחוץ פנימה!',
                startSymbol: 'S',
                rules: {
                    'S': ['0 S 0', '1 S 1', '0', '1', 'ε']
                },
                scenario: ['1 S 1', '0 S 0', '1 S 1', 'ε']
            },
            '0n1n': {
                name: 'שפת 0ⁿ1ⁿ (בסיס חסר הקשר)',
                description: 'השפה הקלאסית ששוברת את למת הניפוח הרגולרית. הדקדוק מתרחב מהאמצע ודואג לאיזון מדויק.',
                startSymbol: 'S',
                rules: {
                    'S': ['0 S 1', 'ε']
                },
                scenario: ['0 S 1', '0 S 1', '0 S 1', 'ε']
            }
        };

        this.scenarioIndex = 0;
        this.nodeIdCounter = 0;

        this.initUI();
    }

    initUI() {
        var selectOptions = '';
        var keys = Object.keys(this.grammars);
        for (var i = 0; i < keys.length; i++) {
            selectOptions += '<option value="' + keys[i] + '">' + this.grammars[keys[i]].name + '</option>';
        }

        this.container.innerHTML =
            '<div class="flex flex-col lg:flex-row gap-4 w-full relative z-10" style="height:55vh;min-height:450px;">' +
                '<div class="w-full lg:w-80 bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-700 flex flex-col shadow-2xl overflow-hidden shrink-0">' +
                    '<div class="p-5 border-b border-slate-700 bg-slate-800/50">' +
                        '<h4 class="font-bold text-slate-200 mb-1 flex items-center gap-2">' +
                            '<span class="text-indigo-400">⚙️</span> בחירת דקדוק' +
                        '</h4>' +
                        '<select id="cfg-select-grammar" class="w-full bg-slate-950 border border-slate-600 text-slate-300 rounded-lg p-2.5 text-sm focus:border-indigo-500 outline-none transition-colors mt-2 font-bold cursor-pointer">' +
                            selectOptions +
                        '</select>' +
                        '<p id="cfg-desc" class="text-xs text-slate-400 mt-3 leading-relaxed min-h-[40px]"></p>' +
                    '</div>' +
                    '<div class="p-5 border-b border-slate-700 flex-1 flex flex-col bg-slate-900 overflow-hidden">' +
                        '<h4 class="font-bold text-slate-400 mb-3 text-xs uppercase tracking-widest">כללי יצירה (Rules)</h4>' +
                        '<div id="cfg-rules-box" class="space-y-2 flex-1 overflow-y-auto ltr font-mono text-sm" dir="ltr"></div>' +
                    '</div>' +
                    '<div class="p-5 bg-slate-800/80 flex flex-col gap-3">' +
                        '<button id="cfg-btn-step" class="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black transition-all shadow-[0_0_15px_rgba(79,70,229,0.4)] flex items-center justify-center gap-2 transform active:scale-95">' +
                            '<span>גזור משתנה שמאלי</span>' +
                            '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>' +
                        '</button>' +
                        '<div class="flex gap-2">' +
                            '<button id="cfg-btn-autorun" class="flex-1 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 font-bold border border-slate-600 transition-colors text-sm flex items-center justify-center gap-2">' +
                                '<span>▶ הרצה אוטומטית</span>' +
                            '</button>' +
                            '<button id="cfg-btn-reset" class="flex-1 py-2 rounded-lg bg-rose-900/40 hover:bg-rose-900/60 text-rose-300 font-bold border border-rose-800 transition-colors text-sm">' +
                                'איפוס' +
                            '</button>' +
                        '</div>' +
                    '</div>' +
                '</div>' +
                '<div class="flex-1 bg-slate-950 rounded-2xl border border-slate-700 relative overflow-hidden flex flex-col shadow-inner" style="min-height:350px;">' +
                    '<div class="absolute inset-0 opacity-20 pointer-events-none" style="background-image: radial-gradient(#475569 1px, transparent 1px); background-size: 20px 20px;"></div>' +
                    '<div class="absolute top-4 right-6 z-30 pointer-events-none">' +
                        '<h3 id="cfg-title-display" class="text-2xl font-black text-slate-200 tracking-tight drop-shadow-md"></h3>' +
                    '</div>' +
                    '<div id="cfg-scroll-area" class="absolute inset-0 overflow-auto z-20">' +
                        '<div id="cfg-canvas-wrapper" class="relative" style="min-width:100%;min-height:100%;">' +
                            '<svg id="cfg-svg-layer" class="absolute top-0 left-0 pointer-events-none z-10" style="overflow:visible;width:100%;height:100%;"></svg>' +
                            '<div id="cfg-nodes-layer" class="absolute top-0 left-0 z-20" style="width:100%;height:100%;"></div>' +
                        '</div>' +
                    '</div>' +
                    '<div class="absolute bottom-6 left-0 right-0 flex justify-center pointer-events-none z-40 px-4">' +
                        '<div class="bg-slate-900/90 backdrop-blur-xl border border-slate-600 px-6 py-3 rounded-2xl shadow-2xl flex flex-col items-center min-w-[200px]" id="cfg-yield-wrapper">' +
                            '<span class="text-[10px] text-slate-400 uppercase tracking-widest mb-1 font-bold">המילה המתקבלת (Yield)</span>' +
                            '<div id="cfg-yield-display" class="font-mono text-2xl lg:text-3xl font-black tracking-[0.2em] text-white flex flex-wrap justify-center gap-1 ltr" dir="ltr"></div>' +
                        '</div>' +
                    '</div>' +
                '</div>' +
            '</div>';

        this.scrollArea = document.getElementById('cfg-scroll-area');
        this.canvasWrapper = document.getElementById('cfg-canvas-wrapper');
        this.svgEdges = document.getElementById('cfg-svg-layer');
        this.nodesContainer = document.getElementById('cfg-nodes-layer');
        this.yieldContainer = document.getElementById('cfg-yield-display');
        this.rulesDisplay = document.getElementById('cfg-rules-box');
        this.grammarTitle = document.getElementById('cfg-title-display');

        document.getElementById('cfg-select-grammar').addEventListener('change', function(e) {
            this.loadGrammar(e.target.value);
        }.bind(this));
        document.getElementById('cfg-btn-step').addEventListener('click', function() {
            this.step();
        }.bind(this));
        document.getElementById('cfg-btn-reset').addEventListener('click', function() {
            this.reset();
        }.bind(this));
        document.getElementById('cfg-btn-autorun').addEventListener('click', function() {
            this.toggleAutoRun();
        }.bind(this));

        this.loadGrammar('arithmetic');
    }

    loadGrammar(key) {
        this.stopAutoRun();
        this.currentGrammar = this.grammars[key];
        document.getElementById('cfg-desc').innerText = this.currentGrammar.description;
        this.grammarTitle.innerText = this.currentGrammar.name;

        var rulesHtml = '';
        for (var variable in this.currentGrammar.rules) {
            var expansions = this.currentGrammar.rules[variable];
            rulesHtml += '<div class="mb-3 bg-slate-800/80 p-3 rounded-lg border border-slate-700 shadow-sm hover:border-slate-500 transition-colors">';
            rulesHtml += '<div class="flex items-center text-lg gap-2">';
            rulesHtml += '<strong class="text-fuchsia-400 font-black w-6 text-center">' + variable + '</strong>';
            rulesHtml += '<span class="text-slate-500">→</span>';
            rulesHtml += '<div class="flex flex-wrap gap-2 text-slate-300">';
            for (var j = 0; j < expansions.length; j++) {
                if (j > 0) rulesHtml += '<span class="text-slate-600">|</span>';
                rulesHtml += '<span class="bg-slate-900 px-2 py-0.5 rounded text-indigo-200 border border-slate-700 shadow-inner">' + expansions[j] + '</span>';
            }
            rulesHtml += '</div></div></div>';
        }
        this.rulesDisplay.innerHTML = rulesHtml;

        this.reset();
    }

    reset() {
        this.stopAutoRun();
        this.scenarioIndex = 0;
        this.nodeIdCounter = 0;
        this.treeRoot = this.createNode(this.currentGrammar.startSymbol, true);
        this.activeNodes = [this.treeRoot];
        this.leafNodes = [this.treeRoot];

        this.updateButtonsState();
        this.renderTree();
    }

    createNode(symbol, isVariable) {
        return {
            id: 'node-' + (this.nodeIdCounter++),
            symbol: symbol,
            isVariable: isVariable,
            children: null,
            parent: null,
            width: 0,
            x: 0,
            y: 0,
            rendered: false
        };
    }

    isVariable(symbol) {
        return this.currentGrammar.rules.hasOwnProperty(symbol);
    }

    step() {
        if (this.activeNodes.length === 0) {
            this.stopAutoRun();
            return;
        }

        var targetNode = this.activeNodes.shift();

        var chosenRuleStr = '';
        if (this.scenarioIndex < this.currentGrammar.scenario.length) {
            chosenRuleStr = this.currentGrammar.scenario[this.scenarioIndex++];
        } else {
            chosenRuleStr = this.currentGrammar.rules[targetNode.symbol][0];
        }

        var symbols = chosenRuleStr === 'ε' ? ['ε'] : chosenRuleStr.split(' ');

        targetNode.children = [];
        var newActive = [];
        var newLeaves = [];

        for (var i = 0; i < symbols.length; i++) {
            var sym = symbols[i];
            var isVar = this.isVariable(sym) && sym !== 'ε';
            var childNode = this.createNode(sym, isVar);
            childNode.parent = targetNode;
            targetNode.children.push(childNode);
            newLeaves.push(childNode);
            if (isVar) {
                newActive.push(childNode);
            }
        }

        this.activeNodes = newActive.concat(this.activeNodes);

        var leafIndex = this.leafNodes.indexOf(targetNode);
        if (leafIndex !== -1) {
            var args = [leafIndex, 1].concat(newLeaves);
            Array.prototype.splice.apply(this.leafNodes, args);
        }

        this.updateButtonsState();
        this.renderTree();
    }

    toggleAutoRun() {
        if (this.isAutoRunning) {
            this.stopAutoRun();
        } else {
            this.startAutoRun();
        }
    }

    startAutoRun() {
        if (this.activeNodes.length === 0) return;
        this.isAutoRunning = true;
        document.getElementById('cfg-btn-autorun').innerHTML = '<span class="text-rose-400">⏸ עצור הרצה</span>';
        document.getElementById('cfg-btn-autorun').classList.add('bg-slate-800', 'border-rose-900');

        this.step();
        var self = this;
        this.autoRunInterval = setInterval(function() {
            if (self.activeNodes.length > 0) {
                self.step();
            } else {
                self.stopAutoRun();
            }
        }, 1200);
    }

    stopAutoRun() {
        this.isAutoRunning = false;
        clearInterval(this.autoRunInterval);
        var btn = document.getElementById('cfg-btn-autorun');
        if (btn) {
            btn.innerHTML = '<span>▶ הרצה אוטומטית</span>';
            btn.classList.remove('bg-slate-800', 'border-rose-900');
        }
    }

    updateButtonsState() {
        var btnStep = document.getElementById('cfg-btn-step');
        if (this.activeNodes.length === 0) {
            btnStep.disabled = true;
            btnStep.classList.add('opacity-50', 'pointer-events-none', 'grayscale');
            btnStep.innerHTML = '<span>הגזירה הושלמה! 🎉</span>';
        } else {
            btnStep.disabled = false;
            btnStep.classList.remove('opacity-50', 'pointer-events-none', 'grayscale');
            btnStep.innerHTML = '<span>גזור משתנה שמאלי</span><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>';
        }
    }

    // ----------------------------------------------------
    // Layout & Rendering Engine
    // ----------------------------------------------------
    renderTree() {
        if (!this.scrollArea) return;
        var viewportWidth = this.scrollArea.clientWidth;
        var viewportHeight = this.scrollArea.clientHeight;
        if (viewportWidth === 0) return;

        var NODE_WIDTH = 40;
        var HORIZONTAL_GAP = 20;
        var VERTICAL_GAP = 65;
        var maxDepth = 0;

        // Pass 1: Compute Subtree Widths & Depth (Post-order)
        var computeWidths = function(node, depth) {
            if (depth > maxDepth) maxDepth = depth;
            if (!node.children || node.children.length === 0) {
                node.width = NODE_WIDTH + HORIZONTAL_GAP;
                return node.width;
            }
            var totalWidth = 0;
            for (var i = 0; i < node.children.length; i++) {
                totalWidth += computeWidths(node.children[i], depth + 1);
            }
            node.width = Math.max(totalWidth, NODE_WIDTH + HORIZONTAL_GAP);
            return node.width;
        };

        computeWidths(this.treeRoot, 0);

        var totalReqWidth = this.treeRoot.width;
        var totalReqHeight = (maxDepth * VERTICAL_GAP) + 100;

        var finalWidth = Math.max(viewportWidth, totalReqWidth + 80);
        var finalHeight = Math.max(viewportHeight, totalReqHeight);

        this.canvasWrapper.style.width = finalWidth + 'px';
        this.canvasWrapper.style.height = finalHeight + 'px';
        this.svgEdges.setAttribute('width', finalWidth);
        this.svgEdges.setAttribute('height', finalHeight);
        this.nodesContainer.style.width = finalWidth + 'px';
        this.nodesContainer.style.height = finalHeight + 'px';

        // Pass 2: Assign X, Y coordinates (Pre-order)
        var startX = (finalWidth - totalReqWidth) / 2;
        var startY = 50;

        var assignCoordinates = function(node, x, y) {
            node.x = x + node.width / 2;
            node.y = y;

            if (node.children && node.children.length > 0) {
                var currentX = x;
                for (var i = 0; i < node.children.length; i++) {
                    assignCoordinates(node.children[i], currentX, y + VERTICAL_GAP);
                    currentX += node.children[i].width;
                }
            }
        };

        assignCoordinates(this.treeRoot, startX, startY);

        // Clear and re-render
        this.nodesContainer.innerHTML = '';
        this.svgEdges.innerHTML = '';

        var self = this;

        var renderNodeAndEdges = function(node) {
            var div = document.createElement('div');
            div.id = node.id;

            var baseClass = 'absolute flex items-center justify-center font-bold text-base rounded-xl shadow-lg ';

            if (node.symbol === 'ε') {
                baseClass += 'bg-slate-800 border-2 border-slate-600 text-slate-400 w-8 h-8 opacity-70 text-sm';
            } else if (node.isVariable) {
                baseClass += 'bg-gradient-to-br from-indigo-500 to-purple-600 border-2 border-indigo-300 text-white w-10 h-10 z-20';
                if (self.activeNodes.length > 0 && self.activeNodes[0] === node) {
                    baseClass += ' ring-4 ring-fuchsia-400 ring-opacity-60 animate-pulse';
                }
            } else {
                baseClass += 'bg-emerald-500 border-2 border-emerald-300 text-white w-10 h-10 z-20 shadow-[0_0_15px_rgba(16,185,129,0.5)]';
            }

            div.className = baseClass;
            div.style.left = node.x + 'px';
            div.style.top = node.y + 'px';
            div.style.transform = 'translate(-50%, -50%)';
            div.innerText = node.symbol;

            // Entrance animation for new nodes
            if (!node.rendered) {
                div.style.opacity = '0';
                div.style.transform = 'translate(-50%, -50%) scale(0.3)';
                setTimeout(function() {
                    div.style.opacity = '1';
                    div.style.transform = 'translate(-50%, -50%) scale(1)';
                }, 50);
                node.rendered = true;
            }

            self.nodesContainer.appendChild(div);

            // Draw Edges to children
            if (node.children) {
                for (var i = 0; i < node.children.length; i++) {
                    var child = node.children[i];
                    renderNodeAndEdges(child);

                    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');

                    var sx = node.x;
                    var sy = node.y + 16;
                    var ex = child.x;
                    var ey = child.y - 16;
                    var cpY = sy + (ey - sy) / 2;

                    var d = 'M ' + sx + ' ' + sy + ' C ' + sx + ' ' + cpY + ', ' + ex + ' ' + cpY + ', ' + ex + ' ' + ey;

                    path.setAttribute('d', d);
                    path.setAttribute('stroke', '#64748b');
                    path.setAttribute('stroke-width', '3');
                    path.setAttribute('fill', 'none');
                    path.setAttribute('stroke-linecap', 'round');

                    var pathLen = path.getTotalLength ? path.getTotalLength() : 200;
                    path.style.strokeDasharray = pathLen;
                    path.style.strokeDashoffset = pathLen;
                    path.style.transition = 'stroke-dashoffset 0.6s ease-out';

                    (function(p) {
                        setTimeout(function() {
                            p.style.strokeDashoffset = '0';
                        }, 80);
                    })(path);

                    self.svgEdges.appendChild(path);
                }
            }
        };

        renderNodeAndEdges(this.treeRoot);
        this.renderYield();
    }

    renderYield() {
        var html = '';
        for (var i = 0; i < this.leafNodes.length; i++) {
            var node = this.leafNodes[i];
            if (node.symbol !== 'ε') {
                if (node.isVariable) {
                    html += '<span class="text-indigo-400 font-normal opacity-70 border-b border-dashed border-indigo-700 pb-1 mx-[1px]">' + node.symbol + '</span>';
                } else {
                    html += '<span class="text-emerald-400 font-bold drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] pb-1 mx-[1px]">' + node.symbol + '</span>';
                }
            }
        }

        if (html === '') {
            html = '<span class="text-slate-500 italic text-lg">ε</span>';
        }

        this.yieldContainer.innerHTML = html;

        if (this.activeNodes.length === 0) {
            var wrapper = document.getElementById('cfg-yield-wrapper');
            wrapper.classList.add('shadow-[0_0_30px_rgba(52,211,153,0.3)]', 'border-emerald-500/50');
            setTimeout(function() {
                wrapper.classList.remove('shadow-[0_0_30px_rgba(52,211,153,0.3)]', 'border-emerald-500/50');
            }, 1000);
        }
    }
}

window.AdvancedParseTreeSim = AdvancedParseTreeSim;
