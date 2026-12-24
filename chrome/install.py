"""Cross-platform installer for Hagemi Ningchen Theme (哈基米佞臣主题).

Two clean layers:
  1) --install-theme : Copy native theme plugin (palette + wallpapers) into
                       ~/.gemini/config/plugins/hagemi-palace-theme/ (zero risk).
  2) --install       : Also attach a minimal, self-contained loader inside local
                       app.asar so dual dragon pillars, Hexi top bar, imperial
                       yellow edict composer, LXGW WenKai fonts, and Chinese court
                       labels load automatically every time Antigravity opens.
                       (Antigravity must be fully closed first.)

Commands:
  python chrome/install.py --check          # Read-only status check
  python chrome/install.py --install-theme  # Install native theme + chrome bundle only
  python chrome/install.py --install        # Install theme + attach minimal app.asar loader
  python chrome/install.py --restore        # Restore untouched original app.asar backup
  python chrome/install.py --print-preview  # Print DevTools hot-preview clipboard command

This repository never distributes any modified app.asar binary.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import platform
import re
import shutil
import struct
import subprocess
import sys
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent
PLUGIN_DEST = Path.home() / ".gemini" / "config" / "plugins" / "hagemi-palace-theme"
BACKUP_DIR = Path.home() / ".gemini" / "antigravity" / "hagemi-palace-backups"
BUNDLE_SRC = Path(__file__).resolve().parent / "palace-chrome.bundle.js"
BUNDLE_DEST_REL = Path("chrome") / "palace-chrome.bundle.js"

MARKER_START = "/* HAGEMI_PALACE_LOADER_START */"
MARKER_END = "/* HAGEMI_PALACE_LOADER_END */"
BLOCK_SIZE = 4 * 1024 * 1024

# Minimal loader appended to main entry (dist/main.js).
# Only runs on Antigravity's local app window URL (http://127.0.0.1:<port>/).
LOADER_SNIPPET = f"""
{MARKER_START}
(() => {{
  try {{
    const _hp_fs = require('fs');
    const _hp_os = require('os');
    const _hp_path = require('path');
    const _hp_e = require('electron');
    const _hp_js = _hp_path.join(_hp_os.homedir(), '.gemini', 'config', 'plugins', 'hagemi-palace-theme', 'chrome', 'palace-chrome.bundle.js');
    const _hp_attach = (_wc) => {{
      if (!_wc || _wc.__hagemiPalaceHooked) return;
      _wc.__hagemiPalaceHooked = true;
      _wc.on('did-finish-load', () => {{
        try {{
          const _u = _wc.getURL() || '';
          if (!/^https?:\\/\\/127\\.0\\.0\\.1:\\d+\\//.test(_u)) return;
          if (_hp_fs.existsSync(_hp_js)) {{
            const _code = _hp_fs.readFileSync(_hp_js, 'utf8');
            _wc.executeJavaScript(_code, true).catch(() => {{}});
          }}
        }} catch (_err) {{}}
      }});
    }};
    _hp_e.app.on('web-contents-created', (_ev, _wc) => _hp_attach(_wc));
  }} catch (_err) {{}}
}})();
{MARKER_END}
""".strip("\n")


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


def is_antigravity_running() -> bool:
    sysname = platform.system()
    try:
        if sysname == "Windows":
            out = subprocess.check_output(
                ["tasklist", "/FI", "IMAGENAME eq Antigravity.exe", "/NH"],
                stderr=subprocess.DEVNULL,
                text=True,
                errors="ignore",
            )
            return "Antigravity.exe" in out
        out = subprocess.check_output(
            ["pgrep", "-xi", "antigravity"],
            stderr=subprocess.DEVNULL,
            text=True,
            errors="ignore",
        )
        return bool(out.strip())
    except Exception:
        return False


def file_sha256_prefix(path: Path, length: int = 12) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fp:
        for chunk in iter(lambda: fp.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()[:length]


def compute_integrity(data: bytes) -> dict[str, Any]:
    blocks = [
        hashlib.sha256(data[i : i + BLOCK_SIZE]).hexdigest()
        for i in range(0, len(data), BLOCK_SIZE)
    ] or [hashlib.sha256(b"").hexdigest()]
    return {
        "algorithm": "SHA256",
        "hash": hashlib.sha256(data).hexdigest(),
        "blockSize": BLOCK_SIZE,
        "blocks": blocks,
    }


def read_asar(path: Path) -> tuple[dict[str, Any], bytes]:
    raw = path.read_bytes()
    if len(raw) < 16:
        raise ValueError("Invalid ASAR archive (too small)")
    _, hdr_size, _, json_size = struct.unpack_from("<IIII", raw, 0)
    header = json.loads(raw[16 : 16 + json_size].decode("utf-8"))
    payload = raw[8 + hdr_size :]
    return header, payload


def walk_files(tree: dict[str, Any], prefix: str = ""):
    for name, node in tree.get("files", {}).items():
        rel = f"{prefix}/{name}" if prefix else name
        if "files" in node:
            yield from walk_files(node, rel)
        else:
            yield rel, node


def get_entry(tree: dict[str, Any], rel_path: str) -> dict[str, Any]:
    cur = tree
    for part in rel_path.split("/"):
        cur = cur["files"][part]
    return cur


def read_entry_bytes(header: dict[str, Any], payload: bytes, rel_path: str) -> bytes | None:
    ent = get_entry(header, rel_path)
    if ent.get("unpacked"):
        return None
    off = int(ent["offset"])
    sz = int(ent["size"])
    return payload[off : off + sz]


def write_asar_with_replacement(src_asar: Path, dst_asar: Path, rel_path: str, new_bytes: bytes) -> None:
    header, old_payload = read_asar(src_asar)
    # Rebuild payload in deterministic order preserving every unpacked flag & untouched byte
    new_chunks: list[bytes] = []
    cur_offset = 0
    replaced = False

    def rebuild(node: dict[str, Any], prefix: str = "") -> None:
        nonlocal cur_offset, replaced
        for name, ent in node.get("files", {}).items():
            rel = f"{prefix}/{name}" if prefix else name
            if "files" in ent:
                rebuild(ent, rel)
                continue
            if ent.get("unpacked"):
                continue
            if rel == rel_path:
                data = new_bytes
                ent["integrity"] = compute_integrity(data)
                replaced = True
            else:
                off = int(ent["offset"])
                sz = int(ent["size"])
                data = old_payload[off : off + sz]
            ent["offset"] = str(cur_offset)
            ent["size"] = len(data)
            new_chunks.append(data)
            cur_offset += len(data)

    rebuild(header)
    if not replaced:
        raise RuntimeError(f"Target entry not found in ASAR: {rel_path}")

    hdr_bytes = json.dumps(header, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
    pad = (4 - (len(hdr_bytes) % 4)) % 4
    padded_len = len(hdr_bytes) + pad
    # Standard Electron ASAR 16-byte preamble:
    # uint32(4), uint32(8 + padded_len), uint32(4 + padded_len), uint32(len(hdr_bytes))
    preamble = struct.pack("<IIII", 4, 8 + padded_len, 4 + padded_len, len(hdr_bytes))
    out_data = preamble + hdr_bytes + (b"\x00" * pad) + b"".join(new_chunks)
    dst_asar.write_bytes(out_data)


def inspect_asar(asar_path: Path) -> dict[str, Any]:
    header, payload = read_asar(asar_path)
    entries = list(walk_files(header))
    unpacked_cnt = sum(1 for _, e in entries if e.get("unpacked"))
    pkg_raw = read_entry_bytes(header, payload, "package.json")
    pkg = json.loads(pkg_raw.decode("utf-8")) if pkg_raw else {}
    main_rel = str(pkg.get("main", "dist/main.js")).lstrip("./")
    main_raw = read_entry_bytes(header, payload, main_rel)
    main_src = main_raw.decode("utf-8", errors="replace") if main_raw else ""
    return {
        "version": pkg.get("version", "unknown"),
        "main_rel": main_rel,
        "main_src": main_src,
        "entries": len(entries),
        "unpacked": unpacked_cnt,
        "patched": MARKER_START in main_src,
        "size": asar_path.stat().st_size,
    }


def strip_loader(src: str) -> str:
    pat = re.compile(r"\n?" + re.escape(MARKER_START) + r".*?" + re.escape(MARKER_END) + r"\n?", re.DOTALL)
    return pat.sub("\n", src).rstrip() + "\n"


def install_native_theme() -> None:
    PLUGIN_DEST.mkdir(parents=True, exist_ok=True)
    shutil.copy2(REPO_ROOT / "plugin.json", PLUGIN_DEST / "plugin.json")
    for sub in ("themes", "assets"):
        dst = PLUGIN_DEST / sub
        if dst.exists():
            shutil.rmtree(dst)
        shutil.copytree(REPO_ROOT / sub, dst)
    chrome_dst = PLUGIN_DEST / "chrome"
    chrome_dst.mkdir(parents=True, exist_ok=True)
    if BUNDLE_SRC.is_file():
        shutil.copy2(BUNDLE_SRC, PLUGIN_DEST / BUNDLE_DEST_REL)
    print(f"[ok] installed native theme + palace-chrome.bundle.js -> {PLUGIN_DEST}")


def save_original_backup(asar_path: Path, version: str) -> Path:
    BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    safe_ver = re.sub(r"[^0-9A-Za-z._-]", "_", version)
    # Reuse existing backup for this version if present
    existing = sorted(BACKUP_DIR.glob(f"app_{safe_ver}_*.asar.orig"))
    if existing:
        return existing[-1]
    digest = file_sha256_prefix(asar_path, 12)
    bak = BACKUP_DIR / f"app_{safe_ver}_{digest}.asar.orig"
    shutil.copy2(asar_path, bak)
    print(f"[backup] saved original -> {bak}")
    return bak


def patch_asar(asar_path: Path, dry_run_out: Path | None = None) -> None:
    info = inspect_asar(asar_path)
    if dry_run_out is None and is_antigravity_running():
        raise RuntimeError("Antigravity is currently running. Please fully quit Antigravity first, then re-run --install.")

    if dry_run_out is None and not info["patched"]:
        save_original_backup(asar_path, info["version"])

    clean_main = strip_loader(info["main_src"])
    patched_main = clean_main + "\n" + LOADER_SNIPPET + "\n"
    target_out = dry_run_out if dry_run_out is not None else asar_path.with_suffix(".asar.palace.tmp")

    write_asar_with_replacement(asar_path, target_out, info["main_rel"], patched_main.encode("utf-8"))

    # Verify repacked archive before swapping into place
    v = inspect_asar(target_out)
    assert v["patched"], "Verification failed: loader marker missing after repack"
    assert v["entries"] == info["entries"], f"Entry count mismatch: {v['entries']} != {info['entries']}"
    assert v["unpacked"] == info["unpacked"], f"Unpacked mismatch: {v['unpacked']} != {info['unpacked']}"

    if dry_run_out is not None:
        print(f"[dry-run ok] {dry_run_out} | version={v['version']} entries={v['entries']} unpacked={v['unpacked']} size={v['size']}")
        return

    os.replace(target_out, asar_path)
    print(f"[ok] attached minimal palace loader to {asar_path} (version {v['version']}, entries {v['entries']}, unpacked {v['unpacked']})")


def restore_asar(asar_path: Path) -> None:
    if is_antigravity_running():
        raise RuntimeError("Antigravity is currently running. Please fully quit Antigravity first, then re-run --restore.")
    info = inspect_asar(asar_path)
    safe_ver = re.sub(r"[^0-9A-Za-z._-]", "_", info["version"])
    backups = sorted(BACKUP_DIR.glob(f"app_{safe_ver}_*.asar.orig"))
    if backups:
        shutil.copy2(backups[-1], asar_path)
        print(f"[restored] {asar_path} <- {backups[-1]}")
        return
    if not info["patched"]:
        print("[ok] app.asar is already clean (no palace loader detected).")
        return
    # Fallback: strip loader directly if backup is missing
    tmp = asar_path.with_suffix(".asar.palace.tmp")
    clean_main = strip_loader(info["main_src"])
    write_asar_with_replacement(asar_path, tmp, info["main_rel"], clean_main.encode("utf-8"))
    os.replace(tmp, asar_path)
    print(f"[restored] stripped palace loader from {asar_path} (no .orig backup found)")


def cmd_check(asar_override: Path | None) -> None:
    asar = asar_override or find_app_asar()
    print(f"OS            : {platform.system()}")
    print(f"Native plugin : {PLUGIN_DEST} ({'installed' if PLUGIN_DEST.is_dir() else 'not installed'})")
    print(f"Chrome bundle : {PLUGIN_DEST / BUNDLE_DEST_REL} ({'installed' if (PLUGIN_DEST / BUNDLE_DEST_REL).is_file() else 'missing'})")
    print(f"Repo bundle   : {BUNDLE_SRC} ({BUNDLE_SRC.stat().st_size if BUNDLE_SRC.is_file() else 'missing'} bytes)")
    if asar and asar.is_file():
        info = inspect_asar(asar)
        print(f"app.asar      : {asar}")
        print(f"version       : {info['version']}")
        print(f"main entry    : {info['main_rel']}")
        print(f"entries       : {info['entries']} (unpacked: {info['unpacked']})")
        print(f"palace loader : {info['patched']}")
    else:
        print("app.asar      : not found")


def cmd_print_preview() -> None:
    target = BUNDLE_SRC if BUNDLE_SRC.is_file() else (PLUGIN_DEST / BUNDLE_DEST_REL)
    if platform.system() == "Windows":
        print(f'Get-Content -Raw -Encoding UTF8 "{target}" | Set-Clipboard')
    elif platform.system() == "Darwin":
        print(f'pbcopy < "{target}"')
    else:
        print(f'xclip -selection clipboard < "{target}"')


def main() -> int:
    ap = argparse.ArgumentParser(description="Hagemi Ningchen Theme installer")
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--check", action="store_true", help="Inspect installation and app.asar loader status")
    g.add_argument("--install-theme", action="store_true", help="Install native theme plugin + bundle without touching app.asar")
    g.add_argument("--install", action="store_true", help="Install theme + attach minimal app.asar loader (close Antigravity first)")
    g.add_argument("--restore", action="store_true", help="Restore clean original app.asar (close Antigravity first)")
    g.add_argument("--dry-run", metavar="OUT_ASAR", help="Test packing minimal loader to a separate copy without touching app.asar")
    g.add_argument("--print-preview", action="store_true", help="Print clipboard command for DevTools live preview")
    args = ap.parse_args()

    try:
        if args.check:
            cmd_check(None)
        elif args.install_theme:
            install_native_theme()
            print("Next: open Settings > Appearance > Preset and select 'Hagemi Palace'.")
        elif args.install:
            asar = find_app_asar()
            if not asar:
                raise RuntimeError("Could not locate Antigravity app.asar")
            install_native_theme()
            patch_asar(asar)
            print("Done! Reopen Antigravity and select 'Hagemi Palace' in Settings > Appearance > Preset.")
        elif args.restore:
            asar = find_app_asar()
            if not asar:
                raise RuntimeError("Could not locate Antigravity app.asar")
            restore_asar(asar)
        elif args.dry_run:
            asar = find_app_asar()
            if not asar:
                raise RuntimeError("Could not locate Antigravity app.asar")
            patch_asar(asar, dry_run_out=Path(args.dry_run))
        elif args.print_preview:
            cmd_print_preview()
    except Exception as exc:
        print(f"[error] {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
