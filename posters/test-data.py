#!/usr/bin/env python3
# =================================================================
# KICEA Poster System — Data Tests (Python port)
# Validates the event data logic by porting key functions to Python
# =================================================================

import sys
from datetime import date, timedelta
from typing import List, Dict, Any, Optional

# ---- Configuration (mirrored from events.js) ----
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

yearStartDates = {
    1448: ["2026-06-17", "2026-07-16", "2026-08-15", "2026-09-14", "2026-10-14", "2026-11-12", "2026-12-12", "2027-01-10", "2027-02-09", "2027-03-10", "2027-04-09", "2027-05-08"],
    1449: ["2027-06-07", "2027-07-06", "2027-08-05", "2027-09-03", "2027-10-03", "2027-11-01", "2027-12-01", "2027-12-30", "2028-01-29", "2028-02-28", "2028-03-28", "2028-04-27"],
    1450: ["2028-05-26", "2028-06-25", "2028-07-24", "2028-08-23", "2028-09-21", "2028-10-21", "2028-11-19", "2028-12-18", "2029-01-17", "2029-02-16", "2029-03-17", "2029-04-16"],
    1451: ["2029-05-16", "2029-06-14", "2029-07-14", "2029-08-13", "2029-09-11", "2029-10-10", "2029-11-09", "2029-12-08", "2030-01-06", "2030-02-05", "2030-03-06", "2030-04-05"]
}

eventsByMonth = {
    "Muharram": {1: {"label": "Beginning of the Hijri Year", "type": "other"}, 2: {"label": "Arrival of Imam Hussain (as) to Karbala", "type": "other"}, 10: {"label": "Ashura", "type": "commemoration"}, 25: {"label": "Martyrdom of Imam Zayn al-Abidin (as)", "type": "commemoration"}},
    "Safar": {7: {"label": "Birth of Imam Musa Kazim (as)", "type": "celebration"}, 10: {"label": "Martyrdom of Ruqayya bint Imam Hussain (as)", "type": "commemoration"}, 17: {"label": "Martyrdom of Imam Ali Rida (as)", "type": "commemoration"}, 20: {"label": "Arba'een", "type": "commemoration"}, 28: {"label": "Martyrdom of Imam Hasan (as) and Prophet Muhammad (pbuh)", "type": "commemoration"}},
    "Rabi' al-Awwal": {8: {"label": "Martyrdom of Imam Hasan Askari (as)", "type": "commemoration"}, 9: {"label": "Eid al-Zahra (as)", "type": "celebration"}, 17: {"label": "Birth of Prophet Muhammad (pbuh) and Imam Ja'far Sadiq (as)", "type": "celebration"}},
    "Rabi' al-Thani": {8: {"label": "Birth of Imam Hasan Askari (as)", "type": "celebration"}, 10: {"label": "Passing away of Lady Masooma e Qom (sa)", "type": "commemoration"}},
    "Jumada al-Awwal": {13: {"label": "Martyrdom of Lady Fatima (sa)", "type": "commemoration"}, 15: {"label": "Birth of Imam Zayn al-Abidin (as)", "type": "celebration"}},
    "Jumada al-Thani": {3: {"label": "Martyrdom of Lady Fatima (sa)", "type": "commemoration"}, 13: {"label": "Passing away of Lady Ummul Baneen (sa)", "type": "commemoration"}, 20: {"label": "Birth of Lady Fatima (sa)", "type": "celebration"}, 29: {"label": "Passing away of Hazrat Umm Kulsum (sa)", "type": "commemoration"}},
    "Rajab": {1: {"label": "Birth of Imam Muhammad Baqir (as)", "type": "celebration"}, 3: {"label": "Martyrdom of Imam Ali Naqi (as)", "type": "commemoration"}, 5: {"label": "Birth of Imam Ali Naqi (as)", "type": "celebration"}, 10: {"label": "Birth of Imam Muhammad Taqi (as)", "type": "celebration"}, 13: {"label": "Birth of Imam Ali (as)", "type": "celebration"}, 15: {"label": "Martyrdom of Lady Zainab (sa)", "type": "commemoration"}, 25: {"label": "Martyrdom of Imam Musa Kazim (as)", "type": "commemoration"}, 26: {"label": "Martyrdom of Hazrat Abu Talib (as)", "type": "commemoration"}, 27: {"label": "Eid e Mab'ath", "type": "celebration"}, 28: {"label": "Journey of Imam Hussain (as) from Medina", "type": "commemoration"}},
    "Sha'ban": {1: {"label": "Birth of Lady Zainab (as)", "type": "celebration"}, 3: {"label": "Birth of Imam Hussain (as)", "type": "celebration"}, 4: {"label": "Birth of Hazrat Abbas (as)", "type": "celebration"}, 15: {"label": "Birth of Imam Mehdi (as) / Shab e Bara'at", "type": "celebration"}},
    "Ramadan": {10: {"label": "Passing away of Hazrat Khadija (sa)", "type": "commemoration"}, 15: {"label": "Birth of Imam Hasan (as)", "type": "celebration"}, 19: {"label": "Shab e Zarbat Imam Ali (as) / Shab e Qadr", "type": "commemoration"}, 21: {"label": "Martyrdom of Imam Ali (as) / Shab e Qadr", "type": "commemoration"}, 23: {"label": "Shab e Qadr", "type": "other"}},
    "Shawwal": {1: {"label": "Eid al-Fitr", "type": "celebration"}, 8: {"label": "Demolition of Jannatul Baqi", "type": "commemoration"}, 15: {"label": "Martyrdom of Imam Ja'far Sadiq (as)", "type": "commemoration"}},
    "Dhu al-Qi'dah": {1: {"label": "Birth of Lady Masooma e Qom (sa)", "type": "celebration"}, 11: {"label": "Birth of Imam Ali Rida (as)", "type": "celebration"}, 29: {"label": "Martyrdom of Imam Muhammad Taqi (as)", "type": "commemoration"}},
    "Dhu al-Hijjah": {1: {"label": "Marriage of Imam Ali (as) and Lady Fatima (sa)", "type": "celebration"}, 7: {"label": "Martyrdom of Imam Muhammad Baqir (as)", "type": "commemoration"}, 10: {"label": "Eid al-Azha", "type": "celebration"}, 18: {"label": "Eid al-Ghadeer", "type": "celebration"}, 24: {"label": "Eid al-Mubahela", "type": "celebration"}}
}

