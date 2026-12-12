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

Revised at the user's request: the earlier graphite "tachograph" direction read as a banking dashboard, so the surface now follows the visual language of the sister project "Raza de acțiune a agentului economic" (hartă de amenajament silvic). Behaviour, copy and detection are unchanged. Full system in DESIGN.md.

THESIS: Fiecare ecran e o foaie dintr-o hartă de amenajament silvic: avizele obișnuite sunt înregistrate în tuș de topograf, cele semnalate sunt marcate peste ele cu creionul roșu, iar ziua fiecărui vehicul rămâne o bandă de 24 de ore pe rând, cu axă și lupă pe minutele suspecte în panou. Refuză panoul de administrare: fără carduri mari de cifre, fără bară de sus întunecată, fără colțuri rotunjite.

OWN-WORLD: Hârtie de hartă rece #EEF1EA, foi #F8F9F5, alb doar pentru înregistrările pe care le atingi, tuș #17231C cu linii duble de ramă; roșu de marcaj #C1401F rezervat semnalărilor și gravității (plus singura acțiune principală și pagina curentă); albastru-violet de topograf #34408F pentru avizele obișnuite; noaptea hașurată; nuanțe de specii, curbe de nivel, pârâu și drum doar în fundalul ilustrativ. Archivo cu axa de lățime (lat pentru titluri, normal pentru citit, îngust pentru literele din grafice), cifre tabulare.

STORY: Inspectorul alege ziua, vede câte avize merită verificate, citește primul rând (scor, motiv într-o propoziție, banda zilei), deschide panoul cu dovezi și axa cu lupă, apoi istoricul vehiculului sau operatorului; mută pragurile și vede lista reordonată.

FIRST VIEWPORT: Antet de hârtie cu linie dublă, sigla, navigarea în 4 secțiuni; bara de lucru cu ziua analizată și „Pragurile”; cartuș cu „N avize de verificat” peste o fâșie de hartă; filtre pe tipuri cu semn convențional și număr, comutator „După scor / Pe tipuri”; foaia tabelului pe stânga (Scor, Aviz, De ce e suspect, Ziua vehiculului, Vehicul, Ora, Volum), foaia de 420px pe dreapta cu motivul, axa zilei cu lupă, dovezile, scorul descompus și butoanele de istoric.

FORM: restyle of the shipped Integar build into the sister project's stand-map direction, user-requested; the pre-restyle form was "Disc de tahograf" replaced by a linear 24 h axis with minute-scale zoom (seed:a3567113e19b6edd), which survives as the day strip and day axis. Stand-map art generated with seeds 20261212 (hero) and 20261219 (strip).

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
