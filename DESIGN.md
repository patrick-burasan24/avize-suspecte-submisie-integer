---
name: Avize suspecte
description: Inspector's worklist for suspicious timber-transport notices, each vehicle's day read like a tachograph trace.
colors:
  shell: "#1e2328"
  shell-raised: "#343b42"
  shell-line: "#4a535c"
  shell-ink: "#e4e8ea"
  shell-mute: "#a3afb8"
  ground: "#e4e8ea"
  surface: "#ffffff"
  line: "#c9d1d6"
  line-soft: "#e4e8ea"
  ink: "#1b2025"
  mute: "#56656f"
  night: "#dde3e6"
  red: "#d7262e"
  red-ink: "#b3141c"
  red-mid: "#e9858a"
  red-pale: "#f4c7c9"
  red-tint: "#fcedee"
  focus: "#1e6fd9"
  demo-bg: "#fff4d6"
  demo-ink: "#5c4400"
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
rounded:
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
    backgroundColor: "{colors.shell}"
    textColor: "{colors.surface}"
    rounded: "{rounded.sm}"
    padding: "7px 14px"
    height: "36px"
  button-dark-hover:
    backgroundColor: "#2f363d"
  button-line:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.shell}"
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
    backgroundColor: "{colors.shell}"
    textColor: "{colors.surface}"
  score-high:
    backgroundColor: "{colors.red}"
    textColor: "{colors.surface}"
    rounded: "{rounded.xs}"
    width: "34px"
  score-mid:
    backgroundColor: "{colors.red-mid}"
    textColor: "#2a0b0d"
    rounded: "{rounded.xs}"
    width: "34px"
  score-low:
    backgroundColor: "{colors.red-pale}"
    textColor: "#2a0b0d"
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
  row-selected:
    backgroundColor: "{colors.red-tint}"
    textColor: "{colors.red-ink}"
---

# Design System: Avize suspecte

## Overview

**Creative North Star: "The Tachograph Trace"**

Every vehicle's day is read as the trace a tachograph leaves: a 24-hour band per table row, and in the detail pane the full day axis with a magnifier ("lupă") that opens the suspicious minutes at minute scale. The product is a dense working tool for an inspector at a laptop, not an admin dashboard: no big number cards, no colored status pills, one red that always means "look here".

A graphite top bar sits over a cool blue-gray ground; work happens on white surfaces with hairline borders and small corners. Night hours are shaded on every time chart, so "at night" is visible before it is read. One interface face, Archivo, with tabular figures everywhere, so times, scores and volumes align in columns.

**Key Characteristics:**
- Graphite shell, cool ground, white work surfaces, hairline borders.
- Red reserved for flagged notices and severity; everything else is graphite and slate.
- Time drawn linearly (00–24) with shaded night and a minute-scale zoom.
- One family (Archivo), tabular numerals, weight carries hierarchy.
- Flat: depth comes from tone and borders, not shadows.

## Colors

A cold, near-monochrome slate palette with one tachograph red.