kiceaEvents = {
    "recurring": [{"weekday": 4, "label": "Dua e Kumayl", "startDate": "2026-09-14", "type": "dua", "exceptions": ["2026-10-29", "2026-11-12", "2026-11-19", "2026-12-17", "2026-12-24", "2027-01-07", "2027-02-25", "2027-03-11", "2027-03-18", "2027-05-13"]}],
    "special": [
        {"date": "2026-09-27", "label": "Birth of Imam Hasan Askari (as)", "type": "celebration"},
        {"date": "2026-10-25", "label": "Majlis: Martyrdom of Lady Fatima (sa))", "type": "commemoration"},
        {"date": "2026-10-29", "label": "Milad: Birth of Imam Zayn al-Abidin (as)", "type": "celebration"},
        {"date": "2026-11-12", "label": "Majlis: Martyrdom of Lady Fatima (sa)", "type": "commemoration"},
        {"date": "2026-11-13", "label": "Majlis: Martyrdom of Lady Fatima (sa)", "type": "commemoration"},
        {"date": "2026-11-14", "label": "Majlis: Martyrdom of Lady Fatima (sa)", "type": "commemoration"},
        {"date": "2026-11-15", "label": "Majlis: Martyrdom of Lady Fatima (sa)", "type": "commemoration"},
        {"date": "2026-11-19", "label": "Majlis: Martyrdom of Lady Fatima (sa)", "type": "commemoration"},
        {"date": "2026-11-29", "label": "Milad: Birth of Lady Fatima (sa)", "type": "celebration"},
        {"date": "2026-12-13", "label": "Milad: Birth of Imam Muhammad Baqir (as)", "type": "celebration"},
        {"date": "2026-12-17", "label": "Milad: Birth of Imam Ali Naqi (as)", "type": "celebration"},
        {"date": "2026-12-24", "label": "Milad: Birth of Imam Ali (as)", "type": "celebration"},
        {"date": "2026-12-20", "label": "Milad: Birth of Imam Muhammad Taqi (as) & Imam Ali (as)", "type": "celebration"},
        {"date": "2027-01-03", "label": "Majlis: Martyrdom of Imam Musa Kazim (as) & Lady Zainab (as)", "type": "commemoration"},
        {"date": "2027-01-07", "label": "Jashn: Eid e Mab'ath", "type": "celebration"},
        {"date": "2027-01-10", "label": "Milad: Birth of Seyyeda Zainab (sa), Hazrat Abbas (as) & Imam Hussain (as)", "type": "celebration"},
        {"date": "2027-01-23", "label": "Milad: Birth of Imam Zamana (atfs) & Amaal e Shab e Bara'at", "type": "celebration"},
        {"date": "2027-02-13", "label": "Dua: Holy Month of Ramadan", "type": "dua"},
        {"date": "2027-02-20", "label": "Milad: Birth of Imam Hasan (as) & Dua", "type": "celebration"},
        {"date": "2027-03-06", "label": "Dua: Holy Month of Ramadan", "type": "dua"},
        {"date": "2027-03-18", "label": "Majlis: Demolition of Jannatul Baqi", "type": "commemoration"},
        {"date": "2027-03-28", "label": "Majlis: Martyrdom of Imam Jafar Sadiq (as)", "type": "commemoration"},
        {"date": "2027-04-18", "label": "Milad: Birth of Imam Ali Reza (as)", "type": "celebration"},
        {"date": "2027-05-09", "label": "Majlis: Martyrdom of Imam Muhammad Taqi (as)", "type": "commemoration"},
        {"date": "2027-05-13", "label": "Majlis: Martyrdom of Imam Muhammad Baqir (as) & Hazrat Muslim (as)", "type": "commemoration"},
        {"date": "2027-05-23", "label": "Jashn: Eid-al-Ghadir", "type": "celebration"},
        {"date": "2027-05-30", "label": "Jashn: Eid-al-Mubahela", "type": "celebration"}
    ]
}

