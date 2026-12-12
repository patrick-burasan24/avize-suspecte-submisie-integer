# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

HTML, CSS și JavaScript simplu, fără build și fără backend: aplicația rulează în întregime în browser și se publică pe GitHub Pages (cerință din temă, nu alegere). Pentru grafice se poate folosi Chart.js sau ECharts din CDN; biblioteca nu e încă aleasă.

## Users

**Principal: inspectorul silvic.** Are puțin timp și nu poate citi sute de mii de avize. Poate verifica doar un număr limitat, deci are nevoie de un punct de plecare: ce avize să verifice primele și de ce. Poate deschide aplicația și de pe telefon.

**Secundar: jurnalistul.** Folosește aceleași liste și explicații ca să găsească tipare. Nu primește un flux separat.

**Evaluatorul: juriul ZebraHack.** Notează acuratețea detecției, claritatea explicației pentru fiecare aviz semnalat și cât de ușor înțelegi ce să verifici prima dată.

## Product Purpose

Aplicația verifică singură mii de avize de transport de lemn din SUMAL, găsește situațiile suspecte și îi explică inspectorului, pentru fiecare aviz semnalat, de ce merită investigat. Explicația trebuie să fie clară și pentru cineva care n-a văzut niciodată un aviz (de exemplu „10 avize în 9 minute pe același vehicul”).

Reușita înseamnă că inspectorul știe în câteva secunde ce să verifice primul și poate să-și susțină alegerea cu motivul afișat.

## Positioning

Fiecare semnalare vine cu motivul ei în cuvinte simple și cu pragul calculat din date, nu ales arbitrar. Mai multe verificări se combină într-un scor de risc al cărui calcul e vizibil. Inspectorul poate muta pragurile și vede imediat cum se schimbă lista, deci nu trebuie să creadă aplicația pe cuvânt.

## Operating Context

- Date: 567.679 de avize din 26 de zile (mai–octombrie 2026), cam 22.000 pe zi. Fiecare aviz are data și ora, vehiculul (`VEH-…`), operatorul (`OP-…`), proveniența, mijlocul de transport, volumul și statusul. Vehiculele și operatorii sunt pseudonimizați.
- Orele sunt în ora locală a României, fără fus orar; se folosesc direct.
- API: `https://zebrahack.iqnox.tech/api/v1`
  - `GET /avize/export?zi=AAAA-LL-ZZ`: toate avizele unei zile (JSON sau CSV);
  - `GET /meta`: zilele disponibile;
  - `GET /vehicule/{id}/avize`: istoricul unui vehicul.
- Autentificare: cheia echipei, în antetul `X-App-Key` sau în parametrul `app_key`. **Utilizatorul introduce cheia** la prima deschidere și ea se păstrează doar în browserul lui; cheia nu apare niciodată în repo sau în codul publicat.
- Glosar oficial: [Datele ZebraHack 4.0](https://zebrahack.iqnox.tech/guides/datele-zebrahack-4/) (aviz, operator, vehicul și mijloc de transport, proveniență, statusul avizului, pseudonimizare).

## Capabilities and Constraints

**Obligatoriu (din temă):**
1. Privire de ansamblu pe una sau mai multe zile alese: cât lemn a circulat, când și cu ce mijloace de transport.
2. Detectarea și evidențierea a cel puțin două tipuri de situații suspecte, cu explicație pentru fiecare aviz semnalat. Tipuri cunoscute ascunse în date:
   - volum declarat peste capacitatea mijlocului de transport (pragul vine din distribuția volumelor pe fiecare mijloc);
   - același cod de aviz apare de mai multe ori (codul de aviz nu e identificator unic);
   - același vehicul pe mai multe avize în câteva minute;
   - serii de avize emise noaptea.
   Lista nu e completă: în date există și alte tipuri, plus situații suspecte reale.
3. Avizele semnalate ordonate după gravitate, cu acces ușor la istoricul vehiculului sau al operatorului.
4. Lista tuturor avizelor semnalate (codurile `AV-…`, plus vehiculul sau operatorul unde contează), grupate pe tip de situație.
5. Cerințele comune ZebraHack: pagină de introducere care explică problema și sursa datelor, plus navigare; publicare pe GitHub Pages; utilizabilă pe telefon; utilizatorul află mereu ce se întâmplă (se încarcă, nu există date, a apărut o eroare).

**Asumate de echipă (dintre ideile opționale):**
- scor de risc care combină verificările și arată cum a fost calculat;
- cronologia unui vehicul într-o zi, cu avizele semnalate evidențiate;
- praguri modificabile din aplicație, cu lista actualizată pe loc;
- comparație între o zi obișnuită și o zi cu multe avize semnalate.

**Nedecis:**
- cum folosește juriul aplicația fără cheia echipei (de exemplu echipa introduce cheia la prezentare);
- biblioteca de grafice (Chart.js, ECharts sau niciuna).

## Brand Commitments

- Proiect pentru ZebraHack 4.0, tema „Avize suspecte” (algoritmică), echipa Integar.
- Interfața e doar în limba română și folosește termenii din glosarul oficial.
- Ton: clar și factual. Aplicația semnalează avize care merită verificate; nu acuză operatori sau vehicule de fraudă.

## Evidence on Hand

- Enunțul temei: `ASSIGNMENT.md`.
- Datele reale vin doar din API, cu cheia echipei; în repo nu există încă date salvate.
- Nu există mărturii, cifre de impact sau rezultate de teren. Nu se inventează.

## Product Principles

1. **Primul lucru de verificat se vede primul.** Ordinea după gravitate e interfața, nu un filtru ascuns.
2. **Fiecare semnalare își spune motivul.** O propoziție pe care o înțelege oricine, cu cifrele care o susțin.
3. **Pragurile vin din date și se pot verifica.** Se arată de unde vine fiecare prag și se pot muta.
4. **Semnalăm, nu acuzăm.** „Merită verificat”, niciodată „fraudă”.
5. **Starea e mereu vizibilă.** Încărcare, lipsă de date și erori se spun explicit, mai ales cu 22.000 de avize pe zi.

## Accessibility & Inclusion

Trebuie să meargă pe telefon. Nu s-a stabilit un standard formal; WCAG 2.2 AA e ținta implicită până la o decizie a echipei.
