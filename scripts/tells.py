#!/usr/bin/env python3
"""List the AI tells in a site's source, each with the step that fixes it.

  python3 scripts/tells.py <project dir or file> [--max 200]

Reads .html .css .scss .js .jsx .ts .tsx .vue .svelte .astro .mdx and skips node_modules, build output and minified
files. It is a grep, not a judge: every hit is worth a look, and a few will be fine to keep.
"""
import re
import sys
from pathlib import Path

EXTS = {".html", ".htm", ".css", ".scss", ".sass", ".less", ".js", ".jsx", ".ts", ".tsx", ".vue", ".svelte", ".astro", ".mdx"}
SKIP = {"node_modules", ".git", "dist", "build", ".next", ".nuxt", ".svelte-kit", "out", "coverage", ".vercel", ".output"}
TELLS = [
    ("emoji in the UI", "[\U0001F300-\U0001FAFF☀-➿⭐]", "step 1: delete it"),
    ("gradient text", r"background-clip:\s*text|bg-clip-text|text-transparent", "step 1: white text; only the giant name is lit, by the tube"),
    ("gold text", r"#d4af37|#c9a227|#ffd700|#f5c542|#fbbf24|#f59e0b|\bgold\b|(text|from|to)-(amber|yellow)-\d", "step 1 and 4: one color, and it belongs to the light"),
    ("glow with no source", r"(box|text)-shadow:[^;]*\b0(px)?\s+0(px)?\s+\d{2,}px|drop-shadow\(\s*0(px)?\s+0(px)?\s+\d{2,}px|shadow-\[0_0_|shadow-(purple|violet|indigo|blue|cyan|pink|amber|red|emerald)-\d|box-shadow:[^;]*rgba?\(\s*(?!0\s*,\s*0\s*,\s*0)\d",
     "step 1 and 6: no shadow or halo unless the tube makes it"),
    ("blurred blob", r"filter:\s*blur\(\s*[3-9]\d|filter:\s*blur\(\s*1\d\d|\bblur-(2xl|3xl)\b", "step 6: the light on the wall comes from the tube"),
    ("label above the title", r"class(Name)?=[\"'][^\"']*\b(eyebrow|kicker|overline|tagline|pretitle|badge|pill)\b", "step 1: cut it; a fact in it moves to the facts"),
    ("pill shape", r"border-radius:\s*(50|99|100|999|9999)px|rounded-full[^\"']*\bp[xy]-", "step 1: square corners"),
    ("box around content", r"class(Name)?=[\"'][^\"']*\b(card|stat-box|stat-card|glass)\b|backdrop-filter:\s*blur|backdrop-blur", "step 1: plain numbers with a thin line between them"),
    ("picture in a card", r"object-fit:\s*cover|object-cover", "step 2: a cutout, centered, no card"),
    ("default font", r"['\"]Inter['\"]|family=Inter|family=Poppins|font-sans\b", "step 3: Barlow Condensed and Barlow Semi Condensed"),
    ("hover zoom", r"scale\(1\.(0[2-9]|1)\d?\)|hover:scale-", "step 1: remove"),
    ("filler copy", r"experience the (future|thrill|power)|like never before|unleash|seamless|revolutioni[sz]|next[- ]gen|cutting[- ]edge|elevate your|supercharge|game[- ]chang|redefin|where .{3,30} meets|the future of",
     "step 1: one plain line that says what it is"),
]


def files(root):
    p = Path(root)
    if p.is_file():
        yield p
        return
    for f in sorted(p.rglob("*")):
        if f.suffix.lower() in EXTS and not SKIP.intersection(f.relative_to(p).parts) and ".min." not in f.name and f.is_file():
            yield f


def main():
    args = sys.argv[1:]
    if not args:
        sys.exit(__doc__)
    cap = int(args[args.index("--max") + 1]) if "--max" in args else 200
    rules = [(n, re.compile(p, re.I), fix) for n, p, fix in TELLS]
    hits, counts = [], {}
    for f in files(args[0]):
        for i, line in enumerate(f.read_text(errors="ignore").splitlines(), 1):
            if len(line) > 2000:
                continue
            for name, rx, fix in rules:
                m = rx.search(line)
                if m:
                    counts[name] = counts.get(name, 0) + 1
                    hits.append(f"{f}:{i}: {name}: {m.group(0)[:60]!r} -> {fix}")
    print("\n".join(hits[:cap]))
    if len(hits) > cap:
        print(f"... {len(hits) - cap} more")
    print("\nSummary:" if counts else "No tells found. Screenshot it anyway: the layout ones don't show up in the source.")
    for name, n in sorted(counts.items(), key=lambda kv: -kv[1]):
        print(f"  {n:4d}  {name}")


if __name__ == "__main__":
    main()
