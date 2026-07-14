import os
import re

html_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "סיכום", "index.html")

with open(html_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Update pos for q_prep and q_sum
content = re.sub(r'id:\s*"q_prep".*?pos:\s*\{.*?\}', 'id: "q_prep", q: "הכנה למבחן", title: "הכנה למבחן", icon: "pen-tool", desc: "תרגול מסכם, פתרון מבחנים משנים קודמות ואסטרטגיות פתרון.", topics: ["פתרון מבחנים"], pos: { x: 22, y: 65 }', content)
content = re.sub(r'id:\s*"q_sum".*?pos:\s*\{.*?\}', 'id: "q_sum", q: "סיכום", title: "סיכום הקורס", icon: "award", desc: "חזרה על הנושאים המרכזיים בקורס, תמונת המצב המלאה של היררכיית חומסקי ומחלקות הסיבוכיות.", topics: ["סיכום והיררכיית חומסקי"], pos: { x: 22, y: 82 }', content)

# 2. Re-write the circleHTML generation entirely
# We will match from `let circleHTML = \`` to the closing `\`;`
old_circle_regex = r'let circleHTML = `.*?`;'

new_circle_code = """const pastelColors = ['#fde68a', '#bbf7d0', '#99f6e4', '#bae6fd', '#c7d2fe', '#e9d5ff', '#fbcfe8', '#fecdd3', '#a7f3d0'];
                const nodeColor = node.color || pastelColors[index % pastelColors.length];
                const fontSizeClass = node.q.length > 5 ? 'text-[11px] leading-[1.1] text-center px-1' : 'text-sm md:text-base';
                
                // Larger sizes for the accept states (q_prep and q_sum)
                const sizeClasses = isAccept 
                    ? 'w-20 h-20 md:w-24 md:h-24 group-hover:w-48 group-hover:h-48 md:group-hover:w-56 md:group-hover:h-56'
                    : 'w-16 h-16 md:w-20 md:h-20 group-hover:w-40 group-hover:h-40 md:group-hover:w-48 md:group-hover:h-48';

                let circleHTML = `
                    <div class="relative flex items-center justify-center rounded-full bg-white/95 backdrop-blur-sm transition-all duration-500
                                ${sizeClasses}
                                shadow-[0_6px_25px_rgba(0,0,0,0.1)] group-hover:shadow-[0_15px_40px_rgba(0,0,0,0.2)]
                                overflow-hidden z-10" onclick="window.location.href='${node.id}.html'">
                        
                        <!-- Flowing animated border exactly matching the connecting lines -->
                        <div class="absolute inset-0 rounded-full border-[3.5px] pointer-events-none flowing-border z-50" style="border-color: ${nodeColor}; ${node.color ? 'animation: none;' : ''}"></div>
                        
                        ${isAccept ? '<span class="absolute inset-[5px] rounded-full border-2 border-emerald-100 pointer-events-none transition-all duration-500 group-hover:inset-[8px]"></span>' : ''}
                        
                        <!-- Normal State (Icon and Node Name) - Fades out on hover -->
                        <div class="absolute inset-0 flex flex-col items-center justify-center gap-1 transition-all duration-300 opacity-100 group-hover:opacity-0 group-hover:scale-75 pointer-events-none">
                            <span class="font-mono font-bold ${fontSizeClass} ${isAccept ? 'text-emerald-600' : 'text-indigo-600'}">
                                ${node.q}
                            </span>
                            <i data-lucide="${node.icon}" class="w-5 h-5 md:w-6 md:h-6 ${isAccept ? 'text-emerald-500' : 'text-slate-400'}"></i>
                        </div>
                        
                        <!-- Hover State (Description inside the circle) - Fades in and scales up on hover -->
                        <div class="absolute inset-0 flex flex-col items-center justify-center opacity-0 transition-all duration-500 delay-75 group-hover:opacity-100 scale-125 group-hover:scale-100 p-4 md:p-6 text-center bg-white pointer-events-none">
                            <div class="text-[14px] md:text-[16px] font-extrabold ${isAccept ? 'text-emerald-700' : 'text-indigo-700'} mb-1 md:mb-1.5 leading-tight">${node.title}</div>
                            <div class="text-[11px] md:text-[12.5px] leading-snug text-slate-600 line-clamp-4 md:line-clamp-none">${node.desc}</div>
                            <div class="mt-2 md:mt-3 flex items-center gap-1 text-[9px] md:text-[10px] font-bold ${isAccept ? 'text-emerald-600' : 'text-indigo-600'} uppercase tracking-wider bg-${isAccept ? 'emerald' : 'indigo'}-50 border border-${isAccept ? 'emerald' : 'indigo'}-100 px-3 py-1 rounded-full">
                                <span>כניסה</span>
                                <i data-lucide="arrow-left" class="w-3 h-3"></i>
                            </div>
                        </div>
                    </div>
                `;"""

content = re.sub(old_circle_regex, new_circle_code, content, flags=re.DOTALL)

with open(html_path, "w", encoding="utf-8") as f:
    f.write(content)

print("Final tweaks part 2 applied! Enlarged accept nodes, moved them higher/inside, and applied correct node logic with flowing border.")