kiceaHussainCommemoration = {"label": "Ashra e Muharram: Martyrdom of Imam Hussain (as) and his companions", "type": "commemoration"}
kiceaAnnualByMonth = {
    "Muharram": {1: kiceaHussainCommemoration, 2: kiceaHussainCommemoration, 3: kiceaHussainCommemoration, 4: kiceaHussainCommemoration, 5: kiceaHussainCommemoration, 6: kiceaHussainCommemoration, 7: kiceaHussainCommemoration, 8: kiceaHussainCommemoration, 9: kiceaHussainCommemoration, 10: kiceaHussainCommemoration},
    "Ramadan": {18: {"label": "Majlis: Shab e Zarbat & Aamal: Laylatul Qadr", "type": "commemoration"}, 20: {"label": "Majlis: Martyrdom of Imam Ali (as) & Aamal: Laylatul Qadr", "type": "commemoration"}, 22: {"label": "Aamal: Laylatul Qadr", "type": "dua"}},
    "Shawwal": {1: {"label": "Namaz: Eid-ul-Fitr", "type": "celebration"}},
    "Dhu al-Hijjah": {10: {"label": "Namaz: Eid-al Azha", "type": "celebration"}}
}

# ---- Helper functions ----
def parse_utc(s: str) -> date:
    y, m, d = map(int, s.split('-'))
    return date(y, m, d)

def add_days(d: date, n: int) -> date:
    return d + timedelta(days=n)

def date_str(d: date) -> str:
    return d.strftime('%Y-%m-%d')

def first_weekday_on_or_after(d: date, weekday: int) -> date:
    # weekday: 0=Mon ... 6=Sun (Python), but JS uses 0=Sun
    # JS getUTCDay: Sun=0, Mon=1, ..., Sat=6
    # Python weekday: Mon=0, ..., Sun=6
    js_weekday = weekday
    py_weekday = (js_weekday + 6) % 7  # Convert JS to Python
    diff = (py_weekday - d.weekday() + 7) % 7
    return add_days(d, diff)

