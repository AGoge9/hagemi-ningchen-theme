/**
 * Hagemi Ningchen Theme (v1.0) - Forbidden City Chrome Enhancement
 * Optional standalone layer for Antigravity App (tested on 2.43.1).
 * 100% pure ASCII + \uXXXX escapes (safe on Windows PowerShell 5.1 / GBK).
 *
 * Features:
 *   - Left 34px + Right 22px sculpted gilded coiled-dragon pillars
 *   - Top bar Hexi-style crimson/gold/jade cornice beam
 *   - Authentic aged imperial yellow dragon-peony silk edict composer
 *     (thick rolled silk cylinders, ebony spindles, double crimson seals,
 *      vertical ShengZhi calligraphy, vermilion stamp send button)
 *   - Fixes v0.3 contrast bugs (send icon color + pale tok/s text on silk)
 *   - Reversible Chinese court UI labels + 3 CJK font presets (hei / song / kai)
 *   - Clickable top-bar seal button (-webkit-app-region: no-drag):
 *       Left-click:  toggle Palace / stock UI
 *       Right-click: toggle Yellow Edict / Dark Crimson-Gold Edict
 *
 * Console API:
 *   __PALACE__.on() / .off() / .toggle()
 *   __PALACE__.edict('yellow' | 'dark')
 *   __PALACE__.font('hei' | 'song' | 'kai')
 *   __PALACE__.lang('zh' | 'orig')
 */
