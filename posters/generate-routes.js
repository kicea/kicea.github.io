#!/usr/bin/env node
// =================================================================
// Generate Monthly Poster Routes for GitHub Pages
// Creates static index.html files for each year/month combination
// Run with: node generate-routes.js
// =================================================================

const fs = require('fs');
const path = require('path');

// ---- Configuration from calendar data ----
const yearStartDates = {
    1448: ["2026-06-17", "2026-07-16", "2026-08-15", "2026-09-14", "2026-10-14", "2026-11-12", "2026-12-12", "2027-01-10", "2027-02-09", "2027-03-10", "2027-04-09", "2027-05-08"],
    1449: ["2027-06-07", "2027-07-06", "2027-08-05", "2027-09-03", "2027-10-03", "2027-11-01", "2027-12-01", "2027-12-30", "2028-01-29", "2028-02-28", "2028-03-28", "2028-04-27"],
    1450: ["2028-05-26", "2028-06-25", "2028-07-24", "2028-08-23", "2028-09-21", "2028-10-21", "2028-11-19", "2028-12-18", "2029-01-17", "2029-02-16", "2029-03-17", "2029-04-16"],
    1451: ["2029-05-16", "2029-06-14", "2029-07-14", "2029-08-13", "2029-09-11", "2029-10-10", "2029-11-09", "2029-12-08", "2030-01-06", "2030-02-05", "2030-03-06", "2030-04-05"]
};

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

// ---- Helper functions ----
function getGregorianYearForMonth(hijriYear, monthNum) {
    const startDate = yearStartDates[hijriYear]?.[monthNum - 1];
    if (startDate) {
        return parseInt(startDate.split('-')[0], 10);
    }
    return new Date().getFullYear();
}

function generateRoute(year, monthNum) {
    const monthDef = monthDefs[monthNum - 1];
    if (!monthDef) return;

    const monthLabel = monthDef.label;
    const gregorianYear = getGregorianYearForMonth(year, monthNum);

    // Read template
    const templatePath = path.join(__dirname, 'monthly-template.html');
    let template = fs.readFileSync(templatePath, 'utf8');

    // Replace placeholders
    template = template
        .replace(/{{YEAR}}/g, year)
        .replace(/{{MONTH}}/g, monthNum)
        .replace(/{{MONTH_LABEL}}/g, monthLabel)
        .replace(/{{GREGORIAN_YEAR}}/g, gregorianYear);

    // Create directory
    const dirPath = path.join(__dirname, String(year), String(monthNum));
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
    }

    // Write index.html
    const outputPath = path.join(dirPath, 'index.html');
    fs.writeFileSync(outputPath, template);

    console.log(`Generated: /posters/${year}/${monthNum}/ (${monthLabel} ${year} AH)`);
}

function main() {
    console.log('Generating monthly poster routes...\n');

    let count = 0;
    Object.keys(yearStartDates).sort((a, b) => Number(a) - Number(b)).forEach(yearStr => {
        const year = parseInt(yearStr, 10);
        const months = yearStartDates[yearStr].length;
        for (let month = 1; month <= months; month++) {
            generateRoute(year, month);
            count++;
        }
    });

    console.log(`\n✓ Generated ${count} monthly poster routes.`);
    console.log('Routes are ready for GitHub Pages deployment.');
}

main();