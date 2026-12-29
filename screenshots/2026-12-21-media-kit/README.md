# Media kit: research and renders (2026-12-21)

`docs/media-kit/` with the handoff doc's six featured reels, the partner work (Q
Specialty Coffee's two reels share one card) and the Instagram Insights numbers
pulled through Windsor.ai on Dec 29, 2026. The page now refreshes those numbers
daily, so the live page can show newer ones than these renders. Each
card plays its reel through Instagram's embed. Instagram was blocked in the browser
these were rendered in, so the cards show what they show before a player loads: the
reel's thumbnail with its view count, linking to the reel. The kit shows one tab at
a time, so the full-page shots are the Overview tab.

## Renders

| File | What it shows |
|---|---|
| `1-desktop-full.png` | The Overview tab, desktop (1280 wide, 1x) |
| `2-desktop-top.png` | The top of the page and The Short Version: 2026 totals, best reels, audience and collabs on one screen, then Work With Me buttons for email, Instagram and Threads |
| `3-desktop-reels-grid.png` | The Reels tab, two a row: the player (here its cover), then views, shares, saves, the first highlighted note and Stats & Notes |
| `4-desktop-reel-stats.png` | One reel's pop-up: 8 raw stats, the note |
| `5-brand-link-top.png` | `?for=Your Brand`: the "Prepared for" stamp |
| `6-brand-link-picked-reels.png` | `&pick=state-bird,phantom-of-the-opera`: picked reels first |
| `7-edit-mode-note.png` | `?edit`: writing a note and highlighting words in it |
| `8-edit-mode-bar.png` | `?edit`: the bar that exports `notes.js` |
| `9-phone-full.png` | The Overview tab on a phone (390 wide, 1x), with the tabs above it |
| `10-phone-reel-stats.png`, `11-phone-reel-notes.png` | The Apple Park series pop-up on a phone: stats, note, the six episodes |
| `12-save-as-pdf-pages.png` | The Letter pages "Save as PDF" produces. Page 1 is The Short Version on its own; players don't print, so reels print as the detailed lists |
| `13-desktop-partners.png` | The Partners tab: Q Specialty Coffee's two reels on one card, with their views added up |

## What media kit platforms offer, and what this page takes from them

Surveyed December 2026: Beacons, Later, Passionfroot, CreatorsJet, Mysocial,
InfluenceFlow, plus brand-side guides (Buffer, Hootsuite, Stack Influence,
IQFluence, ChowNow). Feature claims come mostly from the vendors' own pages.

| Platforms offer | Where | Here |
|---|---|---|
| Stats pulled live from Instagram, with a reporting window | Beacons, Later (last 90 days), Mysocial, CreatorsJet (daily) | A static site can't call Instagram, so a daily scheduled task pulls the numbers through Windsor.ai into `stats.js`, and every figure is dated "As of Dec 2026" |
| Featured / top posts, hand-ordered | Later (drag to reorder; top posts pulled in) | Featured Reels in your order, with sort by views, saves, shares, engagement or date |
| Per-post results and mini case studies | Guides: objective, approach, outcome per collaboration | A pop-up per reel: 8 raw stats, plus the highlighted note and results |
| Separating what you saw from what the brand reported | Brand-side guides | Results are labeled "Observed" or "Partner Reported" |
| Stating how engagement is calculated | Brand-side guides (formulas differ) | The engagement formula (per view) and skip rate are spelled out under The Short Version |
| Saves and shares over likes | Most 2026 guides | Saves and shares get their own tiles, and lead each reel's line |
| Audience: age, gender, top cities and countries | Beacons, Later | Audience charts, with the Bay Area share up front. IQFluence says restaurant campaigns look for 70%+ local followers; this account is at least 28%, so the page leads with reel reach instead |
| Reach beyond followers | Brand-side guides | Accounts reached on every reel, next to a follower count far below it |
| Past partnerships | Passionfroot (Previous Partnerships section) | A Partner Work section, apart from the featured reels; each card opens its reel |
| Optional rate card / packages | Beacons (optional), Passionfroot, CreatorsJet | Packages with rates hidden by default; add-ons for usage rights and raw footage |
| Usage rights priced separately | Restaurant guides | Listed as an add-on |
| Sections gated behind email or password | Beacons | Not done: a static page can't hide anything securely |
| Brand-specific versions | Not found in the survey | `?for=` and `?pick=` links: a "Prepared for" stamp, picked reels first, the brand in the email subject |
| Deal request button | Beacons, Passionfroot | Email button with a pre-filled inquiry (brand, timing, budget), plus Instagram and Threads buttons, on the Overview and the Contact tab |
| Custom domain | Beacons (paid) | Already on katiek.im |
| PDF export | Not from the survey | Save as PDF with every reel's details |
| Who viewed your kit | Not confirmed for any surveyed tool | Not done: would need an analytics script |

## Sources

- Beacons media kit: https://beacons.ai/i/media-kit, https://help.beacons.ai/en/articles/4704129
- Later media kit analytics: https://help.later.com/hc/en-us/articles/10582366125975-Media-Kit-Analytics
- Passionfroot storefront: https://help.passionfroot.me/en/articles/11552776-storefront, https://passionfroot.me/blog/how-to-make-a-media-kit
- CreatorsJet: https://creatorsjet.com/, https://www.creatorsjet.com/blog/influencer-marketing-kpis-what-brands-actually-track
- Mysocial: https://mysocial.io/blog/instagram-media-kit
- InfluenceFlow, auto-updating kits: https://influenceflow.io/resources/media-kit-generators-with-auto-updating-metrics-the-complete-2026-guide-1
- Buffer: https://buffer.com/resources/influencer-media-kit/
- Hootsuite: https://blog.hootsuite.com/influencer-media-kit/
- Stack Influence: https://stackinfluence.com/blog/how-to-make-an-influencer-media-kit-in-2026
- IQFluence, restaurant campaigns: https://iqfluence.io/public/blog/influencer-marketing-for-restaurants
- ChowNow, restaurant influencers: https://get.chownow.com/blog/influencer-marketing-for-restaurants/
