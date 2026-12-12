# UX writing: the text inside a web app

This covers maps, dashboards, network graphs, tables, forms and tools. Inside an app the reader isn't deciding whether to stay; they're trying to do something, and every piece of text either helps or gets in the way, so clarity beats contrast almost every time. The five jobs still apply, at the scale of one line:

- an empty state can make someone smile (contrast);
- a panel title can make the question obvious (clarity);
- an insight sentence can pull them into the next click (momentum);
- a one-line explanation can make them feel why it matters (depth);
- every number is real and labeled (argument and truth).

Keep the voice of the intro page, a notch calmer.

Most examples below use timber-transport data of the kind ZebraHack's sample challenges use, but the principles work for any app. For ZebraHack specifics, see `zebrahack.md`.

## Contents

1. One word per concept, in the user's words
2. The first screen
3. Titles that ask, sentences that answer
4. Explaining a concept in one line
5. Numbers, units, dates
6. Legends, colors, popups
7. States: loading, empty, error and the rest
8. Buttons, links, navigation
9. Real people and companies in the data
10. Structure: headings, alt text, labels for screen readers
11. The UI text deck
12. Checklist

---

## 1. One word per concept, in the user's words

- **Pick one word for each concept and never vary it.** In prose, synonyms are style; in an interface, a new word means a new thing. If the data has both „aviz” (the document) and „transport” (the trip), never use one for the other. If they're the same thing in this dataset, pick one and stick to it.
- **Translate field names into the words people use.** Never show raw field names, unlabeled IDs, enum values, English in a Romanian interface, or code formatting: `transport_count` → „transporturi”; `total_volume` → „volum total (m³)”; `radius_meters` → „rază (km)”.
- **Explain the domain's own terms once**, where they first appear, then use them consistently: „emitent (firma care trimite lemnul)”.
- **Keep a mini glossary** (term → one-line meaning → where it appears) and use it everywhere: the intro page, labels, tooltips, the legend and the pitch. A judge who hears „transporturi” in the pitch and then reads „curse” on screen will wonder whether they're two different things.

## 2. The first screen

An empty map or a blank dashboard is a dead end: people don't know where to start, so they don't start.

- Tell them what to do first, in one line, and what they'll get: „Alege o firmă ca să-i vezi traseele și zona în care lucrează.”
- Give them a one-click start: two or three example buttons („Încearcă: [exemplu 1] · [exemplu 2]”), or a sensible default view that already shows something (the full date range, the whole country). That's a product decision, so suggest it to the team.
- Choose examples that show something interesting, and introduce them neutrally (section 9).

## 3. Titles that ask, sentences that answer

- **Panel and chart titles name the question the panel answers**, not the chart type: „Volum zilnic” → „În ce zile se transportă cel mai mult lemn?”. On a dense dashboard, a short title plus a one-line takeaway works better than long questions.
- **An insight sentence is the headline of a chart**: one line, generated from the data, saying the main thing to notice. Pattern: [the observation] + [the value] + [the context]. Example: „Cea mai aglomerată zi: marți, 14 martie — 3.412 m³ în 212 avize.” (the numbers are illustrative; the real ones come from the data). You write the template and its variants; the team's code fills in the values.
- **Insights state what the data shows, never why.** „Cea mai aglomerată zi” is a fact; „ziua în care s-a tăiat ilegal” is an accusation.

## 4. Explaining a concept in one line

The formula: **[term] = [what it is, in everyday words] + [how to read it, or why it matters]**. Add an everyday analogy only if it's accurate.

- „Raza de acțiune = zona aproximativă în care circulă transporturile unei firme: un cerc în jurul centrului activității ei.” `[VERIFY: how the API computes the center and the radius]`
- „Fiecare punct de pe hartă e o poziție GPS trimisă de un transport de lemn. Unde se adună multe, culoarea e mai intensă.”
- „Fiecare cerc e o firmă. O linie între două cercuri înseamnă că între ele s-a transportat lemn. Cu cât linia e mai groasă, cu atât volumul e mai mare.” (only if thickness really encodes volume in your app)

The accuracy test: does the sentence, or the analogy, let the reader believe something false?

- A heatmap of GPS points doesn't count trucks or trips. A truck that waits for an hour sends many points, so "more trucks here" is wrong and "more recorded activity here" is right.
- "Like Waze for timber trucks" suggests live tracking, which is false if the data is historical.

Check every explanation against the API docs before it goes on screen.

## 5. Numbers, units, dates

- **Use Romanian formatting in a Romanian interface:**
  - 12.345,6 (a dot for thousands, a comma for decimals);
  - „3.412 m³”, with a non-breaking space before the unit;
  - dates as „14 mar. 2023” or „14 martie 2023”;
  - weekdays in Romanian, lowercase („marți”);
  - times as „09:00”.

  In JavaScript, `toLocaleString('ro-RO')` and `Intl.DateTimeFormat('ro-RO')` produce these formats. Tell the team; they write the code.
- **Keep units visible**, once per column or in the label, not repeated in every cell.
- **Round to what matters**: „120,5 km”, not „120,4837 km”; volumes to whole m³ or one decimal.
- **Romanian plurals with numbers**: „1 transport”, „2 transporturi”, „20 de transporturi”, „101 transporturi”, „120 de transporturi”. „De” comes in from 20 up, except when the last two digits are 01–19 (`romanian.md`, section 2). In the deck, give each counted label in all its forms (1 / 2–19 / with „de”) and state the rule, so the team can implement it.
- **Zero is a message, not a number.** „0 rezultate” on its own is a dead end: say what it means and what to try (section 7).

