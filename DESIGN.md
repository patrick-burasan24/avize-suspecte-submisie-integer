---
name: SilvaRoScan
description: Inspector's worklist for suspicious timber-transport notices, drawn as sheets of a forest-management stand map: ordinary notices in surveyor's ink, flagged ones in red pencil.
colors:
  mark: "#c1401f"
  mark-hi: "#a6361a"
  mark-tint: "rgba(193, 64, 31, .08)"
  route: "#34408f"
  paper: "#eef1ea"
  sheet: "#f8f9f5"
  field-white: "#ffffff"
  ink: "#17231c"
  ink-2: "#4a574e"
  rule: "#b3bdb5"
  rule-soft: "#d5dcd5"
  molid: "#6b998b"
  brad: "#86ae9f"
  fag: "#9cc27c"
  stejar: "#d8bd6a"
  pin: "#8eab6b"
  carpen: "#b9d19a"
  other-species: "#c9d0c6"
  contour: "#9a6b3f"
  water: "#2f6f9f"
  warn-ink: "#5e4500"
  warn-bg: "#fbedb8"
  warn-line: "#c9a43a"
typography:
  display:
    fontFamily: "Archivo, 'Archivo Local', 'Archivo H1 Fallback', sans-serif"
    fontSize: "clamp(2rem, 3.9vw, 3.2rem)"
    fontWeight: 750
    lineHeight: 1.03
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 116"
  headline:
    fontFamily: "Archivo, 'Archivo Local', 'Archivo H2 Fallback', sans-serif"
    fontSize: "clamp(1.85rem, 3.6vw, 2.8rem)"
    fontWeight: 750
    lineHeight: 1.08
    letterSpacing: "-0.025em"
    fontVariation: "'wdth' 112"
  sheet-title:
    fontFamily: "Archivo, 'Archivo Local', 'Archivo H1 Fallback', sans-serif"
    fontSize: "clamp(1.45rem, 2.5vw, 2rem)"
    fontWeight: 750
    lineHeight: 1.05
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 114"
  title:
    fontFamily: "Archivo, 'Archivo Local', 'Archivo Fallback', system-ui, sans-serif"
    fontSize: "1.08rem"
    fontWeight: 700
    lineHeight: 1.25

  body:
    fontFamily: "Archivo, 'Archivo Local', 'Archivo Fallback', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  data:
    fontFamily: "Archivo, 'Archivo Local', 'Archivo Fallback', system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  label:
    fontFamily: "Archivo, 'Archivo Local', 'Archivo Fallback', system-ui, sans-serif"
    fontSize: "0.72rem"
    fontWeight: 800
    letterSpacing: "0.09em"
    fontVariation: "'wdth' 110"
  chart-lettering:
    fontFamily: "Archivo, 'Archivo Local', 'Archivo Fallback', system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    fontVariation: "'wdth' 88"
rounded:
  none: "0px"
  tick: "2px"
  control: "4px"
spacing:
  gutter: "clamp(1rem, 3vw, 2rem)"
  panel-gap: "1rem"
  section: "clamp(3.5rem, 8vw, 6.5rem)"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.field-white}"
    rounded: "{rounded.control}"
    padding: "0.65rem 1.3rem"
    height: "48px"
  button-mark:
    backgroundColor: "{colors.mark}"
    textColor: "{colors.field-white}"
    rounded: "{rounded.control}"
    padding: "0.65rem 1.3rem"
    height: "48px"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0.4rem 1rem"
    height: "44px"
  button-line-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.field-white}"
  chip:
    backgroundColor: "{colors.field-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.tick}"
    padding: "0.3rem 0.85rem"
    height: "40px"
  chip-pressed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.field-white}"
  score-high:
    backgroundColor: "{colors.mark}"
    textColor: "{colors.field-white}"
    rounded: "{rounded.tick}"
    width: "38px"
  score-mid:
    backgroundColor: "rgba(193, 64, 31, .14)"
    textColor: "{colors.mark-hi}"
    rounded: "{rounded.tick}"
    width: "38px"
  score-low:
    backgroundColor: "{colors.field-white}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.tick}"
    width: "38px"
  panel-sheet:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
  cartouche:
    backgroundColor: "rgba(248, 249, 245, .95)"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "clamp(1.4rem, 3vw, 2.2rem)"
  table-row:
    backgroundColor: "{colors.field-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.tick}"
    padding: "0.62rem 0.7rem"
  table-row-selected:
    backgroundColor: "#fbefeb"
    textColor: "{colors.mark-hi}"
  detail-pane:
    backgroundColor: "{colors.sheet}"
    rounded: "{rounded.none}"
    padding: "1.25rem 1.3rem"
    width: "420px"
  badge-demo:
    backgroundColor: "{colors.warn-bg}"
    textColor: "{colors.warn-ink}"
    rounded: "{rounded.tick}"
    padding: "1px 7px"
