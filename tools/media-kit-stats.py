#!/usr/bin/env python3
"""Write docs/media-kit/stats.js from one pull of Instagram Insights (Windsor.ai).

    python3 tools/media-kit-stats.py pull.json
    python3 tools/media-kit-stats.py --add-reels reels.json

--add-reels is for a reel just added to data.js, between full refreshes:
reels.json holds only "fetched_at" and "reels" rows (the new reel's, or any
others to update), and everything else in stats.js stays from the last full
pull. Reels no longer in data.js are dropped. The next full refresh replaces
it all.

pull.json holds Windsor's rows as returned (see tools/media-kit-refresh.md for
the exact queries):

    {
      "fetched_at": "2026-12-29T07:59:50Z",
      "followers": 932,
      "reels": [ {media_shortcode, timestamp, media_views, media_reach, media_like_count,
                  media_comments_count, media_saved, media_shares,
                  media_reel_avg_watch_time, media_reel_skip_rate}, ... ],
      "year": {
        "label": "2026",
        "totals": [ {"from": "2026-01-01", "to": "2026-03-31", "row": {the REELS row} or null}, ... ],
        "counts": [ {"from": ..., "to": ..., "reels": total_rows}, ... ],
        "over10k": [ {"from": ..., "to": ..., "views": [media_views, ...]}, ... ]
      },
      "audience": { "city": [rows], "age": [rows], "gender": [rows], "country": [rows] }
    }

It checks the pull before writing anything: every reel the kit links to must be
in it, the year's ranges must cover the whole year, and no reel's views may drop
compared with the stats.js already there. If a check fails, it exits with an
error and leaves stats.js as it was.
"""

import datetime as dt
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
KIT = ROOT / "docs" / "media-kit"
DATA = KIT / "data.js"
OUT = KIT / "stats.js"
PREFIX = "window.MEDIA_KIT_STATS = "

# The nine Bay Area counties' cities, as Instagram names them ("City, California")
BAY_AREA = {
    # Alameda
    "Alameda", "Albany", "Berkeley", "Castro Valley", "Dublin", "Emeryville", "Fremont", "Hayward",
    "Livermore", "Newark", "Oakland", "Piedmont", "Pleasanton", "San Leandro", "San Lorenzo", "Union City",
    # Contra Costa
    "Antioch", "Brentwood", "Clayton", "Concord", "Danville", "El Cerrito", "Hercules", "Lafayette",
    "Martinez", "Moraga", "Oakley", "Orinda", "Pinole", "Pittsburg", "Pleasant Hill", "Richmond",
    "San Pablo", "San Ramon", "Walnut Creek",
    # Marin
    "Belvedere", "Corte Madera", "Fairfax", "Larkspur", "Mill Valley", "Novato", "San Anselmo",
    "San Rafael", "Sausalito", "Tiburon",
    # Napa
    "American Canyon", "Calistoga", "Napa", "St. Helena", "Yountville",
    # San Francisco
    "San Francisco",
    # San Mateo
    "Atherton", "Belmont", "Brisbane", "Burlingame", "Colma", "Daly City", "East Palo Alto",
    "Foster City", "Half Moon Bay", "Hillsborough", "Menlo Park", "Millbrae", "Pacifica",
    "Portola Valley", "Redwood City", "San Bruno", "San Carlos", "San Mateo", "South San Francisco",
    "Woodside",
    # Santa Clara
    "Campbell", "Cupertino", "Gilroy", "Los Altos", "Los Altos Hills", "Los Gatos", "Milpitas",
    "Monte Sereno", "Morgan Hill", "Mountain View", "Palo Alto", "San Jose", "Santa Clara",
    "Saratoga", "Sunnyvale",
    # Solano
    "Benicia", "Dixon", "Fairfield", "Rio Vista", "Suisun City", "Vacaville", "Vallejo",
    # Sonoma
    "Cloverdale", "Cotati", "Healdsburg", "Petaluma", "Rohnert Park", "Santa Rosa", "Sebastopol",
    "Sonoma", "Windsor",
}

