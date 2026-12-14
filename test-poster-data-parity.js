// test-poster-data-parity.js
// Verify posters render same events as calendar

const KiceaEvents = require('./events.js');

console.log('=== Poster Data Parity Test ===\n');

let passed = 0;
let failed = 0;

function assert(condition, message) {
    if (condition) {
        console.log(`✅ PASS: ${message}`);
        passed++;
    } else {
        console.error(`❌ FAIL: ${message}`);
        failed++;
    }
}

function assertEqual(actual, expected, message) {
    const equal = JSON.stringify(actual) === JSON.stringify(expected);
    if (equal) {
        console.log(`✅ PASS: ${message}`);
        passed++;
    } else {
        console.error(`❌ FAIL: ${message}`);
        console.error(`  Expected: ${JSON.stringify(expected)}`);
        console.error(`  Actual:   ${JSON.stringify(actual)}`);
        failed++;
    }
}

// Test 1: Data structures exist
console.log('\n--- Data Structures ---');
assert(KiceaEvents.monthDefs && KiceaEvents.monthDefs.length === 12, 'monthDefs has 12 months');
assert(KiceaEvents.yearStartDates && Object.keys(KiceaEvents.yearStartDates).length === 4, 'yearStartDates has 4 years');
assert(KiceaEvents.islamicMonths && KiceaEvents.islamicMonths.length === 48, 'islamicMonths has 48 entries (4 years × 12 months)');
assert(KiceaEvents.eventsByMonth && Object.keys(KiceaEvents.eventsByMonth).length === 12, 'eventsByMonth has 12 months');
assert(KiceaEvents.kiceaEvents && KiceaEvents.kiceaEvents.recurring && KiceaEvents.kiceaEvents.special, 'kiceaEvents has recurring and special');
assert(KiceaEvents.kiceaAnnualByMonth && Object.keys(KiceaEvents.kiceaAnnualByMonth).length === 4, 'kiceaAnnualByMonth has 4 months');
assert(KiceaEvents.kiceaHussainCommemoration, 'kiceaHussainCommemoration exists');

// Test 2: Helper functions exist
console.log('\n--- Helper Functions ---');
const helpers = ['pad', 'parseUTC', 'addDays', 'dateStr', 'fmtDate', 'fmtDateMonthFirst', 'fmtDateFull', 'fmtDateWithYear', 'firstWeekdayOnOrAfter', 'getWeekdayShort', 'groupConsecutiveEvents', 'getKiceaAnnualEvent', 'getKiceaSpecial', 'getMonthData', 'getAllEventsForMonth', 'getAvailableYears', 'getMonthName', 'getMonthLabel', 'findCurrentMonthIndex'];
helpers.forEach(h => {
    assert(typeof KiceaEvents[h] === 'function', `Helper ${h} is a function`);
});

// Test 3: Compare with calendar.html expected data (key samples)
console.log('\n--- Data Content Verification ---');

// Sample: Muharram events
const muharramEvents = KiceaEvents.eventsByMonth['Muharram'];
assert(muharramEvents[1]?.label === 'Beginning of the Hijri Year', 'Muharram 1: Beginning of Hijri Year');
assert(muharramEvents[10]?.label === 'Ashura', 'Muharram 10: Ashura');
assert(muharramEvents[10]?.type === 'commemoration', 'Muharram 10 type: commemoration');

// Sample: Ramadan Jumu'ah al-Wida logic
const ramadanData = KiceaEvents.getMonthData(1448, 9); // Ramadan is month 9
assert(ramadanData && ramadanData.special, 'Ramadan month data exists');
const hasJumuah = Object.values(ramadanData.special).some(e => e.label.includes('Jumu\'ah al-Wida'));
assert(hasJumuah, 'Ramadan has Jumu\'ah al-Wida');

// Sample: KICEA annual events - Ashra e Muharram
const muharramAnnual = KiceaEvents.kiceaAnnualByMonth['Muharram'];
assert(muharramAnnual[1]?.label === 'Ashra e Muharram: Martyrdom of Imam Hussain (as) and his companions', 'Ashra e Muharram day 1');
assert(muharramAnnual[10]?.label === 'Ashra e Muharram: Martyrdom of Imam Hussain (as) and his companions', 'Ashra e Muharram day 10');

