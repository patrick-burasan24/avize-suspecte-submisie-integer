# ZebraHack: what the text has to win

Read this first whenever the project is for ZebraHack. The facts were checked on 2 December 2026 at https://zebrahack.iqnox.tech/ (the home page, rules, FAQ and the four sample challenges). Rules and challenges can change, so re-check the site, and on the day treat the real brief as the only spec.

## Contents

1. The event
2. How you're graded, and where text counts
3. The AI rule, and what it means for this skill
4. The sample challenges (2025)
5. Mapping the arc onto the intro page
6. App text: from field names to words
7. Tone: bold, never accusatory
8. The text owner's day
9. Checklist

---

## 1. The event

- **ZebraHack 4.0** takes place on Saturday, 12 December 2026, at the Faculty of Automatic Control and Computer Science (ACS), POLITEHNICA Bucharest. It's one day, everyone in person: a web technologies hackathon for second-year students, in teams of 3–4.
- **Partners**: Ministerul Mediului, Apelor și Pădurilor; ASFOR (Asociația Forestierilor din România); IQNOX; POLITEHNICA București; ACS. People from the partners may be in the room.
- **Schedule**:
  - 07:30: registration;
  - 08:00–08:30: opening, and the 2026 challenges are revealed;
  - 08:30–16:00: coding (at least one commit by 14:00);
  - 16:00–16:30: final submission of the project and the slides on GitHub; work stops at 16:30;
  - 16:30–21:15: presentations and demos, 5 minutes per team;
  - then deliberation, and the awards (22:35–23:00).