COUNTRIES = {
    "US": "United States", "CA": "Canada", "GB": "United Kingdom", "AU": "Australia", "NZ": "New Zealand",
    "SG": "Singapore", "HK": "Hong Kong", "TW": "Taiwan", "KR": "South Korea", "JP": "Japan", "CN": "China",
    "IN": "India", "BD": "Bangladesh", "PK": "Pakistan", "NP": "Nepal", "PH": "Philippines", "ID": "Indonesia",
    "MY": "Malaysia", "TH": "Thailand", "VN": "Vietnam", "MN": "Mongolia", "DE": "Germany", "FR": "France",
    "IT": "Italy", "ES": "Spain", "PT": "Portugal", "NL": "Netherlands", "BE": "Belgium", "CH": "Switzerland",
    "AT": "Austria", "CZ": "Czechia", "RO": "Romania", "FI": "Finland", "SE": "Sweden", "NO": "Norway",
    "DK": "Denmark", "IE": "Ireland", "PL": "Poland", "TR": "Turkey", "MX": "Mexico", "BR": "Brazil",
    "CR": "Costa Rica", "BZ": "Belize", "ZA": "South Africa", "DZ": "Algeria", "IQ": "Iraq",
    "AE": "United Arab Emirates", "SA": "Saudi Arabia", "IL": "Israel",
}

GENDERS = [("F", "Women"), ("M", "Men"), ("U", "Not Specified")]
AGE_ORDER = ["13–17", "18–24", "25–34", "35–44", "45–54", "55+"]

REEL_FIELDS = ["media_views", "media_reach", "media_like_count", "media_comments_count", "media_saved", "media_shares"]


def fail(msg):
    sys.exit(f"media-kit-stats: {msg}\nstats.js was not changed.")


def whole(v, what):
    if isinstance(v, bool) or not isinstance(v, (int, float)) or v < 0 or v != int(v):
        fail(f"{what} should be a whole number of 0 or more, got {v!r}")
    return int(v)


def day(s, what):
    try:
        return dt.date.fromisoformat(s)
    except (TypeError, ValueError):
        fail(f"{what} should be a date like 2026-01-31, got {s!r}")


def utc(s, what):
    try:
        t = dt.datetime.fromisoformat(s.replace("Z", "+00:00").replace("+0000", "+00:00"))
    except (AttributeError, ValueError):
        fail(f"{what} should be a time like 2026-12-29T07:59:50Z, got {s!r}")
    if t.tzinfo is None:
        t = t.replace(tzinfo=dt.timezone.utc)
    return t.astimezone(dt.timezone.utc)


def iso(t):
    return t.strftime("%Y-%m-%dT%H:%M:%SZ")


def kit_shortcodes():
    """Every reel data.js links to: featured reels, partner work, series episodes, a collab's reels."""
    text = DATA.read_text(encoding="utf-8")
    text = re.sub(r"^\s*//.*$", "", text, flags=re.M)  # links in comments don't count
    links = re.findall(r"instagram\.com/(?:reel|p)/([A-Za-z0-9_-]+)", text)
    trial = re.findall(r"shortcode:\s*\"([A-Za-z0-9_-]+)\"", text)  # a trial reel with no link yet
    return sorted(set(links + trial))


def previous():
    if not OUT.exists():
        return None
    text = OUT.read_text(encoding="utf-8")
    start = text.find(PREFIX)
    if start < 0:
        fail("the stats.js already there doesn't start its data with " + PREFIX.strip())
    return json.loads(text[start + len(PREFIX):].strip().rstrip(";"))