### Primary
- **Tachograph Red** (#d7262e): flagged ticks on strips and axes, the flagged-per-hour strip, score badges at the highest tier, score-part bars. Never decoration, never a generic accent.
- **Red Ink** (#b3141c): red text on white (selected notice code, increases in the comparison table, error headings), 6.2:1.
- **Severity tints** (#e9858a, #f4c7c9): middle and low score tiers; **Red Tint** (#fcedee) for the selected row and the zoom band background.

### Neutral
- **Graphite Shell** (#1e2328): top bar, primary buttons, pressed chips and segments, normal ticks and hour bars in charts. Raised shell (#343b42) marks the current nav item; shell line (#4a535c) outlines ghost buttons; shell ink (#e4e8ea) and shell mute (#a3afb8) are text on the bar.
- **Cool Ground** (#e4e8ea): page background and group-row fill.
- **Surface** (#ffffff): tables, panes, panels, popovers.
- **Hairline** (#c9d1d6) for borders and chart grid; **Soft Hairline** (#e4e8ea) for row dividers and inner groups.
- **Ink** (#1b2025) body text; **Slate Mute** (#56656f) secondary text, headers and axis labels, 5.6:1 on white.
- **Night** (#dde3e6): shaded night hours in every time chart.
- **Focus Blue** (#1e6fd9): focus rings only.
- **Demo Notice** (#fff4d6 on #5c4400, border #ecd9a2): the demo-data bar only.

### Named Rules
**The One Red Rule.** Red marks a flagged notice or its severity and nothing else; if an element is red, an inspector should be able to ask "which notice?" and get an answer.

**The Never Only Red Rule.** Every red signal also carries a number, a label or position (score digits, legend text, the separate flagged strip), so color is never the sole carrier.

## Typography

**Interface Font:** Archivo (self-hosted variable woff2, 100–900, latin and latin-ext for Romanian diacritics), falling back to system-ui. Grotesque, compact, neutral; numerals set tabular across the whole document (`font-variant-numeric: tabular-nums` on body).

### Hierarchy
- **Display** (800, clamp(34px, 4.2vw, 54px), 1.05, -0.03em): the Introducere hero headline only.
- **Headline** (800, 30px, 1.15, -0.02em; 24px at ≤720px): page titles such as "N avize de verificat", balanced wrap.
- **Title** (700, 22px, 1.25, -0.01em): detail-pane reason, state headings, intro section titles; the lead sentence on Ansamblu uses 22px/1.35 at 400 with 800 for numbers.
- **Section** (700, 16px): panel and thresholds headings.
- **Body** (400, 15px, 1.5): running text; 14px in evidence and pane prose.
- **Data** (13px): table cells, chips, evidence lists; codes in 700.
- **Label** (600, 12px, slate mute): column headers, pane sub-headings (13px), legends, axis text (11px in SVG).

## Layout

- Page gutter 24px (16px at ≤980px); vertical rhythm in 4/8/12/16/24px steps.
- **Avize semnalate:** two-column work grid, fluid table plus a 420px sticky detail pane, 16px gap. Table headers stick under the 60px top bar.
- **≤1499px:** Operator and transport-mode columns hide and the row strip narrows to 132px, so the table never clips horizontally.
- **≤1180px:** the detail pane becomes a full-height overlay sheet (slides up, max 640px wide, right-aligned) with a back button; the thresholds panel takes the right column on wide screens and moves above the list here.
- **≤980px:** top bar wraps, nav drops to its own row, chart grid becomes one column, intro hero stacks.
- **≤720px:** table rows become stacked cards (score, code, time on one line; reason and day strip full width); nav wraps; filter chips scroll horizontally.
- Ansamblu and Comparație use a two-column grid of panels; wide panels span both. Intro sections are a 280px label column plus a 68ch body.

## Elevation & Depth

Flat. Hierarchy comes from the graphite/ground/white tonal stack and 1px hairlines.

**Shadow Vocabulary**
- `0 12px 32px rgb(16 22 28 / .22)`: the day-picker popover only, because it floats over content.

**The Hairline Rule.** Cards, panes and tables separate by a 1px hairline on tone, never by a drop shadow.

## Shapes

Small, consistent corners: 4px for score badges, tags and checkboxes; 6px for buttons, segments and inner groups; 8px for tables, panes, panels and popovers; full pill for filter chips only. The overlay sheet drops to square corners. Charts are hand-drawn SVG with thin strokes (1.4–2.4px ticks, 4px for the selected tick in the zoom).

## Components

**Buttons.** Quiet, solid, 36px tall (44px in the intro hero), 600 weight, 6px radius.
- Dark (graphite fill, white text) is the primary action; Line (white, graphite 1px border) is secondary; Light (shell ink on graphite bar) is the Praguri toggle; Ghost (transparent, shell-line border) is the day picker. Disabled at 50% opacity. Hover shifts tone only.

**Filter chips and segment.** Pill chips with a bold count; pressed state is graphite fill. The "După scor / Pe tipuri" segment is a 6px-radius bordered pair, pressed half graphite.

**Score badge.** Tabular digits in a 34px block (42px in the pane), three tiers: red/white, mid tint, pale tint, both tints with dark red-brown text.

**Flagged table.** White, hairline row dividers, 13px; hover #f4f6f7; selected row in red tint with the code in red ink. Grouped mode inserts ground-colored group rows with a muted count.

**Day strip (signature).** 180×18px per row: shaded night, baseline, graphite ticks for ordinary notices, slightly heavier red ticks for flagged ones.

**Day axis with lupă (signature).** In the pane and vehicle/operator history: 00–24 band with 3-hour grid, shaded night, ticks; connector lines open a red-tint zoom band labelled at minute scale, the selected notice drawn thicker. Legend below in 12px mute.

**Hour bars.** 24 graphite bars over shaded night, with a separate flagged-per-hour red strip beneath, labelled, never stacked on the bars.

**Detail pane.** Sticky white card: score and code line, title-size reason, day axis, evidence (`dt` mute / `dd` 600), score breakdown as 8px red tracks, history buttons.

**Thresholds panel.** Inline (never modal) fieldset groups with range sliders in graphite accent, live output value and a 12px explanation.

**Navigation.** Text links in shell mute on the graphite bar; current page gets raised-shell fill.

**Tag.** 12px mute text in a dashed 4px box, for "Date demonstrative" and illustrative examples.

## Do's and Don'ts

### Do:
- **Do** keep red (#d7262e, #b3141c and the severity tints) for flagged notices and severity only.
- **Do** draw every time-of-day view on a linear 00–24 axis with night shaded in #dde3e6.
- **Do** pair each red mark with a number, legend or label.
- **Do** use Archivo with tabular figures for all numbers.
- **Do** separate surfaces with 1px hairlines (#c9d1d6 / #e4e8ea) on the cool ground.
- **Do** keep the flagged count in its own strip rather than stacked on totals.

### Don't:
- **Don't** build admin-dashboard number cards or colored status pills.
- **Don't** add decorative shadows; the popover shadow is the only one.
- **Don't** use red for chrome, open states, or a second data series.
- **Don't** introduce a second typeface or icon fonts.
- **Don't** let the table scroll sideways; hide secondary columns instead.
