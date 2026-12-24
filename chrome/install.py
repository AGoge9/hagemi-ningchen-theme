"""Cross-platform helper for inspecting or installing the Hagemi Ningchen Theme.

Usage:
  python chrome/install.py --check         # Inspect native plugin & Antigravity app.asar path
  python chrome/install.py --install-theme # Copy the safe native theme plugin into ~/.gemini/config/plugins/
  python chrome/install.py --print-preview # Print command to copy palace-chrome.bundle.js for DevTools live preview

Note: This open-source repository deliberately does NOT ship a modified app.asar.
Users may preview chrome/palace-chrome.bundle.js safely via DevTools Console
(--remote-debugging-port=9222) or wire it into their own Electron loader.
"""
from __future__ import annotations

import argparse
import os
import platform
import shutil
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
PLUGIN_DEST = Path.home() / ".gemini" / "config" / "plugins" / "hagemi-palace-theme"
BUNDLE_JS = Path(__file__).resolve().parent / "palace-chrome.bundle.js"


def find_app_asar() -> Path | None:
    sysname = platform.system()
    candidates: list[Path] = []
    if sysname == "Windows":
        local = Path(os.environ.get("LOCALAPPDATA", ""))
        candidates.append(local / "Programs" / "antigravity" / "resources" / "app.asar")
    elif sysname == "Darwin":
        candidates.append(Path("/Applications/Antigravity.app/Contents/Resources/app.asar"))
        candidates.append(Path.home() / "Applications" / "Antigravity.app" / "Contents" / "Resources" / "app.asar")
    else:
        candidates.extend([
            Path("/opt/Antigravity/resources/app.asar"),
            Path("/usr/lib/antigravity/resources/app.asar"),
            Path.home() / ".local" / "share" / "antigravity" / "resources" / "app.asar",
        ])
    for c in candidates:
        if c.is_file():
            return c
    return None


def install_native_theme() -> None:
    PLUGIN_DEST.mkdir(parents=True, exist_ok=True)
    shutil.copy2(REPO_ROOT / "plugin.json", PLUGIN_DEST / "plugin.json")
    for sub in ("themes", "assets"):
        dst = PLUGIN_DEST / sub
        if dst.exists():
            shutil.rmtree(dst)
        shutil.copytree(REPO_ROOT / sub, dst)
    print(f"[ok] installed native theme plugin to {PLUGIN_DEST}")
    print("Open Settings > Appearance > Preset and select 'Hagemi Palace'.")


def cmd_check() -> None:
    asar = find_app_asar()
    print(f"OS            : {platform.system()}")
    print(f"Native plugin : {PLUGIN_DEST} ({'installed' if PLUGIN_DEST.is_dir() else 'not installed'})")
    print(f"Bundle JS     : {BUNDLE_JS} ({BUNDLE_JS.stat().st_size if BUNDLE_JS.is_file() else 'missing'})")
    print(f"app.asar      : {asar or 'not found'}")


def cmd_print_preview() -> None:
    if platform.system() == "Windows":
        print(f'Get-Content -Raw -Encoding UTF8 "{BUNDLE_JS}" | Set-Clipboard')
    elif platform.system() == "Darwin":
        print(f'pbcopy < "{BUNDLE_JS}"')
    else:
        print(f'xclip -selection clipboard < "{BUNDLE_JS}"')


def main() -> int:
    ap = argparse.ArgumentParser()
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--check", action="store_true")
    g.add_argument("--install-theme", action="store_true")
    g.add_argument("--print-preview", action="store_true")
    args = ap.parse_args()

    if args.check:
        cmd_check()
    elif args.install_theme:
        install_native_theme()
    elif args.print_preview:
        cmd_print_preview()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
