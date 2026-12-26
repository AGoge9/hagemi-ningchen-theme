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
  function isSwarmDoc(d) {
    if (!d) return false;
    return Boolean(
      d.getElementById('hive') ||
      d.getElementById('tab-graph') ||
      d.getElementById('swarm-title') ||
      (d.title === 'Swarm' && d.getElementById('board'))
    );
  }
  const IS_SWARM_UI = isSwarmDoc(document);

  function initSwarmPalace(doc, win) {
    doc = doc || document;
    win = win || window;
    const SWARM_STYLE_ID = 'agy-palace-swarm-style';
    const prev = doc.getElementById(SWARM_STYLE_ID);
    if (prev) prev.remove();

    const SWARM_SPRITES = {
    emperor: '',
    han: '',
    tang: '',
    song: '',
    ming: '',
    qing: ''
    };
    const DYNASTY_POOL = ['han', 'tang', 'song', 'ming', 'qing'];
    const SWARM_IMGS = {};
    let swarmReadyCount = 0;

    function pickDynasty(name) {
      const s = String(name || '').trim();
      const lower = s.toLowerCase();
      const lead = ((win.SwarmHive && win.SwarmHive.leadName) || 'coordinator').toLowerCase();
      if (!s || lower === 'coordinator' || lower === lead) return 'emperor';
      if (/verif|audit|review|check|guard|sec|lint|test/.test(lower)) return 'ming';
      if (/monitor|watch|timer|sched/.test(lower)) return 'qing';
      let h = 7;
      for (let i = 0; i < s.length; i++) h = ((h * 31) + s.charCodeAt(i)) >>> 0;
      return DYNASTY_POOL[h % DYNASTY_POOL.length];
    }

    function drawStar(ctx, cx, cy, r, col) {
      ctx.fillStyle = col;
      ctx.fillRect(cx - r, cy, r * 2 + 1, 1);
      ctx.fillRect(cx, cy - r, 1, r * 2 + 1);
      if (r >= 3) {
        ctx.fillRect(cx - 1, cy - 1, 3, 3);
      }
    }

    function drawPixelZ(ctx, x, y, col) {
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 5, 1);
      ctx.fillRect(x + 3, y + 1, 1, 1);
      ctx.fillRect(x + 2, y + 2, 1, 1);
      ctx.fillRect(x + 1, y + 3, 1, 1);
      ctx.fillRect(x, y + 4, 5, 1);
    }

    function drawHagemiFrame(cv, dynasty, st, frame) {
      const S = 96;
      if (cv.width !== S) cv.width = S;
      if (cv.height !== S) cv.height = S;
      const ctx = cv.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, S, S);
      const img = SWARM_IMGS[dynasty];
      if (!img || !img.complete || !img.naturalWidth) return false;

      const s = String(st || 'working').toLowerCase();
      const isWorking = s === 'working' || s === 'needs_you';
      const isWaiting = s === 'waiting_on';
      const isResting = s === 'parked' || s === 'landed';

      ctx.save();
      if (isResting) ctx.globalAlpha = 0.88;
      const dy = (isWorking && frame === 1) ? -3 : (isWaiting && frame === 1) ? -1 : 0;
      ctx.drawImage(img, 0, dy, S, S);
      ctx.restore();

      if (isWorking) {
        if (frame === 1) {
          drawStar(ctx, 13, 14, 3, '#fae09b');
          drawStar(ctx, 83, 20, 2, '#f0c45e');
        } else {
          drawStar(ctx, 16, 20, 2, '#f0c45e');
          drawStar(ctx, 81, 12, 3, '#fae09b');
        }
      } else if (isWaiting) {
        ctx.fillStyle = frame === 1 ? '#f5be66' : '#c9973e';
        ctx.fillRect(76, 12 - frame * 2, 6, 6);
        ctx.fillStyle = '#fae8b4';
        ctx.fillRect(78, 14 - frame * 2, 2, 2);
      } else if (isResting) {
        const shift = frame === 1 ? -3 : 0;
        drawPixelZ(ctx, 73, 12 + shift, '#e6d4b5');
        drawPixelZ(ctx, 82, 5 + shift, '#b8a088');
      }
      return true;
    }

    function paintHagemiSprites() {
      doc.querySelectorAll('.beewrap').forEach((w) => {
        const bee = w.dataset.bee || (w.closest('[data-n]') && w.closest('[data-n]').dataset.n) || '';
        const st = w.dataset.state || (w.closest('.beebox') && w.closest('.beebox').dataset.state) || 'working';
        const d = pickDynasty(bee);
        const key = d + '|' + st + '|' + (SWARM_IMGS[d] && SWARM_IMGS[d].complete ? '1' : '0');
        if (w.dataset.hagemiKey === key) return;
        const canvases = w.querySelectorAll('canvas');
        if (canvases.length < 2) return;
        const ok0 = drawHagemiFrame(canvases[0], d, st, 0);
        const ok1 = drawHagemiFrame(canvases[1], d, st, 1);
        if (ok0 && ok1) w.dataset.hagemiKey = key;
      });

      doc.querySelectorAll('.hv-row img, .msg-av.bee img, .o2-onb-i img, img[data-hagemi-name]').forEach((img) => {
        if (img.dataset.hagemiPatched === '1') return;
        let name = img.dataset.hagemiName || '';
        if (!name) {
          const row = img.closest('[data-n]');
          if (row) name = row.dataset.n || '';
        }
        if (!name) {
          const rowText = img.closest('.msg, .post, .o2-mrow, .o2-onb-i, li');
          if (rowText) {
            const authorEl = rowText.querySelector('.author, .msg-author, b');
            if (authorEl) name = (authorEl.textContent || '').replace(/^@/, '').trim();
          }
        }
        if (!name && img.closest('.coord, .o2-mcoord')) name = 'coordinator';
        const d = pickDynasty(name);
        if (SWARM_SPRITES[d] && img.src !== SWARM_SPRITES[d]) {
          img.src = SWARM_SPRITES[d];
          img.dataset.hagemiPatched = '1';
        }
      });
    }

    function patchSwarmHiveApi() {
      const sh = win.SwarmHive;
      if (!sh || sh.__hagemiPatched) return;
      sh.__hagemiPatched = true;
      sh.beeSrc = function(name) {
        return SWARM_SPRITES[pickDynasty(name)];
      };
      sh.avatarHtml = function(name) {
        const lead = sh.leadName || 'coordinator';
        const n = (name === lead) ? 'coordinator' : String(name || '?');
        const src = SWARM_SPRITES[pickDynasty(n)];
        return '<span class="msg-av bee hagemi-av" aria-hidden="true"><img src="' + src + '" alt="" width="24" height="24" data-hagemi-patched="1"></span>';
      };
    }

    const SWARM_CSS = `
      :root,
      :root[data-theme="dark"] {
        --sw-bg: #190b0f;
        --sw-card: #271116;
        --sw-secondary: #38181f;
        --sw-muted: #210e13;
        --sw-fg: #f0e6d4;
        --sw-fg-2: #e2d4bc;
        --sw-fg-muted: #c8b49e;
        --sw-fg-faint: #947e6c;
        --sw-border: rgba(230, 188, 100, 0.24);
        --sw-card-border: rgba(230, 188, 100, 0.34);
        --sw-primary: #e6bc64;
        --sw-primary-fg: #1d0d0a;
        --sw-success: #7ed6aa;
        --sw-warning: #f0c45e;
        --sw-error: #e87266;
        --sw-hover: rgba(240, 196, 94, 0.10);
        --sw-press: rgba(240, 196, 94, 0.18);
        --sw-ring: rgba(240, 196, 94, 0.65);
        --sw-line: rgba(230, 188, 100, 0.20);
        --sw-fill: rgba(230, 188, 100, 0.12);
        --sw-field: rgba(24, 10, 14, 0.72);
        --sw-font: "LXGW WenKai", "\u971e\u9e5c\u6587\u6977", "Kaiti SC", "STKaiti", "KaiTi", serif;
        --palace-bold-font: "LXGW WenKai Medium", "LXGW WenKai", "\u971e\u9e5c\u6587\u6977", serif;
      }
      html, body {
        background: #190b0f !important;
        color: #f0e6d4 !important;
        font-family: var(--sw-font) !important;
        font-synthesis-weight: none;
        -webkit-text-stroke: 0;
      }
      body :is(h1, h2, h3, h4, b, strong, .swarm-title, .hv-t, .tab.active):not(pre):not(code):not(pre *):not(code *) {
        font-family: var(--palace-bold-font) !important;
        font-weight: 400 !important;
        font-synthesis-weight: none;
      }
      .pane .o2 {
        --o2-card: #271116;
        --o2-border: rgba(230, 188, 100, 0.34);
        --o2-fg: #f0e6d4;
        --o2-fg2: #e2d4bc;
        --o2-muted: #c8b49e;
        --o2-secondary: #38181f;
        --o2-hover: rgba(240, 196, 94, 0.10);
        --o2-warn: #f0c45e;
        --o2-ok: #7ed6aa;
        --o2-bad: #e87266;
        --o2-info: #e6bc64;
        --o2-faint: #947e6c;
      }
      .header {
        background: linear-gradient(180deg, #2a1116 0%, #1d0c10 100%) !important;
        border-bottom: 1px solid rgba(230, 188, 100, 0.32) !important;
      }
      .tabs .tab.active {
        color: #f6dc9b !important;
        border-bottom-color: #e6bc64 !important;
      }
      .pane .hv-cell {
        fill: #271116 !important;
        stroke: rgba(230, 188, 100, 0.42) !important;
      }
      .pane .hv-cell.hub {
        fill: #34161c !important;
        stroke: #e6bc64 !important;
        stroke-width: 1.6 !important;
      }
      .pane .hv-cell.full {
        fill: color-mix(in srgb, #7ed6aa 12%, #271116) !important;
        stroke: rgba(126, 214, 170, 0.56) !important;
      }
      .pane .hv-cell.sel {
        fill: #3d1920 !important;
      }
      .pane .hv-prog {
        stroke: #7ed6aa !important;
      }
      .pane .hv-t {
        fill: #f5ebd9 !important;
        font-family: var(--palace-bold-font) !important;
        font-weight: 400 !important;
        letter-spacing: 0.04em;
      }
      .pane .hv-n {
        fill: #c8b49e !important;
      }
      .pane .hv-ln.beam {
        stroke: #e6bc64 !important;
        opacity: 0.65 !important;
      }
      .pane .hv-bd {
        fill: #f6dc9b !important;
      }
      .pane .hv-ln.wait,
      .pane .hv-ah {
        stroke: #f0c45e !important;
        fill: #f0c45e !important;
      }
      .pane .hv-key i:not(.hv-kd):not(.hv-kw):not(.hv-sw) {
        border-top-color: #e6bc64 !important;
      }
      .pane .hv-key i.hv-kd {
        border-top-color: #7ed6aa !important;
      }
      /* Square standing Hagemi sprite boxes (never squished!) */
      .pane .beebox { width: 96px; height: 96px; }
      .pane .hv-bee .beebox { width: 54px; height: 54px; }
      .pane .hv-bee.sz-q .beebox { width: 74px; height: 74px; }
      .pane .hv-bee.sz-xs .beebox { width: 26px; height: 26px; }
      .pane .o2-tile .beebox,
      .pane .o2-mav.bee .beebox { width: 46px; height: 46px; }
      .pane .o2-tile.lg .beebox { width: 68px; height: 68px; }
      .pane .o2-wchip.bee .beebox,
      .pane .o2-swarm .o2-sb .beebox { width: 24px; height: 24px; }
      .pane .hv-bee .gsh,
      .pane .beebox .gsh { display: none !important; }
      .pane .hv-bee.wait .beewrap { rotate: -5deg; }
      .pane .hv-nm {
        color: #dfd0b8 !important;
        max-width: 78px !important;
        font-size: 10.5px !important;
      }
      .pane .beewrap canvas {
        image-rendering: pixelated;
        image-rendering: crisp-edges;
      }
      .pane .beebox[data-state="working"] .beewrap canvas:nth-child(1),
      .pane .beebox[data-state="needs_you"] .beewrap canvas:nth-child(1) {
        animation: flap-hide 0.55s steps(1, end) infinite !important;
      }
      .pane .beebox[data-state="working"] .beewrap canvas:nth-child(2),
      .pane .beebox[data-state="needs_you"] .beewrap canvas:nth-child(2) {
        animation: flap 0.55s steps(1, end) infinite !important;
      }
      .pane .beebox[data-state="waiting_on"] .beewrap canvas:nth-child(1) {
        animation: flap-hide 1.2s steps(1, end) infinite !important;
      }
      .pane .beebox[data-state="waiting_on"] .beewrap canvas:nth-child(2) {
        animation: flap 1.2s steps(1, end) infinite !important;
      }
      .pane .beebox[data-state="parked"] .beewrap canvas:nth-child(1),
      .pane .beebox[data-state="landed"] .beewrap canvas:nth-child(1) {
        animation: flap-hide 1.8s steps(1, end) infinite !important;
      }
      .pane .beebox[data-state="parked"] .beewrap canvas:nth-child(2),
      .pane .beebox[data-state="landed"] .beewrap canvas:nth-child(2) {
        animation: flap 1.8s steps(1, end) infinite !important;
      }
      .pane .hv-row img {
        width: 44px !important;
        height: 44px !important;
        object-fit: contain !important;
      }
      .pane .msg-av.bee img,
      .pane .o2-onb-i img {
        width: 24px !important;
        height: 24px !important;
        object-fit: contain !important;
      }
      .pane .o2-mav.bee,
      .pane .msg-av.bee,
      .pane .o2-onb-i {
        background: rgba(54, 22, 28, 0.85) !important;
        border: 1px solid rgba(230, 188, 100, 0.36) !important;
        border-radius: 8px !important;
      }
      .pill-btn.on {
        background: rgba(126, 214, 170, 0.14) !important;
        border-color: rgba(126, 214, 170, 0.45) !important;
        color: #9be4bf !important;
      }
      .segmented {
        background: #220e13 !important;
        border: 1px solid rgba(230, 188, 100, 0.28) !important;
      }
      .segmented button.on {
        background: #3d1920 !important;
        color: #f6dc9b !important;
      }
      .o2-card, .hv-card, .card, .msg {
        background: #241015 !important;
        border-color: rgba(230, 188, 100, 0.26) !important;
      }
      @media (prefers-reduced-motion: reduce) {
        .pane .beewrap canvas { animation: none !important; }
      }
    `;

    const stEl = doc.createElement('style');
    stEl.id = SWARM_STYLE_ID;
    stEl.textContent = SWARM_CSS;
    doc.head.appendChild(stEl);

    const SWARM_ZH_MAP = new Map([
      ['Overview', '\u671d\u5802\u603b\u89c8'],
      ['Board', '\u594f\u6298\u677f'],
      ['Members', '\u90e8\u81e3'],
      ['Graph', '\u671d\u5802\u8702\u5de2'],
      ['Raw', '\u539f\u5377'],
      ['Working', '\u529e\u5dee\u4e2d'],
      ['Coordinator', '\u965b\u4e0b\u00b7\u4e3b\u653f'],
      ['Done', '\u5df2\u7ae3'],
      ['Resting', '\u5019\u65e8\u4f11\u6c90'],
      ['Blocked', '\u53d7\u963b'],
      ['Waiting', '\u5019\u65e8'],
      ['Idle', '\u5019\u65e8\u4e2d'],
      ['Live', '\u5b9e\u65f6'],
      ['Hive', '\u671d\u5802\u9635'],
      ['Mentions', '\u4f20\u65e8\u7f51'],
      ['Even pacing', '\u5300\u901f\u56de\u653e'],
      ['Tasks done', '\u5df2\u7ae3\u5dee\u4e8b'],
      ['Message just sent', '\u65b0\u53d1\u594f\u65e8'],
      ['Waiting on', '\u5019\u590d\u4e2d'],
      ['Follow', '\u968f\u65b0\u6eda\u52a8'],
      ['Latest', '\u6700\u65b0\u594f\u6298'],
      ['Running', '\u529e\u5dee\u4e2d'],
      ['Planned', '\u5f85\u529e\u5dee\u4e8b'],
      ['From anyone', '\u4e0d\u9650\u5448\u594f\u8005'],
      ['To anyone', '\u4e0d\u9650\u53d7\u65e8\u8005'],
      ['All channels', '\u5168\u90e8\u594f\u53f0'],
      ['Filters', '\u7b5b\u9009'],
      ['Close', '\u5173\u95ed'],
    ]);

    function translateSwarmText() {
      if (!doc.body) return;
      const w = doc.createTreeWalker(doc.body, 4);
      let nd;
      while ((nd = w.nextNode())) {
        const pe = nd.parentElement;
        if (!pe || pe.closest('pre, code, .hv-nm, .msg-body, .post-body, .o2-mnow, .o2-tt')) continue;
        const raw = nd.nodeValue || '';
        const t = raw.trim();
        if (!t || t.length > 48) continue;
        let next = null;
        if (SWARM_ZH_MAP.has(t)) next = SWARM_ZH_MAP.get(t);
        else if (/^(\d+)\s+of\s+(\d+)\s+done$/i.test(t)) next = t.replace(/^(\d+)\s+of\s+(\d+)\s+done$/i, '\u5df2\u7ae3 $1 / $2');
        else if (/^(\d+)\s+posts?$/i.test(t)) next = t.replace(/^(\d+)\s+posts?$/i, '$1 \u4efd\u594f\u6298');
        else if (/^over\s+(.+)$/i.test(t)) next = t.replace(/^over\s+(.+)$/i, '\u5386\u65f6 $1');
        if (next && next !== t) nd.nodeValue = raw.replace(t, next);
      }
      doc.querySelectorAll('input[placeholder="Search"]').forEach((inp) => {
        inp.placeholder = '\u68c0\u7d22\u594f\u6298';
      });
      doc.querySelectorAll('option').forEach((opt) => {
        const t = (opt.textContent || '').trim();
        if (SWARM_ZH_MAP.has(t)) opt.textContent = SWARM_ZH_MAP.get(t);
      });
    }

    function syncSwarmAll() {
      patchSwarmHiveApi();
      paintHagemiSprites();
      translateSwarmText();
    }

    Object.keys(SWARM_SPRITES).forEach((k) => {
      const im = new win.Image();
      im.onload = () => {
        swarmReadyCount += 1;
        if (swarmReadyCount >= 1) paintHagemiSprites();
      };
      im.src = SWARM_SPRITES[k];
      SWARM_IMGS[k] = im;
    });

    syncSwarmAll();
    let swarmTimer = 0;
    const swarmObs = new win.MutationObserver(() => {
      clearTimeout(swarmTimer);
      swarmTimer = setTimeout(syncSwarmAll, 60);
    });
    swarmObs.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-state', 'data-bee', 'data-art'] });

    win.__PALACE_SWARM__ = {
      sprites: SWARM_SPRITES,
      pickDynasty,
      refresh: syncSwarmAll,
    };
    console.log('[PALACE SWARM] ON | 6 dynasty Hagemis active');
  }

  function hookSwarmIframes() {
    document.querySelectorAll('iframe').forEach((ifr) => {
      if (!ifr.dataset.palaceFrameHooked) {
        ifr.dataset.palaceFrameHooked = '1';
        ifr.addEventListener('load', () => {
          setTimeout(hookSwarmIframes, 80);
          setTimeout(hookSwarmIframes, 350);
        });
      }
      try {
        const d = ifr.contentDocument;
        const w = ifr.contentWindow;
        if (d && w && !w.__PALACE_SWARM__ && isSwarmDoc(d)) {
          initSwarmPalace(d, w);
        }
      } catch (_e) {}
    });
  }

  if (window.top !== window) {
    if (IS_SWARM_UI && !window.__PALACE_SWARM__) {
      initSwarmPalace(document, window);
    }
    return;
  }
  if (IS_SWARM_UI) {
    if (!window.__PALACE_SWARM__) initSwarmPalace(document, window);
    return;
  }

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
    ['New Conversation', '\u65b0\u5f00\u65e9\u671d'],          // 
    ['New chat', '\u65b0\u5f00\u65e9\u671d'],                  // 
    ['Automations', '\u94a6\u5929\u76d1'],                     // 
    ['Plugins', '\u767e\u5de5\u53f8'],                         // 
    ['Context Summary', '\u594f\u6298\u6c47\u603b'],           // 
    ['Pinned', '\u5fa1\u6279\u7f6e\u9876'],                    // 
    ['Idle', '\u5019\u65e8\u4e2d'],                            // 
    ['Running', '\u529e\u5dee\u4e2d'],                         // 
    ['Ready', '\u5019\u65e8'],                                 // 
    ['Working', '\u529e\u7406\u4e2d'],                         // 
    ['Thinking', '\u63a8\u6f14\u4e2d'],                        // 
    ['Recent', '\u8fd1\u594f'],                                // 
    ['Projects', '\u7586\u57df'],                              // 
    ['Settings', '\u5185\u5e9c'],                              // 
    ['Review', '\u6279\u9605'],                                // 
    ['Open File', '\u5c55\u9605\u5377\u5b97'],                 // 
    ['Terminal', '\u519b\u673a\u5904\u7ec8\u7aef'],            // 
    ['Browser', '\u5fa1\u89c8\u6d4f\u89c8\u5668'],             // 
    ['Side Question', '\u5bc6\u594f'],                         // 
    ['Subagents', '\u90e8\u81e3'],                             // 
    ['Background Tasks', '\u5019\u547d\u5dee\u4e8b'],          // 
    ['See all', '\u6089\u6570\u5fa1\u89c8'],                   // 
    ['Open IDE', '\u5f00\u5e9c\u6cbb\u4e8b'],                  // 
    ['This Computer', '\u5fa1\u524d\u672c\u673a'],             // 
    ['No Project', '\u672a\u5b9a\u7586\u57df'],                // 
    ['Auto', '\u81ea\u884c\u88c1\u593a'],                      // 
    ['Turbo', '\u6781\u901f'],                                 // 
    ['Fast', '\u75be\u884c'],                                  // 
    ['Normal', '\u5e38\u89c4'],                                // 
    ['Strict', '\u4e25\u683c'],                                // 
    ['Default', '\u9ed8\u8ba4'],                               // 
    ['now', '\u65b9\u624d'],                                   // 
    ['Today', '\u4eca\u65e5'],                                 // 
    ['High', '\u9ad8'],                                        // 
    ['Medium', '\u4e2d'],                                      // 
    ['Low', '\u4f4e'],                                         // 
    ['Extra', '\u6781'],                                       // 
    ['Cancel', '\u6682\u6b62'],                                // 
    ['Stop', '\u6682\u6b62'],                                  // 
    ['Send', '\u964d\u65e8'],                                  // 
    ['Copy', '\u8a8a\u5f55'],                                  // 
    ['Edit', '\u4fee\u6539'],                                  // 
    ['Delete', '\u5220\u9664'],                                // 
    ['Close', '\u5173\u95ed'],                                 // 
    ['Open', '\u5f00\u542f'],                                  // 
    ['Save', '\u5b58\u6863'],                                  // 
    ['Search', '\u68c0\u7d22'],                                // 
    ['Installed', '\u5df2\u88c5'],                             // 
    ['Marketplace', '\u767e\u5de5\u5e02\u96c6'],               // 
    ['Artifacts', '\u594f\u7ae0'],                             // 
    ['Files Changed', '\u5377\u5b97\u53d8\u52a8'],             // 
    ['Tasks', '\u5dee\u4e8b'],                                 // 
    ['New Tab', '\u65b0\u5377'],                               // 
    ['Hide', '\u6536\u8d77'],                                  // 
    ['Show', '\u5c55\u5f00'],                                  // 
    // Model names & thinking tiers (per user preference:    /  /  / )
    ['Gemini Helium', '\u6c26\u57fa\u7c73'],                   // 
    ['Gemini Neon', '\u6c16\u57fa\u7c73'],                     // 
    ['Gemini Carbon', '\u78b3\u57fa\u7c73'],                   // 
    ['Gemini Hydrogen', '\u6c22\u57fa\u7c73'],                 // 
    ['Gemini', '\u54c8\u57fa\u7c73'],                          // 
    ['5 hours', '5\u5c0f\u65f6'],                              // 5
    ['weekly', '\u672c\u5468'],                                // 
    ['Orchestrator', '\u5185\u9601'],                          // 
    ['XHigh', '\u9ad8\u4eba'],                                 // 
    ['xhigh', '\u9ad8\u4eba'],                                 // 
    ['Extra High', '\u9ad8\u4eba'],                            // 
    // Model popover menu
    ['Model', '\u90e8\u81e3\u540d\u5f55'],                     // 
    ['New', '\u65b0\u664b'],                                   // 
    ['Thinking effort', '\u63a8\u6f14\u5fc3\u529b'],           // 
    ['View Usage', '\u67e5\u770b\u989d\u5ea6'],                // 
    ['Higher limits on AI Ultra', '\u5347\u54c1\u53ef\u4eab\u66f4\u9ad8\u989d\u5ea6'], // 
    ['Upgrade to AI Ultra', '\u664b\u5347 Ultra'],             //  Ultra
    ['Model Providers', '\u6a21\u578b\u6765\u6e90'],           // 
    // Additional visible labels caught by DOM scan
    ['Agent said', '\u81e3\u594f\u66f0'],                      // 
    ['You said', '\u5723\u8c15\u66f0'],                        // 
    ['Conversation Log', '\u594f\u5bf9\u5b9e\u5f55'],          // 
    ['just now', '\u65b9\u624d'],                              // 
    // Tooltips / aria-labels
    ['Add Context', '\u6dfb\u9644\u5377\u5b97'],               // 
    ['Application Menu', '\u5bab\u95e8\u603b\u89c8'],          // 
    ['Archive conversation', '\u5f52\u6863\u6b64\u594f'],      // 
    ['At mention code block', '\u5f15\u7528\u6b64\u6bb5\u4ee3\u7801'], // 
    ['Bad response', '\u6b20\u59a5'],                          // 
    ['Good response', '\u751a\u5584'],                         // 
    ['Copy code', '\u8a8a\u5f55\u4ee3\u7801'],                 // 
    ['Context details', '\u594f\u6298\u8be6\u60c5'],           // 
    ['Create New Project', '\u5f00\u8f9f\u65b0\u7586'],        // 
    ['Customize Sidebar', '\u5b9a\u5236\u4fa7\u680f'],         // 
    ['Fork Conversation', '\u5206\u51fa\u65b0\u8bae'],         // 
    ['Go Back', '\u8fd4\u56de'],                               // 
    ['Go Forward', '\u524d\u8fdb'],                            // 
    ['Minimize', '\u6700\u5c0f\u5316'],                        // 
    ['Restore', '\u8fd8\u539f'],                               // 
    ['More actions', '\u66f4\u591a\u64cd\u4f5c'],              // 
    ['More options', '\u66f4\u591a\u9009\u9879'],              // 
    ['Open context sidebar', '\u5c55\u5f00\u594f\u6298\u680f'], // 
    ['Pin conversation', '\u5fa1\u6279\u7f6e\u9876'],          // 
    ['Unpin conversation', '\u64a4\u9664\u7f6e\u9876'],        // 
    ['Pinned Actions', '\u5e38\u9a7b\u6555\u4ee4'],            // 
    ['Record voice memo', '\u53e3\u8c15\u5f55\u97f3'],         // 
    ['Start Voice mode', '\u542f\u53e3\u8c15\u6a21\u5f0f'],    // 
    ['Search Conversations', '\u68c0\u7d22\u65e7\u594f'],      // 
    ['Toggle Overview Panel', '\u5f00\u5173\u603b\u89c8\u680f'], // 
    ['Toggle Side Panel', '\u5f00\u5173\u4fa7\u680f'],         // 
    ['Toggle Sidebar', '\u5f00\u5173\u5de6\u680f'],            // 
    ['Switch to compact Overview mode', '\u5207\u81f3\u7cbe\u7b80\u603b\u89c8'], // 
    ['Undo to this point', '\u56de\u6eaf\u81f3\u6b64'],        // 
    ['Speed & turn details', '\u901f\u7387\u4e0e\u8f6e\u6b21'], // 
    ['Token usage & cache stats', '\u5b57\u6570\u4e0e\u7f13\u5b58\u7edf\u8ba1'], // 
    ['Current pool quota & consumption pace summary', '\u5f53\u524d\u989d\u5ea6\u4e0e\u6d88\u8017\u901f\u89c8'], // 
    // Native Simplified Chinese keys (unified court register)
    ['\u65b0\u5efa\u5bf9\u8bdd', '\u65b0\u5f00\u65e9\u671d'],
    ['\u81ea\u52a8\u5316', '\u94a6\u5929\u76d1'],
    ['\u63d2\u4ef6', '\u767e\u5de5\u53f8'],
    ['\u7a7a\u95f2', '\u5019\u65e8\u4e2d'],
    ['\u8fd0\u884c\u4e2d', '\u529e\u5dee\u4e2d'],
    ['\u8bbe\u7f6e', '\u5185\u5e9c'],
    ['\u6700\u8fd1', '\u8fd1\u594f'],
    ['\u9879\u76ee', '\u7586\u57df'],
    ['\u7f6e\u9876', '\u5fa1\u6279\u7f6e\u9876'],
    ['\u5df2\u7f6e\u9876', '\u5fa1\u6279\u7f6e\u9876'],
    ['\u5b50\u4ee3\u7406', '\u90e8\u81e3'],
    ['\u5b50\u667a\u80fd\u4f53', '\u90e8\u81e3'],
    ['\u540e\u53f0\u4efb\u52a1', '\u5019\u547d\u5dee\u4e8b'],
    ['\u7ec8\u7aef', '\u519b\u673a\u5904\u7ec8\u7aef'],
    ['\u6d4f\u89c8\u5668', '\u5fa1\u89c8\u6d4f\u89c8\u5668'],
    ['\u53d1\u9001', '\u964d\u65e8'],
    ['\u505c\u6b62', '\u6682\u6b62'],
    ['\u63d0\u4ea4', '\u964d\u65e8'],
    ['\u521a\u521a', '\u65b9\u624d'],
    ['\u5c31\u7eea', '\u5019\u65e8'],
    ['\u601d\u8003\u4e2d', '\u63a8\u6f14\u4e2d'],
    ['\u5de5\u4f5c\u4e2d', '\u529e\u7406\u4e2d'],
  ]);

  function translateModelPhrase(s) {
    return s
      .replace(/\bGemini\s+Helium\b/gi, '\u6c26\u57fa\u7c73')
      .replace(/\bGemini\s+Neon\b/gi, '\u6c16\u57fa\u7c73')
      .replace(/\bGemini\s+Carbon\b/gi, '\u78b3\u57fa\u7c73')
      .replace(/\bGemini\s+Hydrogen\b/gi, '\u6c22\u57fa\u7c73')
      .replace(/\bOrchestrator\b/gi, '\u5185\u9601')
      .replace(/\b(Extra\s+High|XHigh|xhigh|Extra)\b/gi, '\u9ad8\u4eba')
      .replace(/\bHigh\b/g, '\u9ad8')
      .replace(/\bMedium\b/g, '\u4e2d')
      .replace(/\bLow\b/g, '\u4f4e');
  }

  const GREETINGS_ZH = [
    '\u965b\u4e0b\u9a7e\u5230\uff0c\u8bf7\u964d\u65e8\u3002',                // 
    '\u81e3\u54c8\u57fa\u7c73\u7387\u767e\u5b98\u5019\u65e8\u3002',          // 
    '\u65e9\u671d\u5df2\u542f\uff0c\u8bf7\u965b\u4e0b\u5fa1\u89c8\u3002',    // 
  ];
  const PICKED_GREETING_ZH = GREETINGS_ZH[Math.floor(Math.random() * GREETINGS_ZH.length)];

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
  --palace-body-font: "LXGW WenKai", "\u971e\u9e5c\u6587\u6977", "Kaiti SC", "STKaiti", "KaiTi", "FangSong", "STFangsong", serif;
  --palace-bold-font: "LXGW WenKai Medium", "LXGW WenKai", "\u971e\u9e5c\u6587\u6977", "Kaiti SC", "STKaiti", "KaiTi", serif;
  --font-sans: var(--palace-body-font);
  --default-font-family: var(--palace-body-font);
  --ag-host-font-family: var(--palace-body-font);
  --ag-host-font-weight: 400;
}
html[data-agy-palace="on"][data-agy-font="kai"] body,
html[data-agy-palace="on"][data-agy-font="kai"] :is(p, li, a, button, label, input, textarea, [data-lexical-editor="true"], [data-lexical-editor="true"] *):not(pre):not(code):not(kbd):not(samp):not(pre *):not(code *),
html[data-agy-palace="on"][data-agy-font="kai"] span:not(pre *):not(code *) {
  -webkit-text-stroke: 0;
  font-synthesis-weight: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
}
html[data-agy-palace="on"][data-agy-font="kai"] :is(h1, h2, h3, h4, h5, h6, strong, b, .font-semibold, .font-bold):not(pre):not(code):not(pre *):not(code *) {
  font-family: var(--palace-bold-font) !important;
  font-weight: 400 !important;
  font-synthesis-weight: none;
  -webkit-text-stroke: 0;
}
html[data-agy-palace="on"] :is(td, th, code) {
  font-variant-numeric: tabular-nums;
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
/* Quiet dark-lacquer inline code chips (semantic selector, excludes pre > code & composer) */
html[data-agy-palace="on"] :is(p, li, td, th, blockquote, h1, h2, h3, h4):not(.surface-composer-card *) > code {
  background: rgba(22, 9, 13, 0.68) !important;
  border: 1px solid rgba(240, 196, 94, 0.24) !important;
  border-radius: 4px !important;
  padding: 0.08em 0.36em !important;
  color: #edd7a8 !important;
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

/* Inset entire app cleanly inside the twin fixed 24px dragon pillars (never clips text!) */
html[data-agy-palace="on"] body {
  padding-left: 24px !important;
  padding-right: 24px !important;
  box-sizing: border-box !important;
}
html[data-agy-palace="on"] #root,
html[data-agy-palace="on"] #app {
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}
html[data-agy-palace="on"] #root > div {
  max-width: 100% !important;
  box-sizing: border-box !important;
}
html[data-agy-palace="on"] .w-screen {
  width: 100% !important;
  max-width: calc(100vw - 48px) !important;
  box-sizing: border-box !important;
}

