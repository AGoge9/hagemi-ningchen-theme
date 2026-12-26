"""Cross-platform installer for Hagemi Ningchen Theme (哈基米佞臣主题).

Pure Python 3 standard library — zero third-party packages and zero Node/npm required.

Two clean layers:
  1) --install-theme : Copy native theme plugin (palette + wallpapers + Swarm sprites
                       + pre-built palace-chrome.bundle.js) into
                       ~/.gemini/config/plugins/hagemi-palace-theme/ (zero risk).
  2) --install       : Also attach a minimal, idempotent loader inside local app.asar
                       so dual dragon pillars, Hexi top bar, antique Xuan edict composer,
                       eye-friendly LXGW WenKai Regular typography, Chinese court labels,
                       and Swarm 6-dynasty Hagemi sprites load automatically every time
                       Antigravity opens (including scoped cross-origin Swarm subframes).
                       (Antigravity must be fully closed first.)

Commands:
  python chrome/install.py --status            # Read-only status check (alias: --check)
  python chrome/install.py --install-theme     # Install theme plugin only (no app.asar edit)
  python chrome/install.py --install           # One-shot install (theme + minimal loader)
  python chrome/install.py --restore           # Restore clean app.asar (keep theme plugin)
  python chrome/install.py --uninstall         # Restore clean app.asar AND remove theme plugin
  python chrome/install.py --dry-run <OUT>     # Test packing loader to a separate copy
  python chrome/install.py --print-preview     # Print DevTools hot-preview clipboard command

Optional path overrides (for custom Antigravity install locations):
  --app-dir <DIR>   Path to Antigravity installation folder
  --asar <PATH>     Direct path to resources/app.asar

This repository never distributes any modified app.asar or Antigravity binary files.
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
INSTALL_SRC = Path(__file__).resolve()
BUNDLE_DEST_REL = Path("chrome") / "palace-chrome.bundle.js"
INSTALL_DEST_REL = Path("chrome") / "install.py"

MARKER_START = "/* HAGEMI_PALACE_LOADER_START */"
MARKER_END = "/* HAGEMI_PALACE_LOADER_END */"
BLOCK_SIZE = 4 * 1024 * 1024

# Minimal loader appended to main entry (dist/main.js).
# Only runs on Antigravity's local app window URL (http://127.0.0.1:<port>/)
# and scoped local sidecar/plugin/swarm subframes (never external web pages).
LOADER_SNIPPET = f"""
{MARKER_START}
(() => {{
  try {{
    const _hp_fs = require('fs');
    const _hp_os = require('os');
    const _hp_path = require('path');
    const _hp_e = require('electron');
    const _hp_js = _hp_path.join(_hp_os.homedir(), '.gemini', 'config', 'plugins', 'hagemi-palace-theme', 'chrome', 'palace-chrome.bundle.js');
    const _hp_mainRe = /^https?:\\/\\/127\\.0\\.0\\.1:\\d+\\//;
    const _hp_subRe = /^(?:https?:\\/\\/(?:127\\.0\\.0\\.1|localhost):\\d+\\/|sidecar:\\/\\/|plugin:\\/\\/)/i;
    const _hp_read = () => (_hp_fs.existsSync(_hp_js) ? _hp_fs.readFileSync(_hp_js, 'utf8') : null);
    const _hp_attach = (_wc) => {{
      if (!_wc || _wc.__hagemiPalaceHooked) return;
      _wc.__hagemiPalaceHooked = true;
      _wc.on('did-finish-load', () => {{
        try {{
          const _u = _wc.getURL() || '';
          if (!_hp_mainRe.test(_u)) return;
          const _code = _hp_read();
          if (_code) _wc.executeJavaScript(_code, true).catch(() => {{}});
        }} catch (_err) {{}}
      }});
      _wc.on('did-frame-finish-load', (_ev, _isMain, _pid, _rid) => {{
        try {{
          if (_isMain) return;
          const _hostUrl = _wc.getURL() || '';
          if (!_hp_mainRe.test(_hostUrl)) return;
          const _f = _hp_e.webFrameMain && _hp_e.webFrameMain.fromId(_pid, _rid);
          if (!_f || (_f.isDestroyed && _f.isDestroyed())) return;
          const _fu = _f.url || '';
          if (!_hp_subRe.test(_fu)) return;
          const _code = _hp_read();
          if (!_code) return;
          const _wrapped = 'if(!window.__hagemiPalaceFrameLoaded){{window.__hagemiPalaceFrameLoaded=true;\\n' + _code + '\\n}}';
          _f.executeJavaScript(_wrapped, true).catch(() => {{}});
        }} catch (_err) {{}}
      }});
    }};
    _hp_e.app.on('web-contents-created', (_ev, _wc) => _hp_attach(_wc));
  }} catch (_err) {{}}
}})();
{MARKER_END}
""".strip("\n")


def _asar_from_app_dir(app_dir: Path) -> Path | None:
    """Resolve app.asar inside an installation directory across OS layouts."""
    for rel in (
        Path("resources") / "app.asar",
        Path("Contents") / "Resources" / "app.asar",
        Path("app.asar"),
    ):
        cand = app_dir / rel
        if cand.is_file():
            return cand.resolve()
    return None


def find_app_asar(app_dir: str | None = None, asar_path: str | None = None) -> Path | None:
    if asar_path:
        p = Path(asar_path).expanduser()
        if p.is_file():
            return p.resolve()
        raise FileNotFoundError(f"Specified --asar file not found: {p}")

    if app_dir:
        d = Path(app_dir).expanduser()
        resolved = _asar_from_app_dir(d)
        if resolved:
            return resolved
        raise FileNotFoundError(
            f"Could not find resources/app.asar inside --app-dir: {d}"
        )

    sysname = platform.system()
    candidates: list[Path] = []
    if sysname == "Windows":
        for env_key in ("LOCALAPPDATA", "ProgramFiles", "ProgramFiles(x86)"):
            base = os.environ.get(env_key, "")
            if base:
                candidates.append(Path(base) / "Programs" / "antigravity" / "resources" / "app.asar")
                candidates.append(Path(base) / "Antigravity" / "resources" / "app.asar")
        which_bin = shutil.which("antigravity") or shutil.which("Antigravity")
        if which_bin:
            bin_dir = Path(which_bin).resolve().parent
            for parent in (bin_dir, bin_dir.parent):
                cand = _asar_from_app_dir(parent)
                if cand:
                    candidates.append(cand)
    elif sysname == "Darwin":
        candidates.extend([
            Path("/Applications/Antigravity.app/Contents/Resources/app.asar"),
            Path.home() / "Applications" / "Antigravity.app" / "Contents" / "Resources" / "app.asar",
        ])
    else:
        candidates.extend([
            Path("/opt/Antigravity/resources/app.asar"),
            Path("/opt/antigravity/resources/app.asar"),
            Path("/usr/lib/antigravity/resources/app.asar"),
            Path("/usr/share/antigravity/resources/app.asar"),
            Path.home() / ".local" / "share" / "antigravity" / "resources" / "app.asar",
        ])
        which_bin = shutil.which("antigravity")
        if which_bin:
            bin_dir = Path(which_bin).resolve().parent
            for parent in (bin_dir, bin_dir.parent):
                cand = _asar_from_app_dir(parent)
                if cand:
                    candidates.append(cand)

    for c in candidates:
        if c.is_file():
            return c.resolve()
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


def assert_antigravity_closed(action: str) -> None:
    if is_antigravity_running():
        raise RuntimeError(
            f"检测到 Antigravity 正在运行（请先完全退出客户端，包括系统托盘后台图标），然后再重新执行 {action}。\n"
            f"Antigravity is currently running. Please fully quit Antigravity (including tray icon) and retry {action}."
        )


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
    marker_count = main_src.count(MARKER_START)
    return {
        "version": pkg.get("version", "unknown"),
        "main_rel": main_rel,
        "main_src": main_src,
        "entries": len(entries),
        "unpacked": unpacked_cnt,
        "patched": marker_count > 0,
        "marker_count": marker_count,
        "subframe_hook": "did-frame-finish-load" in main_src and "webFrameMain" in main_src,
        "size": asar_path.stat().st_size,
    }


def strip_loader(src: str) -> str:
    pat = re.compile(r"\n?" + re.escape(MARKER_START) + r".*?" + re.escape(MARKER_END) + r"\n?", re.DOTALL)
    return pat.sub("\n", src).rstrip() + "\n"


def install_native_theme() -> None:
    if REPO_ROOT.resolve() == PLUGIN_DEST.resolve():
        print(f"[ok] already running from installed plugin dir: {PLUGIN_DEST}")
        return
    # Verify required repository files before touching destination
    required = [
        REPO_ROOT / "plugin.json",
        REPO_ROOT / "themes" / "hagemi-palace.json",
        REPO_ROOT / "assets" / "home.jpg",
        REPO_ROOT / "assets" / "chat.jpg",
        REPO_ROOT / "assets" / "chat-column.svg",
        BUNDLE_SRC,
    ]
    missing = [str(p) for p in required if not p.is_file()]
    if missing:
        raise FileNotFoundError("Missing required theme file(s):\n  " + "\n  ".join(missing))

    PLUGIN_DEST.mkdir(parents=True, exist_ok=True)
    shutil.copy2(REPO_ROOT / "plugin.json", PLUGIN_DEST / "plugin.json")
    for sub in ("themes", "assets"):
        dst = PLUGIN_DEST / sub
        if dst.exists():
            shutil.rmtree(dst)
        shutil.copytree(REPO_ROOT / sub, dst)
    chrome_dst = PLUGIN_DEST / "chrome"
    chrome_dst.mkdir(parents=True, exist_ok=True)
    shutil.copy2(BUNDLE_SRC, PLUGIN_DEST / BUNDLE_DEST_REL)
    shutil.copy2(INSTALL_SRC, PLUGIN_DEST / INSTALL_DEST_REL)
    swarm_cnt = len(list((PLUGIN_DEST / "assets" / "swarm").glob("*.png"))) if (PLUGIN_DEST / "assets" / "swarm").is_dir() else 0
    print(f"[ok] installed native theme + palace-chrome.bundle.js + {swarm_cnt} Swarm sprites -> {PLUGIN_DEST}")


def remove_native_theme() -> None:
    if not PLUGIN_DEST.exists():
        print(f"[ok] native plugin dir already absent: {PLUGIN_DEST}")
        return
    if REPO_ROOT.resolve() == PLUGIN_DEST.resolve():
        print(f"[note] running from inside {PLUGIN_DEST}; removing sibling theme files cleanly.")
        for child in list(PLUGIN_DEST.iterdir()):
            if child.name == "chrome":
                continue
            if child.is_dir():
                shutil.rmtree(child, ignore_errors=True)
            else:
                child.unlink(missing_ok=True)
        print(f"[note] please delete {PLUGIN_DEST} manually if desired after exiting.")
        return
    shutil.rmtree(PLUGIN_DEST)
    print(f"[removed] deleted native theme plugin dir: {PLUGIN_DEST}")


def find_backups_for_version(version: str) -> list[Path]:
    safe_ver = re.sub(r"[^0-9A-Za-z._-]", "_", version)
    return sorted(BACKUP_DIR.glob(f"app_{safe_ver}_*.asar.orig"))


def save_original_backup(asar_path: Path, version: str) -> Path:
    BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    # Never overwrite an existing untouched backup for this Antigravity version
    existing = find_backups_for_version(version)
    if existing:
        print(f"[backup] keeping existing untouched backup -> {existing[-1]}")
        return existing[-1]
    safe_ver = re.sub(r"[^0-9A-Za-z._-]", "_", version)
    digest = file_sha256_prefix(asar_path, 12)
    bak = BACKUP_DIR / f"app_{safe_ver}_{digest}.asar.orig"
    shutil.copy2(asar_path, bak)
    print(f"[backup] saved original -> {bak}")
    return bak


def patch_asar(asar_path: Path, dry_run_out: Path | None = None) -> None:
    info = inspect_asar(asar_path)
    if dry_run_out is None:
        assert_antigravity_closed("--install")

    if dry_run_out is None and not info["patched"]:
        save_original_backup(asar_path, info["version"])

    # Always strip any prior loader before appending so repeated runs are strictly idempotent
    clean_main = strip_loader(info["main_src"])
    patched_main = clean_main + "\n" + LOADER_SNIPPET + "\n"
    target_out = dry_run_out if dry_run_out is not None else asar_path.with_suffix(".asar.palace.tmp")

    write_asar_with_replacement(asar_path, target_out, info["main_rel"], patched_main.encode("utf-8"))

    # Verify repacked archive before swapping into place
    v = inspect_asar(target_out)
    assert v["patched"] and v["marker_count"] == 1, f"Verification failed: marker_count={v['marker_count']}"
    assert v["subframe_hook"], "Verification failed: subframe hook missing after repack"
    assert v["entries"] == info["entries"], f"Entry count mismatch: {v['entries']} != {info['entries']}"
    assert v["unpacked"] == info["unpacked"], f"Unpacked mismatch: {v['unpacked']} != {info['unpacked']}"

    if dry_run_out is not None:
        print(
            f"[dry-run ok] {dry_run_out} | version={v['version']} entries={v['entries']} "
            f"unpacked={v['unpacked']} markers={v['marker_count']} subframe={v['subframe_hook']} size={v['size']}"
        )
        return

    os.replace(target_out, asar_path)
    print(
        f"[ok] attached minimal palace loader (idempotent) to {asar_path} "
        f"(version {v['version']}, entries {v['entries']}, unpacked {v['unpacked']}, subframe={v['subframe_hook']})"
    )


def restore_asar(asar_path: Path, action: str = "--restore") -> None:
    assert_antigravity_closed(action)
    info = inspect_asar(asar_path)
    backups = find_backups_for_version(info["version"])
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
    swarm_dir = PLUGIN_DEST / "assets" / "swarm"
    swarm_cnt = len(list(swarm_dir.glob("*.png"))) if swarm_dir.is_dir() else 0
    print(f"OS            : {platform.system()}")
    print(f"Native plugin : {PLUGIN_DEST} ({'installed' if PLUGIN_DEST.is_dir() else 'not installed'})")
    print(f"Swarm sprites : {swarm_cnt}/6 PNGs in {swarm_dir}")
    print(f"Chrome bundle : {PLUGIN_DEST / BUNDLE_DEST_REL} ({'installed' if (PLUGIN_DEST / BUNDLE_DEST_REL).is_file() else 'missing'})")
    print(f"Repo bundle   : {BUNDLE_SRC} ({BUNDLE_SRC.stat().st_size if BUNDLE_SRC.is_file() else 'missing'} bytes)")
    print(f"Running       : {is_antigravity_running()}")
    if asar_override and asar_override.is_file():
        info = inspect_asar(asar_override)
        backups = find_backups_for_version(info["version"])
        print(f"app.asar      : {asar_override}")
        print(f"version       : {info['version']}")
        print(f"main entry    : {info['main_rel']}")
        print(f"entries       : {info['entries']} (unpacked: {info['unpacked']})")
        print(f"palace loader : {info['patched']} (markers={info['marker_count']}, subframe_hook={info['subframe_hook']})")
        print(f"orig backup   : {backups[-1] if backups else 'none'}")
    else:
        print("app.asar      : not found (use --app-dir or --asar)")


def cmd_print_preview() -> None:
    target = BUNDLE_SRC if BUNDLE_SRC.is_file() else (PLUGIN_DEST / BUNDLE_DEST_REL)
    if platform.system() == "Windows":
        print(f'Get-Content -Raw -Encoding UTF8 "{target}" | Set-Clipboard')
    elif platform.system() == "Darwin":
        print(f'pbcopy < "{target}"')
    else:
        print(f'xclip -selection clipboard < "{target}"')


def main() -> int:
    ap = argparse.ArgumentParser(description="Hagemi Ningchen Theme installer (pure Python 3 stdlib)")
    ap.add_argument("--app-dir", metavar="DIR", default=None, help="Custom Antigravity installation directory")
    ap.add_argument("--asar", metavar="PATH", default=None, help="Explicit path to resources/app.asar")
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--status", action="store_true", help="Inspect installation, backup, and app.asar loader status")
    g.add_argument("--check", action="store_true", help="Alias for --status")
    g.add_argument("--install-theme", action="store_true", help="Install native theme plugin + bundle without touching app.asar")
    g.add_argument("--install", action="store_true", help="One-shot install: theme + minimal app.asar loader (close Antigravity first)")
    g.add_argument("--restore", action="store_true", help="Restore clean original app.asar while keeping theme plugin")
    g.add_argument("--uninstall", action="store_true", help="Restore clean original app.asar AND remove installed theme plugin")
    g.add_argument("--dry-run", metavar="OUT_ASAR", help="Test packing minimal loader to a separate copy without touching app.asar")
    g.add_argument("--print-preview", action="store_true", help="Print clipboard command for DevTools live preview")
    args = ap.parse_args()

    try:
        if args.status or args.check:
            asar = find_app_asar(app_dir=args.app_dir, asar_path=args.asar)
            cmd_check(asar)
        elif args.install_theme:
            install_native_theme()
            print("Next: open Settings > Appearance > Preset and select 'Hagemi Palace'.")
        elif args.install:
            asar = find_app_asar(app_dir=args.app_dir, asar_path=args.asar)
            if not asar:
                raise RuntimeError("Could not locate Antigravity app.asar. Pass --app-dir <DIR> or --asar <PATH>.")
            assert_antigravity_closed("--install")
            install_native_theme()
            patch_asar(asar)
            print("Done! Reopen Antigravity and select 'Hagemi Palace' in Settings > Appearance > Preset.")
        elif args.restore:
            asar = find_app_asar(app_dir=args.app_dir, asar_path=args.asar)
            if not asar:
                raise RuntimeError("Could not locate Antigravity app.asar. Pass --app-dir <DIR> or --asar <PATH>.")
            restore_asar(asar, action="--restore")
        elif args.uninstall:
            asar = find_app_asar(app_dir=args.app_dir, asar_path=args.asar)
            if asar:
                restore_asar(asar, action="--uninstall")
            else:
                print("[note] app.asar not found; skipping restore.")
            remove_native_theme()
            print("Uninstall complete! Reopen Antigravity for stock UI.")
        elif args.dry_run:
            asar = find_app_asar(app_dir=args.app_dir, asar_path=args.asar)
            if not asar:
                raise RuntimeError("Could not locate Antigravity app.asar. Pass --app-dir <DIR> or --asar <PATH>.")
            patch_asar(asar, dry_run_out=Path(args.dry_run))
        elif args.print_preview:
            cmd_print_preview()
    except Exception as exc:
        print(f"[error] {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
