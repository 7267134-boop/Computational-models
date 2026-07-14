import os
import re

html_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "סיכום", "index.html")

print("Reading HTML file...")
with open(html_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Update autoNodes
old_nodes_pattern = r'\{\s*id: "q6".*?\n\s*\{\s*id: "q7".*?\n\s*\],'
new_nodes = """{ id: "q6", q: "q6", title: "סיבוכיות (P ו-NP)", icon: "bar-chart-2", desc: "מחלקות הסיבוכיות P ו-NP, רדוקציות פולינומיאליות, משפט קוק-לוין ובעיות NP-שלמות.", url: "module_7_complexity.html", pos: { x: 45, y: 85 } },
            { id: "q_prep", q: "הכנה למבחן", title: "הכנה למבחן", icon: "pen-tool", desc: "תרגול מסכם, פתרון מבחנים משנים קודמות ואסטרטגיות פתרון.", url: "module_8_exam.html", pos: { x: 15, y: 70 }, color: "#fde047" },
            { id: "q_sum", q: "סיכום", title: "סיכום הקורס", icon: "award", desc: "חזרה על הנושאים המרכזיים בקורס, תמונת המצב המלאה של היררכיית חומסקי ומחלקות הסיבוכיות.", url: "module_9_summary.html", pos: { x: 15, y: 95 }, color: "#cbd5e1" },
        ];"""
content = re.sub(old_nodes_pattern, new_nodes, content, flags=re.DOTALL)

# 2. Update connections
old_connections_pattern = r'\{\s*from: "q5", to: "q6", label: "R, L", curve: 30\s*\},\s*\{\s*from: "q6", to: "q7", label: "Halt", curve: 20\s*\},\s*// Dashed back-edges for automaton feel'
new_connections = """{ from: "q5", to: "q6", label: "R, L", curve: 30 },
            { from: "q6", to: "q_prep", label: "Exam", curve: 25, color: "#fde047" },
            { from: "q6", to: "q_sum", label: "Halt", curve: -25, color: "#cbd5e1" },
            // Dashed back-edges for automaton feel"""
content = re.sub(old_connections_pattern, new_connections, content, flags=re.DOTALL)

# 3. Update isAcceptEdge logic
content = content.replace("const isAcceptEdge = conn.to === 'q7';", "const isAcceptEdge = conn.to === 'q_sum' || conn.to === 'q_prep';")

# 4. Update isAccept logic
content = content.replace("const isAccept = node.id === 'q7';", "const isAccept = node.id === 'q_sum' || node.id === 'q_prep';")

# 5. Update animPath stroke and animation
anim_path_pattern = r'const pastelColors = \[\'#fde68a\', \'#bbf7d0\', \'#99f6e4\', \'#bae6fd\', \'#c7d2fe\', \'#e9d5ff\', \'#fbcfe8\', \'#fecdd3\', \'#a7f3d0\'\];\s*animPath\.setAttribute\("stroke", pastelColors\[index % pastelColors\.length\]\);'
new_anim_path = """const pastelColors = ['#fde68a', '#bbf7d0', '#99f6e4', '#bae6fd', '#c7d2fe', '#e9d5ff', '#fbcfe8', '#fecdd3', '#a7f3d0'];
                if (conn.color) {
                    animPath.setAttribute("stroke", conn.color);
                    animPath.style.animation = "none";
                } else {
                    animPath.setAttribute("stroke", pastelColors[index % pastelColors.length]);
                }"""
content = re.sub(anim_path_pattern, new_anim_path, content, flags=re.DOTALL)

# 6. Update node rendering to handle node.color and dynamic font size
node_render_pattern = r'const pastelColors = \[\'#fde68a\', \'#bbf7d0\', \'#99f6e4\', \'#bae6fd\', \'#c7d2fe\', \'#e9d5ff\', \'#fbcfe8\', \'#fecdd3\', \'#a7f3d0\'\];\s*const nodeColor = pastelColors\[index % pastelColors\.length\];\s*let circleHTML = `.*?<div class="absolute inset-0 rounded-full border-\[3\.5px\] pointer-events-none flowing-border z-50" style="border-color: \$\{nodeColor\};"></div>.*?<span class="font-mono text-sm md:text-base font-bold \$\{isAccept \? \'text-emerald-600\' : \'text-indigo-600\'\}">\s*\$\{node\.q\}\s*</span>'
new_node_render = """const pastelColors = ['#fde68a', '#bbf7d0', '#99f6e4', '#bae6fd', '#c7d2fe', '#e9d5ff', '#fbcfe8', '#fecdd3', '#a7f3d0'];
                const nodeColor = node.color || pastelColors[index % pastelColors.length];
                const fontSizeClass = node.q.length > 5 ? 'text-[11px] leading-[1.1] text-center px-1' : 'text-sm md:text-base';
                let circleHTML = `
                    <div class="relative flex items-center justify-center rounded-full bg-white/95 backdrop-blur-sm transition-all duration-500
                                w-16 h-16 md:w-20 md:h-20 group-hover:w-40 group-hover:h-40 md:group-hover:w-48 md:group-hover:h-48
                                shadow-[0_6px_25px_rgba(0,0,0,0.1)] group-hover:shadow-[0_15px_40px_rgba(0,0,0,0.2)]
                                overflow-hidden z-10" onclick="window.location.href='${node.url}'">
                        
                        <!-- Flowing animated border exactly matching the connecting lines -->
                        <div class="absolute inset-0 rounded-full border-[3.5px] pointer-events-none flowing-border z-50" style="border-color: ${nodeColor}; ${node.color ? 'animation: none;' : ''}"></div>
                        
                        ${isAccept ? '<span class="absolute inset-[5px] rounded-full border-2 border-emerald-100 pointer-events-none transition-all duration-500 group-hover:inset-[8px]"></span>' : ''}
                        
                        <!-- Normal State (Icon and Node Name) - Fades out on hover -->
                        <div class="absolute inset-0 flex flex-col items-center justify-center gap-1 transition-all duration-300 opacity-100 group-hover:opacity-0 group-hover:scale-75 pointer-events-none">
                            <span class="font-mono font-bold ${fontSizeClass} ${isAccept ? 'text-emerald-600' : 'text-indigo-600'}">
                                ${node.q}
                            </span>"""
content = re.sub(node_render_pattern, new_node_render, content, flags=re.DOTALL)

with open(html_path, "w", encoding="utf-8") as f:
    f.write(content)

print("Done! Split q7 into two nodes with silver and gold paths.")
