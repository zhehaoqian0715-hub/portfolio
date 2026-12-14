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
- **Muted blue grey** (#4a5669) carries descriptions, captions and artist names. **Quiet blue grey** (#566277) carries counters and project types.
- **Pale blue grey** (#d8dfeb) separates sections and rows. **Control grey** (#b9c4d7) outlines the photo controls.
- **Ice blue** (#eff3fb) fills default table headers. Individual studies can tint chart surfaces with their own series color.

**The Cover Color Rule.** Use the case’s own ink for its finding. Keep the title and arrow cobalt on hover or keyboard focus.

## Typography

Manrope is the local variable face for English text, with Helvetica Neue, Arial and sans-serif fallbacks. The scale changes with available width. A short name can sit very large beside a print, while an index entry stays close to body size.

### Hierarchy

- **Display** (790, 4.5–6rem, 0.98) sets the English name. The smaller Chinese name (550, .22em) stays together beside the surname.
- **Headline** (790, 2.4–3.6rem, 1.08) marks a section. **Title** (730, 1.15–1.54rem, 1.3) identifies a project.
- **Introduction** (485, 1.04–1.28rem, 1.55) fits a short paragraph (38ch). **Body** (400, 1rem, 1.55) carries descriptions. Longer passages have more width (60–62ch).
- **Label** (650, .94rem) serves navigation and print captions. **Link** (680, .94rem) adds weight to actions. **Detail** (400, .9rem, 1.45) keeps case summaries compact.
- **Counter** (400, .78rem) uses JetBrains Mono with system monospace fallbacks for the current photo and total.

**The Caption Rule.** Keep titles and credits level and outside the image. Apply any tilt to the artwork alone.

## Layout

Center the main content and masthead on the same measure (1192px maximum). The combined side margins grow with the viewport (2.25rem to 10rem at 10vw). Separate chapters with fine rules (1px) and generous vertical padding (2.5–4.75rem). Use smaller gaps within a row (.35–1rem).

The introduction pairs text and photographs (42fr and 52fr with a 6% gap). Long sections use a sticky heading column (24%) and a reading column after a gap (5%). One landscape photograph and four vertical photographs share a baseline in Life. The ten records form two rows of five. Jay Chou’s five albums appear together in release order.

- At 1040px and below, tighten both split layouts, place the role under the institution and keep dates aligned.
- At 900px and below, move each case description below its title and keep its cover at the left.
- At 760px and below, stack the photograph beneath the introduction and release the sticky headings. Allow the English name to run inline (2.3–4.9rem). Let the horizontal photo span both columns above two pairs of vertical photos. Reduce the masthead height (4.9rem to 3.7rem).
- At 700px and below, show the records in two columns.
- At 640px and below, distribute the five navigation links across the remaining width. Tighten captions and grid gaps at 380px, then reduce the combined side margins to 1.5rem at 355px.

## Elevation & Depth

A narrow contact shadow and a softer shadow below it give depth to the prints and album covers. White edges separate overlapping photos. A temporary white frame follows the project graphic as a case opens. Regular sections and project rows stay flat.

**The Print Rule.** Keep shadows attached to the artwork as it moves. Use spacing and fine lines to separate the surrounding text.

## Shapes

Photographs, release covers and case graphics have square corners. The two photo controls are circles (2.75rem across) with thin outlines (1px). Filled case actions have fully rounded ends (999px). Study selectors use a much smaller corner radius (.38rem). The arrow icons share rounded stroke caps and joins.

## Components

### Masthead and links

Pair the original ZQ drawing with five text links. The current link has a cobalt underline (2px). Hover turns links blue. Keyboard focus has a visible outline (2px with 4px offset). A horizontal arrow leads to a gallery or case, and a diagonal arrow signals a release, external site or email.

### Experience and education

A native disclosure keeps the biography short. Rotate its plus sign (45°) when open. Separate rows with thin lines, emphasize the institution and use tabular figures for dates.

### Photographs

Six prints share one live caption and count. Show the front photo and two edges behind it. The first print opens the full portrait of Zhehao. The other five link to their gallery entries. Keep the buttons, left and right arrow keys and horizontal swipe available for changing photographs. The circular controls turn cobalt with a white arrow on hover or focus.

Life presents five individual photographs with captions. Each opens in a viewer that cycles through the five selections. The full gallery keeps all photographs at their original aspect ratios, grouped by Portraits, Landscapes, Architecture and Wildlife. Keep the Evans & Ivy, Larry and Joya series together.

The contact sheet uses square cells and hand-drawn cobalt marks only for picks. Photographs start at No. 01 in data/photos.json order across the gallery, map strip, home page and viewer. Chapter labels use FR 01 onward. Both use JetBrains Mono. Use a light, 5px perforation strip and a 125ms shutter fade, disabled with reduced motion.

### Photo map

Use the inline US Atlas boundaries. Read destinations, month-level status and regional views from data/places.json. Use dark blue for visited places and light blue for bookings. Tint each outline by its highest current status, with visits taking precedence. Match the legend swatches to the outlines and use postal codes to keep the District of Columbia separate from Washington state. A thin ring indicates photographs matched by the city name in data/photos.json. Only ringed points open an album or a region. Keep the route off by default and avoid drawing a path through dates with uncertain order. Place city photographs in a full-width row beneath the map. Preserve each aspect ratio. Keep 44px touch areas and return focus to the selected city marker on Escape without scrolling.

### Record shelf

Each link pairs a complete square cover with the album title and artist below. The covers tilt independently. With a fine pointer and motion enabled, the hovered sleeve straightens and lifts (7px). The release opens in a new tab.

### Work

A single sentence in About mentions Pathways and the AI recommendation tests. Pathways links to the live Chinese product. Keep the planner out of the homepage and the next-project sequence.

Lead with Pathways, Chicago Payments, Campus Comps and Retail Risk. Keep six analyses under the native More work disclosure. Product pages use their own screenshots. A work row combines the original graphic, short title, summary, finding and arrow. On fine pointers, hover or focus replaces the summary with the finding. Touch layouts show both. Use the visible short title as the accessible link name and expose both the summary and finding as its description.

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
