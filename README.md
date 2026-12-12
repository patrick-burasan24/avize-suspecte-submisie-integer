# Submisia echipei Integar

**Avize suspecte**: aplicație pentru tema A de la ZebraHack 4.0. Verifică automat avizele de transport de lemn din SUMAL, le pune primele pe cele care merită verificate și explică de ce, pentru fiecare aviz.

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
| `#/semnalate` | Lista avizelor semnalate, după scor sau grupate pe tipuri, cu panou de detalii și praguri modificabile |
| `#/comparatie` | Două zile puse una lângă alta |
| `#/vehicul/VEH-…`, `#/operator/OP-…` | Istoricul unui vehicul sau operator, zi cu zi, cu avizele semnalate marcate |

## Aspect

Fiecare ecran e o foaie dintr-o hartă de amenajament silvic, în limbajul vizual al proiectului-soră „Raza de acțiune a agentului economic”: hârtie și tuș, linii duble, albastru de topograf pentru avizele obișnuite și roșu de marcaj doar pentru cele semnalate. Sistemul complet e în `DESIGN.md`.

- Fontul Archivo, cu axa de lățime, se încarcă de la Google Fonts. Dacă nu răspunde, aplicația folosește fața locală din `assets/fonts/`, fără axa de lățime; restul aplicației nu depinde de nimic extern.
- Ilustrațiile hărții (`js/standmap.js`, `assets/stand-band.svg`) sunt generate cu `tools/make_standmap.py` (sămânță fixă, deci același rezultat de fiecare dată): `python3 tools/make_standmap.py .` din rădăcina proiectului. Nu arată un loc real și nu poartă date.

## Cum se detectează

Codul e în `js/detect.js`. Pragurile se calculează din datele zilelor alese și se pot muta din aplicație.

- **Volum peste capacitate:** pentru fiecare mijloc de transport, pragul e cea mai mare dintre două valori: percentila 99 a volumelor obișnuite și marginea Q3 + 1,5 × IQR.
- **Cod de aviz repetat:** același `aviz_id` pe mai multe rânduri, inclusiv în zile diferite.
- **Același vehicul în câteva minute:** cel puțin 3 avize ale aceluiași vehicul la cel mult 20 de minute unul de altul, sau 2 avize la cel mult 2 minute.
- **Serii de noapte:** cel puțin 3 avize de noapte ale aceluiași operator sau din aceeași proveniență, la cel mult 20 de minute unul de altul. Orele de noapte se iau din date.
- **Două verificări opționale, oprite implicit:** un vehicul pe avizele mai multor operatori într-un interval scurt și același volum repetat de multe ori de același vehicul.

Scorul unui aviz pornește de la cea mai puternică verificare declanșată și adaugă jumătate din fiecare altă verificare, cu maximum 100. Panoul de detalii arată din ce se compune.

## Teste

```sh
node --test tests/
```
