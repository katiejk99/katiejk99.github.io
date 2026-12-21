# Media kit — research and first framework (2026-12-21)

The first version of `docs/media-kit/`, rendered with **sample data** (every
number, place and brand is a placeholder until real Insights and reels are added).

## Renders

| File | What it shows |
|---|---|
| `1-desktop-full.png` | The whole page, desktop (1280 wide, 1x) |
| `2-desktop-top.png` | Overview and At a Glance |
| `3-desktop-reels-grid.png` | Featured reels: filters, sort, cards with the first highlighted note |
| `4-desktop-reel-stats.png` | One reel's pop-up: stats vs your typical reel, who saw it, your note, results |
| `5-brand-link-top.png` | `?for=Sample Coffee Co.` — the "Prepared for" stamp |
| `6-brand-link-picked-reels.png` | `&pick=matcha-ranking,morning-buns` — picked reels first |
| `7-edit-mode-note.png` | `?edit` — writing a note and highlighting words in it |
| `8-edit-mode-bar.png` | `?edit` — the bar that exports `notes.js` |
| `9-phone-full.png` | The whole page on a phone (390 wide, 1x) |
| `10-phone-reel-stats.png`, `11-phone-reel-notes.png` | The reel pop-up on a phone (full screen) |
| `12-save-as-pdf-pages.png` | The five Letter pages "Save as PDF" produces |

## What media kit platforms offer, and what this page takes from them

Surveyed December 2026: Beacons, Later, Passionfroot, CreatorsJet, Mysocial,
InfluenceFlow, plus brand-side guides (Buffer, Hootsuite, Stack Influence,
IQFluence, ChowNow). Feature claims come mostly from the vendors' own pages.

| Platforms offer | Where | Here |
|---|---|---|
| Stats pulled live from Instagram, with a reporting window | Beacons, Later (last 90 days), Mysocial, CreatorsJet (daily) | A static site can't call Instagram, so numbers live in `data.js` with an "Updated" date and the window shown beside every figure |
| Featured / top posts, hand-ordered | Later (drag to reorder; top posts pulled in) | Featured Reels in your order, with sort by views, saves, shares, engagement or date |
| Per-post results and mini case studies | Guides: objective, approach, outcome per collaboration | A pop-up per reel: 8 stats, each compared with your typical reel, plus your highlighted note and results |
| Separating what you saw from what the brand reported | Brand-side guides | Results are labeled "Observed" or "Partner Reported" |
| Stating how engagement is calculated | Brand-side guides (formulas differ) | The formula is printed; reach-based, and "typical views" is a median |
| Saves and shares over likes | Most 2026 guides | Saves and shares get their own tiles and per-reel comparisons |
| Audience: age, gender, top cities and countries | Beacons, Later | Audience charts; Bay Area share up front, since restaurant campaigns look for 70%+ local audience (IQFluence) |
| Reach beyond followers | Brand-side guides | "Who Saw It" split on every reel |
| Past partnerships | Passionfroot (Previous Partnerships section) | Partners list; each brand opens its reel |
| Optional rate card / packages | Beacons (optional), Passionfroot, CreatorsJet | Packages with rates hidden by default; add-ons for usage rights and raw footage |
| Usage rights priced separately | Restaurant guides | Listed as an add-on |
| Sections gated behind email or password | Beacons | Not done: a static page can't hide anything securely |
| Brand-specific versions | Not found in the survey | `?for=` and `?pick=` links: a "Prepared for" stamp, picked reels first, the brand in the email subject |
| Deal request button | Beacons, Passionfroot | Email button with a pre-filled inquiry (brand, timing, budget), DM link, Copy Email |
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
