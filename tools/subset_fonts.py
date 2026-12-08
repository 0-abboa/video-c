#!/usr/bin/env python3
"""Subset the (OFL) fonts to the characters this video actually uses.

Source fonts are large (Noto Serif SC is ~25 MB); the subsets are a few
hundred KB, so the page loads instantly and works offline.

    tools/.venv/bin/python tools/subset_fonts.py /path/to/source/fonts

Source files expected in that folder:
    NotoSerifSC.ttf   (google/fonts ofl/notoserifsc, variable)
    NotoSansSC.ttf    (google/fonts ofl/notosanssc, variable)
    MaShanZheng.ttf   (google/fonts ofl/mashanzheng)
    JetBrainsMono.ttf (JetBrains/JetBrainsMono, variable)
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

JOBS = [
    ("NotoSerifSC.ttf", "serif.woff2"),
    ("NotoSansSC.ttf", "sans.woff2"),
    ("MaShanZheng.ttf", "brush.woff2"),
    ("JetBrainsMono.ttf", "mono.woff2"),
]
OUT.mkdir(parents=True, exist_ok=True)
for src, dst in JOBS:
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    font = subset.load_font(str(SRC / src), opts)
    sub = subset.Subsetter(opts)
    sub.populate(text=chars)
    sub.subset(font)
    subset.save_font(font, str(OUT / dst), opts)
    print(f"{dst:12s} {(OUT / dst).stat().st_size / 1024:7.0f} KB")
print(f"{len(chars)} characters")