(() => {
  const STYLE_ID = 'agy-palace-chrome-style';
  const SEAL_ID = 'agy-palace-seal-toggle';
  const TOP_ID = 'agy-palace-top-beam';
  const LEFT_PILLAR_ID = 'agy-palace-left-pillar';
  const RIGHT_PILLAR_ID = 'agy-palace-right-pillar';

  [STYLE_ID, SEAL_ID, TOP_ID, LEFT_PILLAR_ID, RIGHT_PILLAR_ID].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.remove();
  });
  document.querySelectorAll('.agy-palace-edict-part').forEach((el) => el.remove());

  // Populated by chrome/pack.py from ../assets/dragon-pillar.jpg & ../assets/edict-silk.jpg
  const PILLAR_DATA_URI = '';
  const SILK_DATA_URI = '';

  const FALLBACK_PILLAR_SVG = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="56" height="360" viewBox="0 0 56 360">
    <rect width="56" height="360" fill="#6e191d"/>
    <path d="M 8,0 C 50,48 50,132 8,180 C 50,228 50,312 8,360" fill="none" stroke="#f5d27a" stroke-width="10" opacity="0.8"/>
  </svg>`)}`;

  const FALLBACK_SILK_SVG = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
    <rect width="64" height="64" fill="#ead078"/>
    <circle cx="32" cy="32" r="22" fill="none" stroke="#b98321" stroke-opacity="0.18" stroke-width="1.2"/>
  </svg>`)}`;

  const PILLAR_IMG = PILLAR_DATA_URI || FALLBACK_PILLAR_SVG;
  const SILK_IMG = SILK_DATA_URI || FALLBACK_SILK_SVG;

  const HEXI_SVG = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="88" height="8" viewBox="0 0 88 8">
    <rect x="0" y="0" width="88" height="8" fill="#1e0c10"/>
    <rect x="0" y="0" width="88" height="1.5" fill="#e8be63" fill-opacity="0.72"/>
    <rect x="0" y="6.5" width="88" height="1.5" fill="#e8be63" fill-opacity="0.62"/>
    <rect x="0" y="2.2" width="88" height="3.6" fill="#5e1b18" fill-opacity="0.85"/>
    <path d="M 4,4 L 18,4 M 26,4 L 30,2.2 L 34,4 L 30,5.8 Z M 42,4 L 56,4 M 64,4 L 70,2.4 L 76,4 L 70,5.6 Z"
          fill="#3f7d6c" fill-opacity="0.65" stroke="#f0cc75" fill-rule="nonzero" stroke-opacity="0.65" stroke-width="0.7"/>
    <circle cx="22" cy="4" r="1" fill="#f5d580" fill-opacity="0.8"/>
    <circle cx="60" cy="4" r="1" fill="#f5d580" fill-opacity="0.8"/>
  </svg>`)}`;

  const DOUBLE_SEALS_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 78" width="32" height="62">
    <g fill="none" stroke="#9e221b" stroke-opacity="0.82">
      <rect x="2" y="2" width="36" height="34" rx="1.5" stroke-width="2.1" fill="#a8261e" fill-opacity="0.06"/>
      <rect x="5.5" y="5.5" width="29" height="27" stroke-width="0.9"/>
      <path d="M 9,10 L 31,10 M 14,10 L 14,29 M 20,10 L 20,29 M 26,10 L 26,29 M 9,16 L 31,16 M 9,23 L 31,23 M 11,29 L 29,29" stroke-width="1.35"/>
      <rect x="2" y="42" width="36" height="34" rx="1.5" stroke-width="2.1" fill="#a8261e" fill-opacity="0.06"/>
      <rect x="5.5" y="45.5" width="29" height="27" stroke-width="0.9"/>
      <path d="M 9,51 L 17,51 L 17,68 M 23,49 L 23,69 M 20,56 L 31,56 M 9,59 L 17,59 M 10,66 L 30,66 M 26,52 L 30,52 L 30,69" stroke-width="1.35"/>
    </g>
  </svg>`;

  const HUIWEN_GOLD_SVG = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="10" viewBox="0 0 32 10">
    <path d="M 0,5 L 0,2 L 14,2 L 14,8 L 4,8 L 4,4 L 10,4 L 10,6 L 8,6 M 16,5 L 16,2 L 30,2 L 30,8 L 20,8 L 20,4 L 26,4 L 26,6 L 24,6" fill="none" stroke="#e2a83b" stroke-width="1.2" opacity="0.78"/>
  </svg>`)}`;

  // Reversible court Chinese localization dictionary (ASCII \uXXXX escapes)
  const ZH_MAP = new Map([
    ['New Conversation', '\u65b0\u5f00\u65e9\u671d'],          // 新开早朝
    ['New chat', '\u65b0\u5f00\u65e9\u671d'],                  // 新开早朝
    ['Automations', '\u94a6\u5929\u76d1'],                     // 钦天监
    ['Plugins', '\u767e\u5de5\u53f8'],                         // 百工司
    ['Context Summary', '\u594f\u6298\u6c47\u603b'],           // 奏折汇总
    ['Pinned', '\u5fa1\u6279\u7f6e\u9876'],                    // 御批置顶
    ['Idle', '\u5019\u65e8\u4e2d'],                            // 候旨中
    ['Running', '\u529e\u5dee\u4e2d'],                         // 办差中
    ['Ready', '\u5019\u65e8'],                                 // 候旨
    ['Working', '\u529e\u7406\u4e2d'],                         // 办理中
    ['Thinking', '\u63a8\u6f14\u4e2d'],                        // 推演中
    ['Recent', '\u8fd1\u594f'],                                // 近奏
    ['Projects', '\u7586\u57df'],                              // 疆域
    ['Settings', '\u5185\u5e9c'],                              // 内府
    ['Review', '\u6279\u9605'],                                // 批阅
    ['Open File', '\u5c55\u9605\u5377\u5b97'],                 // 展阅卷宗
    ['Terminal', '\u519b\u673a\u5904\u7ec8\u7aef'],            // 军机处终端
    ['Browser', '\u5fa1\u89c8\u6d4f\u89c8\u5668'],             // 御览浏览器
    ['Side Question', '\u5bc6\u594f'],                         // 密奏
    ['Subagents', '\u90e8\u81e3'],                             // 部臣
    ['Background Tasks', '\u5019\u547d\u5dee\u4e8b'],          // 候命差事
    ['See all', '\u6089\u6570\u5fa1\u89c8'],                   // 悉数御览
    ['Open IDE', '\u5f00\u5e9c\u6cbb\u4e8b'],                  // 开府治事
  ]);

  const PLACEHOLDER_ZH = '\u965b\u4e0b\u8bf7\u5728\u6b64\u62df\u65e8\uff08@ \u5f15\u7528\u594f\u6298\uff0c/ \u4f20\u5524\u6307\u4ee4\uff09';
  const SEARCH_ZH = '\u68c0\u7d22\u5178\u7c4d\u6216\u8f93\u5165\u7f51\u5740';

  const CSS = `
/* =====================================================================
 * 0. CJK Typography Presets (overrides Tailwind --default-font-family too!)
 * ===================================================================== */
