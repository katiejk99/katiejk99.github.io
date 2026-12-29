# Refreshing the media kit's numbers

Every number on katiek.im/media-kit/ that comes from Instagram is in
`docs/media-kit/stats.js`. That covers each reel's stats, the 2026 totals,
followers and audience. A daily scheduled task (a fresh Claude Code cloud
session with the Windsor.ai connector) follows these steps. A person can
follow them too.

Not refreshed here, because no source can be pulled automatically: the Beli
ranks (Beli's terms ban automated access, so update the line in
`docs/media-kit/index.html` by hand), and the résumé facts on the main page.

## 1. Pull from Windsor.ai

Use `get_data` with connector `instagram` (the hungy_kt account). Long date
ranges time out after about 60 seconds, so keep each call to a few months.
Leave out `data_fetched_at`: without it, Windsor adds rows up per
`media_product_type`, and that is what the totals need.

**Each reel the kit links to.** Find every shortcode in `docs/media-kit/data.js`
(the part after `instagram.com/reel/` in each `url`, including series
episodes and a collab's `videos`). Pull them in small windows around their
post dates (a month or so each), with these fields:

    media_shortcode, timestamp, media_views, media_reach, media_like_count,
    media_comments_count, media_saved, media_shares,
    media_reel_avg_watch_time, media_reel_skip_rate

and the filter `[["media_shortcode", "in", "[\"CODE1\",\"CODE2\"]"]]`. A reel
appears in the window that contains its post date.

**Followers.** `followers_count` with `date_preset: "last_1dT"`.

**The year's reels.** Do this for the current year. Some ranges (for example
Jan 1 to Mar 31) time out, so split them into smaller ones. Each check below
must cover Jan 1 to Dec 31 with no gaps.

- Totals: fields `media_product_type, media_views, media_shares, media_saved,
  media_like_count` with the filter `[["media_product_type", "eq", "REELS"]]`.
  Take the `REELS` row, or `null` when a range has none.
- Count: field `media_shortcode`, same filter. Use `total_rows`.
- Over 10K: fields `media_shortcode, media_views` with the filter
  `[["media_product_type", "eq", "REELS"], "and", ["media_views", "gte", 10000]]`.
  List every `media_views`.

**Audience.** With `date_preset: "last_1dT"`:
`city, audience_city_size`; `audience_age_name, audience_age_size`;
`audience_gender_name, audience_gender_size`;
`audience_country_name, audience_country_size`.

## 2. Write pull.json and run the script

Put the rows, as returned, into a file shaped like the one described at the
top of `tools/media-kit-stats.py`, outside the repository. Then run:

    python3 tools/media-kit-stats.py /path/to/pull.json

The script refuses the pull and leaves `stats.js` unchanged if a reel from
`data.js` is missing, the year's ranges leave a gap, any reel's views go
down, or ages and genders don't add up. If it refuses, fix the pull (usually a
missed window) and run it again. Never edit `stats.js` by hand to get past a
check.

## 3. Check and ship

- `git diff --stat` should show only `docs/media-kit/stats.js`. If nothing
  changed, stop: there is nothing to ship.
- Open the page locally (`cd docs && python3 -m http.server 8765`) and check
  the Overview, Audience, Reels and Partners tabs load with no errors in the
  console.
- Commit on a new `claude/` branch with a message like
  "Media kit: refresh stats (Dec 29, 2026)", open a pull request to `master`,
  and merge it. The site rebuilds from `master` in about a minute.

## Adding a reel

Add it to `data.js` with its `url`. The next refresh pulls its numbers, and
the page leaves it out until then (the console says so). To show it right
away, pull just that reel (the per-reel fields above, filtered to its
shortcode), save `{"fetched_at": ..., "reels": [row]}` and run
`python3 tools/media-kit-stats.py --add-reels reels.json`. That adds its
numbers and keeps the rest of `stats.js` from the last full pull. A note can use
`{views}`, `{shares}`, `{saves}` and the rest, so it stays current: see the
top of `notes.js`.
