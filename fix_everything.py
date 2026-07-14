import os
import re

html_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "סיכום", "index.html")

with open(html_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Replace the CSS (Revert path-color-change to flow-rainbow)
old_css_regex = r'/\* Flowing SVG Line Styles with Color Animations \*/.*?/\* Drawer transition \*/'
new_css = """/* Flowing Rainbow SVG Line Styles */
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
        }

        .edge-label {
            font-family: 'Heebo', sans-serif;
            font-size: 14px;
            font-weight: 700;
            fill: #475569;
            text-anchor: middle;
            dominant-baseline: central;
        }

        /* Node Hover Z-Index Fix */
        .node-container { transition: z-index 0s; z-index: 10; }
        .node-container:hover { z-index: 50; transition-delay: 0s; }

        /* Drawer transition */"""
if "@keyframes path-color-change" in content:
    content = re.sub(old_css_regex, new_css, content, flags=re.DOTALL)


# 2. Add bboxPathData (The elliptical frame)
bbox_pattern = r'// 1\. Draw SVG Connections'
bbox_code = """// --- Bounding Box Frame ---
            const rx = 60, ry = 60;
            const w = width * 0.96;
            const h = height * 0.90;
            const bx = width * 0.02;
            const by = height * 0.05;
            
            const bboxPathData = `M ${bx+rx} ${by} H ${bx+w-rx} A ${rx} ${ry} 0 0 1 ${bx+w} ${by+ry} V ${by+h-ry} A ${rx} ${ry} 0 0 1 ${bx+w-rx} ${by+h} H ${bx+rx} A ${rx} ${ry} 0 0 1 ${bx} ${by+h-ry} V ${by+ry} A ${rx} ${ry} 0 0 1 ${bx+rx} ${by} Z`;
            
            const bboxPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
            bboxPath.setAttribute("d", bboxPathData);
            bboxPath.setAttribute("id", "bbox-path");
            bboxPath.setAttribute("class", "edge-path");
            bboxPath.setAttribute("stroke", "#c7d2fe"); // base pastel color
            edgesCanvas.appendChild(bboxPath);
            
            const bboxParticle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            bboxParticle.setAttribute("r", "1.5");
            bboxParticle.setAttribute("fill", "#fef08a");
            bboxParticle.style.filter = "drop-shadow(0 0 3px #fef08a)";
            
            const animateRBox = document.createElementNS("http://www.w3.org/2000/svg", "animate");
            animateRBox.setAttribute("attributeName", "r");
            animateRBox.setAttribute("values", "1.5; 3; 1.5");
            animateRBox.setAttribute("dur", "1.5s");
            animateRBox.setAttribute("repeatCount", "indefinite");
            bboxParticle.appendChild(animateRBox);
            
            const mpathBox = document.createElementNS("http://www.w3.org/2000/svg", "mpath");
            mpathBox.setAttribute("href", "#bbox-path");
            
            const animateMotionBox = document.createElementNS("http://www.w3.org/2000/svg", "animateMotion");
            animateMotionBox.setAttribute("dur", "20s");
            animateMotionBox.setAttribute("repeatCount", "indefinite");
            animateMotionBox.appendChild(mpathBox);
            
            bboxParticle.appendChild(animateMotionBox);
            edgesCanvas.appendChild(bboxParticle);
            
            // 1. Draw SVG Connections"""
if "bboxPathData" not in content:
    content = re.sub(bbox_pattern, bbox_code, content)


# 3. Path Generation (Pastel colors)
path_gen_regex = r'animPath\.setAttribute\("class", "edge-path"\);.*?// Removed arrows to avoid scaling issues'
path_gen_new = """animPath.setAttribute("class", "edge-path");
                const pastelColors = ['#fde68a', '#bbf7d0', '#99f6e4', '#bae6fd', '#c7d2fe', '#e9d5ff', '#fbcfe8', '#fecdd3', '#a7f3d0'];
                animPath.setAttribute("stroke", conn.color || pastelColors[index % pastelColors.length]);
                // Removed arrows to avoid scaling issues"""
if "pastelColors" not in content.split('// 1. Draw SVG Connections')[-1].split('edgesCanvas.appendChild(animPath)')[0]:
    content = re.sub(path_gen_regex, path_gen_new, content, flags=re.DOTALL)


# 4. Label Pill Width
label_gen_regex = r'// Label background pill - White with soft border.*?labelGroup\.appendChild\(labelText\);'
label_gen_new = """// Label background pill - Dynamic width and centered font
                const textLen = conn.label.length;
                const pillWidth = Math.max(44, textLen * 9 + 20);
                const pillHeight = 26;
                const labelBg = document.createElementNS("http://www.w3.org/2000/svg", "rect");
                labelBg.setAttribute("x", tx - pillWidth / 2);
                labelBg.setAttribute("y", ty - pillHeight / 2);
                labelBg.setAttribute("width", pillWidth);
                labelBg.setAttribute("height", pillHeight);
                labelBg.setAttribute("rx", "13");
                labelBg.setAttribute("fill", "#ffffff");
                labelBg.setAttribute("stroke", "#e2e8f0"); // slate-200
                labelBg.setAttribute("stroke-width", "1.5");
                labelGroup.appendChild(labelBg);

                const labelText = document.createElementNS("http://www.w3.org/2000/svg", "text");
                labelText.setAttribute("x", tx);
                labelText.setAttribute("y", ty + 1.5);
                labelText.setAttribute("class", "edge-label");
                if (isAcceptEdge) labelText.setAttribute("fill", "#059669"); // emerald-600
                labelText.textContent = conn.label;
                labelGroup.appendChild(labelText);"""
if "textLen * 9 + 20" not in content:
    content = re.sub(label_gen_regex, label_gen_new, content, flags=re.DOTALL)


# 5. Particle Animation (Yellow pulsing dot)
particle_gen_regex = r'// Streaming Particle Animation with Ripple.*?edgesCanvas\.appendChild\(particle\);'
particle_gen_new = """// Streaming Particle Animation (Yellow Light Dot, strictly inside path)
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
if "Yellow Light Dot" not in content:
    content = re.sub(particle_gen_regex, particle_gen_new, content, flags=re.DOTALL)


# 6. Node HTML (flowing-border and pastel colors)
node_gen_regex = r'let circleHTML = `.*?overflow-hidden z-10" onclick="openDrawer\(\'\$\{node\.id\}\'\)">'
node_gen_new = """const pastelColors = ['#fde68a', '#bbf7d0', '#99f6e4', '#bae6fd', '#c7d2fe', '#e9d5ff', '#fbcfe8', '#fecdd3', '#a7f3d0'];
                const nodeColor = node.color || pastelColors[index % pastelColors.length];
                let circleHTML = `
                    <div class="relative flex items-center justify-center rounded-full bg-white/95 backdrop-blur-sm transition-all duration-500
                                w-16 h-16 md:w-20 md:h-20 group-hover:w-40 group-hover:h-40 md:group-hover:w-48 md:group-hover:h-48
                                shadow-[0_6px_25px_rgba(0,0,0,0.1)] group-hover:shadow-[0_15px_40px_rgba(0,0,0,0.2)]
                                overflow-hidden z-10" onclick="window.location.href='${node.url}'">
                        
                        <!-- Flowing animated border exactly matching the connecting lines -->
                        <div class="absolute inset-0 rounded-full border-[3.5px] pointer-events-none flowing-border z-50" style="border-color: ${nodeColor}; ${node.color ? 'animation: none;' : ''}"></div>"""
if "flowing-border" not in content:
    content = re.sub(node_gen_regex, node_gen_new, content, flags=re.DOTALL)


# 7. Add float animations to nodes
float_css = """
        @keyframes float-slow {
            0%, 100% { transform: translateY(0) translateX(0); }
            50% { transform: translateY(-8px) translateX(4px); }
        }
        @keyframes float-medium {
            0%, 100% { transform: translateY(0) translateX(0); }
            50% { transform: translateY(-12px) translateX(-6px); }
        }
        @keyframes float-fast {
            0%, 100% { transform: translateY(0) translateX(0); }
            50% { transform: translateY(-16px) translateX(8px); }
        }
        .float-slow { animation: float-slow 8s ease-in-out infinite; }
        .float-medium { animation: float-medium 6s ease-in-out infinite; }
        .float-fast { animation: float-fast 4s ease-in-out infinite; }
"""
if "float-slow" not in content:
    content = content.replace("/* Drawer transition */", float_css + "\n        /* Drawer transition */")

node_container_regex = r'nodeEl\.className = "node-container absolute flex flex-col items-center justify-center outline-none group cursor-pointer";'
node_container_new = """const floatClasses = ['float-slow', 'float-medium', 'float-fast'];
                const floatClass = floatClasses[index % floatClasses.length];
                nodeEl.className = `node-container absolute flex flex-col items-center justify-center outline-none group cursor-pointer ${floatClass}`;"""
if "floatClasses" not in content:
    content = re.sub(node_container_regex, node_container_new, content)


with open(html_path, "w", encoding="utf-8") as f:
    f.write(content)

print("All missing pieces from initial styling restored successfully!")
