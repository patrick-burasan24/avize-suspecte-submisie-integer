---
name: Avize suspecte
description: Inspector's worklist for suspicious timber-transport notices, each vehicle's day read like a tachograph trace.
colors:
  shell: "#2a1e16"
  shell-2: "#403024"
  shell-hover: "#36281e"
  shell-line: "#5a4535"
  shell-ink: "#f2e8dc"
  shell-mute: "#c4ae98"
  shell-strong: "#ffffff"
  ground: "#ebe0cf"
  surface: "#fffaf2"
  surface-2: "#f6eee2"
  line: "#d9c9b2"
  line-soft: "#ece2d2"
  line-mid: "#c4b098"
  line-strong: "#93806a"
  ink: "#231910"
  ink-2: "#44372b"
  mute: "#6b5a49"
  night: "#e3d6c1"
  tick-base: "#ac9b85"
  primary: "#5a3a22"
  primary-hover: "#482e1a"
  on-primary: "#ffffff"
  red: "#c42d1f"
  red-ink: "#a01e12"
  red-2: "#e38a7e"
  red-3: "#f2cac2"
  red-tint: "#f9ebe4"
  on-red: "#ffffff"
  on-red-soft: "#2a0b0d"
  focus: "#1e6fd9"
  demo-bg: "#f5e3bf"
  demo-ink: "#523a08"
  demo-line: "#e2c994"
typography:
  display:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "clamp(34px, 4.2vw, 54px)"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "30px"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  lead:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "22px"
    fontWeight: 400
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  brand:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "20px"
    fontWeight: 800
    letterSpacing: "-0.01em"
  body-lg:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.5
  stat:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "17px"
    fontWeight: 700
    fontFeature: "tnum"
  section:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "16px"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  body-sm:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  data:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  label:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.4
  chart:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "11px"
    fontWeight: 400
    fontFeature: "tnum"
  chart-fine:
    fontFamily: "Archivo, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "10.5px"
    fontWeight: 400
    fontFeature: "tnum"
rounded:
  hair: "2px"
  xxs: "3px"
  xs: "4px"
  sm: "6px"
  md: "8px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-dark:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    padding: "7px 14px"
    height: "36px"
  button-dark-hover:
    backgroundColor: "{colors.primary-hover}"
  button-line:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "7px 14px"
    height: "36px"
  button-line-hover:
    backgroundColor: "{colors.ground}"
  button-light:
    backgroundColor: "{colors.shell-ink}"
    textColor: "{colors.shell}"
    rounded: "{rounded.sm}"
    padding: "7px 14px"
    height: "36px"
  button-light-hover:
    backgroundColor: "{colors.shell-strong}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.shell-ink}"
    rounded: "{rounded.sm}"
    padding: "7px 14px"
    height: "36px"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "6px 12px"
    height: "32px"
  chip-pressed:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  score-high:
    backgroundColor: "{colors.red}"
    textColor: "{colors.on-red}"
    rounded: "{rounded.xs}"
    width: "34px"
  score-mid:
    backgroundColor: "{colors.red-2}"
    textColor: "{colors.on-red-soft}"
    rounded: "{rounded.xs}"
    width: "34px"
  score-low:
    backgroundColor: "{colors.red-3}"
    textColor: "{colors.on-red-soft}"
    rounded: "{rounded.xs}"
    width: "34px"
  panel:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "18px"
  detail-pane:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "22px"
    width: "420px"
  row-hover:
    backgroundColor: "{colors.surface-2}"
  row-selected:
    backgroundColor: "{colors.red-tint}"
    textColor: "{colors.red-ink}"
  splash:
    backgroundColor: "{colors.shell}"
    textColor: "{colors.shell-ink}"
---

# Design System: Avize suspecte

## Overview

**Creative North Star: "The Tachograph Trace"**

Every vehicle's day is read as the trace a tachograph leaves: a 24-hour band per table row, and in the detail pane and history views the full day axis with a magnified row ("Mărit") that spreads the suspicious minutes out one dot per notice. The product is a dense working tool for an inspector at a laptop, not an admin dashboard: no big number cards, no colored status pills, one red that always means "look here".