def covers_year(ranges, year, what):
    """The ranges, in order, must run from Jan 1 to Dec 31 of the year with no gap or overlap."""
    if not ranges:
        fail(f"year.{what} is empty")
    want = dt.date(year, 1, 1)
    for r in sorted(ranges, key=lambda r: r["from"]):
        a, b = day(r["from"], f"year.{what} from"), day(r["to"], f"year.{what} to")
        if a != want:
            fail(f"year.{what} should continue from {want}, but a range starts {a}")
        if b < a:
            fail(f"year.{what} has a range that ends before it starts: {a} to {b}")
        want = b + dt.timedelta(days=1)
    if want != dt.date(year + 1, 1, 1):
        fail(f"year.{what} should end on {year}-12-31, but it ends {want - dt.timedelta(days=1)}")


def reel_stats(row):
    code = row.get("media_shortcode")
    vals = {f: whole(row.get(f), f"{code} {f}") for f in REEL_FIELDS}
    watch, skip = row.get("media_reel_avg_watch_time"), row.get("media_reel_skip_rate")
    if watch is not None and (not isinstance(watch, (int, float)) or watch < 0):
        fail(f"{code} media_reel_avg_watch_time should be milliseconds, got {watch!r}")
    if skip is not None and (not isinstance(skip, (int, float)) or not 0 <= skip <= 1):
        fail(f"{code} media_reel_skip_rate should be a rate from 0 to 1, got {skip!r}")
    return {
        "posted": iso(utc(row.get("timestamp"), f"{code} timestamp")),
        "views": vals["media_views"],
        "reach": vals["media_reach"],
        "likes": vals["media_like_count"],
        "comments": vals["media_comments_count"],
        "saves": vals["media_saved"],
        "shares": vals["media_shares"],
        "avgWatch": None if watch is None else round(watch / 1000, 3),  # seconds
        "skip": None if skip is None else round(skip * 100, 1),  # % of views gone in 3s
    }


def audience(a, followers):
    def rows(key, name, size):
        out = a.get(key)
        if not isinstance(out, list) or not out:
            fail(f"audience.{key} is empty")
        return [(r.get(name), whole(r.get(size), f"audience.{key} {r.get(name)}")) for r in out]

    cities = rows("city", "city", "audience_city_size")
    ages = rows("age", "audience_age_name", "audience_age_size")
    genders = dict(rows("gender", "audience_gender_name", "audience_gender_size"))
    countries = rows("country", "audience_country_name", "audience_country_size")

    total = sum(genders.values())  # the followers Instagram has age, gender and place for
    if abs(sum(n for _, n in ages) - total) > max(2, total * 0.01):
        fail(f"follower ages add up to {sum(n for _, n in ages)} but genders to {total}")
    if total > followers:
        fail(f"Instagram has demographics for {total} followers but the count is {followers}")

    merged = {}
    for name, n in ages:
        label = "55+" if name in ("55-64", "65+", "55+") else str(name).replace("-", "–")
        merged[label] = merged.get(label, 0) + n
    unknown = set(merged) - set(AGE_ORDER)
    if unknown:
        fail(f"unexpected age groups: {sorted(unknown)}")

    def city_name(full):
        return str(full).split(",")[0].strip()

    bay = [(name, n) for name, n in cities if str(name).endswith(", California") and city_name(name) in BAY_AREA]
    top_cities = sorted(cities, key=lambda c: (-c[1], str(c[0])))[:6]
    top_countries = sorted(countries, key=lambda c: (-c[1], str(c[0])))[:4]
    return {
        "followers": followers,
        "total": total,
        "bayArea": sum(n for _, n in bay),
        "bayAreaCities": sorted(city_name(name) for name, _ in bay),
        "cities": [[city_name(name), n] for name, n in top_cities],
        "ages": [[label, merged.get(label, 0)] for label in AGE_ORDER],
        "gender": [[label, genders.get(code, 0)] for code, label in GENDERS],
        "countries": [[COUNTRIES.get(code, code), n] for code, n in top_countries],
    }