---

# Design System: SilvaRoScan

> Restyled on request in the visual language of the sister project "Raza de acțiune a agentului economic" (`zebra-hack-economic-range-mockup-redesign-harta-amenajament`). It replaces the earlier graphite "tachograph" direction. Behaviour, copy and detection logic are unchanged; only the surface changed.

## Overview

**Creative North Star: "The Stand Map, Surveyed"**

Every screen is a sheet of a Romanian forest-management stand map (hartă de amenajament silvic). Parcels are tinted by species, conifers carry hatching, brown contours run under everything, and a title block (cartouche) sits on a strip of map. The inspector's work is drawn the way a surveyor would draw it: **ordinary notices are recorded in surveyor's blue-violet ink, flagged notices are marked over them in red pencil**, and the whole thing is framed in black neatlines with a second rule. Nothing here is an admin dashboard: no number cards, no rounded SaaS panels, no graphite bar.

The product is still a dense working tool. The list, the day strip and the detail pane keep the density of a working plan: thin ink rules, small tracked labels, tabular figures, generous paper between sheets. The tone is calm and factual: "merită verificat", never "fraudă".

**Key Characteristics:**
- Cool map-paper ground (paper), lighter sheets (sheet), white only for records you can touch (field-white).
- Ink neatlines and double rules instead of shadows; square sheets, 4px controls, 2px marks.
- Archivo, with the width axis (`wdth`) assigning role: wide for titles, normal for reading, condensed for lettering on charts.
- Vermilion for what is flagged; blue-violet for what is recorded; ink for structure.
- A survey-draw motion grammar with full reduced-motion fallbacks.

## Colors

A cool, desaturated forest-plan palette: grey-green paper and ink, two survey inks and one red pencil. Species tints exist only in the illustrative backdrop and its symbols.

