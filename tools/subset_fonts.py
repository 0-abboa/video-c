#!/usr/bin/env python3
"""Subset the (OFL) fonts to the characters this video actually uses.

Source fonts are large (Noto Sans SC is ~18 MB); the subsets are a few
hundred KB, so the page loads instantly and works offline.

    tools/.venv/bin/python tools/subset_fonts.py /path/to/source/fonts

Source files expected in that folder:
    SmileySans-Oblique.ttf (得意黑, atelier-anchor/smiley-sans releases, OFL)
    LongCang-Regular.ttf   (龙藏体, google/fonts ofl/longcang)
    NotoSansSC.ttf    (google/fonts ofl/notosanssc, variable)
    MaShanZheng.ttf   (google/fonts ofl/mashanzheng)
    NotoColorEmoji.ttf (google/fonts ofl/notocoloremoji, COLR)
"""
import sys
from pathlib import Path

from fontTools import subset

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "tools" / "fonts-src"
OUT = ROOT / "media" / "fonts"

texts = []
for p in [*(ROOT / "js").glob("*.js"), ROOT / "index.html", ROOT / "script" / "lines.json"]:
    texts.append(p.read_text(encoding="utf-8"))
chars = set("".join(texts))
chars |= set(chr(c) for c in range(0x20, 0x7F))
chars |= set("，。、？！：；“”‘’《》【】（）…—·￥¥％0123456789")
chars = "".join(sorted(c for c in chars if c.isprintable()))
# emoji sequences need the joiner and the emoji variation selector too
chars += "\u200d\ufe0f"

JOBS = [
    ("SmileySans-Oblique.ttf", "title.woff2"),
    ("LongCang-Regular.ttf", "hand.woff2"),
    ("NotoSansSC.ttf", "sans.woff2"),
    ("MaShanZheng.ttf", "brush.woff2"),
    ("NotoColorEmoji.ttf", "emoji.woff2"),
]
OUT.mkdir(parents=True, exist_ok=True)
for src, dst in JOBS:
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    if dst == "emoji.woff2":  # keep the COLR colour glyphs; the SVG/bitmap copies are redundant
        opts.drop_tables += ["SVG", "CBDT", "CBLC", "sbix"]
    font = subset.load_font(str(SRC / src), opts)
    sub = subset.Subsetter(opts)
    sub.populate(text=chars)
    sub.subset(font)
    subset.save_font(font, str(OUT / dst), opts)
    print(f"{dst:12s} {(OUT / dst).stat().st_size / 1024:7.0f} KB")
print(f"{len(chars)} characters")
