# Migration Summary - Single Source of Truth for Events

## Goal
Move `events.js` to root as single source for: Calendar, Posters, ICS Generator.
**Constraint**: Generated ICS files must remain **byte-for-byte identical** (excluding DTSTAMP timestamps).

---

## Files Created

| File | Purpose |
|------|---------|
| `events.js` | **Single source of truth** (UMD module) - works in browser (`<script src="events.js">`) and Node (`require('./events.js')`) |
| `test-ics-regression.js` | Verifies ICS output is identical to golden master (ignoring DTSTAMP) |
| `test-poster-data-parity.js` | Validates poster data matches calendar data (159 tests) |
| `validate-syntax.js` | Syntax validation for all JS files |
| `MIGRATION_SUMMARY.md` | This file |

## Files Modified

| File | Changes |
|------|---------|
| `calendar.html` | Removed ~200 lines of embedded data; now loads `events.js` and destructures `KiceaEvents` |
| `generate_ics.js` | Replaced HTML parsing with `require('./events.js')` |
| `posters/index.html` | Updated to load `../../events.js`; replaced `window.KiceaPosterData` with `KiceaEvents` |
| `posters/monthly-template.html` | Updated to load `../../../events.js` |
| `posters/poster.js` | Replaced `window.KiceaPosterData` with `KiceaEvents` |
| `posters/test-render.html` | Updated paths and references |
| `posters/test-data.js` | Updated references to `KiceaEvents` |
| `posters/index_old.html` | Updated paths and references |

## Files Deleted

| File | Reason |
|------|--------|
| `posters/events.js` | Duplicate data - now in root `events.js` |

---

## Critical Fixes Applied (Complete History)

### 1. Missing `kiceaTypeStyles` Export
- **Problem**: `calendar.html` used `kiceaTypeStyles` for KICEA event cell borders/badges, but it wasn't exported from `events.js`
- **Fix**: Added `kiceaTypeStyles` object to `events.js` exports

### 2. Missing `getKiceaEvent` Function
- **Problem**: `calendar.html` line 922 called `getKiceaEvent(date, kiceaAnnual[day] || null)` but this function was only defined inline in original `calendar.html`, not exported from `events.js`
- **Fix**: 
  - Added `getKiceaEvent` function to `events.js` (copied from original calendar.html inline code)
  - Exported it from `events.js`
  - **Critical**: Added `getKiceaEvent` to the destructuring in `calendar.html` (line 337)

### 3. Duplicate Function Declarations (`pad`, `firstWeekdayOnOrAfter`)
- **Problem**: `calendar.html` had local `function pad()` and `function firstWeekdayOnOrAfter()` that conflicted with imports from `KiceaEvents` → `SyntaxError: Identifier 'pad' has already been declared`
- **Fix**: Removed local declarations in `calendar.html` (lines 424, 451), now uses imported versions from `KiceaEvents`

### 4. Missing `getEnglishRange` Function
- **Problem**: `calendar.html` line 901 called `getEnglishRange(index)` but function was only in original `calendar.html`, not in `events.js` → `ReferenceError: getEnglishRange is not defined`
- **Fix**: Added `getEnglishRange` to `events.js` exports and destructuring in `calendar.html`

### 5. Poster `index.html` - Old Reference
- **Problem**: `generatePreview()` used `window.KiceaPosterData.islamicMonths` → `TypeError: Cannot read properties of undefined (reading 'islamicMonths')`
- **Fix**: Changed to `KiceaEvents.islamicMonths[index]` (line 130)

### 6. ICS Regression Test - DTSTAMP Handling
- **Problem**: ICS files differ on each run due to `DTSTAMP` (generation timestamp)
- **Fix**: Updated `test-ics-regression.js` to strip `DTSTAMP` lines before comparing

### 7. Poster Parity Test - Grouped Events
- **Problem**: Test expected 10 separate events for Ashra e Muharram, but they're grouped into 1 event with `groupCount=10`
- **Fix**: Updated test to check `groupCount` property

---

## Verification Commands

```bash
cd d:\personal_projects\kicea.github.io

# Generate golden master ICS files (run ONCE)
node generate_ics.js
copy islamic-calendar.ics islamic-calendar.ics.golden
copy kicea-events.ics kicea-events.ics.golden

# Run regression tests
node test-ics-regression.js          # ✅ ICS identical (excluding DTSTAMP)
node test-poster-data-parity.js      # ✅ 159/159 tests pass
node validate-syntax.js              # ✅ 6/6 files valid syntax

# Regenerate monthly poster pages
cd posters && python generate-routes.py
```

