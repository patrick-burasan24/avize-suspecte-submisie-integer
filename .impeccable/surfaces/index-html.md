---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Avize semnalate (index.html#/semnalate)

Scope: the whole web app shell (Introducere, Privire de ansamblu, Avize semnalate, Comparație, Istoric vehicul/operator); Avize semnalate is the primary surface.
Mode: Operate (Introducere is Read).
Audience: inspector silvic la birou, pe laptop, își pregătește verificările; jurnalist secundar; juriul ZebraHack.
Job: în câteva secunde, ce aviz verific primul și de ce; istoricul vehiculului/operatorului la un click.
Proof: date reale din API ZebraHack (cheie introdusă de utilizator, păstrată doar în browser); praguri calculate din distribuția datelor; mod demonstrativ etichetat.
Constraints: HTML/CSS/JS fără build, GitHub Pages, telefon, doar română, WCAG 2.2 AA țintă, roșul nu e singurul semnal.
Open: ponderile scorului (din js/detect.js); număr de trepte de gravitate = 3.

## Direction contract

THESIS: Ziua fiecărui vehicul citită ca urma unui tahograf: o bandă de 24 de ore pe fiecare rând, iar în panou axa completă cu lupă pe minutele suspecte. Refuză panoul de administrare cu carduri mari de cifre și etichete colorate.

OWN-WORLD: Bară de sus grafit #1E2328, fundal gri-albăstrui rece #E4E8EA, suprafețe de lucru albe, roșu de tahograf #D7262E rezervat semnalărilor și gravității, ardezie #5B6B78 pentru secundar, noaptea umbrită #C9D1D6/#DDE3E6. Un singur font de interfață (Archivo) cu cifre tabulare, linii fine, colțuri mici, fără umbre decorative.

STORY: Inspectorul alege ziua, vede câte avize merită verificate, citește primul rând (scor, motiv într-o propoziție, banda zilei), deschide panoul cu dovezi și axa cu lupă, apoi istoricul vehiculului sau operatorului; mută pragurile și vede lista reordonată.

FIRST VIEWPORT: Bară grafit cu numele, navigarea în 4 secțiuni, alegerea zilei și „Praguri”; titlu „N avize de verificat” cu subtitlu; rând de filtre pe tipuri cu număr și comutator „După scor / Pe tipuri”; tabel dens pe stânga (Scor, Aviz, De ce e suspect, Ziua vehiculului, Vehicul, Ora, Volum), panou alb de 420px pe dreapta cu motivul, axa zilei cu lupă, dovezile, scorul descompus și butoanele de istoric.

FORM: grounded candidate 1 (Disc de tahograf, IMPECCABLE’S PICK), user-chosen with steer "schimbă ceasul și fă-l mai profesionist" → disc replaced by linear 24 h axis with minute-scale zoom. seed:a3567113e19b6edd

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
