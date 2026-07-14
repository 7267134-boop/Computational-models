import os
import re

html_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "סיכום", "index.html")
b64_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bg_base64.txt")

print("Reading HTML file...")
with open(html_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Update CSS styles for paths and particles
css_to_replace = """        /* Flowing SVG Line Styles - Darker for Light Theme */
        .edge-path {
            stroke: #94a3b8; /* Slate 400 */
            stroke-width: 2.5;
            fill: none;
            stroke-dasharray: 6 8;
            animation: dash 2s linear infinite;
        }
        
        .edge-path-bg {
            stroke: #ffffff;
            stroke-width: 12;
            fill: none;
        }"""

new_css = """        /* Flowing SVG Line Styles with Color Animations */
        @keyframes path-color-change {
            0% { stroke: #a78bfa; }   /* Soft Purple */
            33% { stroke: #f472b6; }  /* Soft Pink */
            66% { stroke: #60a5fa; }  /* Soft Blue */
            100% { stroke: #a78bfa; }
        }
        @keyframes ripple-glow {
            0% { fill: #a78bfa; filter: drop-shadow(0 0 6px #a78bfa) drop-shadow(0 0 12px #a78bfa); transform: scale(1); }
            15% { transform: scale(1.5); }
            33% { fill: #f472b6; filter: drop-shadow(0 0 6px #f472b6) drop-shadow(0 0 12px #f472b6); transform: scale(1); }
            48% { transform: scale(1.5); }
            66% { fill: #60a5fa; filter: drop-shadow(0 0 6px #60a5fa) drop-shadow(0 0 12px #60a5fa); transform: scale(1); }
            81% { transform: scale(1.5); }
            100% { fill: #a78bfa; filter: drop-shadow(0 0 6px #a78bfa) drop-shadow(0 0 12px #a78bfa); transform: scale(1); }
        }
        .edge-path {
            stroke-width: 3.5;
            fill: none;
            animation: path-color-change 8s linear infinite;
            transition: all 0.3s ease;
        }
        
        .edge-path-bg {
            stroke: rgba(255, 255, 255, 0.2);
            stroke-width: 12;
            fill: none;
        }
        
        .moving-particle {
            animation: ripple-glow 8s linear infinite;
            transform-origin: center;
        }"""
content = content.replace(css_to_replace, new_css)

# 2. Update JS Path Generation
js_path_replace = """                if (conn.dashed) {
                    animPath.setAttribute("stroke", "#cbd5e1"); // slate-300
                    animPath.setAttribute("stroke-width", "2");
                    animPath.setAttribute("stroke-dasharray", "5 7");
                    animPath.setAttribute("fill", "none");
                } else {
                    animPath.setAttribute("class", "edge-path");
                    animPath.setAttribute("stroke", isAcceptEdge ? "#34d399" : "#8b5cf6"); // emerald-400 or violet-500
                }
                
                animPath.setAttribute("marker-end", isAcceptEdge && !conn.dashed ? "url(#arrow-accept)" : "url(#arrow)");"""

new_js_path = """                animPath.setAttribute("class", "edge-path");
                animPath.setAttribute("marker-end", "url(#arrow)");"""
content = content.replace(js_path_replace, new_js_path)

# 3. Update JS Particle Animation
js_particle_replace = """                // Streaming Particle Animation (only on solid paths)
                if (!conn.dashed) {
                    const particle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                    particle.setAttribute("r", "3.5");
                    particle.setAttribute("fill", isAcceptEdge ? "#10b981" : "#6366f1"); // emerald-500 or indigo-500
                    particle.style.filter = "url(#soft-glow)";
                    
                    const mpath = document.createElementNS("http://www.w3.org/2000/svg", "mpath");
                    mpath.setAttribute("href", `#${pathId}`);
                    
                    const animateMotion = document.createElementNS("http://www.w3.org/2000/svg", "animateMotion");
                    const duration = 4 + (Math.random() * 2);
                    animateMotion.setAttribute("dur", `${duration}s`);
                    animateMotion.setAttribute("repeatCount", "indefinite");
                    
                    animateMotion.appendChild(mpath);
                    particle.appendChild(animateMotion);
                    edgesCanvas.appendChild(particle);
                }"""

new_js_particle = """                // Streaming Particle Animation with Ripple
                const particle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                particle.setAttribute("r", "5");
                particle.setAttribute("class", "moving-particle");
                
                const mpath = document.createElementNS("http://www.w3.org/2000/svg", "mpath");
                mpath.setAttribute("href", `#${pathId}`);
                
                const animateMotion = document.createElementNS("http://www.w3.org/2000/svg", "animateMotion");
                const duration = 5 + (Math.random() * 3);
                animateMotion.setAttribute("dur", `${duration}s`);
                animateMotion.setAttribute("repeatCount", "indefinite");
                
                animateMotion.appendChild(mpath);
                particle.appendChild(animateMotion);
                edgesCanvas.appendChild(particle);"""
content = content.replace(js_particle_replace, new_js_particle)

# 4. Shrink automaton container
content = content.replace('min-h-[800px] pb-12 z-10 flex', 'min-h-[600px] pb-8 z-10 flex')
content = content.replace('<div id="graph-container" class="relative w-full min-h-[800px] overflow-hidden">', 
                          '<div id="graph-container" class="relative w-11/12 max-w-6xl mx-auto min-h-[550px] overflow-hidden">')

# 5. Shrink node sizes and add framing
content = content.replace('border-[1.5px]', 'border-[3px] bg-white/95 backdrop-blur-sm')
content = content.replace('w-20 h-20 md:w-24 md:h-24 group-hover:w-48 group-hover:h-48 md:group-hover:w-56 md:group-hover:h-56',
                          'w-16 h-16 md:w-20 md:h-20 group-hover:w-40 group-hover:h-40 md:group-hover:w-48 md:group-hover:h-48')

# Fix shadows for nodes for more framing
content = content.replace('shadow-[0_8px_20px_rgba(0,0,0,0.06)]', 'shadow-[0_6px_25px_rgba(99,102,241,0.25)]')
content = content.replace('shadow-[0_8px_20px_rgba(52,211,153,0.15)]', 'shadow-[0_6px_25px_rgba(52,211,153,0.35)]')

# 6. Merge Base64 back
if os.path.exists(b64_path):
    print("Found base64 image file, merging back into HTML...")
    with open(b64_path, "r", encoding="utf-8") as f:
        b64_str = f.read()
    content = content.replace("__BASE64_PLACEHOLDER__", b64_str)

with open(html_path, "w", encoding="utf-8") as f:
    f.write(content)

print("Successfully styled the automaton and merged the background image! Done.")
