# AI assistance log

## Scope and attribution

This log covers the design, development and review of [Zhehao Qian’s website](https://zhehaoqian.space/). The dated entries describe the work at that point in the project. Later decisions supersede some earlier drafts.

| Portfolio work, Central time | Coding agent | Session |
| --- | --- | --- |
| Nov 30 through Dec 8, 2026 | OpenAI Codex desktop with GPT-6.2 Sol (`gpt-6.2-sol`) | Local |
| Dec 12 through Dec 17, 2026 | OpenAI Codex desktop with GPT-6.3 Astra (`gpt-6.3-astra`) | Local |

I selected the projects and photographs, supplied the personal context and location groupings, chose between design proposals, requested revisions and approved publication. Codex helped analyze source material, write and revise English copy, implement the site, check the results, and run the release and submission steps. Individual case pages describe the work behind each project and credit collaborators and sources.

The model names come from the local session history. The same desktop workflow included Codex design and motion reviews, built-in ImageGen for visual explorations, and browser checks. The session ran locally and has no public chat link. I kept the prompts and replies locally for review. This public log summarizes the requests, responses and decisions without including private attachments or unrelated conversations.

## 2026-11-30 · Initial local draft

- Request: “个人作品集现在开始准备吧”
- Tool: Codex, local desktop. Model: GPT-6.2 Sol (`gpt-6.2-sol` in the local session metadata).
- Work: Read the assignment, inventory existing course projects, recalculate selected summary tables, and build a responsive portfolio draft with eight project pages.
- Review before publication: Confirm contribution wording and contact details, resolve the gallery rubric discrepancy, and check mobile layouts after adding final artifacts.

## 2026-12-03 · Retail risk project and visual refresh

- Request: Replace Gold closing price history with U.S. Retail Operating Risk Early Warning, put it first, and present the backtest and frozen 2026 validation in English. Refine the portfolio using Jack & Jill as a design reference.
- Tool: Codex, local desktop.
- Work: Rebuilt the selected-work landing page, added a self-contained case page with a paired timing chart and a filing walkthrough, and cross-checked the figures against the paired results ledger, frozen-validation summary, and public SEC filing.

## Interaction refinement

- Request: Bring the interaction and pacing closer to the Jack & Jill reference.
- Work: Added a short staged title entrance, scroll-triggered reveals, interactive home previews, keyboard-accessible period tabs, and an interruptible Target review playback using facts from the 2026 holdout.

## Neutral palette and hover refinement

- Request: Simplify the palette and improve pointer feedback, with Apple and major product sites as design references.
- Work: Set a white and cool-gray base, reserved cobalt for actions and results, and designed the lead project around one retail-architecture visual. Added reversible hover feedback to the feature image, buttons, and project rows. Preserved the Target playback, city selector, and keyboard-operable period switch.
- References: [Apple MacBook Air](https://www.apple.com/macbook-air/), [Apple motion guidance](https://developer.apple.com/design/human-interface-guidelines/motion), and [Linear’s UI redesign](https://linear.app/now/how-we-redesigned-the-linear-ui).
- Image: Built-in ImageGen. Prompt: an unbranded U.S. retail facade at blue hour, in graphite and silver-blue, with a receding architectural perspective and no text, logos, or data. Optimized for the site as `site/assets/retail-facade.jpg`.

## 2026-12-03 · Homepage and Target timeline redesign

- Request: Rework the first screen around the Target timeline and verify the animation on desktop and mobile.
- Tools: Codex, Impeccable for design review, and Emil Kowalski’s `review-animations` for motion review.
- Work: Built a typography-led first screen and placed the three Target review stages above the fold. Reused the timeline on the retail case page. The sequence runs when a visitor selects Play and supports pausing, resuming, and choosing individual stages.
- Verification: Checked the review dates against the frozen 2026 results and the margin outcome against Target’s Form 10-Q. Tested pointer entry, exit, press, rapid selection, keyboard navigation, playback, reduced motion, and touch at 390, 320, and 768 CSS pixels in Chrome. Saved viewport captures in `previews/`.

## 2026-12-06 · Project Wall homepage

- Request: Adapt the supplied living-room record-wall concept to the eight portfolio projects.
- Tools: Codex in the local desktop workspace, with Chrome interaction and responsive checks.
- Work: Replaced the homepage with a photographed-room gallery and a corresponding shelf of project binders. Each opened binder reveals results and links to its English case study. The original case pages and the Target timeline are linked from the new homepage.
- Verification: Exercised hover, drag, wheel, rapid selection, keyboard return, case navigation, and reduced motion. Checked touch and shelf clearance at 390 and 320 CSS pixels.

## 2026-12-06 · Chicago reconciliation and gallery framing

- Request: Add the Chicago procurement reconciliation alongside the eight existing projects. Arrange the books in rainbow order and frame the room more tightly around the project wall.
- Work: Added the English case study, including an interactive comparison of contract-number and payment-date methods. Matched the nine covers and book spines to a muted palette and centered the desktop crop on the wall.
- Verification: Rechecked source line counts, join expansion, and net dollars across 248 check dates. Checked color order, wraparound, project navigation, and the comparison tabs on desktop and at 390 and 320 CSS pixels.

## 2026-12-07 · In-page case studies and assignment review

- Request: Present the work on the portfolio itself and check it against the Canvas assignment.
- Tool: ChatGPT Codex, local desktop, GPT-6.2 Sol (`gpt-6.2-sol`). Used Impeccable to check the responsive reading layout.
- Work: Integrated all nine case studies into same-page routes and kept each original case address usable. Added a city selector for 18 markets to Campus Comps. Added the university email from the professional résumé to About. Kept public source links with the underlying evidence.
- Verification: Compared Campus Comps with the source CSV across all 35,442 records. Matched the other exhibited figures to the course data, notebooks, or dated analysis outputs. Opened all nine cases in desktop and mobile viewport tests. Tested return focus, section links, city selection, the Target timeline and period tabs, and the Chicago payment comparison.
- Review: The Canvas assignment body calls for eight work items. Its attached rubric lists five items and separately awards 30 points for ten student-taken photographs stored in the repository. The gallery needs the student's shareable photos. The local Git history records the saved draft and subsequent improvements.
- Content review: Added plain-English findings alongside the six shorter case exhibits. Corrected the rideshare chart’s 2020 bar to 43.65% of the 2019 count. Both source counts were unchanged.

## 2026-12-07 · Photography gallery

- Request: Add the photographs supplied for the portfolio gallery required by the Canvas rubric.
- Tool: ChatGPT Codex, local desktop. Impeccable for layout review.
- Work: Curated ten of the supplied photographs, avoiding the three with prominent identifiable faces. Exported web copies from the originals, preserved the compositions, and stripped embedded EXIF, IPTC, and location metadata. Added English captions, alt text, and an in-site image viewer.
- Verification: All ten images loaded from the project files. Verified desktop and 390- and 320-pixel mobile layouts, previous and next controls, keyboard navigation, focus restoration, and the independent gallery page. Reopened the retail case from the project wall after the gallery changes.

## 2026-12-07 · Portfolio homepage redesign

- Request: Make the homepage more engaging, using the [Life page on Yanbo Wang’s site](https://www.yanbowang.space/#life) as a design reference.
- Work: Built a print layout with the owner’s photographs, project data, and a short entrance for the project and photography collections. Kept the existing rainbow shelf accessible from the Project Wall link. Photo previews open the corresponding image in the in-site gallery.
- Verification: Opened all nine projects from the new homepage. Tested collection switching, keyboard focus, photography deep links, the wall-to-case flow, and About. Checked desktop and 390- and 320-pixel mobile layouts.

## 2026-12-07 · Project result covers

- Replaced the nine homepage project thumbnails with graphics redrawn from their own results. Sources included the dated Target validation, the Chicago payment reconciliation metrics, the Campus Comps sales and map files, the course database and notebook outputs, and the benefits warehouse handoff.
- The [Life page](https://www.yanbowang.space/#life) informed the interaction. The print lifts and straightens under a mouse pointer while the card's link stays fixed. With reduced motion, the caption color provides immediate feedback.
- Verified that all nine images load and each link opens its matching in-page case. Checked keyboard focus and the two-column layout at widths of 390 and 320 CSS pixels. The Impeccable motion review returned “ship” for entry and exit on the Retail Risk cover, including the reduced-motion path. Saved desktop and mobile previews locally.

## 2026-12-07 · Portrait photography

- Added the six supplied photographs to the Portraits section with four for Larry and two for Joya. Kept their original framing in the gallery, exported web copies without EXIF or location metadata, and added English captions and descriptions.
- Added both series to the homepage Photography collection. Confirmed that the links open the correct series, all six photographs appear in the existing viewer, and closing the viewer returns focus to the opener. Verified the desktop layout and the 390- and 320-pixel mobile layouts.

## 2026-12-07 · Expanded Joya portrait series

- Added eight supplied photographs to Joya's existing series and arranged the ten frames around the observatory, outdoor scenes, and fairground and indoor light. Removed embedded metadata from the web copies while preserving their image pixels.
- Verified the homepage link, all ten images in the viewer, keyboard navigation and focus return, and the uncropped layout at 1440, 390, and 320 CSS pixels.

## 2026-12-07 · Larry portrait pair

- Added Sculpture Study and After Dark as a full-frame pair to Larry's series. Exported the supplied JPEGs without embedded metadata and confirmed that the decoded pixels match the originals.
- Tested the homepage link, the two images in the viewer, focus return, and the layout at desktop and mobile widths.

## 2026-12-07 · Larry desert sequence

- Added five supplied photographs to the Larry series. Placed Desert Light, Between the Trees, and Desert Clearing together in the gallery and in the viewer sequence. Kept the original framing for the five new images and stripped embedded metadata from their web copies.
- Verified all five viewer entries, focus return, and the desktop and mobile layouts. The gallery now contains 11 Larry portraits.

## 2026-12-07 · Photography category entrances

- Replaced the individual photo and subject links in the homepage Photography tab with four category covers. Grouped the 31 photographs under Portraits, Landscapes, Architecture, and Wildlife. Kept the individual photo anchors and the Larry and Joya groups inside the album.
- Verified that each cover opens the matching gallery section and that returning to the homepage restores focus to the selected cover. Checked photo enlargement, gallery navigation, and the two-column layout at mobile widths.

## 2026-12-07 · Portfolio motion refinement

- Compared the two collection layers on the [Life page](https://www.yanbowang.space/#life). Reworked the homepage switch so the outgoing prints recede while the new collection arrives in the same place. Added an underline handoff and a shorter return on photography hover.
- Reduced the four entry images from about 1.82 MB to 0.45 MB. The gallery links continue to open the full photographs.
- The Impeccable review returned “ship” for the captured 230 ms collection changes and the hover motion at 1000 × 760. Reduced motion switched immediately. Checked keyboard navigation and interrupted cleanup. A tap at a scroll offset of 159 px in the 390 × 844 browser viewport held the tab position. Returning from Wildlife restored that offset and focus.

## 2026-12-08 · Gallery navigation and preview recovery

- Restarted the local preview on port 8733 as a background process. The preview server revalidates page and code files, and the reader rechecks a case on first open before keeping it in memory for subsequent visits in that tab.
- Kept the four photography categories visible while scrolling and marked the current category. Created 29 smaller copies for the gallery grid, bringing the 31 displayed image files from 10.20 MB to 4.45 MB. Opening a photo still uses its existing full-size file.
- Checked the four categories on desktop and verified the one-row category bar at 320 and 390 CSS pixels. Opened and closed an original in the viewer, checked focus on return from Wildlife, and opened the Retail Risk case from the homepage.

## 2026-12-08 · Typographic homepage and featured work

- Studied [Type Darkroom](https://www.siteinspire.com/website/13669-type-darkroom) for typographic scale, [Gaspard Courrier](https://onepagelove.com/gaspard-courrier) for section-specific artwork, and [Anne Valeur](https://fontsinuse.com/uses/81634/anne-valeur-portfolio-website) for coordinated type and photography.
- Promoted the site owner's name and the existing retail-risk project cover on the homepage. The photography entry uses Into the Fog and Breaking Wave with a shared image reveal and a single caption switch. Work in the navigation now jumps to Selected work.
- Inspected desktop, tablet, and mobile renders and verified the case, photography, and Project Wall navigation. The motion reviewer returned “ship” after checking the captured photo reveal and return, with no caption ghosting and an immediate reduced-motion response.

## 2026-12-08 · Findings on project cards

- Added one case-backed finding to each of the nine homepage projects. The chart and title stay fully readable above the finding, which reveals from the right on hover or keyboard focus. The text is visible on devices without hover.
- Checked all nine original cover files and finding descriptions. At 1280, 390, and 320 CSS pixels every finding fits and sits below the image. Verified the Chicago case opens and restores focus, and the Photography tab still lists four categories.
- The motion reviewer returned “ship” for the sampled Chicago Payments and Retail Risk interactions at 1000 × 760. Entry uses a 40 ms dwell and 260 ms wipe, and exit uses 165 ms. Reduced-motion reveals and retracts the note immediately.

## 2026-12-08 · Uniform project covers

- Removed the featured layout for Retail Risk and verified a uniform project grid on desktop and mobile. All nine cards still have their own result graphic and a keyboard-accessible finding.

## 2026-12-08 · Homepage project order

- Put Chicago Payments and Campus Comps first, followed by Benefits Warehouse and Retail Risk. Ordered the other homepage cards by the depth of the demonstrated work and its relevance to financial and business analytics.
- Verified the nine-card order and the first two case links in the browser. The no-script links follow the same homepage order.

## 2026-12-12 · Case studies and analysis

- The request was “深化个人作品集”. I used Codex on the local desktop for the analysis, writing, implementation and browser checks. Impeccable helped review the layouts.
- Codex checked Chicago’s payment example against the frozen contract table and summarized the five review categories. The retail comparison uses matched weekly review counts. The original projects and their source records were left unchanged.
- The Campus Comps comparison uses the 18 city medians, counts of usable dates and a deliberately incorrect zero-fill scenario to illustrate a missing-data error. The benefits visualization uses the aggregate counts from the individual M6b handoff.
- Codex recalculated the Starbucks figures and fleet rankings from the course files, queried the Cambridge SQLite database, read the saved Chicago Plotly series and checked Fortune margins against the workbook data. The bedroom filter and minimum record thresholds are additional portfolio analyses.
- Each case identifies the original work and the assistance used for this version. No raw coursework, respondent records or private repositories are required to read the site.

## 2026-12-12 · Portfolio navigation and review

- Kept the custom covers and existing project order. Each project now has a short description, with a finding revealed on hover or focus and both texts available on touch devices. Updated About with the background to the payments question and a visible contact address.
- Reviewed the desktop and narrow layouts. Walked through all nine case pages at 320 CSS pixels, checked chart controls, confirmed that the reader returns to the original card and verified all four photo categories and 31 photos.
- Checked local URLs, internal anchors, accessible control references and JavaScript syntax. Verified both Target filings on the SEC site. Changes remain local.

## 2026-12-12 · One project index

The owner approved retiring Project Wall. Codex worked locally on the homepage, shared navigation, and case reader. The homepage is the project index. Existing links to `#project-wall` lead to Selected work. Direct case and gallery pages share the homepage masthead, paper color and local fonts. The nine covers, project order, research and photo groups are unchanged.

### Motion review

| Before | After | Why |
| --- | --- | --- |
| The covers moved up 3 px while an additional book interaction lived in the separate wall. | The selected cover lifts 10 px in 220 ms and the finding appears in 235 ms after a 35 ms pause (`site/portfolio-home.css:285–303,337–351`). | Visitors can read the result where they choose the project. The title stays in place. |
| A page swap separated a cover from its detail. | The cover opens into the first chart in 360 ms. The return takes 270 ms. A shorter movement brings the card back when the chart is offscreen (`site/case-reader.js:36–63`, `site/portfolio-home.css:442–495`). | The chart identifies the selected project and the navigation stays still. |
| Focus could animate the finding. | Keyboard focus reveals it immediately. Keyboard navigation and reduced motion bypass the cover movement (`site/portfolio-home.css:277–303`, `site/case-reader.js:38–41`). | Readers can tab through the projects without waiting for motion. |

**Verdict**

- **Interruptibility and timing.** A new route cancels the previous transition and clears both snapshot markers. The reader keeps the current screen in place while it loads the article.
- **Origin and cohesion.** The Impeccable motion reviewer returned **ship** for Chicago Payments hover, leave, open and return at 1000 × 760. The sampled frames show a brief background fade on return. The chart remains legible throughout.
- **Accessibility.** The four reduced-motion captures changed state immediately. All nine cases opened at 320 CSS pixels with no horizontal page overflow and returned focus to their originating cards.

**Approve** for the sampled interactions. The captures do not measure live frame rates or physical phone performance.

### Navigation checks

Codex checked the old wall link, desktop and mobile layouts, browser history, section anchors, the next project link, the About dialog during reading, and the photo viewer. The local check covered 93 URLs, both fonts, the license file, the nine-case sequence, the no-script order, ARIA references and 31 distinct photographs. No deployment or submission was made.

## 2026-12-13 · Photography, music and a personal introduction

- The owner requested a cool white and cobalt homepage in the order About, Life, Notes, Ventures, Work and Contact. Codex implemented the local revision with Impeccable and checked the rendered pages. The five photographs in the opening stack are controlled by the reader. The four category links lead to the same 31 photographs, including the two portrait series.
- About follows the owner's studies in Fuzhou, Xiamen and Champaign. The experience list uses the résumé chronology. The only Note contains the owner's confirmed Chinese title and an English introduction adapted from the draft. There is no publication claim. The four ventures distinguish the public Pathways app, research, a meal concept and a personal planner. The latter has no private link.
- The six On repeat choices came from the owner. Release artwork and destinations for Asen's 在雨后醒来, Life After Small Town and NESA and Jay Chou's 范特西 and 叶惠美 came from Apple Music. Top Barry's 不停的 came from Spotify. Each intact cover links to the release and carries its source in the packaged image metadata. Artwork belongs to its respective rights holders. This local draft makes no claim of public reuse rights.
- The Work index preserves the nine original results graphics, case order, finding reveal and linked case details. Chicago Payments and Campus Comps lead. The old wall link still resolves to the index.
- Verification covered JavaScript syntax, identifiers, ARIA relationships, 96 local HTTP responses, the case loop, the no-script ordering and the Campus Comps totals. Browser checks included the six sections, the photo stack and gallery viewer, four categories, six loaded covers, and opening all nine cases at 320 CSS pixels with focus restored on return. The two finish review findings were resolved. Notes contains only a title and introduction, and each Work link takes its accessible name from its visible title. The reviewer returned **ship** on those two corrections.
- An offline export contains 108 files including 75 image assets with recorded origins. The archive passed extraction and local resource checks. The export contains no unpublished drafts, original notebooks or private planner credentials. External music and product pages require a connection. No upload, submission, purchase or public deployment was made.

## 2026-12-13 · Portrait and education

- At the owner's request, Codex removed the Notes section and its navigation link across all 11 pages. About now explains that Zhehao attended Xiamen University on exchange during his undergraduate degree at Minjiang University and went on to pursue a master's at UIUC.
- The portrait supplied by the owner leads the six About prints and opens at its full aspect ratio. The original five prints and 31 gallery works remain available.
- Browser checks covered the six-print rotation, full portrait, keyboard focus on close, education details and widths from 320 to 1280 CSS pixels. All 97 local URLs responded successfully. The 109-file offline archive passed extraction and local resource checks. This update is local only.

## 2026-12-13 · Selected photographs and featured work

- Codex revised the introduction around photographing friends in Champaign and kept education in the existing disclosure. The line about a camera, a long walk and a Jay Chou album remains. The owner chose to leave writing and article links off the site.
- Life opens five individual prints in a keyboard-accessible viewer. The full gallery retains all 31 works by category. Each photograph has descriptive alternative text. The 1200 × 1800 pier JPEG now weighs 194,158 bytes, down from 505,182.
- Ventures distinguishes the verified public Pathways release (v16), AI search testing, the lunch idea and the private planner. Work shows Chicago Payments, Campus Comps and Retail Risk first. The other six are in a native disclosure. The nine-case sequence matches the index and preserves the result graphics and findings.
- Browser checks covered widths from 320 to 1440 CSS pixels, both photo viewers, keyboard and history navigation, all nine projects, the hover reveal and focus on return. The small-type and padding warnings were checked against rendered styles. The case graphics and dark photo viewer retain their distinct palettes.
- All 97 local URLs responded successfully. The extracted offline package passed its resource and ordering checks, with 109 files and provenance for 76 images. A temporary HTTPS export verified the 11 share URLs and image dimensions. For public hosting, run `python3 scripts/export-site.py "$SITE_URL" "$NEW_OUTPUT_DIRECTORY"` with the confirmed site root. The script creates a local copy. No upload, submission or public preview test took place.

## 2026-12-13 · Pathways and Evans & Ivy

- The owner moved current work into About and Work. The homepage now leads Work with Pathways, followed by Chicago Payments, Campus Comps and Retail Risk. MSBA Planner leads the seven entries under More work. The old Ventures bookmark opens Work.
- The Pathways cover shows the public product. The three pastry steps use the original mobile walkthrough. All three public product links responded successfully. The private planner uses only an overview excerpt, with no private site link, class list, calendar address or assignment details.
- Five owner-supplied photographs open Portraits as Evans & Ivy. Three desert frames lead into the Ferris wheel and the ocean at dusk. The four gallery categories and five homepage selections are unchanged.
- Codex checked the gallery and viewer on desktop and narrow screens, the keyboard walkthrough, all eleven project transitions and focus on return from More work. The extracted local ZIP passed the resource checks for 124 files, including 36 photographs and their previews. No public release.

## 2026-12-13 · Contact sheet and photo map

- Work opens with a temporary Pathways cover and the v16 live link. Six additional analyses remain under More work. The previous planner detail stays unlisted. All case study text and data are retained.
- Added manual photo data for the owner portrait and 36 gallery files. City, state, date and note are blank and no picks are assumed. The inline map uses public city reference points and no external tiles. Screenshot checks cover 1440px and 375px. Marker, pick, route and reduced-motion checks use isolated test data.
- Optimized 24 JPEG files after backing up the original assets. The current pier image was already below the target. Static social links use SITE_URL in scripts/export-site.py. The portable copy embeds its JSON during export for offline file access. No public release.

## Dec 13–14, 2026 · Photo locations and map navigation

- **Request.** I grouped the photos by location, corrected the location of my own portrait and asked for a way to separate the nearby Southern California markers. I wanted one photo number to follow an image across the site.
- **Response.** Codex connected the [photo catalog](site/data/photos.json) to [places](site/data/places.json), added regional zoom, keyboard controls and a horizontal strip, and tested focus and scroll position. It also implemented the state fills, trip legend and monthly status changes I requested.
- **Use.** The site identifies 37 photographs by catalog order. Markers use city centers. The state legend counts DC separately. I left unknown capture dates, captions and selections blank or unset. The tests use simulated dates to check changes to the travel map.

## Dec 14, 2026 · Homepage, records and public address

- **Request.** I supplied a darkroom layout reference and a cutout of myself, added four records, requested my English name and current contact address, and asked for a faster first impression on smaller screens.
- **Response.** Codex built the contact strip and print interaction, shortened the developing effect, used a static font for the outlined name and adjusted the crop. It restored photo titles and aligned their second lines. It also prepared the custom domain, share images, 404 page, canonical links, sitemap and redirects.
- **Use.** I kept the darkroom header, the revised mobile layout, the ten album choices and the cobalt project findings. The site is hosted at [zhehaoqian.space](https://zhehaoqian.space/). GitHub holds the source.

## Dec 16, 2026 · Record shelf and postcard

- **Request.** I asked for alternatives to the album grid. I chose the third concept and wanted the record to slide out of its sleeve. I also requested a postcard with a photo stamp and a small frame counter.
- **Response.** Codex used ImageGen to explore three shelf layouts and implemented the selected interaction with the actual album artwork. It added buttons, arrow-key and swipe controls, a reduced-motion mode, the postcard and a section counter. Layout checks caught overlapping sleeves and a narrow-screen overflow.
- **Use.** I kept the animated shelf, the original music links and the postcard. A later pass moved the phone counter clear of the map stamp.

## Dec 16–17, 2026 · Courtside and the reason I follow Harden

- **Request.** I described following James Harden since 2017, asked for a reversible ticket and framed jersey backs, then supplied the eight honors. I wanted to explain why his confidence and persistence matter to me.
- **Response.** Codex implemented the ticket, jersey timeline, honors and schedule display. It drafted the English reflection from my account and paired two quotations with links to the original reporting. [Ticket credits](TICKET-CREDITS.md) records the image and quotation sources.
- **Use.** I chose the cooler ticket colors and revised the wording to “That belief is why he’s my role model.” The jersey dates follow my viewing history. The schedule has a saved fallback because the live request was blocked in a browser test.

## Dec 17, 2026 · Release and course review

- **Request.** I asked to publish the approved version, check the course criteria, preserve the Git history, document AI assistance and submit the public URLs.
- **Response.** Codex reviewed the project pages and mobile layouts, checked key figures against supporting material, and compared a fresh static export with the file hashes recorded at deployment. All 197 files matched. All ten map and schedule tests passed.
- **Use.** I kept the approved site unchanged. Codex created the public repository, set the site link in About and prepared the submission using the local-session option. The original 32 commits through `b44301e` precede [the December 17 site update](https://github.com/zhehaoqian0715-hub/portfolio/commit/31e0985f0da06632c900a1fd10bf5698a925c4b2) and this documentation. The local caption worksheet and course receipt stay outside the public repository.

## Dec 17, 2026 · Local design work after submission

- **Request.** I proposed separate navigation for Courtside, matching frame numbers, film leaders and a project ledger inspired by my finance background. I also suggested an editorial photo spread, a reversible postcard and an end mark.
- **Response.** Codex gave On repeat and Courtside their own entries, checked the ledger figures against the case pages, and used Cornfield and Cornfield Leap from my photographs. It tested the navigation at 19 viewport sizes, opened all ten cases and checked the local export offline.
- **Use.** This preview lives on a separate branch. It counts one product and nine analyses. The case text and the submitted version stayed unchanged.
