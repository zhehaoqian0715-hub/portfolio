---
name: "Zhehao Qian | Life and work"
description: "A personal portfolio of photographs, records, experiments and analytical work on cool white paper."
colors:
  accent: "#1645d8"
  accent-hover: "#0d32a9"
  paper: "#fafcff"
  print: "#ffffff"
  ink: "#101522"
  navigation: "#343b4a"
  muted: "#4a5669"
  quiet: "#566277"
  line: "#d8dfeb"
  control-border: "#b9c4d7"
  surface: "#eff3fb"
typography:
  display:
    fontFamily: 'Manrope, "Helvetica Neue", Arial, sans-serif'
    fontSize: "clamp(4.5rem, 7.9vw, 6rem)"
    fontWeight: 790
    lineHeight: 0.98
    letterSpacing: "-.04em"
  headline:
    fontFamily: 'Manrope, "Helvetica Neue", Arial, sans-serif'
    fontSize: "clamp(2.4rem, 4vw, 3.6rem)"
    fontWeight: 790
    lineHeight: 1.08
    letterSpacing: "-.04em"
  title:
    fontFamily: 'Manrope, "Helvetica Neue", Arial, sans-serif'
    fontSize: "clamp(1.15rem, 1.95vw, 1.54rem)"
    fontWeight: 730
    lineHeight: 1.3
    letterSpacing: "-.03em"
  introduction:
    fontFamily: 'Manrope, "Helvetica Neue", Arial, sans-serif'
    fontSize: "clamp(1.04rem, 1.47vw, 1.28rem)"
    fontWeight: 485
    lineHeight: 1.55
    letterSpacing: "-.019em"
  body:
    fontFamily: 'Manrope, "Helvetica Neue", Arial, sans-serif'
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: 'Manrope, "Helvetica Neue", Arial, sans-serif'
    fontSize: ".94rem"
    fontWeight: 650
    lineHeight: 1.55
  link:
    fontFamily: 'Manrope, "Helvetica Neue", Arial, sans-serif'
    fontSize: ".94rem"
    fontWeight: 680
    lineHeight: 1.55
  counter:
    fontFamily: '"JetBrains Mono", ui-monospace, Menlo, monospace'
    fontSize: ".78rem"
    fontWeight: 400
  detail:
    fontFamily: 'Manrope, "Helvetica Neue", Arial, sans-serif'
    fontSize: ".9rem"
    fontWeight: 400
    lineHeight: 1.45
rounded:
  circle: "50%"
  action: "999px"
  select: ".38rem"
spacing:
  tight: ".35rem"
  inline: ".5rem"
  row: "1rem"
  group: "1.5rem"
  print-edge: "clamp(.44rem, .8vw, .73rem)"
  gap: "clamp(2.5rem, 5vw, 4.75rem)"
components:
  navigation:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.navigation}"
    typography: "{typography.label}"
  navigation-current:
    textColor: "{colors.accent}"
  print-button:
    textColor: "{colors.ink}"
    size: "2.75rem"
    rounded: "{rounded.circle}"
    padding: "0"
  print-button-hover:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.print}"
  background-disclosure:
    textColor: "{colors.accent}"
    typography: "{typography.link}"
  photo-link:
    textColor: "{colors.ink}"
  album:
    textColor: "{colors.ink}"
  work-row:
    textColor: "{colors.ink}"
    padding: "1.02rem 0"
  case-action:
    textColor: "{colors.print}"
    backgroundColor: "{colors.accent}"
    rounded: "{rounded.action}"
    padding: ".56rem 1rem"
  case-action-hover:
    backgroundColor: "{colors.accent-hover}"
  measure-choice:
    padding: ".55rem .1rem"
  study-select:
    textColor: "{colors.ink}"
    backgroundColor: "{colors.print}"
    rounded: "{rounded.select}"
    padding: ".4rem .5rem"
  month-range:
    height: "2rem"
    width: "calc(100% - 2.22rem)"
---

# Design System: Zhehao Qian | Life and work

## Overview

**Creative North Star: "The Photo Album"**

Zhehao’s photographs give the portfolio its color and sense of place. Cool white margins leave room to look at each image. A handwritten ZQ and a few cobalt words tie the photographs to the person behind the camera.

The typography stays upright even when a print or record sleeve tilts. Captions sit below the artwork. As the material becomes denser, narrow rules and aligned columns make the analytical work easy to scan.

**Key Characteristics:**

- A cobalt signature and dark type on cool white paper.
- Original photography, complete album covers and legible project graphics.
- Square edges, subtle shadows and space around each group.
- Short labels in English with Chinese names and titles retained.

## Colors

The page carries a single blue accent. Each photograph, release and case graphic keeps its own palette.

### Primary

