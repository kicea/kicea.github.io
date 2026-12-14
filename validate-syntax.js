// validate-syntax.js
// Simple syntax validation for all JS files

const fs = require('fs');
const { execSync } = require('child_process');

const files = [
    'events.js',
    'generate_ics.js',
    'test-ics-regression.js',
    'test-poster-data-parity.js',
    'posters/poster.js',
    'posters/test-data.js',
];

console.log('=== JavaScript Syntax Validation ===\n');

let allPassed = true;

for (const file of files) {
    try {
        execSync(`node --check "${file}"`, { stdio: 'pipe', cwd: __dirname });
        console.log(`✅ ${file}`);
    } catch (err) {
        console.error(`❌ ${file}`);
        console.error(err.stdout?.toString() || err.message);
        allPassed = false;
    }
}

console.log('\n' + (allPassed ? '✅ All files passed syntax check!' : '❌ Some files have syntax errors!'));
process.exit(allPassed ? 0 : 1);