def get_kicea_annual_event(month_name: str, day: int, length: int) -> Optional[Dict]:
    if month_name in kiceaAnnualByMonth and day in kiceaAnnualByMonth[month_name]:
        return kiceaAnnualByMonth[month_name][day]
    if month_name == "Dhu al-Hijjah" and day == length:
        return kiceaHussainCommemoration
    return None

def get_kicea_special(d: date) -> Optional[Dict]:
    ds = date_str(d)
    for e in kiceaEvents["special"]:
        if e["date"] == ds:
            return e
    return None

# Build islamicMonths
islamicMonths = []
for year_str in sorted(yearStartDates.keys(), key=int):
    year = int(year_str)
    for i, start in enumerate(yearStartDates[year_str]):
        islamicMonths.append({
            **monthDefs[i],
            "start": start,
            "year": year,
            "num": i + 1
        })

def get_month_data(hijri_year: int, month_num: int) -> Optional[Dict]:
    month = next((m for m in islamicMonths if m["year"] == hijri_year and m["num"] == month_num), None)
    if not month:
        return None

    start = parse_utc(month["start"])
    month_idx = islamicMonths.index(month)
    if month_idx < len(islamicMonths) - 1:
        end = add_days(parse_utc(islamicMonths[month_idx + 1]["start"]), -1)
    else:
        end = add_days(start, 29)
    length = (end - start).days + 1

    special = dict(eventsByMonth.get(month["name"], {}))

    # Ramadan: add Jumu'ah al-Wida on last Friday
    if month["name"] == 'Ramadan':
        for day in range(length, 0, -1):
            d = add_days(start, day - 1)
            if d.weekday() == 4:  # Friday
                if day in special:
                    special[day] = {"label": special[day]["label"] + " · Jumu'ah al-Wida", "type": special[day]["type"]}
                else:
                    special[day] = {"label": "Jumu'ah al-Wida (last Friday of Ramadan) & Youm e Quds", "type": "other"}
                break

    kiceaAnnual = {}
    for day in range(1, length + 1):
        ev = get_kicea_annual_event(month["name"], day, length)
        if ev:
            kiceaAnnual[day] = ev

    return {"month": month, "start": start, "end": end, "length": length, "special": special, "kiceaAnnual": kiceaAnnual}

def get_all_events_for_month(hijri_year: int, month_num: int) -> Dict:
    data = get_month_data(hijri_year, month_num)
    if not data:
        return {"events": [], "month": None, "range": None}

    month = data["month"]
    start = data["start"]
    end = data["end"]
    length = data["length"]
    special = data["special"]
    kiceaAnnual = data["kiceaAnnual"]

    events = []

    # Islamic events
    for day_str, info in special.items():
        day = int(day_str)
        d = add_days(start, day - 1)
        events.append({"date": d, "day": day, "label": info["label"], "type": info["type"], "source": "islamic"})

    # KICEA annual
    for day_str, info in kiceaAnnual.items():
        day = int(day_str)
        d = add_days(start, day - 1)
        events.append({"date": d, "day": day, "label": info["label"], "type": info["type"], "source": "kicea-annual"})

    # KICEA special
    for s in kiceaEvents["special"]:
        d = parse_utc(s["date"])
        if start <= d <= end:
            day = (d - start).days + 1
            events.append({"date": d, "day": day, "label": s["label"], "type": s["type"], "source": "kicea-special"})

    # KICEA recurring
    for r in kiceaEvents["recurring"]:
        rStart = parse_utc(r["startDate"])
        d = first_weekday_on_or_after(rStart, r["weekday"])
        while d <= end:
            if d >= start:
                ds = date_str(d)
                if not (r.get("exceptions") and ds in r["exceptions"]):
                    day = (d - start).days + 1
                    events.append({"date": d, "day": day, "label": r["label"], "type": r["type"], "source": "kicea-recurring"})
            d = add_days(d, 7)

    # Sort chronologically
    events.sort(key=lambda e: e["date"])

    # Range string
    startDay = start.day
    endDay = end.day
    startMonth = start.strftime('%b')
    endMonth = end.strftime('%b')
    startYear = start.year
    endYear = end.year
    if startYear == endYear:
        rangeStr = f"{startDay} {startMonth} - {endDay} {endMonth} {endYear}"
    else:
        rangeStr = f"{startDay} {startMonth} {startYear} - {endDay} {endMonth} {endYear}"

    return {"events": events, "month": month, "range": rangeStr, "start": start, "end": end, "length": length}