// Sample: KICEA recurring - Dua e Kumayl
assert(KiceaEvents.kiceaEvents.recurring[0]?.label === 'Dua e Kumayl', 'Dua e Kumayl recurring event');
assert(KiceaEvents.kiceaEvents.recurring[0]?.weekday === 4, 'Dua e Kumayl on Thursday (weekday 4)');
assert(KiceaEvents.kiceaEvents.recurring[0]?.exceptions && KiceaEvents.kiceaEvents.recurring[0].exceptions.length === 10, 'Dua e Kumayl has 10 exceptions');

// Test 4: getAllEventsForMonth returns correct structure
console.log('\n--- getAllEventsForMonth Structure ---');
const result = KiceaEvents.getAllEventsForMonth(1448, 7); // Rajab
assert(result && result.events && Array.isArray(result.events), 'Returns events array');
assert(result.month && result.month.year === 1448, 'Month year is 1448');
assert(result.month && result.month.num === 7, 'Month num is 7');
assert(result.range && typeof result.range === 'string', 'Range is string');
assert(result.start && result.end, 'Start and end dates exist');

result.events.forEach(e => {
    assert(e.date instanceof Date, 'Event has Date object');
    assert(typeof e.day === 'number', 'Event has day number');
    assert(typeof e.label === 'string', 'Event has label string');
    assert(typeof e.type === 'string', 'Event has type string');
    assert(typeof e.source === 'string', 'Event has source string');
});

// Test 5: Events are chronologically sorted
console.log('\n--- Chronological Sorting ---');
for (let month = 1; month <= 12; month++) {
    const data = KiceaEvents.getAllEventsForMonth(1448, month);
    let sorted = true;
    for (let i = 0; i < data.events.length - 1; i++) {
        if (data.events[i].date > data.events[i + 1].date) {
            sorted = false;
            break;
        }
    }
    assert(sorted, `Month ${month} events are chronologically sorted`);
}

// Test 6: All event sources present
console.log('\n--- Event Sources ---');
const allSources = new Set();
for (let month = 1; month <= 12; month++) {
    const data = KiceaEvents.getAllEventsForMonth(1448, month);
    data.events.forEach(e => allSources.add(e.source));
}
assert(allSources.has('islamic'), 'Has islamic events');
assert(allSources.has('kicea-annual'), 'Has kicea-annual events');
assert(allSources.has('kicea-special'), 'Has kicea-special events');
assert(allSources.has('kicea-recurring'), 'Has kicea-recurring events');

// Test 7: Recurring event exceptions work
console.log('\n--- Recurring Event Exceptions ---');
const oct29 = KiceaEvents.parseUTC('2026-10-29');
const rajabEvents = KiceaEvents.getAllEventsForMonth(1448, 7);
const kumaylOnOct29 = rajabEvents.events.some(e => e.label === 'Dua e Kumayl' && e.date.getTime() === oct29.getTime());
assert(!kumaylOnOct29, 'Dua e Kumayl exception on 2026-10-29 respected');

// Test 8: Future year 1449 works
console.log('\n--- Future Year 1449 ---');
for (let month = 1; month <= 12; month++) {
    const data = KiceaEvents.getAllEventsForMonth(1449, month);
    assert(data.month && data.month.year === 1449, `1449 Month ${month} year correct`);
}
const muharram1449 = KiceaEvents.getAllEventsForMonth(1449, 1);
const ashra1449 = muharram1449.events.find(e => e.source === 'kicea-annual' && e.isGrouped && e.label.includes('Ashra e Muharram'));
assert(ashra1449 && ashra1449.groupCount === 10, `1449 Muharram has Ashra commemoration (${ashra1449?.groupCount || 0} days)`);

// Test 9: Grouping consecutive events
console.log('\n--- Event Grouping ---');
const muharram1448 = KiceaEvents.getAllEventsForMonth(1448, 1);
const groupedAshra = muharram1448.events.filter(e => e.isGrouped && e.label.includes('Ashra e Muharram'));
assert(groupedAshra.length === 1, 'Ashra e Muharram grouped into single event');
if (groupedAshra.length === 1) {
    assert(groupedAshra[0].groupCount === 10, 'Ashra group has 10 days');
}

// Test 10: findCurrentMonthIndex
console.log('\n--- findCurrentMonthIndex ---');
const currentIdx = KiceaEvents.findCurrentMonthIndex();
assert(typeof currentIdx === 'number' && currentIdx >= 0 && currentIdx < 48, 'findCurrentMonthIndex returns valid index');

// Summary
console.log(`\n=== Test Summary ===`);
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);
console.log(`Total:  ${passed + failed}`);

if (failed === 0) {
    console.log('\n✅ All tests passed!');
    process.exit(0);
} else {
    console.log('\n❌ Some tests failed.');
    process.exit(1);
}