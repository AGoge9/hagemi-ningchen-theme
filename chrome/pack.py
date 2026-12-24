"""Build self-contained chrome/palace-chrome.bundle.js by embedding assets."""
from __future__ import annotations

import base64
import io
import re
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
ASSETS = HERE.parent / "assets"
SRC_JS = HERE / "palace-chrome.js"
OUT_JS = HERE / "palace-chrome.bundle.js"


def to_data_uri(img_path: Path, width: int, quality: int) -> str:
    img = Image.open(img_path).convert("RGB")
    height = round(img.height * (width / img.width))
    tile = img.resize((width, height), Image.Resampling.LANCZOS)
    buf = io.BytesIO()
    tile.save(buf, format="JPEG", quality=quality, optimize=True)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode("ascii")


def main() -> None:
    pillar_uri = to_data_uri(ASSETS / "dragon-pillar.jpg", width=96, quality=82)
    silk_uri = to_data_uri(ASSETS / "edict-silk.jpg", width=640, quality=76)

    js = SRC_JS.read_text(encoding="utf-8")
    js, n1 = re.subn(r"const PILLAR_DATA_URI = '[^']*';", f"const PILLAR_DATA_URI = '{pillar_uri}';", js, count=1)
    js, n2 = re.subn(r"const SILK_DATA_URI = '[^']*';", f"const SILK_DATA_URI = '{silk_uri}';", js, count=1)
    if n1 != 1 or n2 != 1:
        raise RuntimeError(f"Placeholder missing: pillar={n1}, silk={n2}")

    # Guarantee 100% pure ASCII output (immune to PowerShell 5.1 GBK Get-Content)
    js = "".join(c if ord(c) < 128 else "" for c in js)
    OUT_JS.write_text(js, encoding="utf-8", newline="\n")
    print(f"[ok] wrote {OUT_JS} ({OUT_JS.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
