import os
import re

html_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "סיכום", "index.html")

print("Reading HTML file...")
with open(html_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Add missing CSS for edge labels and node container
css_pattern = r'</style>'
new_css = """
        .edge-label {
            font-family: 'Heebo', sans-serif;
            font-size: 14px;
            font-weight: 700;
            fill: #475569;
            text-anchor: middle;
            dominant-baseline: central;
        }
        
        .node-container { transition: z-index 0s; z-index: 10; }
        .node-container:hover { z-index: 50; transition-delay: 0s; }
    </style>"""
content = content.replace("</style>", new_css)

# 2. Remove the hover instruction pill
pill_pattern = r'<!-- Soft Instructions -->.*?</div>'
content = re.sub(pill_pattern, '', content, flags=re.DOTALL)

# 3. Add Bounding Box Frame
bbox_injection_point = r'// 1\. Draw SVG Connections'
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
content = re.sub(bbox_injection_point, bbox_code, content)

# 4. Fix Label Pill Drawing
label_pattern = r'// Label background pill - White with soft border.*?labelGroup\.appendChild\(labelText\);'
new_label_code = """// Label background pill - Dynamic width and centered font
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
content = re.sub(label_pattern, new_label_code, content, flags=re.DOTALL)

with open(html_path, "w", encoding="utf-8") as f:
    f.write(content)

print("Done! Added bounding box, fixed labels, and removed instructions pill.")
