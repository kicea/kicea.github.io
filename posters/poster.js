// =================================================================
// KICEA Monthly Event Poster — Rendering Logic
// =================================================================

(function() {
    'use strict';

    // ---- Configuration ----
    const EVENTS_PER_PAGE = 12; // Adjust based on card height; poster grows dynamically
    const MAX_EVENTS_SINGLE_PAGE = 20; // Beyond this, paginate

    // ---- State ----
    let currentYear = 1448;
    let currentMonth = 1;
    let currentPage = 1;
    let allEvents = [];
    let monthData = null;

    // ---- DOM Elements ----
    let posterEl = null;
    let eventListEl = null;
    let paginationEl = null;
    let pageInfoEl = null;
    let prevPageBtn = null;
    let nextPageBtn = null;

    // ---- Utility Functions ----
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function getTypeClass(source, type) {
        if (source === 'kicea-annual' || source === 'kicea-special' || source === 'kicea-recurring') {
            return source;
        }
        return type;
    }

    function getTypeLabel(type) {
        const labels = {
            'celebration': 'Celebration',
            'commemoration': 'Commemoration',
            'dua': 'Dua/Amaal',
            'program': 'Program',
            'other': 'Other',
            'kicea-annual': 'KICEA Annual',
            'kicea-special': 'KICEA Event',
            'kicea-recurring': 'Weekly Program'
        };
        return labels[type] || type;
    }

    function formatEventDate(date) {
        return date.toLocaleString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            timeZone: 'UTC'
        });
    }

    function formatEventDay(date) {
        const day = date.getUTCDate();
        return day < 10 ? ' ' + day : day.toString();
    }

    function formatEventMonth(date) {
        return date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
    }

    function formatEventWeekday(date) {
        return date.toLocaleString('en-US', { weekday: 'short', timeZone: 'UTC' });
    }

    // ---- Dark Mode Functions ----
    function initDarkMode() {
        // Check localStorage for saved preference
        const saved = localStorage.getItem('kicea-dark-mode');
        if (saved === 'true') {
            document.body.classList.add('dark-mode');
        }

        // Create toggle button if not exists
        if (!document.querySelector('.dark-mode-toggle')) {
            const toggle = document.createElement('button');
            toggle.className = 'dark-mode-toggle';
            toggle.setAttribute('aria-label', 'Toggle dark mode');
            toggle.innerHTML = `
                <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:none;">
                    <circle cx="12" cy="12" r="5"></circle>
                    <line x1="12" y1="1" x2="12" y2="3"></line>
                    <line x1="12" y1="21" x2="12" y2="23"></line>
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                    <line x1="1" y1="12" x2="3" y2="12"></line>
                    <line x1="21" y1="12" x2="23" y2="12"></line>
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                </svg>
                <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                </svg>
                <span class="toggle-text">Dark Mode</span>
            `;
            toggle.addEventListener('click', toggleDarkMode);
            document.body.appendChild(toggle);
        }
        updateToggleButton();
    }

    function toggleDarkMode() {
        const isDark = document.body.classList.toggle('dark-mode');
        localStorage.setItem('kicea-dark-mode', isDark);
        updateToggleButton();
    }

    function updateToggleButton() {
        const toggle = document.querySelector('.dark-mode-toggle');
        if (!toggle) return;
        const isDark = document.body.classList.contains('dark-mode');
        toggle.querySelector('.icon-sun').style.display = isDark ? 'block' : 'none';
        toggle.querySelector('.icon-moon').style.display = isDark ? 'none' : 'block';
        toggle.querySelector('.toggle-text').textContent = isDark ? 'Light Mode' : 'Dark Mode';
    }

    // Force desktop viewport for consistent rendering on mobile
    function forceDesktopViewport() {
        // Set viewport to fixed desktop width
        let viewport = document.querySelector('meta[name="viewport"]');
        if (!viewport) {
            viewport = document.createElement('meta');
            viewport.name = 'viewport';
            document.head.appendChild(viewport);
        }
        viewport.content = 'width=794, user-scalable=yes';
    }

    // ---- Rendering Functions ----
    function renderPoster(year, month, page = 1, targetEl = null) {
        currentYear = year;
        currentMonth = month;
        currentPage = page;

        // Use provided element or fall back to global
        const el = targetEl || posterEl;
        if (!el) {
            console.error('Poster element not found');
            return;
        }

        // Fetch events for this month
        if (!window.KiceaPosterData) {
            console.error('KiceaPosterData not loaded');
            return;
        }

        const result = window.KiceaPosterData.getAllEventsForMonth(year, month);
        if (!result || !result.month) {
            renderError('Invalid month/year', el);
            return;
        }

        monthData = result;
        // Filter to only KICEA events (exclude Islamic calendar events)
        allEvents = result.events.filter(e => e.source.startsWith('kicea-'));

        // Update page count
        const totalPages = Math.max(1, Math.ceil(allEvents.length / EVENTS_PER_PAGE));
        if (currentPage > totalPages) currentPage = totalPages;

        // Render header
        renderHeader(result, el);

        // Render events
        renderEvents(page, el);

        // Render pagination
        renderPagination(totalPages, el);

        // Render footer
        renderFooter(el);
    }

    function renderHeader(data, el) {
        const { month, range } = data;
        const monthName = month.name;
        const monthLabel = month.label;
        const hijriYear = month.year;

        el.innerHTML = `
            <div class="poster-content">
                <header class="poster-header">
                    <div class="poster-logo" aria-label="KICEA Logo">
                        <span class="poster-logo-placeholder">KICEA<br>LOGO</span>
                    </div>
                    <h1 class="poster-title">KICEA EVENTS</h1>
                    <p class="poster-subtitle">PROGRAMME</p>
                    <div class="poster-hijri-date">
                        <span class="poster-hijri-month">${escapeHtml(monthLabel)}</span>
                        <span class="poster-hijri-year">${hijriYear} AH</span>
                    </div>
                    <p class="poster-gregorian-range">${escapeHtml(range)}</p>
                </header>

                <main class="poster-events">
                    <header class="poster-events-header">
                        <h2 class="poster-events-title">Upcoming Events</h2>
                    </header>
                    <div class="poster-event-list" id="eventList"></div>
                </main>

                <footer class="poster-footer">
                    <div class="poster-footer-divider"></div>
                    <p class="poster-footer-text">Join our announcement groups to receive detailed program schedule</p>
                </footer>

                <nav class="poster-pagination" id="pagination" aria-label="Poster pages">
                    <button class="poster-page-btn" id="prevPageBtn" aria-label="Previous page">‹ Prev</button>
                    <span class="poster-page-info" id="pageInfo">Page 1 of 1</span>
                    <button class="poster-page-btn" id="nextPageBtn" aria-label="Next page">Next ›</button>
                </nav>
            </div>
        `;

        eventListEl = el.querySelector('#eventList');
        paginationEl = el.querySelector('#pagination');
        pageInfoEl = el.querySelector('#pageInfo');
        prevPageBtn = el.querySelector('#prevPageBtn');
        nextPageBtn = el.querySelector('#nextPageBtn');

        // Pagination event listeners
        prevPageBtn.addEventListener('click', () => {
            if (currentPage > 1) renderPoster(currentYear, currentMonth, currentPage - 1, el);
        });
        nextPageBtn.addEventListener('click', () => {
            const totalPages = Math.max(1, Math.ceil(allEvents.length / EVENTS_PER_PAGE));
            if (currentPage < totalPages) renderPoster(currentYear, currentMonth, currentPage + 1, el);
        });
    }

    function renderEvents(page, el) {
        if (!eventListEl) return;

        const startIdx = (page - 1) * EVENTS_PER_PAGE;
        const endIdx = Math.min(startIdx + EVENTS_PER_PAGE, allEvents.length);
        const pageEvents = allEvents.slice(startIdx, endIdx);

        if (pageEvents.length === 0) {
            eventListEl.innerHTML = `
                <div class="poster-empty">
                    <div class="poster-empty-icon">📅</div>
                    <p class="poster-empty-text">No events scheduled for this month.</p>
                </div>
            `;
            return;
        }

        eventListEl.innerHTML = pageEvents.map((event, idx) => {
            const typeClass = getTypeClass(event.source, event.type);
            const date = event.date;
            const day = formatEventDay(date);
            const month = formatEventMonth(date);
            const weekday = formatEventWeekday(date);

            // For grouped events (like Ashra e Muharram), the label already contains the date range
            // So we skip the separate date display to avoid duplication
            if (event.isGrouped) {
                return `
                    <article class="poster-event-card ${escapeHtml(typeClass)}" data-index="${startIdx + idx}">
                        <span class="poster-event-label">${escapeHtml(event.label)}</span>
                    </article>
                `;
            }

            return `
                <article class="poster-event-card ${escapeHtml(typeClass)}" data-index="${startIdx + idx}">
                    <div class="poster-event-date">
                        <span class="poster-event-day">${escapeHtml(day)}</span>
                        <span class="poster-event-month">${escapeHtml(month)}</span>
                        <span class="poster-event-weekday">(${escapeHtml(weekday)})</span>
                    </div>
                    <span class="poster-event-label">${escapeHtml(event.label)}</span>
                </article>
            `;
        }).join('');
    }

    function renderPagination(totalPages, el) {
        if (!paginationEl || !pageInfoEl || !prevPageBtn || !nextPageBtn) return;

        if (totalPages <= 1) {
            paginationEl.style.display = 'none';
            return;
        }

        paginationEl.style.display = 'flex';
        pageInfoEl.textContent = `Page ${currentPage} of ${totalPages}`;
        prevPageBtn.disabled = currentPage === 1;
        nextPageBtn.disabled = currentPage === totalPages;
    }

    function renderFooter(el) {
        // Footer is rendered in header template
    }

    function renderError(message, el) {
        if (!el) return;
        el.innerHTML = `
            <div class="poster-content" style="text-align: center; padding: var(--space-2xl);">
                <div class="poster-empty-icon">⚠️</div>
                <p class="poster-empty-text">${escapeHtml(message)}</p>
                <p class="poster-empty-text" style="font-size: 12px; margin-top: 8px;">
                    <a href="../" style="color: var(--gold);">Return to Poster Manager</a>
                </p>
            </div>
        `;
    }

    // ---- URL Parsing ----
    function parsePosterURL() {
        // Works for both /posters/1448/7/ and /posters/1448/7/index.html
        const path = window.location.pathname;
        const match = path.match(/\/posters\/(\d{3,4})\/(\d{1,2})\/?/);
        if (match) {
            const year = parseInt(match[1], 10);
            const month = parseInt(match[2], 10);
            if (year >= 1400 && year <= 1500 && month >= 1 && month <= 12) {
                return { year, month };
            }
        }
        return null;
    }

    // ---- Initialization ----
    function init() {
        // Initialize dark mode toggle
        initDarkMode();

        // Force desktop viewport for consistent rendering on mobile
        forceDesktopViewport();

        posterEl = document.querySelector('.poster');
        if (!posterEl) {
            console.error('Poster element not found');
            return;
        }

        // Check if already rendered (avoid double-init on manager page)
        if (posterEl.querySelector('.poster-content')) {
            return;
        }

        // Priority 1: POSTER_CONFIG set by monthly page template
        if (window.POSTER_CONFIG?.year && window.POSTER_CONFIG?.month) {
            currentYear = window.POSTER_CONFIG.year;
            currentMonth = window.POSTER_CONFIG.month;
        } else {
            // Priority 2: Parse from URL (/posters/1448/7/)
            const parsed = parsePosterURL();
            if (parsed) {
                currentYear = parsed.year;
                currentMonth = parsed.month;
            } else {
                // Priority 3: Default to first available year
                const availableYears = window.KiceaPosterData?.getAvailableYears() || [1448];
                currentYear = availableYears[0];
                currentMonth = 1;
            }
        }

        try {
            renderPoster(currentYear, currentMonth, 1, posterEl);
        } catch (err) {
            console.error('Poster render failed:', err);
            posterEl.innerHTML = `
                <div class="poster-content" style="text-align: center; padding: var(--space-2xl); color: var(--gold);">
                    <p>Error loading poster: ${err.message}</p>
                    <p style="font-size: 12px; margin-top: 8px;">Check console for details.</p>
                </div>
            `;
            return;
        }

        // Update document title
        const monthName = window.KiceaPosterData?.getMonthLabel(currentMonth) || `Month ${currentMonth}`;
        document.title = `${monthName} ${currentYear} AH - KICEA Events Poster`;
    }

    // ---- Export Functions ----
    function copyPosterLink() {
        const url = window.location.href;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(() => {
                showToast('Link copied!');
            }).catch(fallbackCopy);
        } else {
            fallbackCopy(url);
        }
    }

    function fallbackCopy(text) {
        try {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.focus();
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            showToast('Link copied!');
        } catch (e) {
            showToast('Unable to copy. Please copy the URL manually.');
        }
    }

    function printPoster() {
        window.print();
    }

    async function exportPosterPNG() {
        // Check for html2canvas availability
        if (typeof html2canvas === 'undefined') {
            showToast('PNG export requires html2canvas. Loading...');
            await loadHtml2Canvas();
        }

        if (typeof html2canvas === 'undefined') {
            showToast('PNG export unavailable. Use Print → Save as PDF.');
            return;
        }

        showToast('Generating PNG...');

        try {
            // Temporarily show all pages for full capture
            const originalPage = currentPage;
            const totalPages = Math.max(1, Math.ceil(allEvents.length / EVENTS_PER_PAGE));
            const canvases = [];

            // Force desktop rendering size for PNG export
            const DESKTOP_WIDTH = 794; // A4 width at 96dpi
            const originalTransform = posterEl.style.transform;
            const originalTransformOrigin = posterEl.style.transformOrigin;
            const originalWidth = posterEl.style.width;

            // Hide decorative borders during capture
            const styleEl = document.createElement('style');
            styleEl.id = 'png-export-hide-borders';
            styleEl.textContent = `
                .poster::before, .poster::after { display: none !important; }
                .poster { box-shadow: none !important; }
            `;
            document.head.appendChild(styleEl);

            for (let p = 1; p <= totalPages; p++) {
                renderPoster(currentYear, currentMonth, p);
                await waitForRender();

                // Clone the poster for capture to avoid layout interference
                const capturePoster = posterEl.cloneNode(true);
                capturePoster.style.position = 'fixed';
                capturePoster.style.top = '0';
                capturePoster.style.left = '0';
                capturePoster.style.width = DESKTOP_WIDTH + 'px';
                capturePoster.style.height = 'auto';
                capturePoster.style.margin = '0';
                capturePoster.style.padding = '0';
                capturePoster.style.transform = 'none';
                capturePoster.style.zIndex = '-9999';
                capturePoster.style.opacity = '0';
                capturePoster.style.pointerEvents = 'none';
                capturePoster.removeAttribute('id');

                // Remove pagination from clone (we're rendering each page separately)
                const pagination = capturePoster.querySelector('.poster-pagination');
                if (pagination) pagination.remove();

                // Hide decorative borders in clone
                const cloneStyle = document.createElement('style');
                cloneStyle.textContent = `
                    .poster::before, .poster::after { display: none !important; }
                    .poster { box-shadow: none !important; border: 2px solid var(--border-color) !important; }
                `;
                capturePoster.appendChild(cloneStyle);

                document.body.appendChild(capturePoster);

                // Wait for render
                await waitForRender();

                // Get exact dimensions
                const posterRect = capturePoster.getBoundingClientRect();

                const canvas = await html2canvas(capturePoster, {
                    scale: 2,
                    useCORS: true,
                    logging: false,
                    backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--cream').trim() || '#fdf8f0',
                    width: DESKTOP_WIDTH,
                    height: Math.ceil(posterRect.height),
                    windowWidth: DESKTOP_WIDTH,
                    windowHeight: Math.ceil(posterRect.height),
                    x: 0,
                    y: 0,
                    scrollX: 0,
                    scrollY: 0,
                    imageTimeout: 0,
                    removeContainer: true
                });
                canvases.push(canvas);

                // Clean up clone
                document.body.removeChild(capturePoster);
            }

            // Clean up
            styleEl.remove();

            // Restore original styles
            posterEl.style.transform = originalTransform;
            posterEl.style.transformOrigin = originalTransformOrigin;
            posterEl.style.width = originalWidth;

            // Restore original page
            renderPoster(currentYear, currentMonth, originalPage);

            // Combine canvases vertically if multiple pages
            if (canvases.length === 1) {
                downloadCanvas(canvases[0], `kicea-poster-${currentYear}-${currentMonth}.png`);
            } else {
                const combined = combineCanvasesVertically(canvases);
                downloadCanvas(combined, `kicea-poster-${currentYear}-${currentMonth}-full.png`);
            }

            showToast('PNG downloaded!');
        } catch (err) {
            // Clean up on error
            const styleEl = document.getElementById('png-export-hide-borders');
            if (styleEl) styleEl.remove();
            console.error('PNG export error:', err);
            showToast('Export failed. Use Print → Save as PDF.');
        }
    }

    function waitForRender() {
        return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }

    function loadHtml2Canvas() {
        return new Promise((resolve) => {
            if (typeof html2canvas !== 'undefined') {
                resolve();
                return;
            }
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';
            script.onload = resolve;
            script.onerror = () => resolve(); // Resolve anyway, will handle in export
            document.head.appendChild(script);
        });
    }

    function combineCanvasesVertically(canvases) {
        const width = Math.max(...canvases.map(c => c.width));
        const height = canvases.reduce((sum, c) => sum + c.height, 0);
        const combined = document.createElement('canvas');
        combined.width = width;
        combined.height = height;
        const ctx = combined.getContext('2d');
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--cream').trim() || '#fdf8f0';
        ctx.fillRect(0, 0, width, height);
        let y = 0;
        canvases.forEach(c => {
            ctx.drawImage(c, 0, y);
            y += c.height;
        });
        return combined;
    }

    function downloadCanvas(canvas, filename) {
        const link = document.createElement('a');
        link.download = filename;
        link.href = canvas.toDataURL('image/png');
        link.click();
    }

    function sharePoster() {
        const url = window.location.href;
        const title = document.title;
        if (navigator.share) {
            navigator.share({ title, url }).catch(() => {});
        } else {
            copyPosterLink();
        }
    }

    function showToast(message) {
        // Remove existing toast
        const existing = document.querySelector('.poster-toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.className = 'poster-toast';
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            bottom: 24px;
            left: 50%;
            transform: translateX(-50%);
            background: var(--dark-green);
            color: var(--cream);
            padding: 12px 24px;
            border-radius: 8px;
            font-family: var(--font-body);
            font-size: 14px;
            box-shadow: 0 8px 24px var(--shadow-strong);
            z-index: 10000;
            animation: slideUp 0.3s ease;
        `;

        // Add animation style if not present
        if (!document.getElementById('toast-style')) {
            const style = document.createElement('style');
            style.id = 'toast-style';
            style.textContent = `
                @keyframes slideUp {
                    from { opacity: 0; transform: translateX(-50%) translateY(20px); }
                    to { opacity: 1; transform: translateX(-50%) translateY(0); }
                }
            `;
            document.head.appendChild(style);
        }

        document.body.appendChild(toast);
        setTimeout(() => {
            toast.style.animation = 'slideUp 0.3s ease reverse';
            setTimeout(() => toast.remove(), 300);
        }, 2500);
    }

    // ---- Public API ----
    window.KiceaPoster = {
        init,
        renderPoster,
        copyPosterLink,
        printPoster,
        exportPosterPNG,
        sharePoster,
        getCurrentYear: () => currentYear,
        getCurrentMonth: () => currentMonth,
        getCurrentPage: () => currentPage
    };

    // Auto-init on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();