"""Simplified converter models for the power board render.

COSEL and OmniOn publish no freely downloadable STEP file for these parts, so the outer
dimensions come from their datasheets and the components on top are only indicative.
Usage: python3 make.py board.kicad_pcb out.kicad_pcb
"""
import math
import pathlib
import sys

here = pathlib.Path(__file__).resolve().parent
COLOURS = {"pcb": ".05 .22 .13", "core": ".09 .09 .1", "plate": ".72 .74 .76", "pin": ".85 .83 .78",
           "part": ".16 .16 .17", "cap": ".55 .43 .3", "hole": ".2 .2 .22"}


def shape(kind, centre, geometry):
    x, y, z = (v / 2.54 for v in centre)  # KiCad reads VRML in tenths of an inch
    shine = ".7" if kind in ("plate", "pin") else ".15"
    return (f"Transform {{ translation {x:.4f} {y:.4f} {z:.4f} children Shape {{ appearance Appearance {{ material Material "
            f"{{ diffuseColor {COLOURS[kind]} specularColor {shine} {shine} {shine} shininess .4 }} }} geometry {geometry} }} }}\n")


def box(kind, x0, x1, y0, y1, z0, z1):
    size = " ".join(f"{(b - a) / 2.54:.4f}" for a, b in ((x0, x1), (y0, y1), (z0, z1)))
    return shape(kind, ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), f"Box {{ size {size} }}")


def rod(kind, x, y, r, z0, z1, n=24):
    ring = [(math.cos(2 * math.pi * i / n) * r / 2.54, math.sin(2 * math.pi * i / n) * r / 2.54) for i in range(n)]
    h = (z1 - z0) / 5.08
    points = ", ".join(f"{a:.4f} {b:.4f} {s * h:.4f}" for s in (-1, 1) for a, b in ring)
    faces = [*(f"{i}, {(i + 1) % n}, {(i + 1) % n + n}, {i + n}, -1" for i in range(n)),
             ", ".join(map(str, range(n, 2 * n))) + ", -1", ", ".join(map(str, reversed(range(n)))) + ", -1"]
    return shape(kind, (x, y, (z0 + z1) / 2), f"IndexedFaceSet {{ coord Coordinate {{ point [{points}] }} coordIndex [{', '.join(faces)}] }}")


def cosel():  # CHS60, SMD: 19.05 x 23.36 x 12.7 mm
    out = box("pcb", -9.525, 9.525, -11.68, 11.68, 4.2, 5.8)
    out += box("core", -5.2, 5.2, -5.4, 5.4, .8, 12.7)
    for y in (-7.62, 0, 7.62):
        out += box("pin", -8.1, -5.6, y - 1.2, y + 1.2, 0, 4.2)
    for y in (-7.62, -3.81, 0, 3.81, 7.62):
        out += box("pin", 5.6, 8.1, y - .9, y + .9, 0, 4.2)
    for x in (-7.2, -3.4, .4, 4.2):
        out += box("part", x, x + 2.8, 7, 10.4, 5.8, 7.6) + box("cap", x, x + 2.4, -10.2, -7.4, 5.8, 7.9)
    return out


def omnion():  # QSDW050A0B: 58.4 x 36.8 x 13.4 mm, base plate with three M3 holes. Mounted on the back.
    x, y = 25.4 - 29.2, -7.62 - 18.4
    out = box("pcb", x, x + 58.4, y, y + 36.8, 5.2, 7.6) + box("plate", x, x + 58.4, y, y + 36.8, 11.2, 13.39)
    out += box("core", 14, 36, y + 4, y + 32.8, .6, 11.2) + box("part", 40, 46, y + 6, y + 30, 2.6, 11.2)
    out += box("part", 1, 10, y + 6, y + 30, 7.6, 11.2)
    for hole in ((x + 5.6, y + 5.3), (x + 5.6, y + 31.46), (x + 52.84, y + 5.3)):
        out += rod("hole", *hole, 1.5, 13.39, 13.45)
    for px, py in ((0, 0), (0, -7.62), (0, -15.24), (50.8, 0), (50.8, -15.24)):
        out += rod("pin", px, py, .7, -4.7, 5.2)
    return out


def build(source, target):
    for name, body in (("cosel", cosel()), ("omnion", omnion())):
        (here / f"{name}.wrl").write_text("#VRML V2.0 utf8\n" + body)
    library = "${KICAD10_3DMODEL_DIR}/Converter_DCDC.3dshapes/Converter_DCDC_TRACO_TSR-1_THT.step"
    models = {"PS1": here / "omnion.wrl", "PS2": here / "omnion.wrl", "PS3": here / "cosel.wrl", "PS4": library}
    board = pathlib.Path(source).read_text()
    for reference, model in models.items():
        at = board.index(f'"Reference" "{reference}"')
        end = board.index("\n\t)", at)
        board = (board[:end] + f'\n\t\t(model "{model}"\n\t\t\t(offset (xyz 0 0 0))\n\t\t\t(scale (xyz 1 1 1))\n\t\t\t(rotate (xyz 0 0 0))\n\t\t)'
                 + board[end:])
    pathlib.Path(target).write_text(board)


if __name__ == "__main__":
    build(*sys.argv[1:])
