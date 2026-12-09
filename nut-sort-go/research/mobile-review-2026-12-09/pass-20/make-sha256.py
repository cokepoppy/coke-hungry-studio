#!/usr/bin/env python3
"""Write a sorted SHA-256 manifest for the Pass 20 evidence package."""

import hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MANIFEST = ROOT / "SHA256SUMS"
FILES = sorted(path for path in ROOT.rglob("*") if path.is_file() and path != MANIFEST)
MANIFEST.write_text(
    "".join(
        f"{hashlib.sha256(path.read_bytes()).hexdigest()}  {path.relative_to(ROOT).as_posix()}\n"
        for path in FILES
    )
)