html[data-agy-palace="on"] {
  --palace-display-font: "LXGW WenKai", "\u971e\u9e5c\u6587\u6977", "Kaiti SC", "STKaiti", "KaiTi", "FangSong", serif;
}
html[data-agy-palace="on"][data-agy-font="hei"] {
  --palace-body-font: "LXGW WenKai Screen", "MiSans", "HarmonyOS Sans SC", "PingFang SC", "Microsoft YaHei UI", "Source Han Sans SC", system-ui, sans-serif;
  --font-sans: var(--palace-body-font);
  --default-font-family: var(--palace-body-font);
  --ag-host-font-family: var(--palace-body-font);
}
html[data-agy-palace="on"][data-agy-font="song"] {
  --palace-body-font: "Noto Serif SC", "Source Han Serif SC", "Songti SC", "STSong", "SimSun", Georgia, serif;
  --font-sans: var(--palace-body-font);
  --default-font-family: var(--palace-body-font);
  --ag-host-font-family: var(--palace-body-font);
}
html[data-agy-palace="on"][data-agy-font="kai"] {
  --palace-body-font: "LXGW WenKai Medium", "LXGW WenKai", "\u971e\u9e5c\u6587\u6977", "Kaiti SC", "STKaiti", "KaiTi", "FangSong", "STFangsong", serif;
  --font-sans: var(--palace-body-font);
  --default-font-family: var(--palace-body-font);
  --ag-host-font-family: var(--palace-body-font);
  --ag-host-font-weight: 500;
}
html[data-agy-palace="on"][data-agy-font="kai"] body,
html[data-agy-palace="on"][data-agy-font="kai"] :is(p, li, h1, h2, h3, h4, h5, h6, a, button, label, input, textarea, [data-lexical-editor="true"], [data-lexical-editor="true"] *):not(pre):not(code):not(kbd):not(samp):not(pre *):not(code *),
html[data-agy-palace="on"][data-agy-font="kai"] span:not(pre *):not(code *) {
  font-weight: 500 !important;
  -webkit-text-stroke: 0.16px currentColor;
}
html[data-agy-palace="on"] body,
html[data-agy-palace="on"] :is(p, li, h1, h2, h3, h4, h5, h6, a, button, label, input, textarea, [data-lexical-editor="true"], [data-lexical-editor="true"] *):not(pre):not(code):not(kbd):not(samp):not(pre *):not(code *),
html[data-agy-palace="on"] span:not(pre *):not(code *) {
  font-family: var(--palace-body-font) !important;
}
html[data-agy-palace="on"] pre,
html[data-agy-palace="on"] code,
html[data-agy-palace="on"] kbd,
html[data-agy-palace="on"] samp,
html[data-agy-palace="on"] pre *,
html[data-agy-palace="on"] code * {
  font-family: var(--font-mono, "Google Sans Code", "Cascadia Code", Consolas, monospace) !important;
}

/* =====================================================================
 * 1. Top Bar Palace Architrave Beam (Hexi cornice, non-blocking)
 * ===================================================================== */
#${TOP_ID} {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 44px;
  pointer-events: none;
  z-index: 900;
  background: linear-gradient(180deg, rgba(58, 18, 22, 0.42) 0%, rgba(36, 12, 16, 0.14) 78%, rgba(0, 0, 0, 0) 100%);
  border-top: 2px solid rgba(240, 196, 94, 0.65);
  box-shadow: inset 0 1px 0 rgba(255, 232, 168, 0.35);
  display: none;
}
#${TOP_ID}::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 6px;
  background: url("${HEXI_SVG}") repeat-x center bottom / auto 6px;
  opacity: 0.92;
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.45);
}
html[data-agy-palace="on"] #${TOP_ID} { display: block; }

/* =====================================================================
 * 2. Symmetrical FIXED Left & Right Dragon Pillars (always visible!)
 * ===================================================================== */
#${LEFT_PILLAR_ID},
#${RIGHT_PILLAR_ID} {
  position: fixed;
  top: 0;
  bottom: 0;
  width: 24px;
  pointer-events: none;
  z-index: 890;
  background-image: url("${PILLAR_IMG}");
  background-repeat: repeat-y;
  background-size: 24px auto;
  background-position: center;
  display: none;
}
#${LEFT_PILLAR_ID} {
  left: 0;
  border-right: 1px solid rgba(240, 196, 94, 0.55);
  box-shadow: 3px 0 14px rgba(0, 0, 0, 0.55);
}
#${RIGHT_PILLAR_ID} {
  right: 0;
  border-left: 1px solid rgba(240, 196, 94, 0.55);
  box-shadow: -3px 0 14px rgba(0, 0, 0, 0.55);
}
#${LEFT_PILLAR_ID}::after,
#${RIGHT_PILLAR_ID}::after {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 12px;
  background: linear-gradient(180deg, #fae09b, #9e6d24 60%, #4a1216);
  border-bottom: 1px solid #fae09b;
}
html[data-agy-palace="on"] #${LEFT_PILLAR_ID},
html[data-agy-palace="on"] #${RIGHT_PILLAR_ID} { display: block; }

