#!/usr/bin/env python3
# =================================================================
# Generate Monthly Poster Routes for GitHub Pages
# Creates static index.html files for each year/month combination
# Run with: python generate-routes.py
# =================================================================

import os
import re

# ---- Configuration from calendar data ----
yearStartDates = {
    1448: ["2026-06-17", "2026-07-16", "2026-08-15", "2026-09-14", "2026-10-14", "2026-11-12", "2026-12-12", "2027-01-10", "2027-02-09", "2027-03-10", "2027-04-09", "2027-05-08"],
    1449: ["2027-06-07", "2027-07-06", "2027-08-05", "2027-09-03", "2027-10-03", "2027-11-01", "2027-12-01", "2027-12-30", "2028-01-29", "2028-02-28", "2028-03-28", "2028-04-27"],
    1450: ["2028-05-26", "2028-06-25", "2028-07-24", "2028-08-23", "2028-09-21", "2028-10-21", "2028-11-19", "2028-12-18", "2029-01-17", "2029-02-16", "2029-03-17", "2029-04-16"],
    1451: ["2029-05-16", "2029-06-14", "2029-07-14", "2029-08-13", "2029-09-11", "2029-10-10", "2029-11-09", "2029-12-08", "2030-01-06", "2030-02-05", "2030-03-06", "2030-04-05"]
}

monthDefs = [
    {"name": "Muharram", "label": "Muharram"},
    {"name": "Safar", "label": "Safar"},
    {"name": "Rabi' al-Awwal", "label": "Rabiul Awwal"},
    {"name": "Rabi' al-Thani", "label": "Rabiussani"},
    {"name": "Jumada al-Awwal", "label": "Jamadiul Awwal"},
    {"name": "Jumada al-Thani", "label": "Jamadius Sani"},
    {"name": "Rajab", "label": "Rajab"},
    {"name": "Sha'ban", "label": "Shaban"},
    {"name": "Ramadan", "label": "Ramadan"},
    {"name": "Shawwal", "label": "Shawwal"},
    {"name": "Dhu al-Qi'dah", "label": "Zeeqada"},
    {"name": "Dhu al-Hijjah", "label": "Zilhijja"}
]

def get_gregorian_year_for_month(hijri_year, month_num):
    start_date = yearStartDates.get(hijri_year, [])[month_num - 1] if month_num <= len(yearStartDates.get(hijri_year, [])) else None
    if start_date:
        return int(start_date.split('-')[0])
    return 2026

def generate_route(year, month_num):
    month_def = monthDefs[month_num - 1]
    if not month_def:
        return

    month_label = month_def["label"]
    gregorian_year = get_gregorian_year_for_month(year, month_num)

    # Read template
    template_path = os.path.join(os.path.dirname(__file__), 'monthly-template.html')
    with open(template_path, 'r', encoding='utf-8') as f:
        template = f.read()

    # Replace placeholders
    template = template.replace('{{YEAR}}', str(year))
    template = template.replace('{{MONTH}}', str(month_num))
    template = template.replace('{{MONTH_LABEL}}', month_label)
    template = template.replace('{{GREGORIAN_YEAR}}', str(gregorian_year))

    # Create directory
    dir_path = os.path.join(os.path.dirname(__file__), str(year), str(month_num))
    os.makedirs(dir_path, exist_ok=True)

    # Write index.html
    output_path = os.path.join(dir_path, 'index.html')
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write(template)

    print(f"Generated: /posters/{year}/{month_num}/ ({month_label} {year} AH)")

def main():
    print("Generating monthly poster routes...\n")

    count = 0
    for year_str in sorted(yearStartDates.keys(), key=int):
        year = int(year_str)
        months = len(yearStartDates[year_str])
        for month in range(1, months + 1):
            generate_route(year, month)
            count += 1

    print(f"\n✓ Generated {count} monthly poster routes.")
    print("Routes are ready for GitHub Pages deployment.")

if __name__ == '__main__':
    main()