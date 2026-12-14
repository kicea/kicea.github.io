# KICEA GitHub Pages — Korea Islamic Cultural Exchange Association

[![Deploy Status](https://github.com/kicea/kicea.github.io/actions/workflows/pages/pages-build-deployment/badge.svg)](https://github.com/kicea/kicea.github.io/actions/workflows/pages/pages-build-deployment)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> **Live Site:** https://kicea.github.io

---

## 📖 Overview

This repository hosts the static website for **Korea Islamic Cultural Exchange Association (KICEA)** deployed on GitHub Pages. It contains three interconnected systems that share a single source of truth for event data.

---

## 🏗️ Architecture

```
kicea.github.io/
├── index.html                    # Homepage
├── calendar.html                 # Islamic Calendar (interactive)
├── events.js                     # ← SINGLE SOURCE OF TRUTH (shared by all systems)
├── generate_ics.js               # ICS feed generator (Node.js)
├── islamic-calendar.ics          # Generated Islamic calendar feed
├── kicea-events.ics              # Generated KICEA events feed
├── parking.html                  # Parking information page
├── dua_kumayl/                   # Dua al-Kumayl supplication app
│   ├── verses.js                 # Full Arabic/English/Urdu/Hindi/Korean text
│   ├── logo.css                  # Logo styles
│   └── fonts/                    # Custom Arabic fonts
├── posters/                      # Monthly Event Poster System
│   ├── index.html                # Poster Manager (year/month selector)
│   ├── poster.js                 # Rendering engine
│   ├── poster.css                # Styles
│   ├── monthly-template.html     # Template for static pages
│   ├── generate-routes.py        # Build script (generates 48 pages)
│   ├── test-data.py              # Unit tests (159 passing)
│   ├── test-render.html          # Visual test page
│   └── {1448..1451}/{1..12}/     # 48 generated monthly pages
└── MIGRATION_SUMMARY.md          # Migration documentation
```

---

## 🔄 How Systems Stay Synced

### Single Source of Truth: `events.js`

All three systems consume data from **one UMD module** (`events.js`) that works in both:
- **Browser:** `<script src="events.js">` → `window.KiceaEvents`
- **Node.js:** `require('./events.js')` → module.exports

```javascript
// Data exported from events.js
KiceaEvents = {
  // Core data
  monthDefs, yearStartDates, islamicMonths,
  eventsByMonth,          // Islamic recurring events (Hijri dates)
  kiceaEvents,            // KICEA special/recurring events
  kiceaAnnualByMonth,     // KICEA annual Hijri events
  kiceaHussainCommemoration,
  kiceaTypeStyles,        // UI styles for calendar

  // Helper functions
  getMonthData, getAllEventsForMonth, getAvailableYears,
  getKiceaEvent, getKiceaAnnualEvent, getKiceaSpecial,
  parseUTC, addDays, fmtDate, fmtDateWithYear, getEnglishRange,
  findCurrentMonthIndex, ... // 20+ functions
}
```

### Data Flow Diagram

```
┌─────────────────┐
│   events.js     │  ← Edit HERE to change events everywhere
└────────┬────────┘
         │
    ┌────┴────┬──────────────┬──────────────┐
    ▼         ▼              ▼              ▼
┌─────────┐ ┌─────────┐ ┌──────────┐ ┌──────────┐
│Calendar │ │Posters  │ │ICS Feeds │ │Poster Mgr│
│calendar │ │(static  │ │(Node.js) │ │(dynamic) │
│.html    │ │pages)   │ │          │ │          │
└─────────┘ └─────────┘ └──────────┘ └──────────┘
```

---

## 📅 1. Islamic Calendar (`calendar.html`)

**Live:** `/calendar.html`

Interactive monthly calendar showing:
- **Islamic events** (recurring Hijri dates — Ashura, Eid, birth anniversaries)
- **KICEA events** (special one-off, recurring weekly, annual Hijri)
- Month navigation with deep-linking (`#1448/7`)
- "View full list" modals for all events
- Calendar subscription (ICS feeds)
- Dark/light mode toggle

**Uses:** `KiceaEvents` directly in browser

---

## 📅 2. ICS Calendar Feeds (Subscription)

**Live:** `/islamic-calendar.ics` | `/kicea-events.ics`

Subscribable calendar feeds for Google Calendar, Apple Calendar, Outlook.

| Feed | Events | Description |
|------|--------|-------------|
| `islamic-calendar.ics` | ~204 | Islamic calendar events (all 4 years) |
| `kicea-events.ics` | ~92 | KICEA programs + weekly Dua e Kumayl |

**Generation:**
```bash
node generate_ics.js  # Reads events.js → writes .ics files
```

**Deployment:** GitHub Action runs this on every push to `main`.

**Byte-for-byte identical guarantee:** Regression test ignores `DTSTAMP` (generation timestamp).

---

## 🖼️ 3. Monthly Event Posters (`/posters/`)

**Live:** `/posters/` (Manager) | `/posters/1448/7/` (Monthly page)

### Poster Manager (`/posters/index.html`)
- Year/month dropdown selector
- Live preview with pagination
- Export: PNG (multi-page), Print, Copy Link
- Direct URL sharing

### Static Monthly Pages (48 pages)
Auto-generated at build time:
```
/posters/1448/1/ ... /posters/1448/12/
/posters/1449/1/ ... /posters/1449/12/
/posters/1450/1/ ... /posters/1450/12/
/posters/1451/1/ ... /posters/1451/12/
```

**Generation:**
```bash
cd posters && python generate-routes.py
```

**Design:** Cream/off-white, dark green text, gold accents, Amiri + Inter fonts

---

## 🔧 Adding/Editing Events

**Edit `events.js` (single file, affects all systems):**

```javascript
// 1. One-off KICEA event (exact Gregorian date)
kiceaEvents.special.push({
  date: "2027-06-15",
  label: "New Event Name",
  type: "celebration"  // celebration | commemoration | dua | program
});

// 2. Weekly recurring (e.g., every Thursday)
kiceaEvents.recurring.push({
  weekday: 4,  // 0=Sun, 4=Thu
  label: "Weekly Program",
  startDate: "2027-01-01",
  type: "program",
  exceptions: ["2027-03-15"]  // optional skip dates
});

// 3. Annual Hijri event (auto-repeats every year)
kiceaAnnualByMonth["Rajab"][15] = {
  label: "Annual Event",
  type: "celebration"
};

// 4. Islamic event (recurs every Hijri year)
eventsByMonth["Rajab"][15] = {
  label: "Islamic Event",
  type: "commemoration"  // celebration | commemoration | other
};
```

**Then regenerate:**
```bash
# 1. Regenerate ICS feeds
node generate_ics.js

# 2. Regenerate poster pages
cd posters && python generate-routes.py

# 3. Commit & push
git add . && git commit -m "Update events" && git push
```

---

## 🕋 Dua al-Kumayl (`/dua_kumayl/`)

**Purpose:** Editable webpage / OBS slides version of Dua al-Kumayl to be displayed during live programs (screened via OBS).

Complete Dua al-Kumayl supplication with multilingual support.

**Data:** `dua_kumayl/verses.js` — 198 verse objects with:
- Arabic (`ar`)
- Transliteration (`tr`)
- English (`en`)
- Urdu (`ur`)
- Hindi (`hi`)
- Korean (`ko`) — *empty, ready for translation*

**Features:**
- Custom Arabic fonts (TTF/WOFF/WOFF2)
- Logo styles in `logo.css`
- Ready for interactive web app (verse-by-verse display, audio sync, etc.)
- **Designed for OBS browser source** — clean, full-screen display during programs
- Editable in real-time via browser dev tools for last-minute adjustments

---

## 🅿️ Parking Info (`/parking.html`)

Visitor parking guide for **Hussainiya Seoul, Gojan-dong, Ansan, South Korea**.

**Includes:**
- On-site parking (limited spaces)
- Nearby public options:
  - **Gojan Station Transfer Parking** — closest, free after 10 PM & Sundays
  - **Darigan-gil Public Parking** — alternative
- Links to Modu Parking, Naver Map, KakaoMap
- Responsive design, Korean/English labels

---

## 🛠️ Development & Testing

### Local Development
```bash
# Start HTTP server (avoids file:// protocol issues)
python -m http.server 8081

# Test URLs
open http://localhost:8081/calendar.html
open http://localhost:8081/posters/index.html
open http://localhost:8081/parking.html
```

### Run Tests
```bash
# Data logic tests (159 passing)
node test-poster-data-parity.js

# ICS regression (byte-for-byte vs golden master)
node test-ics-regression.js

# Syntax validation (6 files)
node validate-syntax.js

# Poster data tests (Python)
cd posters && python test-data.py
```

### Regenerate Static Assets
```bash
# ICS feeds
node generate_ics.js

# Poster pages (48 pages)
cd posters && python generate-routes.py
```

---

## 🚀 Deployment

**GitHub Pages** (auto-deploys on push to `main`):

```bash
git add .
git commit -m "Update events"
git push origin main
```

**GitHub Actions workflow:**
1. `node generate_ics.js` → updates `.ics` files
2. Deploys entire repo to Pages

---

## 📋 Key Files Reference

| File | Purpose |
|------|---------|
| `events.js` | **Single source of truth** — all event data + helpers |
| `calendar.html` | Interactive calendar (browser) |
| `generate_ics.js` | ICS generator (Node.js) |
| `posters/generate-routes.py` | Poster page generator |
| `posters/poster.js` | Poster rendering engine |
| `posters/monthly-template.html` | Monthly page template |
| `dua_kumayl/verses.js` | Dua al-Kumayl text data |

---

## 🧪 Verification Checklist (Pre-Deploy)

```bash
# 1. All tests pass
node test-ics-regression.js      # ✅ ICS identical (excl. DTSTAMP)
node test-poster-data-parity.js  # ✅ 159/159
node validate-syntax.js          # ✅ 6/6 files

# 2. ICS feeds regenerated
node generate_ics.js

# 3. Poster pages regenerated
cd posters && python generate-routes.py

# 4. Browser check (force refresh: Ctrl+Shift+R)
open http://localhost:8081/calendar.html
open http://localhost:8081/posters/index.html
```

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

## 🤝 Contributing

1. Edit `events.js` for event changes
2. Run verification checklist above
3. Submit PR

For Dua al-Kumayl translations (especially Korean), edit `dua_kumayl/verses.js`.

---

**Maintained by:** KICEA (Korea Islamic Cultural Exchange Association)