/* Keep expanded left sidebar content clear of the fixed left pillar */
html[data-agy-palace="on"] [data-palace-sidebar="1"] {
  padding-left: 26px !important;
  background: linear-gradient(180deg, rgba(42, 13, 17, 0.97), rgba(24, 8, 11, 0.98)) !important;
  border-right: 1.5px solid rgba(240, 196, 94, 0.52) !important;
  box-shadow: 4px 0 20px rgba(0, 0, 0, 0.45) !important;
}
html[data-agy-palace="on"] [data-palace-active-row="1"] {
  border-left: 3px solid #f0c45e !important;
  box-shadow: inset 0 0 0 1px rgba(240, 196, 94, 0.34), inset 0 0 18px rgba(184, 51, 40, 0.24) !important;
  background: linear-gradient(90deg, rgba(168, 45, 36, 0.38), rgba(66, 29, 34, 0.65)) !important;
}
html[data-agy-palace="on"] [data-palace-right="1"] {
  border-left: 1px solid rgba(240, 196, 94, 0.28) !important;
  padding-right: 24px !important;
}

/* =====================================================================
 * 4. Authentic Imperial Edict Composer (v1.0 contrast fixes!)
 * ===================================================================== */
/* Remove outer .surface-composer shell & stray sibling overlay peeking behind rollers */
html[data-agy-palace="on"] .surface-composer,
html[data-agy-palace="on"] :has(> .surface-composer-card[data-chat-mention-drop-target]) {
  background: transparent !important;
  border: none !important;
  border-width: 0 !important;
  box-shadow: none !important;
  outline: none !important;
  backdrop-filter: none !important;
  padding: 0 !important;
  overflow: visible !important;
}
html[data-agy-palace="on"] .surface-composer > .pointer-events-none.absolute.inset-0 {
  display: none !important;
}
html[data-agy-palace="on"] :has(> div > .surface-composer-card[data-chat-mention-drop-target]) {
  overflow: visible !important;
}
html[data-agy-palace="on"] .surface-composer-card[data-chat-mention-drop-target] {
  position: relative !important;
  overflow: visible !important;
  border-radius: 2px !important;
  margin-left: 28px !important;
  margin-right: 28px !important;
  transition: box-shadow 0.25s ease !important;
}

