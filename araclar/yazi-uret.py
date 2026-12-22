#!/usr/bin/env python3
"""@fontsource paketlerinden Türkçe + şema karakterlerine indirgenmiş woff2 üretir.
Kullanım: python3 araclar/yazi-uret.py <node_modules dizini>"""
import subprocess, sys, pathlib
nm = pathlib.Path(sys.argv[1]); out = pathlib.Path(__file__).parent.parent / "ortak/yazi"
V, S = "@fontsource-variable", "@fontsource"
# (aile, paket, dosya eki, stil, ağırlık, genişlik)
F = [
 ("Archivo", V, "archivo", "wdth-normal", "normal", "100 900", "62% 125%"),
 ("Newsreader", V, "newsreader", "wght-italic", "italic", "200 800", None),
 ("Overpass", V, "overpass", "wght-normal", "normal", "100 900", None),
 ("Overpass Mono", V, "overpass-mono", "wght-normal", "normal", "300 700", None),
 ("Sofia Sans XC", V, "sofia-sans-extra-condensed", "wght-normal", "normal", "1 1000", None),
 ("Zilla Slab", S, "zilla-slab", "400-normal", "normal", "400", None),
 ("Zilla Slab", S, "zilla-slab", "600-normal", "normal", "600", None),
 ("Anybody", V, "anybody", "wdth-normal", "normal", "100 900", "50% 150%"),
 ("Atkinson Next", V, "atkinson-hyperlegible-next", "wght-normal", "normal", "200 800", None),
 ("Martian Mono", V, "martian-mono", "wdth-normal", "normal", "100 800", "75% 112.5%"),
 ("Schibsted Grotesk", V, "schibsted-grotesk", "wght-normal", "normal", "400 900", None),
 ("VT323", S, "vt323", "400-normal", "normal", "400", None),
 ("Pixelify Sans", V, "pixelify-sans", "wght-normal", "normal", "400 700", None),
 ("JetBrains Mono", V, "jetbrains-mono", "wght-normal", "normal", "100 800", None),
 ("Noto Sans", V, "noto-sans", "wght-normal", "normal", "100 900", None),
 ("Syne", V, "syne", "wght-normal", "normal", "400 800", None),
 ("Spline Sans", V, "spline-sans", "wght-normal", "normal", "300 700", None),
 ("Spline Sans Mono", V, "spline-sans-mono", "wght-normal", "normal", "300 700", None),
 ("Doto", V, "doto", "wght-normal", "normal", "100 900", None),
 ("Courier Prime", S, "courier-prime", "400-normal", "normal", "400", None),
 ("Courier Prime", S, "courier-prime", "700-normal", "normal", "700", None),
]
TR = "U+011E-011F,U+0130-0131,U+015E-015F"
css = ["/* araclar/yazi-uret.py üretir. Yalnızca kullanılan aileler indirilir. Hepsi SIL OFL 1.1. */"]
from fontTools.ttLib import TTFont
for fam, scope, pkg, suf, style, wght, wdth in F:
    for sub, rng in (("latin", None), ("latin-ext", TR)):
        src = nm / scope / pkg / "files" / f"{pkg}-{sub}-{suf}.woff2"
        dst = out / f"{pkg}-{suf}-{'tr' if rng else 'l'}.woff2"
        if rng:
            cm = TTFont(src).getBestCmap()
            miss = [c for c in "ĞğİıŞş" if ord(c) not in cm]
            # ı/İ kimi pakette latin dosyasındadır
            base = TTFont(nm / scope / pkg / "files" / f"{pkg}-latin-{suf}.woff2").getBestCmap()
            miss = [c for c in miss if ord(c) not in base]
            if miss: print("EKSİK", fam, miss)
            subprocess.run(["pyftsubset", src, f"--unicodes={TR}", "--flavor=woff2", "--layout-features=kern,liga,calt,ccmp,mark", f"--output-file={dst}"], check=True)
        elif fam == "Anybody":
            # Bu ailenin Türkçe locl özelliği silik noktalı bir "i" getiriyor; özelliği at.
            subprocess.run(["pyftsubset", src, "--unicodes=*", "--flavor=woff2", "--layout-features=kern,liga,calt,ccmp,mark", f"--output-file={dst}"], check=True)
        else:
            dst.write_bytes(src.read_bytes())
        r = f"unicode-range:{'U+011E-011F,U+0130,U+015E-015F' if rng else 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'}"
        css.append(f"@font-face{{font-family:'{fam}';font-style:{style};font-weight:{wght};" + (f"font-stretch:{wdth};" if wdth else "") + f"font-display:swap;src:url(yazi/{dst.name}) format('woff2');{r}}}")
(out.parent / "yazi.css").write_text("\n".join(css) + "\n")
