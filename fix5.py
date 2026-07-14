import os
import re

html_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "סיכום", "index.html")
b64_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bg_base64.txt")

print("Reading HTML file...")
with open(html_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Restore and Fix CSS
css_pattern = r'/\* Custom subtle scrollbar \*/.*?(?=</style>)'
new_css = """/* Custom subtle scrollbar */
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { 
            background: rgba(15, 23, 42, 0.1); 
            border-radius: 10px; 
        }
        ::-webkit-scrollbar-thumb:hover { background: rgba(15, 23, 42, 0.2); }

        body::before {
            content: "";
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-image: url('data:image/png;base64,__BASE64_PLACEHOLDER__');
            background-size: cover;
            background-position: center top;
            background-repeat: no-repeat;
            opacity: 0.22;
            z-index: -1;
            pointer-events: none;
        }

        /* Flowing Rainbow SVG Line Styles */
        @keyframes flow-rainbow {
            0% { filter: hue-rotate(0deg); }
            100% { filter: hue-rotate(360deg); }
        }
        .edge-path {
            stroke-width: 6.5;
            fill: none;
            animation: flow-rainbow 12s linear infinite;
        }
        .edge-path-bg {
            stroke: rgba(255, 255, 255, 0.3);
            stroke-width: 14;
            fill: none;
        }
        .flowing-border {
            animation: flow-rainbow 12s linear infinite;
        }"""
content = re.sub(css_pattern, new_css + '\n    ', content, flags=re.DOTALL)


# 2. Fix JS Path Drawing (Pastel colors)
js_path_pattern = r'animPath\.setAttribute\("class", "edge-path"\);.*?animPath\.setAttribute\("marker-end", "url\(#arrow\)"\);'
new_js_path = """animPath.setAttribute("class", "edge-path");
                const pastelColors = ['#fde68a', '#bbf7d0', '#99f6e4', '#bae6fd', '#c7d2fe', '#e9d5ff', '#fbcfe8', '#fecdd3', '#a7f3d0'];
                animPath.setAttribute("stroke", pastelColors[index % pastelColors.length]);
                animPath.setAttribute("marker-end", "url(#arrow)");"""
content = re.sub(js_path_pattern, new_js_path, content, flags=re.DOTALL)


# 3. Fix JS Particle Drawing (smaller dot inside path)
js_particle_pattern = r'// Streaming Particle Animation \(Yellow Light Dot\).*?edgesCanvas\.appendChild\(particle\);'
new_js_particle = """// Streaming Particle Animation (Yellow Light Dot, strictly inside path)
                const particle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                particle.setAttribute("r", "1.5");
                particle.setAttribute("fill", "#fef08a");
                particle.style.filter = "drop-shadow(0 0 3px #fef08a)";
                
                // Add ripple/pulse effect directly to the radius to prevent CSS transform bugs
                const animateR = document.createElementNS("http://www.w3.org/2000/svg", "animate");
                animateR.setAttribute("attributeName", "r");
                animateR.setAttribute("values", "1.5; 3; 1.5");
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


# 4. Fix JS Node Drawing (Matching pastel colors & animations)
node_pattern = r'let circleHTML = `.*?onclick="openDrawer\(\'\$\{node\.id\}\'\)">'
new_node = """const pastelColors = ['#fde68a', '#bbf7d0', '#99f6e4', '#bae6fd', '#c7d2fe', '#e9d5ff', '#fbcfe8', '#fecdd3', '#a7f3d0'];
                const nodeColor = pastelColors[index % pastelColors.length];
                let circleHTML = `
                    <div class="relative flex items-center justify-center rounded-full bg-white/95 backdrop-blur-sm transition-all duration-500
                                w-16 h-16 md:w-20 md:h-20 group-hover:w-40 group-hover:h-40 md:group-hover:w-48 md:group-hover:h-48
                                shadow-[0_6px_25px_rgba(0,0,0,0.1)] group-hover:shadow-[0_15px_40px_rgba(0,0,0,0.2)]
                                overflow-hidden z-10" onclick="openDrawer('${node.id}')">
                        
                        <!-- Flowing animated border exactly matching the connecting lines -->
                        <div class="absolute inset-0 rounded-full border-[3.5px] pointer-events-none flowing-border z-50" style="border-color: ${nodeColor};"></div>"""
content = re.sub(node_pattern, new_node, content, flags=re.DOTALL)


# 5. Re-inject base64 image
if os.path.exists(b64_path):
    print("Found base64 image file, merging back into HTML...")
    with open(b64_path, "r", encoding="utf-8") as f:
        b64_str = f.read()
    content = content.replace("__BASE64_PLACEHOLDER__", b64_str)
else:
    print("WARNING: Could not find bg_base64.txt!")

with open(html_path, "w", encoding="utf-8") as f:
    f.write(content)

print("Done! Background restored, paths thickened, particles contained, colors softened, and circles flow too!")