## 6. Legends, colors, popups

- **Legends in words.** Give the legend a title that says what's measured, with the unit. Label the ends of a gradient („puține puncte” → „multe puncte”), and add numbers if the scale has them.
- **Color is never the only signal.** Add labels, icons, patterns, thickness or position. Red–green differences are invisible to many color-blind people (roughly 1 in 12 men).
- **Don't paint neutral data as an alarm.** Red means danger; a high volume or a busy area isn't a crime. On data about real, named companies, alarm colors are an insinuation (section 9). Use intensity (light to dark) for "more", and keep red for real errors.
- **Popups and tooltips**: a title (the thing), two to four key values with units, and one action („Vezi transporturile”). No raw IDs unless they're labeled („Aviz nr. …”).

## 7. States: loading, empty, error and the rest

Every state needs text, and most teams leave half of them blank. When the brief gives example messages, keep them word for word (fulfilling the brief is graded) and add a helpful second line after them.

| State | Weak | Strong (pattern) | Example |
|---|---|---|---|
| Loading | "Loading…" that never changes | say what's loading; past ~2 seconds, say it may take a moment | „Se încarcă transporturile firmei…” |
| Empty, nothing chosen yet | a blank panel | what to do first, and what they'll get | „Alege o firmă din listă ca să-i vezi traseele.” |
| No results | "No results" | what was searched, plus one way out | „Niciun rezultat pentru «lemn sr». Încearcă doar un cuvânt din nume.” |
| No data in the range | an empty chart | say it's not an error, then suggest a fix | „Nu există date în intervalul selectat. Încearcă intervalul complet.” |
| Error (network, API) | "Error 500", a stack trace | own it in plain words, then offer a retry | „Datele nu s-au încărcat. Verifică conexiunea și încearcă din nou.” + „Reîncearcă” |
| Validation | "Invalid input" | what's wrong and how to fix it, next to the field | „Data de început trebuie să fie înaintea datei de sfârșit.” |
| Duplicate | silently ignored | say it, kindly | „Firma e deja în listă.” |
| Success | nothing | a short confirmation | „Am adăugat firma. Graficele s-au actualizat.” |
| Partial data | a silent gap | say what's missing | „Pentru zona asta avem doar numărul de puncte, fără lista firmelor.” |

## 8. Buttons, links, navigation

- **A button is a verb plus an object**: „Vezi traseele”, „Adaugă firma”, „Arată intervalul complet”. Not „OK”, „Trimite” or „Click aici”.
- **Required labels stay exactly as required** (an "enter" button, a "full range" button, navigation names), even when you'd word them differently.
- **Link text names the destination**: „Ce este SUMAL 2.0 (site-ul ministerului)”, not „aici”.
- **Navigation labels** are short nouns the user expects („Introducere”, „Hartă”), and the current page is marked in a way that doesn't rely on color alone.

## 9. Real people and companies in the data

When the data names real companies or people, the interface describes; it doesn't judge.

- **Neutral verbs**: „a transportat”, „apare în”, „a emis”, „are 12 parteneri”. Never put words like „suspect”, „ilegal”, „dubios”, „furt” or „mafie” next to a name or a data point.
- **A pattern is not proof.** A hub, a large volume, a single partner or a busy night hour can each have many legal explanations.
- **Add a short neutral note** where people will draw conclusions: the intro page, near rankings, in popups. For declared timber transports: „Datele arată transporturi declarate în SUMAL 2.0. Un tipar neobișnuit nu înseamnă, singur, o ilegalitate.” Adapt it to other data.
- **Rankings get neutral titles**: „Firmele cu cel mai mare volum în zona vizibilă”, not „Cei mai mari tăietori”.
- **Remember who will see the app**: the jury, the event's partners, journalists, and possibly the companies themselves.

## 10. Structure: headings, alt text, labels for screen readers

You write text, not markup, but the team needs to know what each piece of text is. In the deck, mark each screen's one main title (H1), its section titles (H2) and its labels, and write the text that only some readers ever see:

- alt text for meaningful images: what it shows and why it's there (no jokes, no keyword stuffing);
- labels for icon-only buttons: „Închide panoul”, „Mărește harta”;
- the page title in the browser tab: „Hartă — [numele aplicației]”;
- the link preview (title and description), for whoever shares the link.

## 11. The UI text deck

Deliver app text as a table, grouped by screen, then by state:

| Screen | Element | Text | Note |
|---|---|---|---|
| Intro | H1 | … | the app's name or the required title |
| Map | First screen, nothing chosen | … | before any company is selected |
| Map | Legend title | … | unit included |
| Map | Popup | … | template; values from the data |
| Map | Error | … | plus the „Reîncearcă” button |

Put the glossary (section 1) on top and the plural forms (section 5) at the bottom, and mark every piece of wording the brief requires as required.

## 12. Checklist

- [ ] One word per concept; the glossary matches the intro page and the pitch
- [ ] No raw field names, IDs, English or code formatting on screen
- [ ] The first screen says what to do and offers a one-click start
- [ ] Every panel has a title that names its question; insight sentences state facts, not causes
- [ ] Every concept is explained once, accurately (checked against the API docs)
- [ ] Numbers in Romanian format, with units; plurals with „de” correct
- [ ] Legends in words; color is never the only signal; no alarm colors on neutral data
- [ ] Every state is written: loading, empty, no results, no data, error, validation, duplicate, success, partial
- [ ] Buttons are verbs; every required label is kept word for word
- [ ] Neutral language around real names, plus the note
- [ ] Headings marked; alt text, icon labels, page titles and the link preview written