- **Cobalt** (#1645d8) marks the signature, surname, current section, links and keyboard focus.
- **Deep cobalt** (#0d32a9) darkens the default filled case action on hover.

### Neutral

- **Cool white** (#fafcff) covers the page and the sticky masthead. **Print white** (#ffffff) edges the photographs and backs the case graphics.
- **Ink** (#101522) gives headings and body copy the strongest contrast. **Slate** (#343b4a) sets inactive navigation links.
- **Muted blue grey** (#4a5669) carries descriptions and artist names. **Quiet blue grey** (#566277) carries photograph numbers, locations and project types.
- **Pale blue grey** (#d8dfeb) separates sections and rows. **Control grey** (#b9c4d7) outlines the photo controls.
- **Ice blue** (#eff3fb) fills default table headers. Individual studies can tint chart surfaces with their own series color.

**Ticket colors.** Both sides of the stub use the same cold white (#f3f7ff). Keep the court cobalt, the perforation blue-grey and the UNO stripe Cleveland wine (#730039) with white lettering. Preserve the original team mark and framed jerseys.

**Work colors.** Set every finding in cobalt. The title and arrow turn cobalt on hover or keyboard focus. Preserve each case’s own colors in its charts and cover.

## Typography

Manrope is the local variable face for English text, with Helvetica Neue, Arial and sans-serif fallbacks. The scale changes with available width. A short name can sit very large beside a print, while an index entry stays close to body size.

### Hierarchy

- **Display** (790, 4.5–6rem, 0.98) sets the English name. The smaller Chinese name (550, .22em) stays together beside the surname.
- **Headline** (790, 2.4–3.6rem, 1.08) marks a section. **Title** (730, 1.15–1.54rem, 1.3) identifies a project.
- **Introduction** (485, 1.04–1.28rem, 1.55) fits a short paragraph (38ch). **Body** (400, 1rem, 1.55) carries descriptions. Longer passages have more width (60–62ch).
- **Label** (650, .94rem) serves navigation. **Link** (680, .94rem) adds weight to actions. **Detail** (400, .9rem, 1.45) keeps case summaries compact.
- **Counter** (400, .78rem) uses JetBrains Mono with system monospace fallbacks for the current photo and total.

**Photograph captions.** Set the title from `photos.json` in Manrope 600 at .9rem. Keep the number and location together on a second line in JetBrains Mono at .6875rem. Omit empty titles. Align both lines across each row of Life prints.

## Layout

Center the main content and masthead on the same measure (1192px maximum). The combined side margins grow with the viewport (2.25rem to 10rem at 10vw). Start each chapter after About with a short perforated leader showing the two-digit frame number and the chapter name. Keep 2.5–4.75rem of padding above each leader. Use smaller gaps within a row (.35–1rem).

The introduction pairs text and photographs (42fr and 52fr with a 6% gap). Long sections use a sticky heading column (24%) and a reading column after a gap (5%). In Life, the horizontal photograph occupies the left page of a spread. Two pairs of vertical prints sit to the right, with captions below each photograph. The record shelf fans out around the selected album. Jay Chou’s five albums stay together in release order in the catalogue.

- At 1040px and below, tighten both split layouts, place the role under the institution and keep dates aligned.
- At 880px and below, place the lead photograph above four prints. Below 600px, wrap those four into two pairs.
- At 760px and below, put the method beside the thumbnail under the title. Keep the amount at the right edge of the ledger.
- At 760px and below, stack the photograph beneath the introduction and release the sticky headings. Allow the English name to run inline (2.3–4.9rem). Reduce the masthead height (4.9rem to 3.7rem).
- At 760px and below, show two sleeves on either side of the selected record and center the counter below the artist.
- At 700px and below, open the numbered index from a button named for the current chapter. Escape closes the index and restores focus to the button. Tighten captions and grid gaps at 380px, then reduce the combined side margins to 1.5rem at 355px.

## Elevation & Depth

A narrow contact shadow and a softer shadow below it give depth to the prints and album covers. White edges separate overlapping photos. A temporary white frame follows the project graphic as a case opens. Regular sections and project rows stay flat.

**The Print Rule.** Keep shadows attached to the artwork as it moves. Use spacing and fine lines to separate the surrounding text.

## Shapes

Photographs, release covers and case graphics have square corners. The two photo controls are circles (2.75rem across) with thin outlines (1px). Filled case actions have fully rounded ends (999px). Study selectors use a much smaller corner radius (.38rem). The arrow icons share rounded stroke caps and joins.

## Components

### Masthead and links

Pair the original ZQ drawing with seven links in frame order. The current link has a cobalt underline (2px). Hover turns links blue. Keyboard focus has a visible outline (2px with 4px offset). A horizontal arrow leads to a gallery or case, and a diagonal arrow signals a release, external site or email.

### Experience and education

A native disclosure keeps the biography short. Rotate its plus sign (45°) when open. Separate rows with thin lines, emphasize the institution and use tabular figures for dates.

### Photographs

Six prints share one live caption and count. Show the front photo and two edges behind it. The first print opens the full portrait of Zhehao. The other five link to their gallery entries. Keep the buttons, left and right arrow keys and horizontal swipe available for changing photographs. The circular controls turn cobalt with a white arrow on hover or focus.

Life presents five individual photographs with captions. Each opens in a viewer that cycles through the five selections. The full gallery keeps all photographs at their original aspect ratios, grouped by Portraits, Landscapes, Architecture and Wildlife. Keep the Evans & Ivy, Larry and Joya series together.

The contact sheet uses square cells and hand-drawn cobalt marks only for picks. Photographs start at No. 01 in data/photos.json order across the gallery, map strip, home page and viewer. Chapter labels use FR 01 onward. Both use JetBrains Mono. Use a light, 5px perforation strip and a 125ms shutter fade, disabled with reduced motion.

### Photo map

The cancellation stamp follows the active album or region. Show its count in the lower arc. When there is no known sequence of months, offer “Trace album order” and connect each location once, in order of first appearance in the album. Collapse groups in the national view. Keep the route opt-in. Use 220ms to stamp the new selection and 480ms to draw the line. Keyboard input and reduced motion show the result immediately.

Use the inline US Atlas boundaries. Read destinations, month-level status and regional views from data/places.json. Use dark blue for visited places and light blue for bookings. Tint each outline by its highest current status, with visits taking precedence. Match the legend swatches to the outlines and use postal codes to keep the District of Columbia separate from Washington state. A thin ring indicates photographs matched by the city name in data/photos.json. Only ringed points open an album or a region. Keep the route off by default and avoid drawing a path through dates with uncertain order. Place city photographs in a full-width row beneath the map. Preserve each aspect ratio. Keep 44px touch areas and return focus to the selected city marker on Escape without scrolling.

### Record shelf

The selected square cover sits in front on a clear ledge. Each side cover selects its release. A pointer click or horizontal swipe tucks the disc away, trades covers and draws the new record out to the upper right. Keep the right-hand sleeves in front of the vinyl. Keyboard and reduced-motion changes are immediate. Only the title and artist link opens the release in a new tab. With scripts disabled, retain all ten original links.

### Basketball ticket

Courtside has its own navigation link and follows On repeat. Set Theo’s answer in cobalt Caveat. Keep Harden’s NBA portrait on the fixed stub above the UNO stripe. The back shows his change from 13 to 1. The first year marks when Theo began watching. Each later year marks a change of team. Show one framed jersey back per team, with HARDEN and his number visible above the mat. Hover, focus or select a jersey to see a milestone and its year. Place the stub below the ticket on phones. See [ticket credits](TICKET-CREDITS.md).

Turn the sheet on its vertical axis in 480ms. A second tap reverses it in place. The trigger stays still. Keyboard and reduced-motion users switch instantly, and print or script-free views show both sides. Select the same jersey again, use the close button on the stub or press Escape to return to the numbers without flipping the ticket.

Keep “Why Harden?” below the ticket, clear of the flip. Theo’s note starts with a cobalt Caveat heading. Pair it with two attributed quotes in Manrope, using a fine perforation between the voices. On narrow screens, read Theo’s note first. The 15 crosses and the cobalt dot beside the second quote record Harden’s first 16 shots in Utah.

### Work

A single sentence in About mentions Pathways and the AI recommendation tests. Pathways links to the live Chinese product. Keep the planner out of the homepage and the next-project sequence.

Lead with Pathways, Chicago Payments, Campus Comps and Retail Risk. Keep six analyses under the native More work disclosure. Product pages use their own screenshots. The ledger uses a red binding line and blue horizontal rules. Give each entry a number, its original graphic and title, a method and a right-aligned result. In the result column, always name what the number measures. Total the product and analyses beneath a double rule. On fine pointers, hover or focus replaces the summary with the finding. Touch layouts show the finding immediately. Use the visible short title as the accessible link name and expose both the summary and finding as its description.

### Contact and frame counter

Close the roll with a white postcard tilted just over one degree. Use Caveat for Theo’s handwritten note and Manrope for the two contact links. The stamp uses Palms at Dusk. The cancellation shows the current month in Champaign, Illinois. Stack the note above the address on small screens. The same 480ms paper turn as the ticket reveals Cornfield Leap with a greeting from Champaign. Keep both links independent of the flip. The end of roll line carries the local export date.

Count seven chapters in reading order, from About to Contact. Use the navigation order for both the film leaders and the counter. Place the counter in the lower right when the page has at least 104px of outer margin. Otherwise put it under ZQ, clear of the right-aligned results. It advances in 165ms and disappears in the case reader and photo viewer. Develop the title of each chapter from a negative on its first appearance only, within 280ms. With reduced motion, show the final type and update the number instantly.

### Case controls

The filled action leads into a case and darkens on hover. Study buttons underline the selected measure (2px). The native city selector and month slider use the chart color for the border or track accent. Keep case controls visually tied to their own data.

## Do's and Don'ts

### Do

- **Do** use Zhehao’s photographs and preserve the order of each portrait series.
- **Do** keep the chosen album editions intact, with artist credits and direct release links.
- **Do** keep the ten listed cases in the same order in the index and in the Next project links. Preserve the original graphics and findings.
- **Do** provide keyboard access and retain the same information when reduced motion is enabled.

### Don't

- **Don't** overlay captions on photographs or crop square album covers.
- **Don't** make the photo stack advance automatically.
- **Don't** make a finding depend on hover on a touch device.
- **Don't** turn a concept or private tool into a public link.
