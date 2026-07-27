const fs = require('fs');
const lines = fs.readFileSync('c:\\Users\\72671\\Desktop\\קורסי עבר\\מודלים חישוביים\\module_4_turing.html', 'utf8').split('\n');
let out = '';
lines.forEach((l, i) => {
    if (l.includes('<button') || l.includes('הקודם') || l.includes('הבא')) {
        out += `${i+1}: ${l.trim()}\n`;
    }
});
fs.writeFileSync('c:\\Users\\72671\\Desktop\\קורסי עבר\\מודלים חישוביים\\search_results.txt', out);
