import os
import re

html_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "סיכום", "index.html")

print("Reading HTML file...")
with open(html_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Fix CSS
css_pattern = r'/\* Flowing SVG Line Styles with Color Animations \*/.*?(?=</style>)'
new_css = """/* Flowing Rainbow SVG Line Styles */
        @keyframes flow-rainbow {
            0% { filter: hue-rotate(0deg); }
            100% { filter: hue-rotate(360deg); }
        }
        .edge-path {
            stroke-width: 3.5;
            fill: none;
            animation: flow-rainbow 10s linear infinite;
        }
        .edge-path-bg {
            stroke: rgba(255, 255, 255, 0.2);
            stroke-width: 12;
            fill: none;
        }"""
content = re.sub(css_pattern, new_css + '\n    ', content, flags=re.DOTALL)

# 2. Fix JS path coloring
js_path_pattern = r'animPath\.setAttribute\("class", "edge-path"\);\s*animPath\.setAttribute\("marker-end", "url\(#arrow\)"\);'
new_js_path = """animPath.setAttribute("class", "edge-path");
                const rainbowColors = ['#f43f5e', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#3b82f6', '#6366f1', '#a855f7', '#ec4899'];
                animPath.setAttribute("stroke", rainbowColors[index % rainbowColors.length]);
                animPath.setAttribute("marker-end", "url(#arrow)");"""
content = re.sub(js_path_pattern, new_js_path, content)

# 3. Fix JS Particle
js_particle_pattern = r'// Streaming Particle Animation with Ripple.*?edgesCanvas\.appendChild\(particle\);'
new_js_particle = """// Streaming Particle Animation (Yellow Light Dot)
                const particle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                particle.setAttribute("r", "4");
                particle.setAttribute("fill", "#fef08a");
                particle.style.filter = "drop-shadow(0 0 5px #eab308)";
                
                // Add ripple/pulse effect directly to the radius to prevent CSS transform bugs (floating in air)
                const animateR = document.createElementNS("http://www.w3.org/2000/svg", "animate");
                animateR.setAttribute("attributeName", "r");
                animateR.setAttribute("values", "4; 7; 4");
                animateR.setAttribute("dur", "1.5s");
                animateR.setAttribute("repeatCount", "indefinite");
                particle.appendChild(animateR);
                
                const mpath = document.createElementNS("http://www.w3.org/2000/svg", "mpath");
                mpath.setAttribute("href", `#${pathId}`);
                
                const animateMotion = document.createElementNS("http://www.w3.org/2000/svg", "animateMotion");
                const duration = 5 + (Math.random() * 3);
                animateMotion.setAttribute("dur", `${duration}s`);
                animateMotion.setAttribute("repeatCount", "indefinite");
                
                animateMotion.appendChild(mpath);
                particle.appendChild(animateMotion);
                edgesCanvas.appendChild(particle);"""
content = re.sub(js_particle_pattern, new_js_particle, content, flags=re.DOTALL)

with open(html_path, "w", encoding="utf-8") as f:
    f.write(content)

print("Done! Fixed the floating particles and added the rainbow gradient flow.")
