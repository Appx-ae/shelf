#!/usr/bin/env python3
# SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
# Copyright (c) 2026 walidriachy
"""Write copyright details into the project's own images.

PNG: tEXt chunks (Copyright, Author, Source). SVG: a <metadata> block. Other formats use exiftool if installed.
Usage: stamp_images.py --holder walidriachy --url <repo URL> [--year 2026] <files or folders>...
Skips files that already carry the stamp, and dependency or build folders.
"""

from __future__ import annotations

import argparse
import datetime
import shutil
import struct
import subprocess
import sys
import zlib
from pathlib import Path

SKIP_DIRS = {"node_modules", "vendor", "dist", "build", "target", ".git", ".venv", "Pods"}
OTHER = {".jpg", ".jpeg", ".webp", ".tif", ".tiff", ".heic", ".gif"}
PNG_SIG = b"\x89PNG\r\n\x1a\n"


def png_chunk(kind: bytes, data: bytes) -> bytes:
    return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)


def stamp_png(p: Path, fields: dict[str, str]) -> str:
    raw = p.read_bytes()
    if not raw.startswith(PNG_SIG):
        return "skipped (not a real PNG)"
    if b"tEXtCopyright\x00" in raw:
        return "already stamped"
    end = raw.rfind(b"IEND") - 4  # start of the IEND chunk's length field
    if end < len(PNG_SIG):
        return "skipped (no IEND chunk)"
    extra = b"".join(png_chunk(b"tEXt", k.encode("latin-1") + b"\x00" + v.encode("latin-1", "replace")) for k, v in fields.items())
    p.write_bytes(raw[:end] + extra + raw[end:])
    return "stamped"


def stamp_svg(p: Path, fields: dict[str, str]) -> str:
    text = p.read_text(encoding="utf-8")
    if fields["Copyright"] in text:
        return "already stamped"
    i = text.find("<svg")
    j = text.find(">", i)
    if i < 0 or j < 0:
        return "skipped (no <svg> tag)"
    esc = lambda s: s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")  # noqa: E731
    meta = f"<metadata>{esc(fields['Copyright'])} | {esc(fields['Source'])}</metadata>"
    p.write_text(text[: j + 1] + meta + text[j + 1 :], encoding="utf-8")
    return "stamped"


def stamp_other(p: Path, fields: dict[str, str]) -> str:
    exe = shutil.which("exiftool")
    if not exe:
        return "skipped (needs exiftool)"
    check = subprocess.run([exe, "-s3", "-Copyright", str(p)], capture_output=True, text=True)
    if fields["Copyright"] in check.stdout:
        return "already stamped"
    r = subprocess.run(
        [exe, "-overwrite_original", "-q", f"-Copyright={fields['Copyright']}", f"-Artist={fields['Author']}", f"-XMP-dc:Source={fields['Source']}", str(p)],
        capture_output=True, text=True,
    )
    return "stamped" if r.returncode == 0 else f"failed ({r.stderr.strip()[:80]})"


def files(targets: list[str]):
    for t in targets:
        p = Path(t)
        items = [p] if p.is_file() else sorted(p.rglob("*"))
        for f in items:
            if f.is_file() and not (set(f.parts) & SKIP_DIRS) and f.suffix.lower() in {".png", ".svg", *OTHER}:
                yield f


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--holder", required=True)
    ap.add_argument("--url", required=True)
    ap.add_argument("--year", default=str(datetime.date.today().year))
    ap.add_argument("targets", nargs="+")
    a = ap.parse_args()
    fields = {"Copyright": f"Copyright (c) {a.year} {a.holder}", "Author": a.holder, "Source": a.url}
    counts: dict[str, int] = {}
    for f in files(a.targets):
        ext = f.suffix.lower()
        result = stamp_png(f, fields) if ext == ".png" else stamp_svg(f, fields) if ext == ".svg" else stamp_other(f, fields)
        counts[result] = counts.get(result, 0) + 1
        if result not in ("stamped", "already stamped"):
            print(f"  {f}: {result}")
    print(", ".join(f"{n} {k}" for k, n in counts.items()) or "No images found.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