.agy-palace-roller {
  display: none;
  position: absolute;
  top: -5px;
  bottom: -5px;
  width: 24px;
  border-radius: 9px;
  pointer-events: none;
  z-index: 6;
  background-size: 160px auto;
  background-repeat: repeat-y;
}
html[data-agy-palace="on"] .agy-palace-roller { display: block; }
.agy-palace-roller.left {
  left: -20px;
  box-shadow:
    inset 4px 0 6px rgba(68, 36, 8, 0.48),
    inset -5px 0 7px rgba(60, 28, 6, 0.56),
    inset 9px 0 8px rgba(255, 245, 196, 0.45),
    -4px 6px 16px rgba(0, 0, 0, 0.55);
}
.agy-palace-roller.right {
  right: -20px;
  box-shadow:
    inset -4px 0 6px rgba(68, 36, 8, 0.48),
    inset 5px 0 7px rgba(60, 28, 6, 0.56),
    inset -9px 0 8px rgba(255, 245, 196, 0.45),
    4px 6px 16px rgba(0, 0, 0, 0.55);
}
.agy-palace-roller::before,
.agy-palace-roller::after {
  content: "";
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  width: 11px;
  height: 15px;
  border-radius: 4px;
  background: linear-gradient(90deg, #1b0e08 0%, #5c321d 42%, #2c150c 78%, #120804 100%);
  box-shadow:
    inset 0 1px 1px rgba(245, 205, 117, 0.35),
    0 3px 8px rgba(0, 0, 0, 0.65);
}
.agy-palace-roller::before { top: -12px; }
.agy-palace-roller::after  { bottom: -12px; }

html[data-agy-palace="on"][data-agy-edict="yellow"] .agy-palace-roller {
  background-image:
    linear-gradient(90deg,
      rgba(92, 48, 8, 0.55) 0%,
      rgba(255, 242, 180, 0.36) 28%,
      rgba(255, 248, 208, 0.16) 50%,
      rgba(120, 62, 10, 0.38) 82%,
      rgba(68, 30, 6, 0.65) 100%),
    url("${SILK_IMG}");
  border-top: 1px solid #d4a644;
  border-bottom: 1px solid #a6761c;
}
html[data-agy-palace="on"][data-agy-edict="dark"] .agy-palace-roller {
  background-image:
    linear-gradient(90deg,
      rgba(20, 6, 8, 0.72) 0%,
      rgba(240, 196, 94, 0.25) 30%,
      rgba(60, 18, 22, 0.25) 55%,
      rgba(20, 6, 8, 0.78) 100%),
    linear-gradient(180deg, #5e1d20, #3a1114 50%, #561a1d);
  border-top: 1px solid #d4a644;
  border-bottom: 1px solid #8c6419;
}

.agy-palace-watermark {
  display: none;
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
  z-index: 2;
  user-select: none;
}
html[data-agy-palace="on"][data-agy-edict="yellow"] .agy-palace-watermark { display: flex; }
.agy-palace-watermark.seals {
  left: 11px;
  opacity: 0.48;
  align-items: center;
}
.agy-palace-watermark.title {
  right: 12px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-family: var(--palace-display-font);
  font-size: 21px;
  line-height: 1.12;
  font-weight: 900;
  color: rgba(40, 18, 5, 0.68);
  letter-spacing: 0.04em;
  text-shadow: 0 1px 0 rgba(255, 240, 185, 0.45);
}

/* YELLOW writing surface (extra bottom padding + calmer center parchment veil for crisp ink!) */
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] {
  padding: 11px 46px 12px 48px !important;
  background:
    linear-gradient(90deg,
      rgba(96, 52, 8, 0.40) 0%,
      rgba(120, 68, 12, 0.14) 5%,
      rgba(255, 246, 210, 0.44) 18%,
      rgba(255, 248, 216, 0.50) 50%,
      rgba(255, 246, 210, 0.44) 82%,
      rgba(120, 68, 12, 0.14) 95%,
      rgba(96, 52, 8, 0.40) 100%),
    linear-gradient(180deg, rgba(168, 118, 22, 0.18) 0%, rgba(255, 246, 206, 0.12) 14%, rgba(255, 246, 206, 0.12) 86%, rgba(140, 92, 16, 0.24) 100%),
    url("${SILK_IMG}") center / cover no-repeat !important;
  background-color: #f0d788 !important;
  border-top: 1.5px solid #b8821d !important;
  border-bottom: 1.5px solid #966814 !important;
  border-left: none !important;
  border-right: none !important;
  box-shadow:
    inset 0 2px 6px rgba(102, 56, 8, 0.28),
    inset 0 -2px 6px rgba(102, 56, 8, 0.30),
    0 12px 32px rgba(0, 0, 0, 0.56) !important;
  color: #1c0c04 !important;
  --foreground: #1c0c04;
  --color-foreground: #1c0c04;
  --muted-foreground: #46250a;
  --color-muted-foreground: #46250a;
}
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target]:focus-within {
  box-shadow:
    inset 0 2px 6px rgba(102, 56, 8, 0.28),
    inset 0 -2px 6px rgba(102, 56, 8, 0.30),
    0 0 28px rgba(240, 196, 94, 0.38),
    0 14px 36px rgba(0, 0, 0, 0.62) !important;
}

/* v1.0.2 FIX: Crisp sumi ink + Medium weight (overrides host 350!) + subtle warm paper lift */
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] :not([data-palace-send="1"]):not([data-palace-send="1"] *) {
  color: #1c0c04 !important;
  -webkit-text-fill-color: #1c0c04 !important;
  caret-color: #9e221b !important;
  text-shadow: 0 0 1px rgba(255, 248, 220, 0.65), 0 1px 0 rgba(255, 248, 220, 0.50) !important;
  mix-blend-mode: normal !important;
}
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] [data-lexical-editor="true"],
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] [data-lexical-editor="true"] * {
  font-family: "LXGW WenKai Medium", "LXGW WenKai", "\u971e\u9e5c\u6587\u6977", "Kaiti SC", "STKaiti", "KaiTi", serif !important;
  font-weight: 600 !important;
  -webkit-text-stroke: 0.28px #1a0b03;
  letter-spacing: 0.02em;
}
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] :not([data-palace-send="1"]) > span,
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] :not([data-palace-send="1"]) > div {
  opacity: 1 !important;
}
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] svg:not([data-palace-send="1"] svg) {
  color: #46230a !important;
  stroke: currentColor;
}
/* Also keep SVG ring/donut meters dark & legible against yellow silk */
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] .opacity-50,
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] .opacity-60 {
  opacity: 0.85 !important;
}