The palette is "Scoarță" (bark): a walnut top bar over a sand ground, work on warm off-white surfaces with hairline borders and small corners, a bark-brown primary for actions and pressed states. Night hours are shaded on every time chart, so "at night" is visible before it is read. One interface face, Archivo, with tabular figures everywhere. Every colour, including SVG charts, the canvas splash and the brand mark, comes from a CSS variable on `:root`.

**Key Characteristics:**
- Walnut shell, sand ground, warm surfaces, hairline borders.
- Bark brown for actions; red reserved for flagged notices and severity.
- Time drawn linearly (00–24) with shaded night and a minute-scale "Mărit" row.
- One family (Archivo), tabular numerals, weight carries hierarchy.
- Flat: depth comes from tone and borders, not shadows.

## Colors

A warm, low-chroma wood palette with one tachograph red.

### Primary
- **Bark Brown** (#5a3a22): dark buttons, pressed chips and segment halves, the outline of line buttons, range and checkbox accent. Hover deepens to #482e1a; text on it is white.

### Secondary
- **Tachograph Red** (#c42d1f): flagged ticks and dots, the zoom outline on the day axis, the flagged-per-hour strip, highest score tier, score-part bars, the red bar in the brand mark. Never chrome, never an action colour.
- **Red Ink** (#a01e12): red text on surfaces (selected notice code, increases in comparisons, error headings).
- **Severity tints** (#e38a7e, #f2cac2) for the mid and low score tiers, with #2a0b0d text; **Red Tint** (#f9ebe4) for the selected row and flagged rows in history tables.

### Neutral
- **Walnut Shell** (#2a1e16): top bar, splash background, progress fill, the 12 px hbar fill. Shell-2 (#403024) marks the current nav item and the splash night band; shell hover (#36281e); shell line (#5a4535) outlines ghost and skip buttons; shell ink (#f2e8dc), shell mute (#c4ae98) and shell strong (#ffffff) are text on the bar.
- **Sand Ground** (#ebe0cf): page background, group rows, line-button hover.
- **Warm Surface** (#fffaf2): tables, panes, panels, popovers; Surface-2 (#f6eee2) for row hover, kbd and skeleton highlight.
- **Hairlines:** line (#d9c9b2) borders and chart baselines; line-soft (#ece2d2) row dividers, gridlines and tracks; line-mid (#c4b098) the segment outline; line-strong (#93806a) inputs, selects, chip hover, dashed tags.
- **Ink** (#231910) text and ordinary chart marks; ink-2 (#44372b) intro and state prose; **Mute** (#6b5a49) secondary text, headers, axis labels.
- **Night** (#e3d6c1): shaded night hours in every time chart. **Tick base** (#ac9b85): axis baselines and hour ticks, scrollbar thumb.
- **Focus Blue** (#1e6fd9): focus rings only.
- **Demo Notice** (#f5e3bf on #523a08, border #e2c994): the demo-data bar only.

### Named Rules
**The One Red Rule.** Red marks a flagged notice or its severity and nothing else; if an element is red, an inspector should be able to ask "which notice?" and get an answer.

**The Never Only Red Rule.** Every red signal also carries a number, a label or position (score digits, legend text, the separate flagged strip, the time above a dot), so color is never the sole carrier.

**The Variables Only Rule.** Charts and marks take colour through `var(--token)` (inline `style` in SVG, `getComputedStyle` in canvas); no literal hex in JS or markup.

## Typography

**Interface Font:** Archivo (self-hosted variable woff2, 100–900, latin and latin-ext for Romanian diacritics), falling back to system-ui. Numerals are tabular across the document.

### Hierarchy
- **Display** (800, clamp(34px, 4.2vw, 54px), 1.05, -0.03em): Introducere hero headline; 34px at ≤720px. The splash title uses 800, clamp(30px, 5vw, 52px), -0.02em.
- **Headline** (800, 30px, 1.15, -0.02em; 24px at ≤720px): page titles, balanced wrap.
- **Title** (700, 22px, 1.25, -0.01em): pane reason, state headings, intro section titles.
- **Lead** (400, 22px, 1.35; numbers 800; 17px at ≤720px): the Ansamblu summary sentence.
- **Brand** (800, 20px; 18px at ≤720px): wordmark in the top bar.
- **Body large** (18px, ink-2): intro hero paragraph. Splash counter: clamp(16px, 2.2vw, 20px).
- **Stat** (700, 17px): values in the vehicle/operator summary.
- **Section** (700, 16px): panel and thresholds headings.
- **Body** (400, 15px, 1.5): running text, inputs, days-pop heading.
- **Body small** (14px): nav links, buttons, pane prose, comparison table, demo bar.
- **Data** (13px): table cells, chips, evidence lists, panel hints; codes in 700.
- **Label** (600, 12px, mute): column headers, legends, tags, slider explanations.
- **Chart** (11px, mute): SVG axis and scale text; also kbd.
- **Chart fine** (10.5px): times above dots in the "Mărit" row, 700 ink for the selected one.

**The Ansamblu Caps Rule.** The Ansamblu view is set in uppercase (`.caps`: +0.035em tracking, +0.01em on h1, +0.02em and 1.45 line height on the lead); units such as m³ sit in `.unit` and stay lowercase. Caps are scoped to that view only.

## Layout

- Page gutter 24px (16px at ≤980px, 12px at ≤720px); vertical rhythm in 4/8/12/16/24px steps.
- **Avize semnalate:** fluid table plus a 420px sticky detail pane, 16px gap; table headers stick under the 60px top bar.
- **≤1499px:** Operator and transport-mode columns hide; row strip narrows to 132px.
- **≤1180px:** the detail pane becomes a full-height overlay sheet (slides up, max 640px, right-aligned) with a back button; the thresholds pane moves above the list.
- **≤980px:** top bar wraps, nav takes its own row, charts become one column, intro hero stacks.
- **≤720px:** list rows become stacked cards (score, code, time on one line; reason and full-width strip below); nav wraps; chips scroll horizontally; hbars put the track on its own row; comparison pickers go full width; summary values form a 2-column grid; the day picker becomes a fixed sheet under the bar; panels pad 14px, pane 16px.
- **Chart width:** SVG charts are drawn at the container width (`chartW`, 300–1280 units) so 11px labels stay 11px on screen; Ansamblu and Comparație redraw on resize (width change ≥40px, 250ms debounce). The pane's day axis is drawn at 360 units and scales.
- Ansamblu and Comparație use a two-column panel grid; wide panels span both. History tables (`.table-wrap.scroll`) may scroll sideways; the main list never does.

## Elevation & Depth

Flat. Hierarchy comes from the walnut/sand/surface tonal stack and 1px hairlines.

**Shadow Vocabulary**
- `0 12px 32px var(--shadow)` (rgb(42 30 22 / .22)): the day-picker popover only, because it floats over content.
- `inset 0 0 0 2px var(--shell-2)`: the open state of the Praguri button.

**The Hairline Rule.** Cards, panes and tables separate by a 1px hairline on tone, never by a drop shadow.

## Shapes

Small, consistent corners: 2px for the row-button focus ring and the zoom outline on the day axis; 3px for the global focus ring, kbd and the progress bar; 4px for score badges, tags, day-picker rows and tracks; 6px (`--radius`) for buttons, nav items, segments, inputs and inner groups; 8px for tables, panes, panels, popovers and states; full pill for filter chips only. The overlay sheet drops to square corners. Chart strokes are thin: 1–1.8px ticks, 3px for the selected tick, 1.5px outlines, dots r 4–5.5 with a r 9 ring for the selection.

## Components

**Buttons.** Quiet, solid, 36px tall (44px in the intro hero), 600 weight, 6px radius.
- Dark (bark fill, white text) is the primary action; Line (warm surface, bark 1px border, ink text) is secondary; Light (shell ink on the bar, white on hover/open) is the Praguri toggle; Ghost (transparent, shell-line border, 500) is the day picker and the splash skip. Disabled at 50% opacity. Hover shifts tone only.

**Filter chips and segment.** Pill chips with a bold count; hover darkens the border to line-strong; pressed is bark fill with white text. The "După scor / Pe tipuri" segment is a 6px-radius pair outlined in line-mid, pressed half bark.

**Score badge.** Tabular digits in a 34px block (42px in the pane), three tiers: red/white, mid tint, pale tint, both tints with #2a0b0d text.

**Flagged table.** Warm surface, hairline dividers, 13px; hover surface-2; selected row in red tint with the code in red ink; grouped mode inserts sand group rows with a muted count.

**Day strip (signature).** 180×18px per row: shaded night, tick-base baseline, ink ticks (1.4px) for ordinary notices, red ticks (1.8px) for flagged ones.

**Day axis (signature).** 00–24 band with labels at 00/06/12/18/24, shaded night, ink and red ticks. With a zoom, a thin red outline (1.5px, 2px corners) frames the series on the band, and a second row "Mărit: HH:MM–HH:MM" spreads it at minute scale: one dot per notice (ordinary = surface dot with ink ring, flagged = red dot, selected = larger red dot inside a red ring), times written above, overlapping labels skipped with the selected one placed first. No connector lines, no tinted zoom band.

**Hour bars.** 24 ink bars over shaded night with line-soft gridlines, and a separate flagged-per-hour red strip beneath on its own scale, labelled, never stacked on the bars.

**Detail pane.** Sticky surface card: score and code line, title-size reason, day axis, evidence (`dt` mute / `dd` 600), score breakdown as 8px red tracks, history buttons.

**Thresholds panel.** Inline (never modal) fieldset groups with range sliders in bark accent, live output value and a 12px explanation.

**Navigation.** Text links in shell mute on the walnut bar; hover shell-hover fill with white text; current page shell-2 fill.

**Brand mark.** 22px SVG: a shell-line bar crossed by four shell-ink ticks, one taller red tick; fills by variable.

**Entry animation (signature).** Once per session (sessionStorage), skipped under reduced motion or `?splash=0`, dismissed by click, any key or the "Sari peste" button. On the walnut background a day of notices falls onto a 24h canvas axis with shell-2 night bands, an ink scan line sweeps (1.35–2.55s), suspicious clusters turn red and grow, the counter goes from "N de avize într-o zi" to "N merită verificate" and the title fades up; fades out (0.5s) at 3.5s.

**Tag.** 12px mute text in a dashed line-strong 4px box, for "Date demonstrative" and illustrative examples.

## Do's and Don'ts

### Do:
- **Do** keep red (#c42d1f, #a01e12 and the severity tints) for flagged notices and severity only; actions use bark brown (#5a3a22).
- **Do** draw every time-of-day view on a linear 00–24 axis with night shaded in #e3d6c1.
- **Do** pair each red mark with a number, legend, time or label.
- **Do** take every colour from a `:root` variable, in CSS, SVG and canvas alike.
- **Do** use Archivo with tabular figures for all numbers.
- **Do** separate surfaces with 1px hairlines (#d9c9b2 / #ece2d2) on the sand ground.
- **Do** draw charts at the container width and redraw on resize.
- **Do** keep the flagged count in its own strip rather than stacked on totals.

### Don't:
- **Don't** build admin-dashboard number cards or colored status pills.
- **Don't** add decorative shadows; the popover shadow is the only drop shadow.
- **Don't** use red for chrome, buttons, open states, or a second data series.
- **Don't** introduce a second typeface or icon fonts.
- **Don't** let the main flagged list scroll sideways; hide secondary columns instead.
- **Don't** spread uppercase beyond the Ansamblu view, or uppercase units.
- **Don't** play the entry animation more than once per session or under reduced motion.
