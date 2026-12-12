// =================================================================
// KICEA Poster System — Data Tests
// Run with: node test-data.js (if Node available) or in browser console
// =================================================================

// Simplified test runner that works in both Node and browser
(function() {
    'use strict';

    // Test counters
    let passed = 0;
    let failed = 0;
    const results = [];

    function assert(condition, message) {
        if (condition) {
            passed++;
            results.push({ pass: true, message });
            console.log(`✓ ${message}`);
        } else {
            failed++;
            results.push({ pass: false, message });
            console.error(`✗ ${message}`);
        }
    }

    function assertEqual(actual, expected, message) {
        const pass = JSON.stringify(actual) === JSON.stringify(expected);
        if (pass) {
            passed++;
            results.push({ pass: true, message });
            console.log(`✓ ${message}`);
        } else {
            failed++;
            results.push({ pass: false, message });
            console.error(`✗ ${message}`);
            console.error(`  Expected: ${JSON.stringify(expected)}`);
            console.error(`  Actual:   ${JSON.stringify(actual)}`);
        }
    }

    function assertDeepEqual(actual, expected, message) {
        const pass = JSON.stringify(actual) === JSON.stringify(expected);
        if (pass) {
            passed++;
            results.push({ pass: true, message });
            console.log(`✓ ${message}`);
        } else {
            failed++;
            results.push({ pass: false, message });
            console.error(`✗ ${message}`);
            console.error(`  Expected: ${JSON.stringify(expected, null, 2)}`);
            console.error(`  Actual:   ${JSON.stringify(actual, null, 2)}`);
        }
    }

    // Load the data module (in browser, it's already loaded via events.js)
    // For Node, we'd need to evaluate it - but we'll run tests in browser context
    // This test file is designed to be loaded after events.js in a browser

    function runTests() {
        console.log('=== KICEA Poster Data Tests ===\n');

        // Check if KiceaPosterData is available
        if (!window.KiceaPosterData) {
            console.error('KiceaPosterData not found. Load events.js first.');
            return;
        }

        const D = window.KiceaPosterData;

        // ---- Test 1: Available years ----
        console.log('--- Available Years ---');
        const years = D.getAvailableYears();
        assertEqual(years, [1448, 1449, 1450, 1451], 'getAvailableYears returns correct years');

        // ---- Test 2: Month names ----
        console.log('\n--- Month Names ---');
        for (let i = 1; i <= 12; i++) {
            const name = D.getMonthName(i);
            const label = D.getMonthLabel(i);
            assert(name.length > 0, `Month ${i} has name: ${name}`);
            assert(label.length > 0, `Month ${i} has label: ${label}`);
        }

        // ---- Test 3: Valid month data for 1448 ----
        console.log('\n--- Month Data (1448) ---');
        for (let month = 1; month <= 12; month++) {
            const data = D.getMonthData(1448, month);
            assert(data !== null, `Month ${month} data exists`);
            if (data) {
                assert(data.month.year === 1448, `Month ${month} year is 1448`);
                assert(data.month.num === month, `Month ${month} num is ${month}`);
                assert(data.length >= 29 && data.length <= 30, `Month ${month} length is ${data.length} days`);
                assert(data.start instanceof Date, `Month ${month} start is Date`);
                assert(data.end instanceof Date, `Month ${month} end is Date`);
            }
        }

        // ---- Test 4: Invalid year/month handling ----
        console.log('\n--- Invalid Input Handling ---');
        assert(D.getMonthData(9999, 1) === null, 'Invalid year returns null');
        assert(D.getMonthData(1448, 13) === null, 'Invalid month returns null');
        assert(D.getMonthData(1448, 0) === null, 'Month 0 returns null');

        // ---- Test 5: Events for Rajab 1448 (month 7) ----
        console.log('\n--- Events for Rajab 1448 (month 7) ---');
        const rajab = D.getAllEventsForMonth(1448, 7);
        assert(rajab.month !== null, 'Rajab month data exists');
        assert(rajab.events.length > 0, `Rajab has ${rajab.events.length} events`);
        assert(rajab.range.includes('2026') || rajab.range.includes('2027'), `Range includes correct year: ${rajab.range}`);

        // Check specific known events in Rajab
        const eventLabels = rajab.events.map(e => e.label);
        assert(eventLabels.some(l => l.includes('Imam Muhammad Baqir')), 'Has Birth of Imam Muhammad Baqir');
        assert(eventLabels.some(l => l.includes('Imam Ali Naqi')), 'Has Imam Ali Naqi events');
        assert(eventLabels.some(l => l.includes('Eid e Mab')), 'Has Eid e Mab\'ath');
        assert(eventLabels.some(l => l.includes('Dua e Kumayl')), 'Has Dua e Kumayl recurring');

        // ---- Test 6: Events for Muharram 1448 (month 1) ----
        console.log('\n--- Events for Muharram 1448 (month 1) ---');
        const muharram = D.getAllEventsForMonth(1448, 1);
        assert(muharram.events.length > 0, `Muharram has ${muharram.events.length} events`);
        const muhLabels = muharram.events.map(e => e.label);
        assert(muhLabels.some(l => l.includes('Ashura')), 'Has Ashura');
        assert(muhLabels.some(l => l.includes('Ashra e Muharram')), 'Has Ashra e Muharram (KICEA annual)');

        // ---- Test 7: Events for Ramadan 1448 (month 9) ----
        console.log('\n--- Events for Ramadan 1448 (month 9) ---');
        const ramadan = D.getAllEventsForMonth(1448, 9);
        assert(ramadan.events.length > 0, `Ramadan has ${ramadan.events.length} events`);
        const ramLabels = ramadan.events.map(e => e.label);
        assert(ramLabels.some(l => l.includes('Jumu') || l.includes('Wida')), 'Has Jumu\'ah al-Wida');
        assert(ramLabels.some(l => l.includes('Laylatul Qadr')), 'Has Laylatul Qadr events');
        assert(ramLabels.some(l => l.includes('Dua e Kumayl')), 'Has Dua e Kumayl recurring');

        // ---- Test 8: Chronological sorting ----
        console.log('\n--- Chronological Sorting ---');
        for (let month = 1; month <= 12; month++) {
            const data = D.getAllEventsForMonth(1448, month);
            let sorted = true;
            for (let i = 1; i < data.events.length; i++) {
                if (data.events[i].date < data.events[i-1].date) {
                    sorted = false;
                    break;
                }
            }
            assert(sorted, `Month ${month} events are chronologically sorted`);
        }

        // ---- Test 9: Event sources ----
        console.log('\n--- Event Sources ---');
        const allSources = new Set();
        for (let month = 1; month <= 12; month++) {
            const data = D.getAllEventsForMonth(1448, month);
            data.events.forEach(e => allSources.add(e.source));
        }
        assert(allSources.has('islamic'), 'Has islamic events');
        assert(allSources.has('kicea-annual'), 'Has kicea-annual events');
        assert(allSources.has('kicea-special'), 'Has kicea-special events');
        assert(allSources.has('kicea-recurring'), 'Has kicea-recurring events');

        // ---- Test 10: Recurring event exceptions ----
        console.log('\n--- Recurring Event Exceptions ---');
        // Check that exceptions are respected (Oct 29, Nov 12, etc. are in exceptions list)
        const oct29 = new Date('2026-10-29');
        const rajabEvents = D.getAllEventsForMonth(1448, 7);
        const oct29Events = rajabEvents.events.filter(e => e.date.getTime() === oct29.getTime());
        const kumaylOnOct29 = oct29Events.find(e => e.label === 'Dua e Kumayl');
        assert(kumaylOnOct29 === undefined, 'Dua e Kumayl exception on 2026-10-29 respected');

        // ---- Test 11: Future year (1449) ----
        console.log('\n--- Future Year 1449 ---');
        for (let month = 1; month <= 12; month++) {
            const data = D.getAllEventsForMonth(1449, month);
            assert(data.month !== null, `1449 Month ${month} exists`);
            assert(data.month.year === 1449, `1449 Month ${month} year correct`);
            // Annual events should still appear
            const annualEvents = data.events.filter(e => e.source === 'kicea-annual');
            if (month === 1) { // Muharram
                assert(annualEvents.length >= 10, `1449 Muharram has Ashra commemoration (${annualEvents.length} days)`);
            }
        }

        // ---- Test 12: Event structure ----
        console.log('\n--- Event Structure ---');
        const sample = D.getAllEventsForMonth(1448, 7).events[0];
        assert(sample.hasOwnProperty('date'), 'Event has date');
        assert(sample.hasOwnProperty('day'), 'Event has day');
        assert(sample.hasOwnProperty('label'), 'Event has label');
        assert(sample.hasOwnProperty('type'), 'Event has type');
        assert(sample.hasOwnProperty('source'), 'Event has source');
        assert(sample.date instanceof Date, 'Event date is Date object');
        assert(typeof sample.day === 'number', 'Event day is number');
        assert(typeof sample.label === 'string', 'Event label is string');
        assert(typeof sample.type === 'string', 'Event type is string');
        assert(typeof sample.source === 'string', 'Event source is string');

        // ---- Summary ----
        console.log('\n=== Test Summary ===');
        console.log(`Passed: ${passed}`);
        console.log(`Failed: ${failed}`);
        console.log(`Total:  ${passed + failed}`);

        if (failed === 0) {
            console.log('\n✓ All tests passed!');
        } else {
            console.log('\n✗ Some tests failed.');
        }

        return { passed, failed, results };
    }

    // Run tests when loaded in browser
    if (typeof window !== 'undefined') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', runTests);
        } else {
            runTests();
        }
    } else {
        // Node.js - would need events.js evaluated first
        console.log('Run in browser context after loading events.js');
    }

    // Expose for manual run
    window.runPosterTests = runTests;
})();