/* v1.0 FIX #2: Vermilion imperial stamp send button + crisp bright gold icon inside! */
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] [data-palace-send="1"] {
  background: linear-gradient(180deg, #c23528, #831a13) !important;
  border: 1.5px solid #fae09b !important;
  border-radius: 5px !important;
  box-shadow: 0 2px 8px rgba(90, 18, 12, 0.45) !important;
  color: #fae6b8 !important;
}
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] [data-palace-send="1"] *,
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] [data-palace-send="1"] svg {
  color: #fae6b8 !important;
  stroke: #fae6b8 !important;
}
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] [data-palace-send="1"] svg {
  filter: brightness(0) invert(0.92) sepia(0.32) saturate(1.4) hue-rotate(-8deg) !important;
}

/* DARK edict writing surface (right-click toggle) */
html[data-agy-palace="on"][data-agy-edict="dark"] .surface-composer-card[data-chat-mention-drop-target] {
  padding: 13px 20px 12px 20px !important;
  background:
    url("${HUIWEN_GOLD_SVG}") repeat-x top 2px left 0,
    url("${HUIWEN_GOLD_SVG}") repeat-x bottom 2px left 0,
    linear-gradient(180deg, #3f181c 0%, #2b1014 50%, #3a1519 100%) !important;
  border-top: 2px solid #f0c45e !important;
  border-bottom: 2px solid #f0c45e !important;
  box-shadow: inset 0 0 26px rgba(240, 196, 94, 0.14), 0 12px 34px rgba(0, 0, 0, 0.55) !important;
}

/* =====================================================================
 * 5. Floating Imperial Seal Chop (bottom-right, zero top-bar collision!)
 * ===================================================================== */
#${SEAL_ID} {
  position: fixed;
  bottom: 18px;
  right: 34px;
  width: 30px;
  height: 30px;
  z-index: 2147483647;
  -webkit-app-region: no-drag !important;
  app-region: no-drag !important;
  pointer-events: auto !important;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 5px;
  border: 1.5px solid #f5d27a;
  background: linear-gradient(180deg, #c2362a, #7d1a14);
  color: #fae8be;
  font-family: var(--palace-display-font);
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 3px 14px rgba(0, 0, 0, 0.58), inset 0 0 0 1px rgba(250, 224, 155, 0.25);
  user-select: none;
  transition: transform 0.15s ease, filter 0.15s ease, opacity 0.15s ease;
}
#${SEAL_ID}:hover { filter: brightness(1.14); transform: translateY(-2px); }
`;

  const styleEl = document.createElement('style');
  styleEl.id = STYLE_ID;
  styleEl.textContent = CSS;
  document.head.appendChild(styleEl);

  const topBeam = document.createElement('div');
  topBeam.id = TOP_ID;
  document.body.appendChild(topBeam);

  const leftPillar = document.createElement('div');
  leftPillar.id = LEFT_PILLAR_ID;
  document.body.appendChild(leftPillar);

  const rightPillar = document.createElement('div');
  rightPillar.id = RIGHT_PILLAR_ID;
  document.body.appendChild(rightPillar);

  const origText = new WeakMap();
  const origPH = new WeakMap();

  function applyLocalization(active) {
    if (!document.body) return;
    const w = document.createTreeWalker(document.body, 4);
    let nd;
    while ((nd = w.nextNode())) {
      const pe = nd.parentElement;
      if (!pe || pe.closest('pre, code, [data-lexical-editor="true"]')) continue;
      // Avoid rewriting main conversation messages
      const raw = nd.nodeValue || '';
      const t = raw.trim();
      if (!t || t.length > 60) continue;

      if (active) {
        if (ZH_MAP.has(t)) {
          if (!origText.has(nd)) origText.set(nd, raw);
          nd.nodeValue = raw.replace(t, ZH_MAP.get(t));
        } else if (/^Ask anything, @ to mention/i.test(t)) {
          if (!origText.has(nd)) origText.set(nd, raw);
          nd.nodeValue = PLACEHOLDER_ZH;
        }
      } else if (origText.has(nd)) {
        nd.nodeValue = origText.get(nd);
        origText.delete(nd);
      }
    }

    document.querySelectorAll('input[placeholder]').forEach((inp) => {
      if (active) {
        if (/^Search or enter a URL$/i.test(inp.placeholder)) {
          if (!origPH.has(inp)) origPH.set(inp, inp.placeholder);
          inp.placeholder = SEARCH_ZH;
        }
      } else if (origPH.has(inp)) {
        inp.placeholder = origPH.get(inp);
        origPH.delete(inp);
      }
    });
  }

  function mountEdictParts() {
    const card = document.querySelector('.surface-composer-card[data-chat-mention-drop-target]');
    if (!card) return false;

    if (!card.querySelector('.agy-palace-roller')) {
      const rL = document.createElement('div');
      rL.className = 'agy-palace-edict-part agy-palace-roller left';
      const rR = document.createElement('div');
      rR.className = 'agy-palace-edict-part agy-palace-roller right';

      const wmSeals = document.createElement('div');
      wmSeals.className = 'agy-palace-edict-part agy-palace-watermark seals';
      wmSeals.innerHTML = DOUBLE_SEALS_SVG;

      const wmTitle = document.createElement('div');
      wmTitle.className = 'agy-palace-edict-part agy-palace-watermark title';
      wmTitle.innerHTML = '<span>\u8056</span><span>\u65e8</span>';

      card.appendChild(rL);
      card.appendChild(rR);
      card.appendChild(wmSeals);
      card.appendChild(wmTitle);
    }

    // Tag send / voice-submit button reliably (rightmost circular/primary button in card)
    card.querySelectorAll('[data-palace-send]').forEach((b) => b.removeAttribute('data-palace-send'));
    const sendBtn =
      card.querySelector('button[type="submit"], button[aria-label*="Send"], button.bg-primary') ||
      [...card.querySelectorAll('button')].filter((b) => {
        const r = b.getBoundingClientRect();
        return r.width >= 24 && r.width <= 44 && r.height >= 24 && r.height <= 44;
      }).sort((a, b) => b.getBoundingClientRect().right - a.getBoundingClientRect().right)[0];
    if (sendBtn) sendBtn.setAttribute('data-palace-send', '1');
    return true;
  }

  function tagRegions() {
    document.querySelectorAll('[data-palace-sidebar],[data-palace-right],[data-palace-active-row]').forEach((el) => {
      el.removeAttribute('data-palace-sidebar');
      el.removeAttribute('data-palace-right');
      el.removeAttribute('data-palace-active-row');
    });
    const w = document.createTreeWalker(document.body, 4);
    let nd, anchor = null, rightAnchor = null;
    while ((nd = w.nextNode())) {
      const t = (nd.nodeValue || '').trim();
      const pe = nd.parentElement;
      if (!pe || pe.closest('pre,code')) continue;
      if (!anchor && /^(New Conversation|New chat|\u65b0\u5f00\u65e9\u671d|\u65b0\u5efa\u4f1a\u8bdd|\u65b0\u5efa\u5bf9\u8bdd)$/i.test(t)) {
        anchor = pe;
      }
      if (!rightAnchor && /^(Subagents|\u90e8\u81e3)$/i.test(t) && pe.getBoundingClientRect().x > window.innerWidth * 0.65) {
        rightAnchor = pe;
      }
    }
    let leftSb = null;
    if (anchor) {
      let cur = anchor;
      for (let i = 0; i < 10 && cur && cur !== document.body; i++) {
        const r = cur.getBoundingClientRect();
        if (r.x <= 4 && r.width >= 180 && r.width <= 380 && r.height >= window.innerHeight * 0.7) {
          leftSb = cur;
          break;
        }
        cur = cur.parentElement;
      }
    }
    if (leftSb) {
      leftSb.setAttribute('data-palace-sidebar', '1');
      const titleHead = (document.title.split(' - ')[0] || '').trim().slice(0, 14);
      if (titleHead) {
        const rw = document.createTreeWalker(leftSb, 4);
        let rn;
        while ((rn = rw.nextNode())) {
          const rt = (rn.nodeValue || '').trim();
          if (rt && rt.startsWith(titleHead.slice(0, 10))) {
            let p = rn.parentElement;
            for (let j = 0; j < 5 && p && p !== leftSb; j++) {
              const pr = p.getBoundingClientRect();
              if (pr.height >= 26 && pr.height <= 46 && pr.width >= 160) {
                p.setAttribute('data-palace-active-row', '1');
                break;
              }
              p = p.parentElement;
            }
            break;
          }
        }
      }
    }
    let rightSb = null;
    if (rightAnchor) {
      let cur = rightAnchor;
      for (let i = 0; i < 10 && cur && cur !== document.body; i++) {
        const r = cur.getBoundingClientRect();
        if (r.x >= window.innerWidth * 0.62 && r.width >= 200 && r.width <= 460 && r.height >= window.innerHeight * 0.65) {
          rightSb = cur;
          break;
        }
        cur = cur.parentElement;
      }
    }
    if (rightSb) rightSb.setAttribute('data-palace-right', '1');
    mountEdictParts();
    return { leftSb, rightSb };
  }

  let syncTimer = 0;
  const obs = new MutationObserver(() => {
    if (document.documentElement.getAttribute('data-agy-palace') !== 'on') return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      mountEdictParts();
      if (document.documentElement.getAttribute('data-agy-lang') === 'zh') {
        applyLocalization(true);
      }
    }, 120);
  });
  obs.observe(document.body, { childList: true, subtree: true });

  const seal = document.createElement('button');
  seal.id = SEAL_ID;
  seal.type = 'button';
  seal.title = 'Left-click: toggle Palace + Chinese UI | Right-click: Yellow / Dark Edict';
  const syncSeal = () => {
    const on = document.documentElement.getAttribute('data-agy-palace') === 'on';
    seal.textContent = on ? '\u5fa1' : '\u7d20';
    seal.style.opacity = on ? '0.96' : '0.68';
  };
  seal.addEventListener('click', (e) => {
    e.stopPropagation();
    window.__PALACE__.toggle();
  });
  seal.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const cur = document.documentElement.getAttribute('data-agy-edict') || 'yellow';
    window.__PALACE__.edict(cur === 'yellow' ? 'dark' : 'yellow');
  });
  document.body.appendChild(seal);

  window.__PALACE__ = {
    on(opts = {}) {
      document.documentElement.setAttribute('data-agy-palace', 'on');
      if (opts.edict) document.documentElement.setAttribute('data-agy-edict', opts.edict);
      else if (!document.documentElement.getAttribute('data-agy-edict')) document.documentElement.setAttribute('data-agy-edict', 'yellow');
      if (opts.font) document.documentElement.setAttribute('data-agy-font', opts.font);
      else if (!document.documentElement.getAttribute('data-agy-font')) document.documentElement.setAttribute('data-agy-font', 'hei');
      const lang = opts.lang || document.documentElement.getAttribute('data-agy-lang') || 'zh';
      document.documentElement.setAttribute('data-agy-lang', lang);
      applyLocalization(lang === 'zh');
      const { leftSb, rightSb } = tagRegions();
      syncSeal();
      console.log('[PALACE v1.0] ON | edict=' + document.documentElement.getAttribute('data-agy-edict') + ' font=' + document.documentElement.getAttribute('data-agy-font') + ' lang=' + lang + ' | left=' + Boolean(leftSb) + ' right=' + Boolean(rightSb));
    },
    off() {
      document.documentElement.setAttribute('data-agy-palace', 'off');
      applyLocalization(false);
      syncSeal();
      console.log('[PALACE v1.0] OFF (stock UI restored)');
    },
    toggle() {
      if (document.documentElement.getAttribute('data-agy-palace') === 'on') this.off();
      else this.on();
    },
    edict(mode) {
      document.documentElement.setAttribute('data-agy-edict', mode === 'dark' ? 'dark' : 'yellow');
      mountEdictParts();
    },
    font(mode) {
      const m = ['hei', 'song', 'kai'].includes(mode) ? mode : 'hei';
      document.documentElement.setAttribute('data-agy-font', m);
      console.log('[PALACE v1.0] font =', m);
    },
    lang(mode) {
      const m = mode === 'orig' ? 'orig' : 'zh';
      document.documentElement.setAttribute('data-agy-lang', m);
      applyLocalization(m === 'zh');
      console.log('[PALACE v1.0] lang =', m);
    },
    refresh() {
      return tagRegions();
    },
  };

  window.__PALACE__.on({ edict: 'yellow', font: 'kai', lang: 'zh' });
})();
