# KICEA Monthly Event Poster System — Implementation Documentation

## Overview
A complete monthly event poster generation system for KICEA (Korea Islamic Cultural Exchange Association) that generates shareable, printable posters for any Hijri month.

**Live URLs (after deploy):**
- Manager: `https://kicea.github.io/posters/`
- Monthly: `https://kicea.github.io/posters/{hijri-year}/{month}/` (e.g., `/posters/1448/7/`)

---

## Features Implemented

### 1. Monthly Poster Pages (48 static pages)
- Years: 1448–1451 AH
- Months: 1–12 (Muharram → Dhu al-Hijjah)
- Each page: `/posters/{year}/{month}/index.html`
- Auto-generated from template via `generate-routes.py`

### 2. Poster Manager (`/posters/index.html`)
- Year/Month dropdown selectors
- Live preview with "Generate Poster" button
- "Open Poster" button → opens static monthly page in new tab
- "Download PNG" → multi-page PNG export via html2canvas
- "Print" → browser print dialog
- "Copy Link" → copies direct monthly URL
- Direct URL display with copy button

### 3. Monthly Poster Design
- **Header:** Logo + "RAJAB 1448 AH" + "12 Dec (SAT) 2026 - 9 Jan (SAT) 2027"
- **Events:** Single-line cards — "15 RAJAB  Event Title  15 Dec (SUN)"
- **Footer:** "Join our announcement groups to receive exact announcement schedules"
- **Colors:** Cream/off-white bg, dark green text, gold accents
- **Fonts:** Amiri (Arabic), Inter (Latin)

### 4. PNG Export
- Uses html2canvas (loaded from CDN on first use)
- Captures all paginated pages, combines vertically
- Filenames: `kicea-poster-1448-7.png` or `-full.png` for multi-page
- Decorative borders hidden during capture (clean output)

### 5. Data Integration (Single Source of Truth)
- **File:** `posters/events.js` (also used by `calendar.html`)
- Sources:
  - Islamic events (`eventsByMonth`) — recurring Hijri dates
  - KICEA annual (`kiceaAnnualByMonth`) — e.g., Ashra e Muharram
  - KICEA special (`kiceaEvents.special`) — one-off Gregorian dates
  - KICEA recurring (`kiceaEvents.recurring`) — weekly (e.g., Thu Dua e Kumayl) with exceptions
- Monthly pages filter to KICEA events only (`source.startsWith('kicea-')`)

### 6. Auto-Regeneration
```bash
# 1. Edit events.js (add events)
# 2. Regenerate all 48 pages:
cd posters && python generate-routes.py
# 3. Deploy to GitHub Pages
```

---

## File Structure

```
kicea.github.io/
├── index.html                    # Main site homepage
├── calendar.html                 # Islamic Calendar (shares events.js)
├── events.js                     # ← SHARED data source (calendar + posters)
├── poster.css                    # Poster styles (inlined logo vars)
├── poster.js                     # Rendering engine
├── generate-routes.py            # Build script (generates 48 pages)
├── monthly-template.html         # Template for monthly pages
├── test-data.py                  # Unit tests (154 passing)
├── test-render.html              # Visual test page
└── posters/
    ├── index.html                # Poster Manager
    ├── events.js                 # (symlink/copy of root events.js)
    ├── poster.css                # (symlink/copy)
    ├── poster.js                 # (symlink/copy)
    ├── 1448/1/index.html ... 1448/12/index.html
    ├── 1449/1/index.html ... 1449/12/index.html
    ├── 1450/1/index.html ... 1450/12/index.html
    └── 1451/1/index.html ... 1451/12/index.html
```

---

## Key Technical Decisions

| Decision | Rationale |
|----------|-----------|
| Static HTML pages (not SPA) | Works natively on GitHub Pages, SEO-friendly, direct URLs work, no 404.html hacks |
| Shared `events.js` | Single source of truth for calendar + posters |
| Inlined logo CSS vars | Avoids `@import` path issues across folder depths |
| `../../` paths in template | Monthly pages at `/posters/YYYY/M/` need two levels up |
| `generate-routes.py` | Automates 48-page generation; re-run after data changes |
| PNG export hides borders | Clean output without thick decorative borders |

---

## Adding New Events

Edit `events.js` (or `calendar.html` data section):

```javascript
// One-off event
kiceaEvents.special.push({
  date: "2027-06-15",
  label: "New Event Name",
  type: "celebration"  // or "commemoration", "dua", "program"
});

// Weekly recurring
kiceaEvents.recurring.push({
  weekday: 4,  // Thu
  label: "New Weekly Program",
  startDate: "2027-01-01",
  type: "program",
  exceptions: ["2027-03-15"]  // optional skip dates
});

// Annual Hijri event (auto-repeats yearly)
kiceaAnnualByMonth["Rajab"][15] = {
  label: "Annual Event",
  type: "celebration"
};
```

Then regenerate:
```bash
cd posters && python generate-routes.py
```

---

## Dependencies

- **Runtime (CDN):**
  - Fonts: Amiri, Inter, Scheherazade New (Google Fonts)
  - html2canvas (for PNG export, loaded on demand)
- **Build:** Python 3 (for `generate-routes.py`)
- **Runtime:** Any static HTTP server (GitHub Pages, `python -m http.server`)

---

## Logo Integration

Official KICEA logo inlined as SVG data URLs in `poster.css`:
- `--logo-light-theme`: Dark teal on white (default)
- `--logo-dark-theme`: Light pink on dark (auto via `prefers-color-scheme`)

To replace: edit the `--logo-light-theme` and `--logo-dark-theme` values in `poster.css` with your own data URLs.

---

## Testing

```bash
# Data logic tests (154 passing)
cd posters && python test-data.py

# Visual render test
python -m http.server 8000
open http://localhost:8000/posters/test-render.html
```

---

## Deployment

```bash
cd D:\personal_projects\kicea.github.io
git add .
git commit -m "Add/Update KICEA Monthly Poster System"
git push origin main
```

GitHub Pages serves from repo root → posters at `/posters/`.