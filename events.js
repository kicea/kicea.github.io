// =================================================================
// KICEA Events — Single Source of Truth
// UMD module: works as <script src="/events.js"> (browser) AND require('./events.js') (Node)
// =================================================================

(function(root, factory) {
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = factory();
    } else {
        root.KiceaEvents = factory();
    }
})(typeof self !== 'undefined' ? self : this, function() {
    'use strict';

    // ---- Month name/label definitions (cycle every Hijri year) ----
    const monthDefs = [
        { name: "Muharram", label: "Muharram" },
        { name: "Safar", label: "Safar" },
        { name: "Rabi' al-Awwal", label: "Rabiul Awwal" },
        { name: "Rabi' al-Thani", label: "Rabiussani" },
        { name: "Jumada al-Awwal", label: "Jamadiul Awwal" },
        { name: "Jumada al-Thani", label: "Jamadius Sani" },
        { name: "Rajab", label: "Rajab" },
        { name: "Sha'ban", label: "Shaban" },
        { name: "Ramadan", label: "Ramadan" },
        { name: "Shawwal", label: "Shawwal" },
        { name: "Dhu al-Qi'dah", label: "Zeeqada" },
        { name: "Dhu al-Hijjah", label: "Zilhijja" }
    ];

    // ---- Estimated Gregorian start dates for each Hijri month, by year ----
    const yearStartDates = {
        1448: ["2026-06-17", "2026-07-16", "2026-08-15", "2026-09-14", "2026-10-14", "2026-11-12", "2026-12-12", "2027-01-10", "2027-02-09", "2027-03-10", "2027-04-09", "2027-05-08"],
        1449: ["2027-06-07", "2027-07-06", "2027-08-05", "2027-09-03", "2027-10-03", "2027-11-01", "2027-12-01", "2027-12-30", "2028-01-29", "2028-02-28", "2028-03-28", "2028-04-27"],
        1450: ["2028-05-26", "2028-06-25", "2028-07-24", "2028-08-23", "2028-09-21", "2028-10-21", "2028-11-19", "2028-12-18", "2029-01-17", "2029-02-16", "2029-03-17", "2029-04-16"],
        1451: ["2029-05-16", "2029-06-14", "2029-07-14", "2029-08-13", "2029-09-11", "2029-10-10", "2029-11-09", "2029-12-08", "2030-01-06", "2030-02-05", "2030-03-06", "2030-04-05"]
    };

    // Flatten into a single chronological list.
    const islamicMonths = [];
    Object.keys(yearStartDates).sort((a, b) => Number(a) - Number(b)).forEach(function(year) {
        yearStartDates[year].forEach(function(start, i) {
            islamicMonths.push(Object.assign({}, monthDefs[i], { start: start, year: Number(year), num: i + 1 }));
        });
    });

    // ---- Islamic calendar events (recur every Hijri year) ----
    const eventsByMonth = {
        "Muharram": {
            1: { label: "Beginning of the Hijri Year", type: "other" },
            2: { label: "Arrival of Imam Hussain (as) to Karbala", type: "other" },
            10: { label: "Ashura", type: "commemoration" },
            25: { label: "Martyrdom of Imam Zayn al-Abidin (as)", type: "commemoration" }
        },
        "Safar": {
            7: { label: "Birth of Imam Musa Kazim (as)", type: "celebration" },
            10: { label: "Martyrdom of Ruqayya bint Imam Hussain (as)", type: "commemoration" },
            17: { label: "Martyrdom of Imam Ali Rida (as)", type: "commemoration" },
            20: { label: "Arba'een", type: "commemoration" },
            28: { label: "Martyrdom of Imam Hasan (as) and Prophet Muhammad (pbuh)", type: "commemoration" }
        },
        "Rabi' al-Awwal": {
            8: { label: "Martyrdom of Imam Hasan Askari (as)", type: "commemoration" },
            9: { label: "Eid al-Zahra (as)", type: "celebration" },
            17: { label: "Birth of Prophet Muhammad (pbuh) and Imam Ja'far Sadiq (as)", type: "celebration" }
        },
        "Rabi' al-Thani": {
            8: { label: "Birth of Imam Hasan Askari (as)", type: "celebration" },
            10: { label: "Passing away of Lady Masooma e Qom (sa)", type: "commemoration" },
        },
        "Jumada al-Awwal": {
            13: { label: "Martyrdom of Lady Fatima (sa)", type: "commemoration" },
            15: { label: "Birth of Imam Zayn al-Abidin (as)", type: "celebration" }
        },
        "Jumada al-Thani": {
            3: { label: "Martyrdom of Lady Fatima (sa)", type: "commemoration" },
            13: { label: "Passing away of Lady Ummul Baneen (sa)", type: "commemoration" },
            20: { label: "Birth of Lady Fatima (sa)", type: "celebration" },
            29: { label: "Passing away of Hazrat Umm Kulsum (sa)", type: "commemoration" },
        },
        "Rajab": {
            1: { label: "Birth of Imam Muhammad Baqir (as)", type: "celebration" },
            3: { label: "Martyrdom of Imam Ali Naqi (as)", type: "commemoration" },
            5: { label: "Birth of Imam Ali Naqi (as)", type: "celebration" },
            10: { label: "Birth of Imam Muhammad Taqi (as)", type: "celebration" },
            13: { label: "Birth of Imam Ali (as)", type: "celebration" },
            15: { label: "Martyrdom of Lady Zainab (sa)", type: "commemoration" },
            25: { label: "Martyrdom of Imam Musa Kazim (as)", type: "commemoration" },
            26: { label: "Martyrdom of Hazrat Abu Talib (as)", type: "commemoration" },
            27: { label: "Eid e Mab'ath", type: "celebration" },
            28: { label: "Journey of Imam Hussain (as) from Medina", type: "commemoration" }
        },
        "Sha'ban": {
            1: { label: "Birth of Lady Zainab (as)", type: "celebration" },
            3: { label: "Birth of Imam Hussain (as)", type: "celebration" },
            4: { label: "Birth of Hazrat Abbas (as)", type: "celebration" },
            15: { label: "Birth of Imam Mehdi (as) / Shab e Bara'at", type: "celebration" }
        },
        "Ramadan": {
            10: { label: "Passing away of Hazrat Khadija (sa)", type: "commemoration" },
            15: { label: "Birth of Imam Hasan (as)", type: "celebration" },
            19: { label: "Shab e Zarbat Imam Ali (as) / Shab e Qadr", type: "commemoration" },
            21: { label: "Martyrdom of Imam Ali (as) / Shab e Qadr", type: "commemoration" },
            23: { label: "Shab e Qadr", type: "other" }
        },
        "Shawwal": {
            1: { label: "Eid al-Fitr", type: "celebration" },
            8: { label: "Demolition of Jannatul Baqi", type: "commemoration" },
            15: { label: "Martyrdom of Imam Ja'far Sadiq (as)", type: "commemoration" }
        },
        "Dhu al-Qi'dah": {
            1: { label: "Birth of Lady Masooma e Qom (sa)", type: "celebration" },
            11: { label: "Birth of Imam Ali Rida (as)", type: "celebration" },
            29: { label: "Martyrdom of Imam Muhammad Taqi (as)", type: "commemoration" }
        },
        "Dhu al-Hijjah": {
            1: { label: "Marriage of Imam Ali (as) and Lady Fatima (sa)", type: "celebration" },
            7: { label: "Martyrdom of Imam Muhammad Baqir (as)", type: "commemoration" },
            10: { label: "Eid al-Azha", type: "celebration" },
            18: { label: "Eid al-Ghadeer", type: "celebration" },
            24: { label: "Eid al-Mubahela", type: "celebration" }
        }
    };

    // ---- KICEA Center Events ----
    const kiceaEvents = {
        recurring: [
            { weekday: 4, label: "Dua e Kumayl", startDate: "2026-09-14", type: "dua", exceptions: ["2026-10-29", "2026-11-12", "2026-11-19", "2026-12-17", "2026-12-24", "2027-01-07", "2027-02-25", "2027-03-11", "2027-03-18", "2027-05-13"] }
        ],
        special: [
            { date: "2026-09-27", label: "Birth of Imam Hasan Askari (as)", type: "celebration" },
            { date: "2026-10-25", label: "Majlis: Martyrdom of Lady Fatima (sa))", type: "commemoration" },
            { date: "2026-10-29", label: "Milad: Birth of Imam Zayn al-Abidin (as)", type: "celebration" },
            { date: "2026-11-12", label: "Majlis: Martyrdom of Lady Fatima (sa)", type: "commemoration" },
            { date: "2026-11-13", label: "Majlis: Martyrdom of Lady Fatima (sa)", type: "commemoration" },
            { date: "2026-11-14", label: "Majlis: Martyrdom of Lady Fatima (sa)", type: "commemoration" },
            { date: "2026-11-15", label: "Majlis: Martyrdom of Lady Fatima (sa)", type: "commemoration" },
            { date: "2026-11-19", label: "Majlis: Martyrdom of Lady Fatima (sa)", type: "commemoration" },
            { date: "2026-11-29", label: "Milad: Birth of Lady Fatima (sa)", type: "celebration" },
            { date: "2026-12-13", label: "Milad: Birth of Imam Muhammad Baqir (as)", type: "celebration" },
            { date: "2026-12-17", label: "Milad: Birth of Imam Ali Naqi (as)", type: "celebration" },
            { date: "2026-12-24", label: "Milad: Birth of Imam Ali (as)", type: "celebration" },
            { date: "2026-12-20", label: "Milad: Birth of Imam Muhammad Taqi (as) & Imam Ali (as)", type: "celebration" },
            { date: "2027-01-03", label: "Majlis: Martyrdom of Imam Musa Kazim (as) & Lady Zainab (as)", type: "commemoration" },
            { date: "2027-01-07", label: "Jashn: Eid e Mab'ath", type: "celebration" },
            { date: "2027-01-10", label: "Milad: Seyyeda Zainab (sa), Hazrat Abbas (as) & Imam Hussain (as)", type: "celebration" },
            { date: "2027-01-23", label: "Milad: Birth of Imam Zamana (atfs) & Amaal e Shab e Bara'at", type: "celebration" },
            { date: "2027-02-13", label: "Dua: Holy Month of Ramadan", type: "dua" },
            { date: "2027-02-20", label: "Milad: Birth of Imam Hasan (as) & Dua", type: "celebration" },
            { date: "2027-03-06", label: "Dua: Holy Month of Ramadan", type: "dua" },
            { date: "2027-03-18", label: "Majlis: Demolition of Jannatul Baqi", type: "commemoration" },
            { date: "2027-03-28", label: "Majlis: Martyrdom of Imam Jafar Sadiq (as)", type: "commemoration" },
            { date: "2027-04-18", label: "Milad: Birth of Imam Ali Reza (as)", type: "celebration" },
            { date: "2027-05-09", label: "Majlis: Martyrdom of Imam Muhammad Taqi (as)", type: "commemoration" },
            { date: "2027-05-13", label: "Majlis: Martyrdom of Imam Muhammad Baqir (as) & Hazrat Muslim (as)", type: "commemoration" },
            { date: "2027-05-23", label: "Jashn: Eid-al-Ghadir", type: "celebration" },
            { date: "2027-05-30", label: "Jashn: Eid-al-Mubahela", type: "celebration" }
        ]
    };

    // ---- KICEA fixed annual events (recur every Hijri year automatically) ----
    const kiceaHussainCommemoration = { label: "Ashra e Muharram: Martyrdom of Imam Hussain (as) and his companions", type: "commemoration" };
    const kiceaAnnualByMonth = {
        "Muharram": {
            1: kiceaHussainCommemoration,
            2: kiceaHussainCommemoration,
            3: kiceaHussainCommemoration,
            4: kiceaHussainCommemoration,
            5: kiceaHussainCommemoration,
            6: kiceaHussainCommemoration,
            7: kiceaHussainCommemoration,
            8: kiceaHussainCommemoration,
            9: kiceaHussainCommemoration,
            10: kiceaHussainCommemoration
        },
        "Ramadan": {
            18: { label: "Majlis: Shab e Zarbat & Aamal: Laylatul Qadr", type: "commemoration" },
            20: { label: "Majlis: Martyrdom of Imam Ali (as) & Aamal: Laylatul Qadr", type: "commemoration" },
            22: { label: "Aamal: Laylatul Qadr", type: "dua" }
        },
        "Shawwal": {
            1: {label: "Namaz: Eid-ul-Fitr", type: "celebration" }
        },
        "Dhu al-Hijjah": {
            10: {label: "Namaz: Eid-al Azha", type: "celebration" }
        }
    };

    // ---- KICEA Type Styles (for calendar cell borders/badges) ----
    const kiceaTypeStyles = {
        dua: { border: 'border-b-4 border-b-blue-500 dark:border-b-blue-400', badgeBg: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300', dot: 'bg-blue-500' },
        celebration: { border: 'border-b-4 border-b-red-600 dark:border-b-red-400', badgeBg: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300', dot: 'bg-red-600' },
        commemoration: { border: 'border-b-4 border-b-black dark:border-b-white', badgeBg: 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200', dot: 'bg-black' },
        program: { border: 'border-b-4 border-b-green-600 dark:border-b-green-400', badgeBg: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300', dot: 'bg-green-600' }
    };

    // ---- Helper functions ----
    function pad(n) { return n < 10 ? '0' + n : '' + n; }
    function parseUTC(s) {
        const [y, m, d] = s.split('-').map(Number);
        return new Date(Date.UTC(y, m - 1, d));
    }
    function addDays(date, n) {
        const d = new Date(date);
        d.setUTCDate(d.getUTCDate() + n);
        return d;
    }
    function dateStr(date) {
        return date.getUTCFullYear() + '-' + pad(date.getUTCMonth() + 1) + '-' + pad(date.getUTCDate());
    }
    function fmtDate(date) {
        return date.toLocaleString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
    }
    function fmtDateMonthFirst(date) {
        // Returns "Jun 17" format (month first, then day)
        return date.toLocaleString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).replace(/(\w+)\s+(\d+)/, '$1 $2');
    }
    function fmtDateFull(date) {
        return date.toLocaleString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
    }
    function fmtDateWithYear(date) {
        return date.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
    }
    function firstWeekdayOnOrAfter(date, weekday) {
        const diff = (weekday - date.getUTCDay() + 7) % 7;
        return addDays(date, diff);
    }

    function getWeekdayShort(date) {
        return date.toLocaleString('en-US', { weekday: 'short', timeZone: 'UTC' });
    }

    function getEnglishRange(index) {
        const start = parseUTC(islamicMonths[index].start);
        const end = index < islamicMonths.length - 1
            ? addDays(parseUTC(islamicMonths[index + 1].start), -1)
            : addDays(start, 29);
        const startDay = start.getUTCDate();
        const endDay = end.getUTCDate();
        const startMonth = start.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
        const endMonth = end.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
        const startYear = start.getUTCFullYear();
        const endYear = end.getUTCFullYear();
        // Same-year range ("12 Nov - 11 Dec 2026") only states the year once,
        // at the end; a range that crosses a Gregorian new year states both
        // years explicitly ("28 Dec 2026 - 26 Jan 2027") to avoid ambiguity.
        if (startYear === endYear) {
            return startDay + ' ' + startMonth + ' - ' + endDay + ' ' + endMonth + ' ' + endYear;
        }
        return startDay + ' ' + startMonth + ' ' + startYear + ' - ' + endDay + ' ' + endMonth + ' ' + endYear;
    }

    function groupConsecutiveEvents(events) {
        if (events.length <= 1) return events;

        const result = [];
        let currentGroup = [events[0]];

        for (let i = 1; i < events.length; i++) {
            const prev = events[i - 1];
            const curr = events[i];
            const prevDate = prev.date;
            const currDate = curr.date;

            // Check if consecutive days and same label
            const isConsecutive = (currDate - prevDate) / 86400000 === 1;
            const sameLabel = curr.label === prev.label;

            if (isConsecutive && sameLabel) {
                currentGroup.push(curr);
            } else {
                // Flush current group
                if (currentGroup.length > 1) {
                    // Group into single event with date range
                    const first = currentGroup[0];
                    const last = currentGroup[currentGroup.length - 1];
                    const startDay = getWeekdayShort(first.date);
                    const endDay = getWeekdayShort(last.date);
                    const rangeLabel = `${fmtDateMonthFirst(first.date)} (${startDay}) - ${fmtDateMonthFirst(last.date)} (${endDay}) ${first.label}`;
                    result.push({
                        date: first.date,
                        day: first.day,
                        endDate: last.date,
                        endDay: last.day,
                        label: rangeLabel,
                        type: first.type,
                        source: first.source,
                        isGrouped: true,
                        groupCount: currentGroup.length
                    });
                } else {
                    result.push(currentGroup[0]);
                }
                currentGroup = [curr];
            }
        }

        // Flush last group
        if (currentGroup.length > 1) {
            const first = currentGroup[0];
            const last = currentGroup[currentGroup.length - 1];
            const startDay = getWeekdayShort(first.date);
            const endDay = getWeekdayShort(last.date);
            const rangeLabel = `${fmtDateMonthFirst(first.date)} (${startDay}) - ${fmtDateMonthFirst(last.date)} (${endDay}) ${first.label}`;
            result.push({
                date: first.date,
                day: first.day,
                endDate: last.date,
                endDay: last.day,
                label: rangeLabel,
                type: first.type,
                source: first.source,
                isGrouped: true,
                groupCount: currentGroup.length
            });
        } else {
            result.push(currentGroup[0]);
        }

        return result;
    }

    function getKiceaAnnualEvent(monthName, day, length) {
        if (kiceaAnnualByMonth[monthName] && kiceaAnnualByMonth[monthName][day]) {
            return kiceaAnnualByMonth[monthName][day];
        }
        if (monthName === "Dhu al-Hijjah" && day === length) {
            return kiceaHussainCommemoration;
        }
        return null;
    }

    function getKiceaSpecial(date) {
        const ds = dateStr(date);
        return kiceaEvents.special.find(e => e.date === ds) || null;
    }

    // Priority for the single badge/border shown on a calendar cell: an exact
    // one-off date wins, then a fixed annual Hijri commemoration, then the
    // weekly recurring event. All applicable events still appear in the
    // "List of KICEA Events" section below regardless of this priority.
    function getKiceaEvent(date, annualEvent) {
        const special = getKiceaSpecial(date);
        if (special) return special;
        if (annualEvent) return annualEvent;
        const rec = kiceaEvents.recurring.find(r => date.getUTCDay() === r.weekday && date.getTime() >= parseUTC(r.startDate).getTime() && !(r.exceptions && r.exceptions.includes(dateStr(date))));
        if (rec) return rec;
        return null;
    }

    // ---- Public API ----
    function getMonthData(hijriYear, monthNum) {
        // monthNum is 1-12
        const month = islamicMonths.find(m => m.year === hijriYear && m.num === monthNum);
        if (!month) return null;

        const start = parseUTC(month.start);
        const monthIndex = islamicMonths.indexOf(month);
        const end = monthIndex < islamicMonths.length - 1
            ? addDays(parseUTC(islamicMonths[monthIndex + 1].start), -1)
            : addDays(start, 29);
        const length = Math.round((end - start) / 86400000) + 1;

        // Islamic events for this month
        const special = Object.assign({}, eventsByMonth[month.name] || {});

        // Ramadan: add Jumu'ah al-Wida on last Friday
        if (month.name === 'Ramadan') {
            for (let day = length; day >= 1; day--) {
                const d = addDays(start, day - 1);
                if (d.getUTCDay() === 5) {
                    if (special[day]) {
                        special[day] = { label: special[day].label + " · Jumu'ah al-Wida", type: special[day].type };
                    } else {
                        special[day] = { label: "Jumu'ah al-Wida (last Friday of Ramadan) & Youm e Quds", type: "other" };
                    }
                    break;
                }
            }
        }

        // KICEA annual events for this month
        const kiceaAnnual = {};
        for (let day = 1; day <= length; day++) {
            const ev = getKiceaAnnualEvent(month.name, day, length);
            if (ev) kiceaAnnual[day] = ev;
        }

        return { month, start, end, length, special, kiceaAnnual };
    }

    function getAllEventsForMonth(hijriYear, monthNum) {
        const data = getMonthData(hijriYear, monthNum);
        if (!data) return { events: [], month: null, range: null };

        const { month, start, end, length, special, kiceaAnnual } = data;
        const events = [];

        // Islamic events
        Object.entries(special).forEach(([day, info]) => {
            const date = addDays(start, Number(day) - 1);
            events.push({
                date: date,
                day: Number(day),
                label: info.label,
                type: info.type,
                source: 'islamic'
            });
        });

        // KICEA annual (Hijri-based) events - collect for grouping
        const kiceaAnnualEvents = [];
        Object.entries(kiceaAnnual).forEach(([day, info]) => {
            const date = addDays(start, Number(day) - 1);
            kiceaAnnualEvents.push({
                date: date,
                day: Number(day),
                label: info.label,
                type: info.type,
                source: 'kicea-annual'
            });
        });

        // KICEA special (exact Gregorian date) events
        kiceaEvents.special.forEach(s => {
            const date = parseUTC(s.date);
            if (date >= start && date <= end) {
                const day = Math.round((date - start) / 86400000) + 1;
                events.push({
                    date: date,
                    day: day,
                    label: s.label,
                    type: s.type,
                    source: 'kicea-special'
                });
            }
        });

        // KICEA recurring (weekly) events
        kiceaEvents.recurring.forEach(r => {
            const rStart = parseUTC(r.startDate);
            for (let date = firstWeekdayOnOrAfter(rStart, r.weekday); date <= end; date = addDays(date, 7)) {
                if (date < start) continue;
                const ds = dateStr(date);
                if (r.exceptions && r.exceptions.includes(ds)) continue;
                const day = Math.round((date - start) / 86400000) + 1;
                events.push({
                    date: date,
                    day: day,
                    label: r.label,
                    type: r.type,
                    source: 'kicea-recurring'
                });
            }
        });

        // Group consecutive KICEA annual events with same label (e.g., Ashra e Muharram)
        const groupedAnnual = groupConsecutiveEvents(kiceaAnnualEvents);
        events.push(...groupedAnnual);

        // Sort chronologically
        events.sort((a, b) => a.date - b.date);

        // Gregorian range string with weekday
        const startDay = start.getUTCDate();
        const endDay = end.getUTCDate();
        const startMonth = start.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
        const endMonth = end.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
        const startWeekday = start.toLocaleString('en-US', { weekday: 'short', timeZone: 'UTC' }).toUpperCase();
        const endWeekday = end.toLocaleString('en-US', { weekday: 'short', timeZone: 'UTC' }).toUpperCase();
        const startYear = start.getUTCFullYear();
        const endYear = end.getUTCFullYear();
        let range;
        if (startYear === endYear) {
            range = startDay + ' ' + startMonth + ' (' + startWeekday + ') - ' + endDay + ' ' + endMonth + ' (' + endWeekday + ') ' + endYear;
        } else {
            range = startDay + ' ' + startMonth + ' (' + startWeekday + ') ' + startYear + ' - ' + endDay + ' ' + endMonth + ' (' + endWeekday + ') ' + endYear;
        }

        return { events, month, range, start, end, length };
    }

    function getAvailableYears() {
        return Object.keys(yearStartDates).map(Number).sort((a, b) => a - b);
    }

    function getMonthName(monthNum) {
        return monthDefs[monthNum - 1]?.name || '';
    }

    function getMonthLabel(monthNum) {
        return monthDefs[monthNum - 1]?.label || '';
    }

    function findCurrentMonthIndex() {
        const now = new Date();
        const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
        for (let i = 0; i < islamicMonths.length; i++) {
            const start = parseUTC(islamicMonths[i].start).getTime();
            const end = i < islamicMonths.length - 1
                ? addDays(parseUTC(islamicMonths[i + 1].start), -1).getTime()
                : addDays(parseUTC(islamicMonths[i].start), 29).getTime();
            if (today >= start && today <= end) return i;
        }
        return today < parseUTC(islamicMonths[0].start).getTime() ? 0 : islamicMonths.length - 1;
    }

    // Export for both browser (window.KiceaEvents) and Node (module.exports)
    return {
        monthDefs,
        yearStartDates,
        eventsByMonth,
        kiceaEvents,
        kiceaAnnualByMonth,
        kiceaHussainCommemoration,
        kiceaTypeStyles,
        islamicMonths,
        // helpers
        pad, parseUTC, addDays, dateStr, fmtDate, fmtDateMonthFirst,
        fmtDateFull, fmtDateWithYear, firstWeekdayOnOrAfter, getWeekdayShort,
        getEnglishRange, groupConsecutiveEvents, getKiceaAnnualEvent, getKiceaSpecial, getKiceaEvent,
        getMonthData, getAllEventsForMonth, getAvailableYears,
        getMonthName, getMonthLabel, findCurrentMonthIndex
    };
});