/* Expanded left sidebar styling (padding already handled cleanly by body!) */
html[data-agy-palace="on"] [data-palace-sidebar="1"] {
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
      rgba(86, 46, 10, 0.58) 0%,
      rgba(232, 212, 162, 0.28) 28%,
      rgba(236, 218, 172, 0.14) 50%,
      rgba(110, 60, 14, 0.42) 82%,
      rgba(64, 30, 8, 0.68) 100%),
    url("${SILK_IMG}");
  border-top: 1px solid #b8903c;
  border-bottom: 1px solid #8f681e;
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
  opacity: 0.34;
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
  font-weight: 700;
  color: rgba(54, 30, 12, 0.48);
  letter-spacing: 0.04em;
  text-shadow: none;
}

/* YELLOW writing surface (soft aged Xuan parchment veil + gentle antique gold tone) */
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] {
  padding: 11px 46px 12px 56px !important;
  background:
    linear-gradient(90deg,
      rgba(86, 48, 12, 0.42) 0%,
      rgba(116, 72, 20, 0.20) 6%,
      rgba(212, 190, 142, 0.80) 18%,
      rgba(216, 194, 148, 0.86) 50%,
      rgba(212, 190, 142, 0.80) 82%,
      rgba(116, 72, 20, 0.20) 94%,
      rgba(86, 48, 12, 0.42) 100%),
    linear-gradient(180deg, rgba(98, 60, 14, 0.32) 0%, rgba(214, 192, 146, 0.16) 15%, rgba(214, 192, 146, 0.16) 85%, rgba(98, 60, 14, 0.32) 100%),
    url("${SILK_IMG}") center / cover no-repeat !important;
  background-color: #c8ae74 !important;
  border-top: 1.5px solid #a87b28 !important;
  border-bottom: 1.5px solid #8a621a !important;
  border-left: none !important;
  border-right: none !important;
  box-shadow:
    inset 0 2px 6px rgba(92, 52, 10, 0.24),
    inset 0 -2px 6px rgba(92, 52, 10, 0.26),
    0 12px 32px rgba(0, 0, 0, 0.56) !important;
  color: #24160b !important;
  --foreground: #24160b;
  --color-foreground: #24160b;
  --muted-foreground: #54371a;
  --color-muted-foreground: #54371a;
}
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target]:focus-within {
  box-shadow:
    inset 0 2px 6px rgba(92, 52, 10, 0.24),
    inset 0 -2px 6px rgba(92, 52, 10, 0.26),
    0 0 22px rgba(220, 178, 86, 0.24),
    0 14px 36px rgba(0, 0, 0, 0.62) !important;
}

