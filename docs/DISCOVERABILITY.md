# Search and language publishing

Imp Plan publishes useful game content as ordinary HTML at stable URLs. JavaScript is required to play, but it is not required to read a game summary, follow a guide link, switch language, or reach the English fan rules.

## Published routes

The English URLs are preserved. Thai, Korean, Japanese and Simplified Chinese use language prefixes. Each language contains the home page, three season pages, a guide directory and 64 individual game guides: 345 canonical documents in total.

| Language | Home | Guide example | HTML / hreflang |
| --- | --- | --- | --- |
| English | `/imp-plan/` | `/imp-plan/games/blind-gomoku/` | `en` |
| Thai | `/imp-plan/th/` | `/imp-plan/th/games/blind-gomoku/` | `th` |
| Korean | `/imp-plan/ko/` | `/imp-plan/ko/games/blind-gomoku/` | `ko` |
| Japanese | `/imp-plan/ja/` | `/imp-plan/ja/games/blind-gomoku/` | `ja` |
| Simplified Chinese | `/imp-plan/zh/` | `/imp-plan/zh/games/blind-gomoku/` | `zh-Hans` |

Every document has a self-referencing canonical URL and the same reciprocal set of language alternates for its equivalent page. The current English URL is the `x-default` fallback. These are language variants, not country targeting. No language version is canonicalized to English.

Each localized guide has an original translated title and objective/action summary. It identifies the available translation coverage and links to the English guide for the fuller rule text. Detailed examples and some gameplay controls remain English; the site does not claim complete translation of every match. The main content is actually translated instead of repeating a long English article under translated navigation. Google recommends distinct language URLs, visible language choice, and clear page language; see its [multilingual site guidance](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites) and [language alternate specification](https://developers.google.com/search/docs/specialty/international/localized-versions).

## What the build provides

- Home and season cards link directly to individual guides with real `<a href>` elements. Guide directories, related games, season collections and language links form a connected crawl path. [Google's link guidance](https://developers.google.com/search/docs/crawling-indexing/links-crawlable) explains why ordinary resolvable links matter.
- Unique page titles, descriptions, canonical URLs and social sharing metadata are generated from the same catalog and translated summaries. The existing original 1200 × 630 JPEG remains the social preview image.
- Collection pages identify the visible game list with `CollectionPage` and `ItemList` JSON-LD. Guides identify the actual fan game with `VideoGame`, the document with `WebPage`, and the visible navigation trail with `BreadcrumbList`. There are no fabricated ratings, reviews, download counts or affiliations. `VideoGame` is descriptive schema, not a promise of a Google rich result. See Google's [structured data policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies) and [breadcrumb documentation](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb).
- [The sitemap](https://nnoppons.github.io/imp-plan/sitemap.xml) lists only canonical published documents. Language alternates are maintained in HTML, avoiding two duplicate sources of truth. No `priority`, `changefreq`, or invented build-time `lastmod` values are added. Google's [sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) requires accurate modification dates when those are supplied.
- The existing `google0eea308fa66955eb.html` ownership-verification file is preserved. It is intentionally absent from the content sitemap.

## Search Console after deployment

These actions require access to the owner's Search Console property. Publishing code does not establish that Google has crawled, indexed or ranked it.

1. Open the URL-prefix property `https://nnoppons.github.io/imp-plan/`. If verification is requested, use the existing verification method and confirm that [the verification file](https://nnoppons.github.io/imp-plan/google0eea308fa66955eb.html) is served unchanged.
2. Submit `https://nnoppons.github.io/imp-plan/sitemap.xml` in **Sitemaps**. Inspect the reported fetch and processing result rather than assuming submission means indexing.
3. Use **URL Inspection → Test live URL** on the home page, one localized home page, and a representative guide such as [Blind Gomoku](https://nnoppons.github.io/imp-plan/games/blind-gomoku/). Check that the HTML, canonical, language links and visible content match the published version. Request indexing for a small set of key pages if useful; the sitemap is the appropriate discovery mechanism for the entire collection.
4. Check a live guide in Google's [Rich Results Test](https://search.google.com/test/rich-results) for its breadcrumb markup. The local validator checks data and links, but it is not Google's test and cannot predict search appearance.
5. Monitor Page indexing and Performance over time. Look for actual indexed URLs, queries and impressions. Do not report traffic or ranking gains without those observations.

Google notes that recrawling can take days to weeks, may not lead to inclusion, and repeated requests for the same URL do not speed it up. See [requesting a recrawl](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl).

### GitHub Pages robots scope

The project's `public/robots.txt` is served at `/imp-plan/robots.txt`. Google's crawler rules are read from the host root, `https://nnoppons.github.io/robots.txt`; a project-subdirectory file does not control crawling. The current project file permits crawling and provides the sitemap URL, but submitting the sitemap through Search Console is the practical discovery route for this repository. Do not add blocking directives to the project or attempt to change another repository's host-wide policy. See Google's [robots.txt location rules](https://developers.google.com/crawling/docs/robots-txt/create-robots-txt).

## Maintaining the content

| Content | Source |
| --- | --- |
| Game IDs, season, player counts, genres and English slug basis | `src/catalog.json` |
| English quick rules | `src/tutorials.json` |
| Translated game titles and objective summaries | `src/locales/catalog.json` |
| Static labels, route helpers and metadata | `scripts/site-data.mjs` |
| App document renderer and sitemap | `scripts/render-pages.mjs` |
| Static game guide renderer | `scripts/game-guides.mjs` |
| Actual fan rules, caveats and evidence notes | `docs/rules/` |

Run `npm run build` to regenerate the app documents, guide pages, sitemap and offline app-document list. Do not hand-edit the generated home/season HTML. Preserve existing English guide slugs when renaming a game; changing the catalog's English title currently changes the slug and therefore needs an explicit migration.

`node scripts/check-discovery.mjs` validates the built output. It checks canonical and alternate relationships across all languages, language declarations, visible localized game summaries, title/share agreement, JSON-LD, local links and assets, per-game practice targets, sitemap coverage and the retained verification file. Browser tests additionally check the JavaScript-disabled navigation and mobile layout. The offline app shell includes all 20 localized home/season documents; static guides are readable online and are not part of the offline practice guarantee.
