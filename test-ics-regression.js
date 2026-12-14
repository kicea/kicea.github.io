// test-ics-regression.js
// Run AFTER migration to verify ICS unchanged (ignoring DTSTAMP which changes each run)

const fs = require('fs');
const crypto = require('crypto');
const { execSync } = require('child_process');

// Read file and remove DTSTAMP lines (which change on each generation)
function normalizeICS(file) {
    return fs.readFileSync(file, 'utf8')
        .split('\r\n')
        .filter(line => !line.startsWith('DTSTAMP:'))
        .join('\r\n');
}

function hash(content) {
    return crypto.createHash('sha256').update(content).digest('hex');
}

// Golden master files (captured before migration)
const GOLDEN_ISLAMIC = 'islamic-calendar.ics.golden';
const GOLDEN_KICEA = 'kicea-events.ics.golden';

console.log('=== ICS Regression Test ===\n');

// Check if golden files exist
if (!fs.existsSync(GOLDEN_ISLAMIC) || !fs.existsSync(GOLDEN_KICEA)) {
    console.log('Golden master files not found. Creating them first...');
    console.log('Run: node generate_ics.js');
    console.log('Then: copy islamic-calendar.ics islamic-calendar.ics.golden');
    console.log('      copy kicea-events.ics kicea-events.ics.golden');
    process.exit(1);
}

const goldenIslamic = hash(normalizeICS(GOLDEN_ISLAMIC));
const goldenKicea = hash(normalizeICS(GOLDEN_KICEA));

console.log('Regenerating ICS files...');
execSync('node generate_ics.js', { stdio: 'inherit', cwd: __dirname });

const currentIslamic = hash(normalizeICS('islamic-calendar.ics'));
const currentKicea = hash(normalizeICS('kicea-events.ics'));

console.log('\n--- Results (ignoring DTSTAMP) ---');
console.log('Islamic ICS:', currentIslamic === goldenIslamic ? '✅ IDENTICAL' : '❌ CHANGED');
console.log('KICEA ICS:', currentKicea === goldenKicea ? '✅ IDENTICAL' : '❌ CHANGED');

if (currentIslamic !== goldenIslamic || currentKicea !== goldenKicea) {
    console.error('\n❌ REGRESSION DETECTED');
    if (currentIslamic !== goldenIslamic) {
        console.error('  islamic-calendar.ics differs from golden master (excluding DTSTAMP)');
    }
    if (currentKicea !== goldenKicea) {
        console.error('  kicea-events.ics differs from golden master (excluding DTSTAMP)');
    }
    process.exit(1);
}

console.log('\n✅ All ICS outputs match golden master (excluding DTSTAMP timestamps).');