def year_totals(y):
    label = str(y.get("label", ""))
    if not re.fullmatch(r"\d{4}", label):
        fail(f"year.label should be a year like 2026, got {label!r}")
    year = int(label)
    for what in ("totals", "counts", "over10k"):
        covers_year(y.get(what) or [], year, what)
    sums = {"views": 0, "shares": 0, "saves": 0, "likes": 0}
    for r in y["totals"]:
        row = r.get("row") or {}
        if row and row.get("media_product_type", "REELS") != "REELS":
            fail(f"year.totals {r['from']} has a {row.get('media_product_type')} row; use the REELS row")
        for key, field in (("views", "media_views"), ("shares", "media_shares"), ("saves", "media_saved"), ("likes", "media_like_count")):
            sums[key] += whole(row.get(field, 0), f"year.totals {r['from']} {field}")
    views = [whole(v, "year.over10k views") for r in y["over10k"] for v in r.get("views", [])]
    if any(v < 10000 for v in views):
        fail("year.over10k lists a reel under 10,000 views")
    return {
        "label": label,
        "reels": sum(whole(r.get("reels"), f"year.counts {r['from']} reels") for r in y["counts"]),
        **sums,
        "over10k": len(views),
        "over50k": sum(v >= 50000 for v in views),
        "over100k": sum(v >= 100000 for v in views),
    }


def main():
    args = sys.argv[1:]
    add_only = args[:1] == ["--add-reels"]
    if add_only:
        args = args[1:]
    if len(args) != 1:
        sys.exit(__doc__)
    pull = json.loads(pathlib.Path(args[0]).read_text(encoding="utf-8"))
    fetched = utc(pull.get("fetched_at"), "fetched_at")
    if fetched > dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=1):
        fail(f"fetched_at {iso(fetched)} is in the future")

    rows = {}
    for row in pull.get("reels") or []:
        code = row.get("media_shortcode")
        if code in rows:
            fail(f"{code} is in reels twice")
        rows[code] = reel_stats(row)
    old = previous()
    if add_only:
        if not old:
            fail("--add-reels needs a stats.js from a full pull first")
        linked = set(kit_shortcodes())
        rows = {**{c: s for c, s in old["reels"].items() if c in linked}, **rows}
    missing = [c for c in kit_shortcodes() if c not in rows]
    if missing:
        fail("these reels from data.js aren't in the pull: " + ", ".join(missing))

    if add_only:
        # the totals, audience and "As of" date stay from the last full pull
        out = {**old, "reels": dict(sorted(rows.items()))}
    else:
        out = {
            "pulledAt": iso(fetched),
            "source": "Instagram Insights through Windsor.ai",
            "year": year_totals(pull.get("year") or {}),
            "audience": audience(pull.get("audience") or {}, whole(pull.get("followers"), "followers")),
            "reels": dict(sorted(rows.items())),
        }

    if old:
        drops = [
            f"{c} {old['reels'][c]['views']:,} to {s['views']:,}"
            for c, s in out["reels"].items()
            if c in old.get("reels", {}) and s["views"] < old["reels"][c]["views"]
        ]
        if drops:
            fail("views can't go down, but these did: " + "; ".join(drops))
        if out["year"]["label"] == old["year"]["label"] and out["year"]["views"] < old["year"]["views"] * 0.98:
            fail(f"{out['year']['label']} views fell from {old['year']['views']:,} to {out['year']['views']:,}")
        if utc(old["pulledAt"], "old pulledAt") > fetched:
            fail(f"this pull ({iso(fetched)}) is older than the one in stats.js ({old['pulledAt']})")

    OUT.write_text(
        "// Written by tools/media-kit-stats.py from Instagram Insights (Windsor.ai).\n"
        "// Don't edit by hand: the next refresh replaces it. See tools/media-kit-refresh.md.\n"
        + PREFIX
        + json.dumps(out, indent=2, ensure_ascii=False)
        + ";\n",
        encoding="utf-8",
    )
    y, a = out["year"], out["audience"]
    print(f"wrote {OUT.relative_to(ROOT)}: {len(rows)} reels, {a['followers']:,} followers, "
          f"{y['label']}: {y['reels']} reels, {y['views']:,} views, as of {out['pulledAt']}")


if __name__ == "__main__":
    main()