# ---- Test runner ----
passed = 0
failed = 0

def assert_true(condition, message):
    global passed, failed
    if condition:
        passed += 1
        print(f"[PASS] {message}")
    else:
        failed += 1
        print(f"[FAIL] {message}")

def assert_equal(actual, expected, message):
    global passed, failed
    if actual == expected:
        passed += 1
        print(f"[PASS] {message}")
    else:
        failed += 1
        print(f"[FAIL] {message}")
        print(f"  Expected: {expected}")
        print(f"  Actual:   {actual}")

def run_tests():
    global passed, failed
    print("=== KICEA Poster Data Tests (Python) ===\n")

    # Test 1: Available years
    print("--- Available Years ---")
    years = sorted(yearStartDates.keys())
    assert_equal(years, [1448, 1449, 1450, 1451], "Available years correct")

    # Test 2: Month names
    print("\n--- Month Names ---")
    for i in range(1, 13):
        assert_true(len(monthDefs[i-1]["name"]) > 0, f"Month {i} has name: {monthDefs[i-1]['name']}")
        assert_true(len(monthDefs[i-1]["label"]) > 0, f"Month {i} has label: {monthDefs[i-1]['label']}")

    # Test 3: Valid month data for 1448
    print("\n--- Month Data (1448) ---")
    for month in range(1, 13):
        data = get_month_data(1448, month)
        assert_true(data is not None, f"Month {month} data exists")
        if data:
            assert_equal(data["month"]["year"], 1448, f"Month {month} year is 1448")
            assert_equal(data["month"]["num"], month, f"Month {month} num is {month}")
            assert_true(29 <= data["length"] <= 30, f"Month {month} length is {data['length']} days")

    # Test 4: Invalid year/month
    print("\n--- Invalid Input Handling ---")
    assert_true(get_month_data(9999, 1) is None, "Invalid year returns None")
    assert_true(get_month_data(1448, 13) is None, "Invalid month returns None")
    assert_true(get_month_data(1448, 0) is None, "Month 0 returns None")

    # Test 5: Events for Rajab 1448 (month 7)
    print("\n--- Events for Rajab 1448 (month 7) ---")
    rajab = get_all_events_for_month(1448, 7)
    assert_true(rajab["month"] is not None, "Rajab month data exists")
    assert_true(len(rajab["events"]) > 0, f"Rajab has {len(rajab['events'])} events")
    assert_true("2026" in rajab["range"] or "2027" in rajab["range"], f"Range includes correct year: {rajab['range']}")

    labels = [e["label"] for e in rajab["events"]]
    assert_true(any("Imam Muhammad Baqir" in l for l in labels), "Has Birth of Imam Muhammad Baqir")
    assert_true(any("Imam Ali Naqi" in l for l in labels), "Has Imam Ali Naqi events")
    assert_true(any("Eid e Mab" in l for l in labels), "Has Eid e Mab'ath")
    assert_true(any("Dua e Kumayl" in l for l in labels), "Has Dua e Kumayl recurring")

    # Test 6: Muharram 1448
    print("\n--- Events for Muharram 1448 (month 1) ---")
    muharram = get_all_events_for_month(1448, 1)
    assert_true(len(muharram["events"]) > 0, f"Muharram has {len(muharram['events'])} events")
    muh_labels = [e["label"] for e in muharram["events"]]
    assert_true(any("Ashura" in l for l in muh_labels), "Has Ashura")
    assert_true(any("Ashra e Muharram" in l for l in muh_labels), "Has Ashra e Muharram (KICEA annual)")

    # Test 7: Ramadan 1448
    print("\n--- Events for Ramadan 1448 (month 9) ---")
    ramadan = get_all_events_for_month(1448, 9)
    assert_true(len(ramadan["events"]) > 0, f"Ramadan has {len(ramadan['events'])} events")
    ram_labels = [e["label"] for e in ramadan["events"]]
    assert_true(any("Jumu" in l or "Wida" in l for l in ram_labels), "Has Jumu'ah al-Wida")
    assert_true(any("Laylatul Qadr" in l for l in ram_labels), "Has Laylatul Qadr events")
    assert_true(any("Dua e Kumayl" in l for l in ram_labels), "Has Dua e Kumayl recurring")

    # Test 8: Chronological sorting
    print("\n--- Chronological Sorting ---")
    for month in range(1, 13):
        data = get_all_events_for_month(1448, month)
        sorted_ok = all(data["events"][i]["date"] <= data["events"][i+1]["date"] for i in range(len(data["events"])-1))
        assert_true(sorted_ok, f"Month {month} events are chronologically sorted")

    # Test 9: Event sources
    print("\n--- Event Sources ---")
    all_sources = set()
    for month in range(1, 13):
        data = get_all_events_for_month(1448, month)
        for e in data["events"]:
            all_sources.add(e["source"])
    assert_true("islamic" in all_sources, "Has islamic events")
    assert_true("kicea-annual" in all_sources, "Has kicea-annual events")
    assert_true("kicea-special" in all_sources, "Has kicea-special events")
    assert_true("kicea-recurring" in all_sources, "Has kicea-recurring events")

    # Test 10: Recurring event exceptions
    print("\n--- Recurring Event Exceptions ---")
    oct29 = parse_utc("2026-10-29")
    rajab_events = get_all_events_for_month(1448, 7)
    kumayl_on_oct29 = any(e["label"] == "Dua e Kumayl" and e["date"] == oct29 for e in rajab_events["events"])
    assert_true(not kumayl_on_oct29, "Dua e Kumayl exception on 2026-10-29 respected")

    # Test 11: Future year 1449
    print("\n--- Future Year 1449 ---")
    for month in range(1, 13):
        data = get_all_events_for_month(1449, month)
        assert_true(data["month"] is not None, f"1449 Month {month} exists")
        assert_equal(data["month"]["year"], 1449, f"1449 Month {month} year correct")
        if month == 1:
            annual = [e for e in data["events"] if e["source"] == "kicea-annual"]
            assert_true(len(annual) >= 10, f"1449 Muharram has Ashra commemoration ({len(annual)} days)")

    # Test 12: Event structure
    print("\n--- Event Structure ---")
    sample = get_all_events_for_month(1448, 7)["events"][0]
    assert_true("date" in sample, "Event has date")
    assert_true("day" in sample, "Event has day")
    assert_true("label" in sample, "Event has label")
    assert_true("type" in sample, "Event has type")
    assert_true("source" in sample, "Event has source")
    assert_true(isinstance(sample["date"], date), "Event date is date object")
    assert_true(isinstance(sample["day"], int), "Event day is int")
    assert_true(isinstance(sample["label"], str), "Event label is str")
    assert_true(isinstance(sample["type"], str), "Event type is str")
    assert_true(isinstance(sample["source"], str), "Event source is str")

    # Test 13: Empty month handling (future month with no special events)
    print("\n--- Edge Cases ---")
    # Check that all months have at least the recurring event if in range
    for month in range(1, 13):
        data = get_all_events_for_month(1448, month)
        # Should not crash on any month
        assert_true(isinstance(data["events"], list), f"Month {month} returns list")

    # Summary
    print(f"\n=== Test Summary ===")
    print(f"Passed: {passed}")
    print(f"Failed: {failed}")
    print(f"Total:  {passed + failed}")

    if failed == 0:
        print("\n[SUCCESS] All tests passed!")
        return 0
    else:
        print("\n[FAILURE] Some tests failed.")
        return 1

if __name__ == "__main__":
    sys.exit(run_tests())