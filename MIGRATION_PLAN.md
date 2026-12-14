# Migration Plan: Single Source of Truth for Events

## Goal
Move `events.js` to root as single source for: Calendar, Posters, ICS Generator.
**Constraint**: Generated ICS files must remain **byte-for-byte identical**.

---

## Current Architecture (Before)

```
kicea.github.io/
├── calendar.html          ← Embedded data (source for ICS)
├── generate_ics.js        ← Parses calendar.html for data
├── events.js              ← Does NOT exist at root
├── posters/
│   ├── events.js          ← Copy of calendar data + helpers
│   ├── index.html         ← Loads posters/events.js
│   ├── monthly-template.html ← Loads posters/events.js
│   └── 1448/1/index.html  ← Generated pages
├── islamic-calendar.ics   ← Generated output
└── kicea-events.ics       ← Generated output
```

---

## Target Architecture (After)

```
kicea.github.io/
├── events.js              ← **Single source** (UMD: browser + Node)
├── calendar.html          ← <script src="/events.js">
├── generate_ics.js        ← require('./events.js')
├── posters/
│   ├── index.html         ← <script src="../../events.js">
│   ├── monthly-template.html ← <script src="../../../events.js">
│   └── 1448/1/index.html  ← Regenerated from template
├── islamic-calendar.ics   ← **Must be identical**
└── kicea-events.ics       ← **Must be identical**
```

---

## Step 1: Write Verification Tests (Run BEFORE any changes)

### 1.1 Capture Current ICS Output (Golden Master)
```bash
cd kicea.github.io
node generate_ics.js
cp islamic-calendar.ics islamic-calendar.ics.golden
cp kicea-events.ics kicea-events.ics.golden
```

### 1.2 Create Test Script: `test-ics-regression.js`
```javascript
// test-ics-regression.js
// Run AFTER migration to verify ICS unchanged

const fs = require('fs');
const crypto = require('crypto');

function hash(file) {
    return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

const goldenIslamic = hash('islamic-calendar.ics.golden');
const goldenKicea = hash('kicea-events.ics.golden');

node generate_ics.js;

const currentIslamic = hash('islamic-calendar.ics');
const currentKicea = hash('kicea-events.ics');

console.log('Islamic ICS:', currentIslamic === goldenIslamic ? '✅ IDENTICAL' : '❌ CHANGED');
console.log('KICEA ICS:', currentKicea === goldenKicea ? '✅ IDENTICAL' : '❌ CHANGED');

if (currentIslamic !== goldenIslamic || currentKicea !== goldenKicea) {
    console.error('REGRESSION DETECTED');
    process.exit(1);
}
console.log('All ICS outputs match golden master.');
```

### 1.3 Create Test Script: `test-poster-data-parity.js`
```javascript
// test-poster-data-parity.js
// Verify posters render same events as calendar

const KiceaEvents = require('./events.js');  // After migration
// Compare:
// - yearStartDates
// - eventsByMonth
// - kiceaEvents (special, recurring)
// - kiceaAnnualByMonth
// - Helper functions: parseUTC, addDays, pad, groupConsecutiveEvents
```

---

## Step 2: Create Root `events.js` (UMD Module)

```javascript
// events.js - Single source of truth
// Works as: <script src="/events.js"> (browser) AND require('./events.js') (Node)

(function(root, factory) {
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = factory();
    } else {
        root.KiceaEvents = factory();
    }
})(typeof self !== 'undefined' ? self : this, function() {

// ============= COPY ALL DATA FROM posters/events.js HERE =============
// monthDefs, yearStartDates, eventsByMonth, kiceaEvents, kiceaAnnualByMonth
// kiceaHussainCommemoration, islamicMonths
// Helpers: pad, parseUTC, addDays, dateStr, fmtDate, fmtDateMonthFirst
// fmtDateFull, fmtDateWithYear, firstWeekdayOnOrAfter, getWeekdayShort
// groupConsecutiveEvents, getKiceaAnnualEvent, getKiceaSpecial
// getMonthData, getAllEventsForMonth, getAvailableYears
// getMonthName, getMonthLabel, findCurrentMonthIndex

return {
    monthDefs,
    yearStartDates,
    eventsByMonth,
    kiceaEvents,
    kiceaAnnualByMonth,
    kiceaHussainCommemoration,
    islamicMonths,
    // helpers
    pad, parseUTC, addDays, dateStr, fmtDate, fmtDateMonthFirst,
    fmtDateFull, fmtDateWithYear, firstWeekdayOnOrAfter, getWeekdayShort,
    groupConsecutiveEvents, getKiceaAnnualEvent, getKiceaSpecial,
    getMonthData, getAllEventsForMonth, getAvailableYears,
    getMonthName, getMonthLabel, findCurrentMonthIndex
};
});
```