---

## Current Status (All Passing)

| Test | Status |
|------|--------|
| `test-ics-regression.js` | ✅ PASS (ICS byte-for-byte identical excluding timestamps) |
| `test-poster-data-parity.js` | ✅ PASS (159/159) |
| `validate-syntax.js` | ✅ PASS (6/6 files) |
| `generate-routes.py` | ✅ PASS (48 pages generated) |
| Browser Calendar | ✅ Working (tested at http://localhost:8081/calendar.html) |
| Browser Poster | ✅ Working (tested at http://localhost:8081/posters/index.html) |

---

## ICS Feed Verification

**Test performed**: Added test event to `events.js` → Regenerated ICS → Event appeared in all 4 Hijri years (1448-1451) → Removed test event → ICS back to original → Regression test passes.

| Aspect | Verified |
|--------|----------|
| Event UIDs | ✅ Identical |
| Event dates | ✅ Identical |
| Event labels | ✅ Identical |
| RRULE/EXDATE | ✅ Identical |
| DTSTAMP | ⚠️ Changes each run (expected) |

**Conclusion**: Subscribers will see **no duplicates, no missing events, no changes** - UIDs match perfectly.

---

## Browser Testing

```bash
# Start HTTP server (avoids file:// protocol issues)
cd d:\personal_projects\kicea.github.io
python -m http.server 8081

# Test URLs
# http://localhost:8081/calendar.html
# http://localhost:8081/posters/index.html
# http://localhost:8081/posters/1448/1/
```

**Force refresh**: `Ctrl+Shift+R` (Windows) / `Cmd+Shift+R` (Mac) to clear cache.

**Check DevTools Console (F12)** for:
- `KiceaEvents is not defined` → script load order issue
- `getKiceaEvent is not defined` → missing from destructuring
- `Cannot read property 'type' of undefined` → kiceaEvent is null
- Network tab: `events.js` should show 200 OK, ~23 KB

---

## Architecture

```
events.js (UMD) → exports KiceaEvents
    ├── browser: <script src="events.js"> → window.KiceaEvents
    └── Node:    require('./events.js') → module.exports

calendar.html
    └── <script src="events.js"></script>
    └── const { ... } = KiceaEvents
    └── render()

generate_ics.js (Node only)
    └── const KiceaEvents = require('./events.js')

posters/index.html
    └── <script src="../../events.js"></script>
    └── uses KiceaEvents directly

posters/monthly-template.html
    └── <script src="../../../events.js"></script>

posters/poster.js
    └── uses KiceaEvents directly
```

---

## Key Destructuring in calendar.html (lines 320-343)

```javascript
const {
    monthDefs, yearStartDates, islamicMonths, eventsByMonth,
    kiceaEvents, kiceaAnnualByMonth, kiceaHussainCommemoration,
    kiceaTypeStyles, parseUTC, addDays, pad, fmtDate,
    fmtDateWithYear, fmtDateFull, firstWeekdayOnOrAfter,
    getWeekdayShort, getEnglishRange, getKiceaAnnualEvent,
    getKiceaSpecial, getKiceaEvent, dateStr, findCurrentMonthIndex
} = KiceaEvents;
```

**Functions called in render() that MUST be destructured**:
- `getMonthData(index)` - line 900
- `getEnglishRange(index)` - line 901
- `getKiceaEvent(date, annualEvent)` - line 922
- `getKiceaAnnualEvent(monthName, day, length)` - line 571 (inside getMonthData)
- `getKiceaSpecial(date)` - used by getKiceaEvent
- `kiceaTypeStyles` - lines 923, 874, 989, 1033, 1065
- `typeStyles` - defined inline at line 416 (Islamic event styles)

---

## Summary of All Fixes for Next Session

| # | Error | File | Line | Fix |
|---|-------|------|------|-----|
| 1 | `kiceaTypeStyles` undefined | events.js | export | Added export |
| 2 | `getKiceaEvent` undefined | events.js + calendar.html | 337, 922 | Added function + destructuring |
| 3 | `pad` already declared | calendar.html | 424 | Removed local, use import |
| 4 | `firstWeekdayOnOrAfter` already declared | calendar.html | 451 | Removed local, use import |
| 5 | `getEnglishRange` undefined | events.js + calendar.html | 337, 901 | Added function + destructuring |
| 6 | `KiceaPosterData` undefined | posters/index.html | 130 | Changed to `KiceaEvents` |

All tests pass, browser verified working, ICS feeds byte-for-byte identical to golden master.