const fs = require('fs');
const path = require('path');

const dirPath = 'c:\\Users\\72671\\Desktop\\קורסי עבר\\מודלים חישוביים\\סיכום';
const mod1Path = path.join(dirPath, 'module_1_foundations.html');
const mod2Path = path.join(dirPath, 'module_2_automata.html');

let mod1 = fs.readFileSync(mod1Path, 'utf8');
const mod2 = fs.readFileSync(mod2Path, 'utf8');

const modalHtmlMatch = mod2.match(/<!-- Modal Background and Container for American Questions -->([\s\S]*?)<!-- Application Scripts -->/);
if (modalHtmlMatch) {
    const modalHtml = modalHtmlMatch[0];
    mod1 = mod1.replace(/<!-- Questions Modal -->[\s\S]*?<script>/, modalHtml + '\n    <script>');
}

const modalJsMatch = mod2.match(/(let currentSectionId = '';[\s\S]*?function prevQuestion\(\) \{[\s\S]*?\n        \})/);
if (modalJsMatch) {
    const modalJs = modalJsMatch[1];
    mod1 = mod1.replace(/\/\/ --- Modal Logic ---[\s\S]*?function closeModal\(\) \{[\s\S]*?\n        \}/, '// --- Modal Logic ---\n        ' + modalJs);
}

mod1 = mod1.replace(/onclick="openModal\('([^']+)',\s*'[^']+'\)"/g, 'onclick="openModal(\'$1\')"');

fs.writeFileSync(mod1Path, mod1, 'utf8');
console.log("Success");