/* Soft pine-soot ink ONLY on antique Xuan surface (explicitly excludes agy-capsule .dk-pop cards!) */
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] :where(:not([data-palace-send="1"], [data-palace-send="1"] *, .dk-pop, .dk-pop *, [data-palace-dark-pop="1"], [data-palace-dark-pop="1"] *, [role="tooltip"], [role="tooltip"] *, [role="menu"], [role="menu"] *, [role="listbox"], [role="listbox"] *, [role="dialog"], [role="dialog"] *, .bg-popover, .bg-popover *, [class*="tooltip"], [class*="tooltip"] *, [class*="popover"], [class*="popover"] *)) {
  color: #24160b !important;
  -webkit-text-fill-color: #24160b !important;
  caret-color: #9e221b !important;
  text-shadow: none !important;
  mix-blend-mode: normal !important;
}
/* Protect agy-capsule .dk-pop (cache / quota / usage / git) & all floating dark popovers */
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] :is(.dk-pop, [data-palace-dark-pop="1"], [role="tooltip"], [role="menu"], [role="listbox"], [role="dialog"], .bg-popover, [class*="tooltip"], [class*="popover"]),
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] :is(.dk-pop, [data-palace-dark-pop="1"], [role="tooltip"], [role="menu"], [role="listbox"], [role="dialog"], .bg-popover, [class*="tooltip"], [class*="popover"]) * {
  color: #f5ebd9 !important;
  -webkit-text-fill-color: #f5ebd9 !important;
  --foreground: #f5ebd9;
  --color-foreground: #f5ebd9;
  --muted-foreground: #cfc2b2;
  --color-muted-foreground: #cfc2b2;
  text-shadow: none !important;
  -webkit-text-stroke: 0 !important;
}
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] [data-palace-dark-pop="1"] svg {
  color: #f5ebd9 !important;
  stroke: #f5ebd9 !important;
}
/* Restore hierarchy for placeholders and muted secondary hints inside yellow composer */
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] input::placeholder,
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] textarea::placeholder,
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] :is([data-placeholder], [class*="placeholder"], .text-muted-foreground):not([data-palace-send="1"]):not([data-palace-send="1"] *):not(.dk-pop *):not([data-palace-dark-pop="1"] *) {
  color: rgba(54, 32, 12, 0.64) !important;
  -webkit-text-fill-color: rgba(54, 32, 12, 0.64) !important;
}
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] [data-lexical-editor="true"],
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] [data-lexical-editor="true"] * {
  font-family: "LXGW WenKai", "\u971e\u9e5c\u6587\u6977", "Kaiti SC", "STKaiti", "KaiTi", serif !important;
  font-weight: 400 !important;
  -webkit-text-stroke: 0 !important;
  text-shadow: none !important;
  letter-spacing: 0.015em;
}
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] :not([data-palace-send="1"]) > span,
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] :not([data-palace-send="1"]) > div {
  opacity: 1 !important;
}
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] svg:not([data-palace-send="1"] svg):not(.dk-pop svg):not([data-palace-dark-pop="1"] svg) {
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
  opacity: 1 !important;
}
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] [data-palace-send="1"] *,
html[data-agy-palace="on"][data-agy-edict="yellow"] .surface-composer-card[data-chat-mention-drop-target] [data-palace-send="1"] svg {
  color: #fae6b8 !important;
  stroke: #fae6b8 !important;
  opacity: 1 !important;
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
  const origAttr = new WeakMap();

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
        } else if (/^(Ask anything, @ to mention|\u968f\u65f6\u63d0\u95ee)/i.test(t)) {
          if (!origText.has(nd)) origText.set(nd, raw);
          nd.nodeValue = PLACEHOLDER_ZH;
        } else if (/^\u5df2\u5de5\u4f5c(?=\s|$|\d)/.test(t)) {
          if (!origText.has(nd)) origText.set(nd, raw);
          nd.nodeValue = raw.replace(/\u5df2\u5de5\u4f5c/, '\u5df2\u529e\u5dee');
        } else if (
          t.length <= 60 &&
          (
            /^(Hey\s+[^,]+,|Good to see you|Welcome back|Good (morning|afternoon|evening)|Hello\s+[^,]+,|Hi\s+[^,]+,)/i.test(t) ||
            /(what should we build|what's next|where should we|what are we building|let's pick up|ready to dive|\u63a5\u4e0b\u6765\u505a\u4ec0\u4e48|\u6211\u4eec\u4ece\u54ea\u91cc\u7ee7\u7eed)/i.test(t)
          )
        ) {
          if (!origText.has(nd)) origText.set(nd, raw);
          nd.nodeValue = PICKED_GREETING_ZH;
        } else if (/^(\d+)\s+files?\s+changed$/i.test(t)) {
          if (!origText.has(nd)) origText.set(nd, raw);
          nd.nodeValue = raw.replace(/^(\s*)(\d+)\s+files?\s+changed(\s*)$/i, '$1\u5377\u5b97\u53d8\u52a8 $2 \u4efd$3');
        } else if (/^Today\b/i.test(t)) {
          if (!origText.has(nd)) origText.set(nd, raw);
          nd.nodeValue = raw.replace(/\bToday\b/i, '\u4eca\u65e5');
        } else if (/^\d+[mhd]\s+ago$/i.test(t) || /\b(turns|steps|Cache|Syncing|ago)\b/.test(t) && t.length <= 52) {
          if (!origText.has(nd)) origText.set(nd, raw);
          nd.nodeValue = raw
            .replace(/\bturns\b/g, '\u8f6e')
            .replace(/\bsteps\b/g, '\u6b65')
            .replace(/\bCache\b/g, '\u7f13\u5b58')
            .replace(/\bSyncing\b/g, '\u540c\u6b65\u4e2d')
            .replace(/\bjust now\b/gi, '\u65b9\u624d')
            .replace(/(\d+)m ago\b/g, '$1\u5206\u949f\u524d')
            .replace(/(\d+)h ago\b/g, '$1\u5c0f\u65f6\u524d')
            .replace(/(\d+)d ago\b/g, '$1\u5929\u524d');
        } else if (/\s+finished$/i.test(t) && t.length <= 60) {
          if (!origText.has(nd)) origText.set(nd, raw);
          nd.nodeValue = raw.replace(/(\s+)finished(\s*)$/i, '$1\u5df2\u7ae3$2');
        } else if (/^Gemini\s+(Helium|Neon|Carbon|Hydrogen)\b/i.test(t)) {
          if (!origText.has(nd)) origText.set(nd, raw);
          nd.nodeValue = translateModelPhrase(raw);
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

    // Translate button tooltips & aria-labels (fully reversible!)
    document.querySelectorAll('[title], [aria-label]').forEach((el) => {
      for (const attr of ['title', 'aria-label']) {
        const val = el.getAttribute(attr);
        if (!val) continue;
        if (active) {
          let next = null;
          if (ZH_MAP.has(val)) next = ZH_MAP.get(val);
          else if (/^Turn\s+(\d+)\s+of\s+(\d+)$/i.test(val)) next = val.replace(/^Turn\s+(\d+)\s+of\s+(\d+)$/i, '\u7b2c $1 / $2 \u8f6e');
          else if (/^Select model, current:\s*/i.test(val)) next = '\u62e9\u9009\u90e8\u81e3\u6a21\u578b\uff0c\u5f53\u524d\uff1a' + translateModelPhrase(val.replace(/^Select model, current:\s*/i, ''));
          else if (/^Agent permissions preset selector, current:\s*/i.test(val)) next = '\u6743\u9650\u9884\u8bbe\uff0c\u5f53\u524d\uff1a' + (ZH_MAP.get(val.replace(/^Agent permissions preset selector, current:\s*/i, '')) || val.replace(/^Agent permissions preset selector, current:\s*/i, ''));
          else if (/^Conversation:\s*/i.test(val)) next = '\u594f\u5bf9\uff1a' + val.replace(/^Conversation:\s*/i, '');
          if (next && next !== val) {
            let map = origAttr.get(el);
            if (!map) { map = {}; origAttr.set(el, map); }
            if (!(attr in map)) map[attr] = val;
            el.setAttribute(attr, next);
          }
        } else {
          const map = origAttr.get(el);
          if (map && attr in map) {
            el.setAttribute(attr, map[attr]);
            delete map[attr];
          }
        }
      }
    });
  }

  function parseLuminance(bg) {
    if (!bg || bg === 'transparent') return null;
    let m = bg.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)/i);
    if (m) {
      const a = m[4] === undefined ? 1 : parseFloat(m[4]);
      if (a < 0.45) return null;
      return 0.2126 * +m[1] + 0.7152 * +m[2] + 0.0722 * +m[3];
    }
    m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/i);
    if (m) {
      const a = m[4] === undefined ? 1 : parseFloat(m[4]);
      if (a < 0.45) return null;
      return (0.2126 * +m[1] + 0.7152 * +m[2] + 0.0722 * +m[3]) / 255;
    }
    return null;
  }

  const SHADOW_STYLE_ID = 'agy-palace-capsule-shadow';
  const SHADOW_FIX_CSS = `
    :host {
      color: #24160b;
      -webkit-text-fill-color: #24160b;
    }
    .dk-pop,
    .dk-pop * {
      color: #f5ebd9 !important;
      -webkit-text-fill-color: #f5ebd9 !important;
      --foreground: #f5ebd9 !important;
      --color-foreground: #f5ebd9 !important;
      --muted-foreground: #d8cbba !important;
      --color-muted-foreground: #d8cbba !important;
      text-shadow: none !important;
      -webkit-text-stroke: 0 !important;
    }
    .dk-pop .dk-item-k,
    .dk-pop .dk-used-frac,
    .dk-pop .dk-muted {
      color: #d8cbba !important;
      -webkit-text-fill-color: #d8cbba !important;
    }
  `;

  function syncCapsuleShadowStyles() {
    const activeYellow =
      document.documentElement.getAttribute('data-agy-palace') === 'on' &&
      (document.documentElement.getAttribute('data-agy-edict') || 'yellow') === 'yellow';
    document.querySelectorAll('#agy-capsule-host, [data-agy-capsule-main], [data-agy-capsule-subagent]').forEach((host) => {
      const sr = host.shadowRoot;
      if (!sr) return;
      const existing = sr.getElementById(SHADOW_STYLE_ID);
      if (activeYellow) {
        if (!existing) {
          const st = document.createElement('style');
          st.id = SHADOW_STYLE_ID;
          st.textContent = SHADOW_FIX_CSS;
          sr.appendChild(st);
        }
      } else if (existing) {
        existing.remove();
      }
    });
  }

  function tagDarkPopovers(card) {
    syncCapsuleShadowStyles();
    if (!card) card = document.querySelector('.surface-composer-card[data-chat-mention-drop-target]');
    if (!card) return;
    card.querySelectorAll('[data-palace-dark-pop]').forEach((el) => el.removeAttribute('data-palace-dark-pop'));
    // Tag ANY dark-background panel/card/button inside composer (light-DOM fallback, incl. small attachment remove buttons)
    card.querySelectorAll('div, section, aside, ul, ol, button').forEach((el) => {
      if (el === card) return;
      if (el.classList.contains('agy-palace-edict-part')) return;
      if (el.hasAttribute('data-palace-send')) return;
      const r = el.getBoundingClientRect();
      const isBtn = el.tagName === 'BUTTON' || el.getAttribute('role') === 'button';
      if (isBtn ? (r.width < 12 || r.height < 12) : (r.width < 60 || r.height < 28)) return;
      const s = getComputedStyle(el);
      const lum = parseLuminance(s.backgroundColor);
      if (lum !== null && lum < 0.35) {
        el.setAttribute('data-palace-dark-pop', '1');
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
      card.querySelector('button[type="submit"], button[aria-label*="Send"], button[aria-label*="\u53d1\u9001"], button[aria-label*="\u964d\u65e8"], button[aria-label*="Stop"], button[aria-label*="\u505c\u6b62"], button[aria-label*="\u6682\u6b62"], button.bg-primary') ||
      [...card.querySelectorAll('button')].filter((b) => {
        const r = b.getBoundingClientRect();
        return r.width >= 24 && r.width <= 44 && r.height >= 24 && r.height <= 44;
      }).sort((a, b) => b.getBoundingClientRect().right - a.getBoundingClientRect().right)[0];
    if (sendBtn) sendBtn.setAttribute('data-palace-send', '1');

    tagDarkPopovers(card);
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
      if (!rightAnchor && /^(Subagents|\u90e8\u81e3|\u5b50\u4ee3\u7406|\u5b50\u667a\u80fd\u4f53)$/i.test(t) && pe.getBoundingClientRect().x > window.innerWidth * 0.65) {
        rightAnchor = pe;
      }
    }
    let leftSb = null;
    if (anchor) {
      let cur = anchor;
      for (let i = 0; i < 10 && cur && cur !== document.body; i++) {
        const r = cur.getBoundingClientRect();
        if (r.x <= 32 && r.width >= 180 && r.width <= 380 && r.height >= window.innerHeight * 0.7) {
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
  let lastTitle = document.title;
  const obs = new MutationObserver(() => {
    hookSwarmIframes();
    if (document.documentElement.getAttribute('data-agy-palace') !== 'on') return;
    tagDarkPopovers();
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      mountEdictParts();
      const titleChanged = document.title !== lastTitle;
      if (titleChanged) lastTitle = document.title;
      if (titleChanged || !document.querySelector('[data-palace-sidebar="1"]')) {
        tagRegions();
      }
      if (document.documentElement.getAttribute('data-agy-lang') === 'zh') {
        applyLocalization(true);
      }
    }, 120);
  });
  obs.observe(document.body, { childList: true, subtree: true });
  const pokeDarkPop = () => {
    if (document.documentElement.getAttribute('data-agy-palace') !== 'on') return;
    tagDarkPopovers();
    setTimeout(tagDarkPopovers, 50);
    setTimeout(tagDarkPopovers, 180);
  };
  document.addEventListener('pointerover', pokeDarkPop, true);
  document.addEventListener('pointerenter', pokeDarkPop, true);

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
      syncCapsuleShadowStyles();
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
      syncCapsuleShadowStyles();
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
  hookSwarmIframes();
})();