---

## Step 3: Update `calendar.html`

1. **Remove** all embedded data (lines ~318–510 in current file)
2. **Add** before existing script:
```html
<script src="/events.js"></script>
```
3. **Replace** references:
- `monthDefs` → `KiceaEvents.monthDefs`
- `yearStartDates` → `KiceaEvents.yearStartDates`
- `eventsByMonth` → `KiceaEvents.eventsByMonth`
- `kiceaEvents` → `KiceaEvents.kiceaEvents`
- `kiceaAnnualByMonth` → `KiceaEvents.kiceaAnnualByMonth`
- `kiceaHussainCommemoration` → `KiceaEvents.kiceaHussainCommemoration`
- `islamicMonths` → `KiceaEvents.islamicMonths`
- `parseUTC` → `KiceaEvents.parseUTC`
- `addDays` → `KiceaEvents.addDays`
- `pad` → `KiceaEvents.pad`
- `fmtDate` → `KiceaEvents.fmtDate`
- `fmtDateWithYear` → `KiceaEvents.fmtDateWithYear`
- `fmtDateFull` → `KiceaEvents.fmtDateFull`
- `firstWeekdayOnOrAfter` → `KiceaEvents.firstWeekdayOnOrAfter`
- `getWeekdayShort` → `KiceaEvents.getWeekdayShort`
- `groupConsecutiveEvents` → `KiceaEvents.groupConsecutiveEvents`
- `getKiceaAnnualEvent` → `KiceaEvents.getKiceaAnnualEvent`
- `getKiceaSpecial` → `KiceaEvents.getKiceaSpecial`
- `dateStr` → `KiceaEvents.dateStr`
- `findCurrentMonthIndex` → `KiceaEvents.findCurrentMonthIndex`

---

## Step 4: Update `generate_ics.js`

Replace lines 9–53 (HTML parsing) with:
```javascript
const KiceaEvents = require('./events.js');

const {
    yearStartDates,
    eventsByMonth,
    kiceaEvents,
    kiceaAnnualByMonth,
    kiceaHussainCommemoration
} = KiceaEvents;
```

**Rest of file stays identical.**

---

## Step 5: Update Posters

### 5.1 `posters/index.html`
```html
<script src="../../events.js"></script>
<script src="poster.js"></script>
```
Replace `window.KiceaPosterData` references with `KiceaEvents` (or keep adapter).

### 5.2 `posters/monthly-template.html`
```html
<script src="../../../events.js"></script>
<script src="../../poster.js"></script>
```

### 5.3 `posters/poster.js`
Update `window.KiceaPosterData` to use `KiceaEvents` directly.

### 5.4 Delete `posters/events.js`

### 5.5 Regenerate Monthly Pages
```bash
cd posters && python generate-routes.py
```

---

## Step 6: Verification Checklist

| Test | Command | Expected |
|------|---------|----------|
| ICS unchanged | `node test-ics-regression.js` | ✅ All match golden |
| Calendar loads | Open `calendar.html` | ✅ Events render |
| Manager loads | Open `posters/index.html` | ✅ Dropdown works |
| Monthly page | Open `posters/1448/1/` | ✅ Events render |
| PNG export | Click Export PNG | ✅ No crop issues |
| Dark mode removed | Verify no toggle | ✅ |

---

## Rollback Plan (If Anything Breaks)

```bash
# Single commit rollback
git revert HEAD
git push origin main
```

**Files to revert:**
- `events.js` (new)
- `calendar.html` (modified)
- `generate_ics.js` (modified)
- `posters/index.html` (modified)
- `posters/monthly-template.html` (modified)
- `posters/poster.js` (modified)
- `posters/events.js` (restored)
- All 48 monthly pages (regenerated)

---

## Deployment Timeline

| Time | Action |
|------|--------|
| Today | Implement, test locally, push |
| Tonight | GitHub Pages deploys |
| Tomorrow AM | Verify live ICS files match golden |
| Tomorrow AM | Verify calendar/posters work |
| If broken | `git revert HEAD && git push` |

---

## Notes for Implementer

1. **Do NOT change** `generate_ics.js` logic — only the data source
2. **Do NOT change** event data — only how it's loaded
3. **Test locally first** with `node test-ics-regression.js`
4. **Keep golden ICS files** committed for comparison
5. **Regenerate posters** after all JS changes