### Primary
- **Red Pencil Vermilion** (mark, #c1401f): flagged notices and severity: flagged ticks on strips and axes, the flagged-per-hour strip, score badges at the highest tier, score-part bars, the selected row's frame, the zoom ("lupă") band. Also the single primary call to action ("Vezi avizele de verificat"), the current-page underline in the nav and link underlines. White on it is 5.2:1.
- **Pressed Vermilion** (mark-hi, #a6361a): red text on paper, sheet or white (selected notice code, mid-tier score digits, increases in the comparison table, error headings) and the hover of the vermilion button.
- **Vermilion Wash** (mark-tint, 8%): the selected row, the zoom band, the caveat note and the "lupă" legend sign.

### Secondary
- **Surveyor Blue-Violet** (route, #34408f): every ordinary notice: ticks on day strips and axes, hour bars, volume and count bars, the second day in the comparison, the stops of the "Cum citești" itinerary.

### Tertiary (illustrative backdrop only)
- **Molid, Brad, Fag, Stejar, Pin, Carpen, Other** (#6b998b, #86ae9f, #9cc27c, #d8bd6a, #8eab6b, #b9d19a, #c9d0c6): parcels of the stand map on the introduction page and on the strip behind each sheet title. Conifers carry hatching (45° molid, −45° brad), pine a dot screen. They never colour UI.
- **Contour Brown** (#9a6b3f) and **Stream Blue** (#2f6f9f): contours, stream and their lettering.

### Neutral
- **Map Paper** (paper, #eef1ea): page ground, header, toolbar rail of the stand map.
- **Sheet** (sheet, #f8f9f5): panels, cartouche, legend, tinted sections, table header.
- **Field White** (#ffffff): table rows, filter chips, inputs, the day-axis band.
- **Ink** (#17231c): text, neatlines, sheet frames, primary buttons, pressed chips, the footer.
- **Faded Ink** (ink-2, #4a574e): secondary text, labels, notes (6.7:1 on paper).
- **Rule / Soft Rule** (#b3bdb5 / #d5dcd5): dividers, row outlines, chart grid.
- **Demo Notice** (#5e4500 on #fbedb8, border #c9a43a): the one off-palette mark, reserved for labelling demonstration data.

### Named Rules
**The Red Pencil Rule.** Vermilion marks; it never paints. It appears as ticks, rings, thin frames, small fills (the score badge, the one primary button) or an 8% wash, never as a section or panel background. If an element is red, an inspector can ask "which notice?" and get an answer. The only non-notice uses are the one primary action, the current nav page and link underlines.

**The Route Ink Rule.** Everything that was recorded and is not flagged is blue-violet. Flagged notices are drawn over them in vermilion, never beside them in a second chart.

**The Never Only Red Rule.** Every red signal also carries a number, a label or a position: score digits, legend text, the separate flagged strip, the sign beside the reason.

**The Closed Legend Rule.** Species tints mean species and live only in the backdrop. The product's own data never uses them.

## Typography

**Interface Font:** Archivo variable, `wdth` 62–125, `wght` 400–800, from Google Fonts (`<link>` in `index.html`). The self-hosted `assets/fonts/archivo-*.woff2` (weight axis only) stay as the family "Archivo Local" so text still renders when Google Fonts is unreachable, only without the width axis. Size-matched Arial fallbacks ("Archivo Fallback", "Archivo H1 Fallback", "Archivo H2 Fallback") keep text from reflowing.

### Hierarchy
- **Display** (750, clamp(2rem, 3.9vw, 3.2rem), 1.03, wdth 116): the introduction's cartouche h1 only.
- **Headline** (750, clamp(1.85rem, 3.6vw, 2.8rem), 1.08, wdth 112): section h2s on the introduction page, held to 18–26ch.
- **Sheet title** (750, clamp(1.45rem, 2.5vw, 2rem), 1.05, wdth 114): the h1 of every working screen, inside its cartouche.
- **Title** (700, 1.08–1.4rem): h3, panel titles, the detail pane's reason.
- **Body** (400, 1rem, 1.6): reading text at 58–68ch; 15px/1.5 in evidence and pane prose.
- **Data** (13px, tabular): table cells, chips, evidence lists; codes in 700.
- **Label** (800, 0.72rem, 0.09em, wdth 110, uppercase): table headers, evidence terms, legend titles, sheet fieldset titles.
- **Chart lettering** (600, 12px, wdth 88): axis text in the hand-drawn SVG charts.

### Named Rules
**The Width Is Role Rule.** Wide for titles, normal for reading, condensed for lettering on charts. Never add a second typeface to get contrast.

**The Tabular Figures Rule.** Every number a reader compares (scores, times, volumes, counts, dates in lists and tables) is set with tabular numerals.

## Layout

- Page gutter `clamp(1rem, 3vw, 2rem)`. Working screens are fluid up to 1760px; the introduction uses a 1200px container over a full-bleed map.
- **Header:** 68px (62px at ≤900px), paper ground, double ink bottom rule. Under it a **toolbar** rail (day picker, "Pragurile" toggle) and, in demo mode, the amber notice.
- **Introduction:** full-bleed stand map (min-height clamp(640px, 100svh − header, 920px)) with a cartouche top-left (max 580px) and a legend bottom-right (max 300px); then alternating paper and sheet sections.
- **Working screens:** a sheet-title cartouche on a map strip, then the content. **Avize semnalate** is a fluid table sheet plus a 420px sticky detail pane (16px gap); the table header sticks under the 68px header.
- **≤1499px:** Operator and transport-mode columns hide; the row strip narrows to 132px.
- **≤1180px:** the detail pane becomes a full-height overlay (slides up, max 640px, right-aligned) with a back button; the thresholds sheet moves above the list.
- **≤1000px:** the hero legend moves to the second column.
- **≤900px:** the nav becomes a hamburger with a clip-path drop sheet; the hero map becomes a band and the cartouche overlaps it; itinerary and two-column sections stack; chart grid is one column.
- **≤860px:** table rows become stacked cards (score, code, time on one line; reason and day strip full width). Group headers and the empty state stay whole.
- **≤720px:** the map strip behind sheet titles becomes a 58px band the cartouche overlaps; filter chips scroll horizontally.
- **≤560px:** the toolbar label hides visually (kept for assistive technology).

**The 44px Rule.** Buttons are 44–48px, nav links 44px, day-picker rows 44px; filter chips and segments are 40px with a mouse and 44px on coarse pointers.

## Elevation & Depth

Flat paper. Depth is drawn, not cast: an ink frame plus a second line says "this is a sheet": an outline offset on the title strip and the cartouche, an inner 5px rule inside insets, a ring of paper then ink around the main table sheet and the detail pane. Shadows exist only where a sheet floats or responds.

- **Sheet:** `0 1px 1px rgba(23,35,28,.06), 0 10px 24px -14px rgba(23,35,28,.28)`: the legend, the example inset, the day-axis frame, popovers' resting state.
- **Lift:** `0 2px 3px rgba(23,35,28,.08), 0 18px 34px -16px rgba(23,35,28,.36)`: the day picker, the mobile nav sheet, inset hover.
- **Halo:** `0 0 0 3px sheet, 0 0 0 4.5px ink`: button hover and field focus. Focus itself is a 2.5px **ink** outline at 3px offset (white on the footer), so it stays visible on the vermilion selected row.

**The Double Rule.** A framed thing gets a second line, not a shadow.

## Shapes

Sheets are square: cartouche, legend, panels, insets, the detail pane. Controls (buttons, fields, the segment control) have a 4px corner. Small printed marks (score badges, chips, table rows, badges) have a 2px corner. Circles are reserved for the logo and the loading spinner.

## Components

### Buttons
Firm, inked and quiet until touched. 1.5px border, 700 weight. **Primary** is ink fill; **vermilion** is reserved for the one action that opens the list; **line** (transparent, ink border) fills with ink on hover and when pressed (`aria-expanded`). A trailing arrow nudges 4px on hover. Text buttons carry a vermilion underline.

### Filter chips and segment
Chips are 2px-cornered white boxes with a conventional sign for the situation type, a label and a bold count; pressed is ink fill. The "După scor / Pe tipuri" segment is an ink-bordered 4px track with 3px padding; the pressed segment is ink fill.

### Conventional signs (`scripts/art.js`)
Each situation type has a 40×40 sign drawn from the map's vocabulary: a stack above the capacity line (volum), two overlapping sheets (cod repetat), three close ticks among far ones (vehicul în câteva minute), a hatched band with ticks (noapte), a vehicle tied to three operators and equal bars (the two optional checks). They appear on filter chips, group headers, findings, the type bars and in the introduction's "Patru semne" list.

### Score badge
Tabular digits in a 38px block with a 2px corner, three tiers: vermilion fill with white digits (70+), vermilion outline on a 14% wash (45–69), rule outline on white (0–44). The digits always say the number.

### Flagged table
A sheet with sticky label-type header over an ink rule; rows are separate white strips (4px apart) outlined in soft rule; hover outlines the row in ink; the selected row gets a 2px vermilion frame and a wash. Grouped mode inserts a ruled header with the type's sign and a muted count. In history tables, flagged rows carry the wash and a thin vermilion outline.

### Day strip (signature)
180×18px per row: hatched night, baseline, blue-violet ticks for ordinary notices, slightly heavier vermilion ticks for flagged ones.

### Day axis with lupă (signature)
In the pane and in the vehicle/operator history: a 00–24 band with 3-hour grid and hatched night; leader lines open a vermilion-wash zoom band labelled at minute scale; the selected notice is drawn thicker. Legend below. It sits in a framed figure with a sheet shadow.

### Hour bars and comparison lines
24 bars hatched like a scale bar (blue-violet diagonal hatch ending in a 1.5px ink cap), a separate flagged-per-hour strip below in vermilion hatch, never stacked on the bars. The comparison draws day A in ink with square marks and day B in blue-violet with round marks.

### Sheet title (cartouche on a map strip)
Every working screen opens with a 95% sheet cartouche (ink frame, inner outline at −6px) holding the h1 and the subline, laid over a strip of the stand map framed by a double rule with tick marks and grid values.

### Detail pane
Sticky sheet: score and code line, title-size reason, framed day axis, evidence as ruled rows (label-type terms, tabular values), score breakdown as hatched vermilion tracks, history buttons.

### Thresholds sheet
Inline (never modal): bordered groups with a label-type title and a rule, range sliders with ink accent, live output values and a 12px explanation.

### Introduction (Persuade)
Stand-map hero with cartouche (headline, lead, the animated day-of-notices strip, buttons) and legend ("Legendă": the signs that exist in the app, plus the three score tiers); an example inset with a day axis; a ruled "key" list of the four situations with signs; a four-stop itinerary (the last stop vermilion); two insets for the data source; a dashed caveat note; a closing line with the vermilion button; an ink footer.

### Investigation workflow (search, states, notes, cards)
Added by the team on top of the list and dressed in the same sheet: the search panel is a sheet with an ink rule, fields and selects are 44px with a 1.5px ink border and 4px corners, active filters are route-blue badges with a 2px corner. **Verification states** (To check, In progress, Checked, Rejected) get one colour each and are never red, because red means severity: amber, forest green and grey, shown as a 4px bar on the row's left edge, the same edge on a card, a small pill, and as the tint of the "Verification" box in the detail pane. **Cards** are the list's second face (the "Carduri" view, and the only one under 720px): a flat field, 1px rule, the same selected outline as a row, the day strip inside. The pane has Previous / Next, notes saved in this browser only, and folds ("How the priority was calculated", "All the notice data") for what an inspector rarely needs.

### Gallery and method page
`#/metoda` explains data, thresholds, checks and the score step by step in the same sheet language (numbered steps in vermilion, check cards, a formula box).

### States
Sheets with a double rule: a dashed vermilion spinner and a hatched progress bar for loading; a small drawn day strip for empty states; error headings in pressed vermilion with one action. Demonstration data is always labelled by the amber notice and the "Date demonstrative" badge.

### Navigation
Text links on paper; hover washes 6% ink and draws a vermilion underline to 35%; the current page carries the full vermilion underline and `aria-current`. Under 900px a 44px bordered hamburger morphs to an X and reveals a ruled sheet.

## Motion: the survey draw

- **Eases:** `cubic-bezier(.16,1,.3,1)` for arrivals, `cubic-bezier(.45,0,.2,1)` for strokes. Only transform, opacity and stroke offsets animate.
- **Introduction, first visit:** the parcels are plotted row by row, the contours are traced (staggered 70ms) and the stream draws; the cartouche lifts (0.25s) and the legend (0.5s). Inside the cartouche, **a day of notices** stamps in tick by tick (about 120 thin blue-violet ticks on a 00–24 band, night hatched), then the few flagged ones pin in vermilion and are circled with a red pencil stroke, and the caption fades in. It dramatises the headline: thousands of notices, a handful worth checking. The strip is an illustration with invented ticks and says so in its caption. Coming back to the page without reloading skips all of it.
- **Day axis with lupă:** ordinary ticks stamp in left to right, flagged ones follow, the two leader lines draw toward the zoom, the zoom band opens and its ticks stamp in. It plays whenever a notice is chosen (the pane), and once when the axis scrolls into view (the introduction's example, the vehicle and operator histories).
- **Charts:** hour bars grow from the baseline with their ink caps arriving after, the flagged-per-hour strip grows separately, horizontal bars fill from the left, the comparison lines are traced and their marks pin in. Each chart waits until it scrolls into view.
- **Signs and itinerary:** the four situation signs draw themselves once in the "Patru semne" list (the stack drops over the capacity line, the sheets slide together, the ticks stamp); in "Cum citești" the stops pin in one by one and the dotted route is drawn between them.
- **List and screens:** table rows rise in a short cascade when the screen is entered (not on every filter click); content rises 8px over .45s on route change; the logo's red tick grows on load.
- **Mechanism:** a figure that should wait carries `anim wait` and is paused on its first frame until an IntersectionObserver gives it `go`; one that plays at once carries only `anim`. Stagger comes from `--i`, `--j`, `--k` and `--n` set in the markup.
- **Presentation intro (on request):** the canvas animation from the footer button (a day of notices falls onto a 24 h axis, a scan line sweeps, the flagged clusters light up) uses the paper, ink and vermilion tokens read from the CSS; it is skipped under reduced motion and can be ended with a click or any key.
- **Reduced motion:** every rule above lives under `prefers-reduced-motion: no-preference`, so nothing is drawn, stamped or lifted; the spinner slows to 2.4s and everything shows in its final state.

## Do's and Don'ts

### Do:
- **Do** set every surface on paper or sheet, framed in ink, with a second rule rather than a shadow.
- **Do** draw ordinary notices in blue-violet and flagged notices in vermilion, on the same axis, with night hatched.
- **Do** pair each red mark with a number, a legend entry or a sign.
- **Do** use Archivo's width axis for hierarchy and tabular figures for every compared number.
- **Do** keep taps at 44px or more on touch screens and label demonstration data wherever it appears.
- **Do** give every sequence a reduced-motion path.

### Don't:
- **Don't** build admin-dashboard number cards, rounded SaaS panels or a dark app bar.
- **Don't** fill large areas with vermilion or use species tints as UI chrome.
- **Don't** colour anything red that is not a flagged notice, its severity, the one primary action, the current page or a link underline.
- **Don't** introduce a second typeface or icon fonts; signs are drawn SVG.
- **Don't** round sheets; only controls (4px) and printed marks (2px) have corners.
- **Don't** word anything as an accusation; a flag is a starting point for questions.
- **Don't** let the table scroll sideways; hide secondary columns, then switch to cards.
- **Don't** place the illustrative map where it could be read as the place of a notice: it is a backdrop and says so in the legend.

## Provenance

The stand-map illustrations carry no data and show no real place. `scripts/standmap.js` (hero, inline SVG) and `assets/stand-band.svg` (the strip behind sheet titles) were generated by `tools/make_standmap.py`, a seeded script (seed 20261212 for the hero, 20261219 for the strip; rerunning it reproduces both files byte for byte); parcel tints, hatching and numbering follow the sister project's legend. The design language itself comes from that project's `DESIGN.md`; this file records how it was merged with the needs of an inspector's worklist.


## Identitate SilvaRoScan

Sigla: inelele anuale ale unui trunchi, tăiate de o linie de scanare cu două semne albastre (avize fără semnalare) și unul vermilion (aviz semnalat), lângă numele SilvaRoScan și subtitlul AVIZE SUSPECTE. Fișiere: assets/logo.png și assets/logo-reverse.png (cu text, pentru fundal deschis și închis), assets/logo-mark.png și assets/logo-mark-reverse.png (doar marca; prima e și favicon). Headerul arată varianta potrivită temei. Numele aplicației se scrie SilvaRoScan. Denumirea oficială a temei ZebraHack rămâne „Avize suspecte”. Cheile de stocare existente se păstrează pentru continuitatea datelor utilizatorului.
