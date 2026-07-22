const { execSync } = require('child_process');
const fs = require('fs');

try {
    const result = execSync('git log --oneline -n 20', { encoding: 'utf-8' });
    fs.writeFileSync('git_log_output.txt', result);
    console.log('Log written to git_log_output.txt');
} catch (e) {
    console.error(e);
}
