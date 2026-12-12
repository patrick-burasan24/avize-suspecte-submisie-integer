#!/usr/bin/env python3
"""Generates the illustrative forest-management ("amenajament silvic") stand maps used by the app.

Seeded, so the output is reproducible. It draws no real place and carries no data:
parcels tinted by species, hatching for conifers, a dot screen for pine, brown contours,
a stream and a forest road drawn along parcel limits, parcel numbers with species codes.

Outputs:
  <out_dir>/js/standmap.js           the hero: inline SVG, colours from css/app.css classes, labels, draw animation
  <out_dir>/assets/stand-band.svg    a wide, short strip used behind the page titles: self-contained, no text

Usage, from the project root (rewrites both files, identical output for the same seed):
  python3 tools/make_standmap.py .
"""
import math
import random
import sys

SEED = 20261212
SPECIES = ["mo", "br", "fa", "st", "pi", "ca", "go"]
WEIGHTS = [32, 12, 22, 8, 8, 11, 7]
CODE = {"mo": "MO", "br": "BR", "fa": "FA", "st": "ST", "pi": "PI", "ca": "CA"}
HATCHED = {"mo", "br", "pi"}


def closed_spline(pts):
    n = len(pts)
    d = f"M{pts[0][0]:.1f} {pts[0][1]:.1f}"
    for i in range(n):
        p0, p1, p2, p3 = pts[(i - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f"C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}"
    return d + "Z"


def build(seed, x0, x1, y0, y1, cols, rows, split_p, hills, stream_row, road_row, jitter=0.27):
    rnd = random.Random(seed)
    dx, dy = (x1 - x0) / cols, (y1 - y0) / rows

    V = {}
    for j in range(rows + 1):
        for i in range(cols + 1):
            x, y = x0 + i * dx, y0 + j * dy
            if 0 < i < cols:
                x += rnd.uniform(-jitter, jitter) * dx
            if 0 < j < rows:
                y += rnd.uniform(-jitter, jitter) * dy
            V[(i, j)] = (x, y)

    shared = {}

    def edge_ctrl(a, b):
        key = frozenset((a, b))
        if key not in shared:
            (ax, ay), (bx, by) = V[a], V[b]
            mx, my = (ax + bx) / 2, (ay + by) / 2
            length = math.hypot(bx - ax, by - ay)
            nx, ny = -(by - ay) / length, (bx - ax) / length
            off = rnd.uniform(-0.11, 0.11) * length
            shared[key] = (mx + nx * off, my + ny * off)
        return shared[key]

    def poly_path(verts):
        x, y = V[verts[0]]
        d = f"M{x:.1f} {y:.1f}"
        for k in range(len(verts)):
            a, b = verts[k], verts[(k + 1) % len(verts)]
            cx, cy = edge_ctrl(a, b)
            bx, by = V[b]
            d += f" Q{cx:.1f} {cy:.1f} {bx:.1f} {by:.1f}"
        return d + "Z"

    def chain_path(keys):
        x, y = V[keys[0]]
        d = f"M{x:.1f} {y:.1f}"
        for a, b in zip(keys, keys[1:]):
            cx, cy = edge_ctrl(a, b)
            bx, by = V[b]
            d += f" Q{cx:.1f} {cy:.1f} {bx:.1f} {by:.1f}"
        return d

    parcels = []
    num = 11
    for j in range(rows):
        for i in range(cols):
            a, b, c, d_ = (i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)
            letters = "AB"
            if rnd.random() < split_p:
                shapes = [[a, b, c], [a, c, d_]] if rnd.random() < 0.5 else [[a, b, d_], [b, c, d_]]
            else:
                shapes = [[a, b, c, d_]]
            for k, vs in enumerate(shapes):
                sp = rnd.choices(SPECIES, WEIGHTS)[0]
                cx = sum(V[v][0] for v in vs) / len(vs)
                cy = sum(V[v][1] for v in vs) / len(vs)
                label = f"{num}{letters[k]}" if len(shapes) > 1 else f"{num}A"
                parcels.append((poly_path(vs), sp, (cx, cy), label))
            num += 1

    contours = []
    for (cx, cy, r0, step, count, sx, sy, phase) in hills:
        for k in range(count):
            r = r0 + k * step
            ph = phase + k * 0.17
            n = 30
            pts = []
            for t in range(n):
                ang = 2 * math.pi * t / n
                wob = 1 + 0.09 * math.sin(3 * ang + ph) + 0.06 * math.sin(5 * ang + 2 * ph + 1)
                pts.append((cx + sx * r * wob * math.cos(ang), cy + sy * r * wob * math.sin(ang)))
            contours.append(closed_spline(pts))

    def walk(start_row, avoid):
        i, j = 0, start_row
        keys, seen, guard = [(i, j)], {(i, j)}, 0
        while i < cols and guard < 200:
            guard += 1
            opts = [((i + 1, j), 0.62)]
            if j > 0:
                opts.append(((i, j - 1), 0.19))
            if j < rows:
                opts.append(((i, j + 1), 0.19))
            rnd.shuffle(opts)
            opts.sort(key=lambda o: -o[1] * rnd.random())
            for nxt, _ in opts:
                if nxt in seen or frozenset((keys[-1], nxt)) in avoid:
                    continue
                keys.append(nxt)
                seen.add(nxt)
                i, j = nxt
                break
            else:
                break
        return keys

    stream_keys = walk(stream_row, set())
    stream_edges = {frozenset(e) for e in zip(stream_keys, stream_keys[1:])}
    road_keys = walk(road_row, stream_edges)
    return dict(parcels=parcels, contours=contours, stream=chain_path(stream_keys), road=chain_path(road_keys),
                n_stream=len(stream_keys) - 1, n_road=len(road_keys) - 1)


# ---------------------------------------------------------------- hero (inline, classes)
hero = build(SEED, -60.0, 1660.0, -60.0, 960.0, 8, 5, 0.38,
             hills=[(1210, 330, 46, 56, 10, 1.22, 0.8, 0.4), (360, 690, 44, 60, 8, 1.1, 0.88, 2.1)],
             stream_row=3, road_row=1)

out = ['<svg class="stand-map" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">',
       '<defs>'
       '<pattern id="h-mo" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V9" class="hatch"/></pattern>'
       '<pattern id="h-br" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><path d="M0 0V9" class="hatch"/></pattern>'
       '<pattern id="h-pi" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="1.3" class="dot"/></pattern>'
       '</defs>',
       '<g class="parcels">' + "".join(f'<path class="p p-{sp}" style="--k:{k}" d="{d}"/>' for k, (d, sp, _, _) in enumerate(hero["parcels"])) + '</g>',
       '<g class="hatches">' + "".join(f'<path class="hz hz-{sp}" style="--k:{k}" d="{d}"/>' for k, (d, sp, _, _) in enumerate(hero["parcels"]) if sp in HATCHED) + '</g>',
       '<g class="contours">' + "".join(
           f'<path class="ct{" ct-major" if k % 4 == 3 else ""}" pathLength="1" style="--i:{k % 10}" d="{d}"/>'
           for k, d in enumerate(hero["contours"])) + '</g>',
       f'<path id="topo-stream" class="stream" pathLength="1" d="{hero["stream"]}"/>',
       f'<path id="topo-road" class="road" d="{hero["road"]}"/>',
       '<g class="topo" aria-hidden="true">'
       '<text class="topo-water" dy="-7"><textPath href="#topo-stream" startOffset="37.3%">Pârâul Ursului</textPath></text>'
       '<text class="topo-road" dy="-6"><textPath href="#topo-road" startOffset="54%">drum Valea Mare</textPath></text>'
       '</g>']
labels = []
for _, sp, (cx, cy), lab in hero["parcels"]:
    if sp == "go" or not (10 < cx < 1590 and 14 < cy < 890):
        continue
    labels.append(f'<text class="ua" x="{cx:.1f}" y="{cy:.1f}">{lab}<tspan class="ua-sp" x="{cx:.1f}" dy="15">{CODE[sp]}</tspan></text>')
out.append('<g class="ua-labels">' + "".join(labels) + '</g>')
out.append('</svg>')
hero_svg = "".join(out)

# ---------------------------------------------------------------- band (standalone SVG file, no text)
band = build(SEED + 7, -40.0, 1640.0, -40.0, 280.0, 16, 3, 0.3,
             hills=[(1180, 120, 20, 26, 10, 1.7, 0.9, 0.3), (300, 150, 18, 26, 8, 1.5, 0.9, 1.7)],
             stream_row=2, road_row=1, jitter=0.24)
STYLE = (
    ".p{stroke:#17231c;stroke-width:1.1;stroke-opacity:.55}"
    ".p-mo{fill:#6b998b}.p-br{fill:#86ae9f}.p-fa{fill:#9cc27c}.p-st{fill:#d8bd6a}.p-pi{fill:#8eab6b}.p-ca{fill:#b9d19a}.p-go{fill:#f8f9f5}"
    ".hz{stroke:none}.hz-mo{fill:url(#h-mo)}.hz-br{fill:url(#h-br)}.hz-pi{fill:url(#h-pi)}"
    ".hatch{stroke:rgba(23,35,28,.26);stroke-width:1.3}.dot{fill:rgba(23,35,28,.3)}"
    ".ct{fill:none;stroke:#9a6b3f;stroke-width:.9;stroke-opacity:.5}.ct-major{stroke-width:1.6;stroke-opacity:.7}"
    ".stream{fill:none;stroke:#2f6f9f;stroke-width:2.4;stroke-linecap:round}"
    ".road{fill:none;stroke:#17231c;stroke-width:1.6;stroke-dasharray:10 4 2 4;opacity:.55}"
)
band_svg = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 240" preserveAspectRatio="xMidYMid slice">'
    f'<!-- Fâșie ilustrativă de hartă de amenajament silvic. Generată cu un script cu sămânță fixă (seed {SEED + 7}); nu arată un loc real. -->'
    '<defs>'
    '<pattern id="h-mo" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V9" class="hatch"/></pattern>'
    '<pattern id="h-br" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><path d="M0 0V9" class="hatch"/></pattern>'
    '<pattern id="h-pi" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="1.3" class="dot"/></pattern>'
    f'</defs><style>{STYLE}</style>'
    '<rect x="-40" y="-40" width="1680" height="320" fill="#eef1ea"/>'
    + '<g>' + "".join(f'<path class="p p-{sp}" d="{d}"/>' for d, sp, _, _ in band["parcels"]) + '</g>'
    + '<g>' + "".join(f'<path class="hz hz-{sp}" d="{d}"/>' for d, sp, _, _ in band["parcels"] if sp in HATCHED) + '</g>'
    + '<g>' + "".join(f'<path class="ct{" ct-major" if k % 4 == 3 else ""}" d="{d}"/>' for k, d in enumerate(band["contours"])) + '</g>'
    + f'<path class="stream" d="{band["stream"]}"/><path class="road" d="{band["road"]}"/>'
    '</svg>'
)

out_dir = sys.argv[1]
header = (
    "// Fundal ilustrativ pentru prima pagină: o hartă de amenajament silvic (parcele cu specii, hașuri,\n"
    "// curbe de nivel, pârâu, drum). Generată o singură dată de un script cu sămânță fixă\n"
    f"// (seed {SEED}); nu arată un loc real și nu poartă date. Culorile vin din css/app.css.\n"
)
with open(f"{out_dir}/js/standmap.js", "w", encoding="utf-8") as f:
    f.write(header + "export const STAND_MAP = `" + hero_svg + "`;\n")
with open(f"{out_dir}/assets/stand-band.svg", "w", encoding="utf-8") as f:
    f.write(band_svg + "\n")
print(f"hero: parcels={len(hero['parcels'])} contours={len(hero['contours'])} bytes={len(hero_svg)}")
print(f"band: parcels={len(band['parcels'])} contours={len(band['contours'])} bytes={len(band_svg)}")
