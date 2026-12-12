# ZebraHack 4.0 Project

**Team:** Integăr

This repository contains our project for ZebraHack 4.0, the 2026 Web Technologies hackathon at the Faculty of Automatic Control and Computer Science, POLITEHNICA Bucharest.

**SilvaRoScan**: aplicație pentru tema A de la ZebraHack 4.0. Verifică automat avizele de transport de lemn din SUMAL, le pune primele pe cele care merită verificate și explică de ce, pentru fiecare aviz.

## Fișiere

```
├── assets
│   ├── fonts
│   │   ├── archivo-latin-ext.woff2
│   │   └── archivo-latin.woff2
│   ├── logo-mark-reverse.png
│   ├── logo-mark.png
│   ├── logo-reverse.png
│   ├── logo.png
│   └── stand-band.svg
├── index.html
├── README.md
├── scripts
│   ├── api.js
│   ├── art.js
│   ├── copy.js
│   ├── demo.js
│   ├── detect.js
│   ├── main.js
│   ├── splash.js
│   ├── standmap.js
│   ├── tour.js
│   ├── viz.js
│   └── workflow.js
└── styles
    └── main.css
```

## Cum o pornești

Aplicația rulează în întregime în browser: HTML, CSS și JavaScript, fără build și fără dependențe.

- **Online:** GitHub Pages, din rădăcina repo-ului.
- **Local:** `python3 -m http.server 8000`, apoi deschide http://localhost:8000. Modulele ES nu merg deschise direct ca fișier.

La prima deschidere a unui ecran cu date, aplicația cere cheia echipei pentru API-ul ZebraHack. Cheia se păstrează doar în browser (localStorage) și se trimite doar către `zebrahack.iqnox.tech`. Fără cheie, butonul „Încearcă cu date demonstrative” pornește aplicația pe date sintetice, marcate peste tot ca demonstrative.

Pe GitHub Pages, spațiul de stocare al browserului e comun tuturor paginilor de pe `<cont>.github.io`. O altă pagină de pe același cont ar putea deci citi cheia. Butonul „Șterge cheia din browser”, din subsolul paginii, o șterge.

## Ecrane

| Rută | Ce arată |
| --- | --- |
| `#/` | Introducerea: problema, cele patru verificări, cum citești un aviz semnalat, sursa datelor |
| `#/ansamblu` | Privire de ansamblu pe zilele alese: volum, avize pe oră, mijloace de transport, statusuri |
| `#/semnalate` | Lista avizelor semnalate, grupată după scor, pe tipuri, pe vehicule sau pe ore, ca tabel sau carduri, cu panou de detalii și praguri modificabile |
| `#/comparatie` | Două zile puse una lângă alta |
| `#/metoda` | Cum funcționează: datele, pragurile, verificările, formula scorului și afișarea, pas cu pas |
| `#/vehicul/VEH-…`, `#/operator/OP-…` | Istoricul unui vehicul sau operator, zi cu zi, cu avizele semnalate marcate |

## Aspect

Fiecare ecran e o foaie dintr-o hartă de amenajament silvic, în limbajul vizual al proiectului-soră „Raza de acțiune a agentului economic”: hârtie și tuș, linii duble, albastru de topograf pentru avizele obișnuite și roșu de marcaj doar pentru cele semnalate. Sistemul complet e în `DESIGN.md`.

- Fontul Archivo, cu axa de lățime, se încarcă de la Google Fonts. Dacă nu răspunde, aplicația folosește fața locală din `assets/fonts/`, fără axa de lățime; restul aplicației nu depinde de nimic extern.
- Ilustrațiile hărții (`scripts/standmap.js`, `assets/stand-band.svg`) sunt generate cu `tools/make_standmap.py` (sămânță fixă, deci același rezultat de fiecare dată): `python3 tools/make_standmap.py .` din rădăcina proiectului. Nu arată un loc real și nu poartă date.

## Cum se detectează

Codul e în `scripts/detect.js`. Pragurile se calculează din datele zilelor alese și se pot muta din aplicație.

- **Volum peste capacitate:** pentru fiecare mijloc de transport, pragul e cea mai mare dintre două valori: percentila 99 a volumelor obișnuite și marginea Q3 + 1,5 × IQR.
- **Cod de aviz repetat:** același `aviz_id` pe mai multe rânduri, inclusiv în zile diferite.
- **Același vehicul în câteva minute:** cel puțin 3 avize ale aceluiași vehicul la cel mult 20 de minute unul de altul, sau 2 avize la cel mult 2 minute.
- **Serii de noapte:** cel puțin 3 avize de noapte ale aceluiași operator sau din aceeași proveniență, la cel mult 20 de minute unul de altul. Orele de noapte se iau din date.
- **Două verificări opționale, oprite implicit:** un vehicul pe avizele mai multor operatori într-un interval scurt și același volum repetat de multe ori de același vehicul.

Scorul unui aviz pornește de la cea mai puternică verificare declanșată și adaugă jumătate din fiecare altă verificare, cu maximum 100. Panoul de detalii arată din ce se compune.

## Teste

```sh
node --test tests/*.test.mjs
```

## Flux de verificare

- Caută după cod de aviz, vehicul sau operator în avizele semnalate din zilele selectate. Căutarea se combină cu tipul semnalării, ora și starea verificării; „Șterge filtrele” revine la lista completă.
- Din Ansamblu, selectează o oră în grafic sau în selectorul de sub el pentru a deschide avizele semnalate în acel interval.
- În detalii, punctele cronologiei arată avizele de la momentul ales. Butoanele cu ora și codul selectează fiecare aviz semnalat separat, inclusiv atunci când codul se repetă. „Vezi avizele din serie” filtrează cazurile asociate.
- „Anterior” și „Următor” navighează între avizele afișate. Revenirea din istoric păstrează poziția listei. Pe telefon se afișează carduri complete, cu vehicul, operator și volum.
- Prioritatea de verificare este un scor de ordonare, nu o probabilitate de neregulă. Calculul și toate datele avizului se pot extinde în panoul de detalii.
- Starea „De verificat / În lucru / Verificat” și notițele se salvează în localStorage, numai în browserul curent. Datele demonstrative au înregistrări separate de cele reale; codurile duplicate nu împart aceeași notiță. Aceste informații nu se sincronizează între dispozitive.
- Exportul CSV include toate rezultatele filtrelor, nu doar primele rânduri afișate, împreună cu motivele, starea, notițele și sursa datelor.
- Pragurile au și câmpuri numerice, indicator de personalizare, comparație înainte/după și anularea ultimei modificări.
- Animația introductivă rulează o singură dată, la deschiderea site-ului într-un tab nou; la reîncărcarea paginii nu mai apare.
