const fs = require('fs');
const cp = require('child_process');
const path = require('path');

const dir = path.join(__dirname, 'simulations');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.js'));

let errors = [];

for (const file of files) {
    try {
        cp.execSync(`node -c "${path.join(dir, file)}"`, { stdio: 'pipe' });
    } catch (err) {
        errors.push(`File: ${file}\nError: ${err.stderr.toString()}`);
    }
}

if (errors.length > 0) {
    fs.writeFileSync('syntax_errors.txt', errors.join('\n\n'));
    console.log(`Found syntax errors in ${errors.length} files`);
} else {
    fs.writeFileSync('syntax_errors.txt', 'No syntax errors found.');
    console.log('No syntax errors found.');
}
