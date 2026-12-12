# Avize suspecte

Găsiți automat avizele de transport care merită verificate de un inspector și arătați-le clar.

`algoritmică`

## Cuprins

- [Aplicația voastră trebuie](#aplicația-voastră-trebuie)
- [Cum se jurizează](#cum-se-jurizează)
- [Datele cu care veți lucra](#datele-cu-care-veți-lucra)
- [Endpointuri API](#endpointuri-api)
- [Indicii](#indicii)
- [Idei, dacă vă rămâne timp](#idei-dacă-vă-rămâne-timp)
- [Recomandări tehnice](#recomandări-tehnice)

---

Fiecare transport de lemn are un aviz în SUMAL, care spune ce operator face transportul, cu ce vehicul, de unde pleacă lemnul, cantitatea de lemn și la ce oră a plecat transportul. Un inspector nu are cum să citească sute de mii de avize. Poate verifica un număr limitat de avize, dar pentru asta are nevoie de un punct de plecare.

Rolul vostru este să construiți o aplicație care verifică singură mii de avize, identifică și evidențiază situațiile suspecte și îi explică inspectorului, pentru fiecare aviz semnalat, de ce ar trebui să investigheze mai departe. Explicațiile trebuie să fie atât de clare încât să le înțeleagă și cineva care n-a văzut niciodată un aviz.

> **Utilizatorul țintă al aplicației voastre:** un inspector silvic sau un jurnalist care are puțin timp la dispoziție și are nevoie de un punct de plecare.

> **Termeni cu care veți lucra:** [aviz](https://zebrahack.iqnox.tech/guides/datele-zebrahack-4/#aviz), [operator](https://zebrahack.iqnox.tech/guides/datele-zebrahack-4/#operator), [vehicul și mijloc de transport](https://zebrahack.iqnox.tech/guides/datele-zebrahack-4/#vehicul-%C8%99i-mijloc-de-transport), [proveniență](https://zebrahack.iqnox.tech/guides/datele-zebrahack-4/#provenien%C8%9B%C4%83), [statusul avizului](https://zebrahack.iqnox.tech/guides/datele-zebrahack-4/#statusul-avizului), [pseudonimizare](https://zebrahack.iqnox.tech/guides/datele-zebrahack-4/#pseudonimizare); toți termenii îi găsiți în glosarul din [Datele ZebraHack 4.0](https://zebrahack.iqnox.tech/guides/datele-zebrahack-4/).

## Aplicația voastră trebuie

1. **Să ofere o privire de ansamblu.** Utilizatorul alege una sau mai multe zile și află dintr-o privire cum au decurs transporturile: cât lemn a circulat, când și cu ce mijloace de transport.

2. **Să identifice și să evidențieze avizele suspecte.** Aplicația identifică și evidențiază cel puțin două tipuri de situații suspecte și explică clar, pentru fiecare aviz semnalat, de ce e suspect (de exemplu „10 avize în 9 minute pe același vehicul"). Iată câteva dintre tipurile suspecte pe care le-am ascuns în date:
   - **Volum declarat peste capacitatea mijlocului de transport.** Fiecare mijloc de transport are o capacitate limitată: o căruță (atelaj) poate transporta doar câțiva m³, un camion are o capacitate de cel mult câteva zeci de m³, iar trenurile și navele pot transporta cele mai mari volume. Pentru a stabili capacitatea, uitați-vă cum se distribuie volumele declarate pe fiecare mijloc de transport: majoritatea avizelor au volume sub o anumită valoare, iar avizele cu volume mult peste această valoare sunt cele suspecte.
   - **Același cod de aviz apare de mai multe ori.** Fiecare aviz se emite o singură dată, așa că un cod de aviz care se repetă este suspect.
   - **Același vehicul apare pe mai multe avize în decurs de câteva minute.** Un transport de lemn durează o perioadă mai lungă de timp. Un vehicul nu poate să fie încărcat, să ajungă la destinație și să se întoarcă de mai multe ori în doar câteva minute, așa că aceste avize sunt suspecte.
   - **Serii de avize emise noaptea.** Noaptea transporturile de lemn sunt rare, așa că mai multe avize emise unul după altul noaptea sunt suspecte.

   > **Notă:** Lista nu este completă. În date pot exista și alte tipuri de situații suspecte.

3. **Să arate avizele semnalate în ordinea gravității.** Aplicația arată mai întâi avizele cele mai grave, iar pentru fiecare aviz semnalat inspectorul poate vedea ușor istoricul vehiculului sau al operatorului implicat.

4. **Să arate lista avizelor semnalate.** La prezentare, aplicația arată toate avizele semnalate (codurile `AV-…`, plus vehiculul sau operatorul acolo unde contează), grupate pe tipul de situație suspectă.

5. **Să respecte [cerințele comune tuturor temelor](https://zebrahack.iqnox.tech/guides/datele-zebrahack-4/#ce-trebuie-s%C4%83-aib%C4%83-orice-proiect).** Ca orice proiect ZebraHack, aplicația:
   - Are o pagină de introducere care explică problema și sursa datelor, plus navigare.
   - Este publicată pe GitHub Pages și se poate folosi și de pe telefon.
   - Îi spune mereu utilizatorului ce se întâmplă (se încarcă, nu există date, a apărut o eroare).
   - Rulează în întregime în browser, folosind doar HTML, CSS și JavaScript.

## Cum se jurizează

Ca la toate temele, nota respectă [criteriile din regulament](https://zebrahack.iqnox.tech/#rules). La criteriul **Îndeplinirea temei** din regulament, pentru această temă juriul va evalua:

- Acuratețea cu care aplicația identifică situațiile ascunse în date, evidențiind avizele semnalate ca fiind suspecte.
- Claritatea cu care aplicația explică, pentru fiecare aviz semnalat, de ce este suspect.
- Ușurința cu care un utilizator înțelege ce ar trebui să verifice prima dată.

## Datele cu care veți lucra

Veți avea la dispoziție **567.679 de avize** din **26 de zile**, între lunile mai și octombrie 2026. Pentru fiecare aviz veți ști data și ora, vehiculul, operatorul, proveniența, mijlocul de transport, volumul și statusul. Vehiculele și operatorii au coduri pseudonimizate (`VEH-…`, `OP-…`).

Printre avizele reale am ascuns intenționat situații suspecte, care arată exact ca avizele obișnuite. Pe lângă acestea, în date există și situații suspecte reale.

## Endpointuri API

| Cerere | Ce întoarce |
| --- | --- |
| `GET /avize/export?zi=2026-05-06` | Toate avizele din ziua aleasă, în JSON sau CSV. Sunt aproximativ 22.000 pe zi. |
| `GET /meta` | Zilele pentru care există avize. |
| `GET /vehicule/{id}/avize` | Istoricul avizelor unui vehicul. |

[Toate cererile temei în Swagger](https://zebrahack.iqnox.tech/api-docs#/Tema%20A%20%C2%B7%20Avize%20suspecte)

- **Adresa API-ului:** `https://zebrahack.iqnox.tech/api/v1`
- **Autentificare:** trimiteți cheia echipei la fiecare cerere în antetul `X-App-Key` sau prin parametrul `app_key`.

## Indicii

- Într-o zi sunt aproximativ 22.000 de avize. Le puteți descărca dintr-o singură cerere și apoi le puteți analiza direct în aplicație.
- Datele arată cum se comportă transporturile în mod obișnuit. Pragurile le puteți stabili pornind de la ele, astfel încât să fie realiste, nu alese arbitrar.
- Unele coduri de aviz apar de mai multe ori în date. Nu le puteți folosi ca identificator unic, dar le puteți folosi ca semnal că avizul e suspect.
- Orele din date sunt în ora locală a României, fără fus orar. Le puteți folosi direct, fără nicio conversie.

## Idei, dacă vă rămâne timp

- Un scor de risc pentru fiecare aviz semnalat, care combină mai multe verificări și explică clar cum a fost calculat.
- Cronologia unui vehicul într-o zi, în care avizele semnalate sunt evidențiate.
- Praguri pe care utilizatorul le poate modifica direct din aplicație, ca să vadă cum se schimbă lista avizelor semnalate.
- O comparație între o zi obișnuită și o zi cu multe avize semnalate.

## Recomandări tehnice

Aplicația nu are nevoie de nicio dependință externă; pentru grafice puteți folosi [Chart.js](https://www.chartjs.org/) sau [ECharts](https://echarts.apache.org/), încărcate din CDN.
