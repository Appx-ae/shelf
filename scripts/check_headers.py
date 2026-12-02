#!/usr/bin/env python3
# SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
# Copyright (c) 2026 walidriachy
"""Check, or add with --fix, a license header at the top of every source file tracked by git.

Usage: check_headers.py --spdx PolyForm-Noncommercial-1.0.0 --holder walidriachy [--year 2026] [--fix]
Run it from the repository root.
"""

from __future__ import annotations

import argparse
import datetime
import subprocess
import sys
from pathlib import Path

LINE = {
    ".rs": "//", ".ts": "//", ".tsx": "//", ".js": "//", ".jsx": "//", ".mjs": "//", ".cjs": "//",
    ".swift": "//", ".kt": "//", ".java": "//", ".go": "//", ".c": "//", ".h": "//", ".cpp": "//",
    ".cs": "//", ".dart": "//", ".py": "#", ".sh": "#", ".rb": "#", ".ps1": "#",
}
BLOCK = {".css": ("/*", "*/"), ".scss": ("/*", "*/")}


def header(suffix: str, spdx: str, copyright_line: str) -> str:
    if suffix in LINE:
        c = LINE[suffix]
        return f"{c} SPDX-License-Identifier: {spdx}\n{c} {copyright_line}\n"
    a, b = BLOCK[suffix]
    return f"{a} SPDX-License-Identifier: {spdx} {b}\n{a} {copyright_line} {b}\n"


def add(text: str, head: str) -> str:
    lines = text.splitlines(keepends=True)
    keep = 0
    # Keep a shebang and a Python encoding line first.
    if lines and lines[0].startswith("#!"):
        keep = 1
    if len(lines) > keep and "coding" in lines[keep] and lines[keep].startswith("#"):
        keep += 1
    return "".join(lines[:keep]) + head + "".join(lines[keep:])


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--spdx", required=True)
    ap.add_argument("--holder", required=True)
    ap.add_argument("--year", default=str(datetime.date.today().year))
    ap.add_argument("--fix", action="store_true")
    a = ap.parse_args()
    copyright_line = f"Copyright (c) {a.year} {a.holder}"
    files = subprocess.run(["git", "ls-files"], capture_output=True, text=True, check=True).stdout.splitlines()
    missing = []
    for f in files:
        p = Path(f)
        if p.suffix not in LINE and p.suffix not in BLOCK or not p.is_file():
            continue
        if any(part in {"node_modules", "vendor", "dist", "build", "target"} for part in p.parts):
            continue
        try:
            text = p.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        if f"SPDX-License-Identifier: {a.spdx}" in "\n".join(text.splitlines()[:5]):
            continue
        missing.append(f)
        if a.fix:
            p.write_text(add(text, header(p.suffix, a.spdx, copyright_line)), encoding="utf-8")
    if a.fix:
        print(f"Added the license header to {len(missing)} files.")
        return 0
    if missing:
        print("Missing the license header (run with --fix to add it):")
        print("\n".join(f"  {m}" for m in missing))
        return 1
    print("Every source file has the license header.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