- **Tech**: plain HTML, CSS and JavaScript in the browser.
  - Banned: frameworks that need a build step (React, Vue, Angular, Svelte, Next.js), bundlers and transpilers. The 2025 briefs also ban your own backend and server-side rendering.
  - Allowed: client-side libraries loaded through script or link tags, or ES module imports from a URL.
  - The site is published on GitHub Pages. The repo holds both the code and the slides (PowerPoint or Google Slides, on the organizers' template).
- **Originality**: all code is written during the event. Development before the start means disqualification.

## 2. How you're graded, and where text counts

| Criterion | Weight | Where the text counts |
|---|---|---|
| Technical mastery | 30% | a little: semantic structure (one H1, real headings, labels), and the team explaining its own code |
| UI / UX | 30% | a lot: first-screen guidance, titles, legends, popups, every state, readability, mobile |
| Pitching | 20% | entirely: the rubric asks "Did you present as a team?" and "Was your presentation engaging?" |
| Challenge fulfillment | 20% | the required intro page, sections, buttons and messages, plus "innovation" and "solves the problem" |

The rules ask teams to describe, during judging, what they did for each criterion, so build the pitch around the four criteria (`pitch.md`, section 4).

## 3. The AI rule, and what it means for this skill

The rule, as published: AI may be used to "explain concepts, documentation, and error messages, and to help with debugging", but not to "generate whole files or functions that you paste into the project, or to directly edit the project's HTML, CSS, or JavaScript code". Teams must be able to explain their code; a team that can't may be disqualified.

What it means here:

- **Never write, generate or edit the project's HTML, CSS or JavaScript.** Don't wrap text in markup ready to paste, and don't write helper functions (number formatting, plurals, templates). Explaining a concept is allowed ("`toLocaleString('ro-RO')` formats numbers the Romanian way"); writing the code isn't.
- **Text isn't explicitly covered.** Page and slide text written by AI isn't code, but pasting it into an HTML file could be read as content pasted into the project. Tell the team to ask the organizers before the event (in the WhatsApp group, or at the contact emails on the site) whether AI may write or edit the site's text and the slides. Until there's a clear yes, work in Coach mode: the team writes, and you diagnose, explain and point the direction.
- **Even with a yes**, the team should rewrite in its own words anything it will have to defend, and be able to explain every claim.
- **The same question covers the README and the slides.** The README is the repo's front page: the first thing anyone who opens the repo sees.
- **Before the event**, practicing the process on the 2025 samples is learning, but writing text for the real project is pre-event work. Practice, then throw the practice text away. On the day, start fresh from the real brief.

## 4. The sample challenges (2025)

The site publishes four 2025 briefs as samples; the 2026 challenges are revealed at the opening. All four share the same skeleton:

- **data**: timber transports declared in **SUMAL 2.0**, served by the ZebraHack Data API (the team's name is the access key);
- **audience**: citizens, journalists, NGOs;
- **a static intro page** (no API calls) that explains the problem, links **SUMAL 2.0** and **Inspectorul Pădurii**, and ends in a required "enter" button;
- **a shared header**: a logo or mark, the app title and navigation (at least „Introducere” and the main screen), with the current page highlighted;
- **the main interactive screen**, with loading, empty and error messages;
- **a coherent palette**, a responsive layout and touch-friendly targets.

| # | Challenge | Main screen | The intro page must cover | Wording named in the brief |
|---|---|---|---|---|
| 1 | Raza de acțiune a unui agent economic | a company's routes on a map, its approximate radius, a table of its transports | why monitoring logging matters and the risks of abusive logging; SUMAL 2.0 and Inspectorul Pădurii; „Cum funcționează aplicația” in 3 steps; what „raza de acțiune” means, simply | „Intră în aplicație” · nav „Introducere”, „Hartă / Rază de acțiune” · „Se încarcă…”, „Niciun rezultat”, „Eroare la încărcare” · „Rază: 120.5 km” · „Ascunde / arată transporturile” |
| 2 | Distribuția avizelor și volumelor | a dashboard: per day, per hour, per species, filtered by period and company | „De ce contează tăierile de păduri?” (deforestation, biodiversity, floods, landslides); SUMAL 2.0 and Inspectorul Pădurii; „Ce probleme încearcă să rezolve acest dashboard” | „Intră în dashboard” · nav „Introducere”, „Dashboard” · „Date disponibile: …” · „Interval complet” · „Nu există date în intervalul selectat.” · „fără companii selectate” · „compania este deja adăugată” · weekdays in Romanian |
| 3 | Harta punctelor cu activitate intensă | a heatmap of GPS points, popups on its cells, the companies in the visible area | transport hot spots and their risks; SUMAL 2.0 and Inspectorul Pădurii and their roles; how to read the heatmap (points and colors) | „Intră în hartă” · nav „Introducere”, „Hartă” · popup: the point count and the main operators, or a neutral message · „Nu există companii în cadru.” |
| 4 | Rețeaua companiilor din transportul de lemn | a graph of issuers and recipients, a direct-partners panel, details for each link | the network idea and why relationships are worth a look (dependence on one partner, concentrated volumes); SUMAL 2.0 and public data, for transparency; nodes and edges in simple words | „Intră în rețea” · nav „Introducere”, „Rețea” · „parteneri direcți” · „Explorează …” · messages for no company found, invalid input, and no transports between two companies |

Briefs give some wording only as an example („de exemplu”). Keep it anyway, word for word, wherever it fits: it's the cheapest challenge-fulfillment point there is. Then improve on it around it, with a hook line under a required title or a helpful second line after a required message (`keep-reading.md`, section 7; `ux-writing.md`, section 7).

The brief's own examples aren't always in the Romanian number format („120.5 km”). Keep any wording that's required; everywhere else, use the Romanian format („120,5 km”) consistently.

## 5. Mapping the arc onto the intro page

| Arc | Where it lives on the intro page | Notes |
|---|---|---|
| Hero | the app's name or required title, the first line, a plain subheadline, the required button | the headline is the hook; the subheadline says what the app does and for whom (the jury's line); the button keeps its required label |
| Mirror | the opening of the "why it matters" section | pick one reader: the citizen who's never wondered where wood comes from, the journalist who needs a lead, or the NGO that needs evidence |
| Twist | the risks section | one specific, sourced fact or place instead of „pădurile sunt în pericol”: `[VERIFY: source]` |
| Mechanism | SUMAL 2.0 and Inspectorul Pădurii, then „Cum funcționează” in 3 steps | one plain line for each system, checked on its official site; three steps, each a verb plus what the user gets |
| Lift | the concept explained (radius, heatmap, network, dashboard), plus what anyone can now find out | one accurate analogy; what a curious citizen can see in a minute that used to be out of reach |
| Proof | the data source, the period, a few real numbers | only numbers from the API or a cited source |
| Return + CTA | the last lines, plus the required button again | back to the reader's question today; the button is the way to the answer |

A line for each system, to be checked on the official sites before use:

- **SUMAL 2.0** is the national system in which timber is registered, from cutting to transport and sale.
- **Inspectorul Pădurii** is the public website and app where anyone can check whether a timber transport is registered, for instance by the truck's license plate.

`[VERIFY both on mmediu.ro and inspectorulpadurii.ro]`

## 6. App text: from field names to words

| In the data | On screen | Note |
|---|---|---|
| `emitent` / `destinatar` | „emitent (cine trimite lemnul)” / „destinatar (cine îl primește)” | keep the brief's terms in the controls and explain them once |
| `transport_count` | „transporturi” | Romanian plurals with numbers (`ux-writing.md`, section 5) |
| `total_volume`, `volume` | „volum (m³)” | always with the unit |
| `avize` | „avize”, explained once as the document a timber transport travels with `[VERIFY]` | aviz ≠ transport: check how the API counts each |
| `radius_meters` | „Rază: 120,5 km” | convert to km, with the Romanian decimal comma |
| `center` | „centrul activității” | not „sediu”: it's computed, not the headquarters `[VERIFY in the API docs]` |
| `point_count` | „puncte GPS” | never „camioane” or „transporturi” |
| `weight` | not shown raw | use it for intensity |
| `operators` | „firme active aici” | neutral |
| `last_activity`, `updated_at` | „Ultima activitate: 14 mar. 2023, 09:40” | local date and time |
| `species` | „Specii: fag 12 m³, molid 8 m³” | species as named in the data, lowercase in running text |
| `notice_id` | „Nr. aviz” | |
| `first_position` / `last_position` | „Plecare” / „Sosire” | if they're coordinates, show them on the map rather than as numbers |
| `direction` | „trimite către” / „primește de la” | |
| `weekday` | „luni”, „marți”… | lowercase |

## 7. Tone: bold, never accusatory

The data shows declared transports by real, named companies. The partners include the environment ministry and the foresters' association, and the jury, journalists and the companies themselves may look at the app. A hackathon app that hints that a named company is stealing wood is unfair, can be defamatory, and loses the room.

- **Aim the punch at the problem**: data that exists but nobody can read, forests people love and never see, questions citizens can't answer. Aim it at the reader's curiosity too, but never at a company or an institution.
- **Describe patterns neutrally**, and add the note from `ux-writing.md`, section 9.
- **Every hook must match what this app actually shows.** A heatmap shows where GPS points concentrate, not where any one truck went.
- **Flip forest clichés; never use them straight**: „Pădurile României sunt în pericol” · „plămânul verde al țării” · „aurul verde” · „Fiecare copac contează” · „Salvați pădurile!”. Never aim „mafia lemnului” or „tăieri ilegale” at named actors.

Illustrations of the direction (write fresh ones on the day, from the real challenge):

- „Fiecare camion cu lemn lasă o urmă. Noi am pus-o pe hartă.” (a map of routes or points)
- „Ai trecut azi pe lângă un camion cu lemn. Uite unde mergea.” (only if the app shows routes)
- „Nicio firmă nu lucrează singură. Uite cu cine lucrează.” (a network)

## 8. The text owner's day

| When | Text work |
|---|---|
| Before the event | ask the organizers about AI and text; practice the process on a 2025 sample, then throw the practice text away |
| 08:00–08:30 | read the real brief; list every required section, label, button and message |
| 08:30–09:00 | the angle: reader, one action, big idea, contrast map; 15–30 hook candidates; the app's name |
| 09:00–11:00 | the intro page (it's static, so it can be finished early) and the glossary |
| 11:00–14:00 | app text as the screens get built: first screen, titles, legends, popups, every state |
| 14:00–16:00 | the pitch script and slide titles, in the organizers' template, with real numbers taken from the live app |
| 16:00–16:30 | final read: diacritics, typos, every required label present; the README; submit |
| From 16:30 | rehearse at least twice with a timer before your slot; keep the fallback ready |

## 9. Checklist

- [ ] Every required section, label, button and message is present, word for word
- [ ] The intro page covers why it matters, SUMAL 2.0 and Inspectorul Pădurii (with links), how it works in 3 steps, and the main concept, accurately
- [ ] No forest clichés, no insinuations about named companies, and the neutral note is there
- [ ] Numbers are real (from the API or a cited source), in Romanian format, with units and correct plurals
- [ ] Every app state has its text, and the brief's examples are kept
- [ ] The pitch opens with the hook; everyone speaks; the demo is a story; each criterion gets its proof; there's a fallback; the close calls back to the hook
- [ ] The README says what the app does, gives the live link, shows how to use it in 3 steps, and names the data source and who built what
- [ ] The AI rule is respected: no AI-written code, and the text policy has been confirmed with the organizers
