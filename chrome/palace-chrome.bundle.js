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
    emperor: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAMAAADVRocKAAABgFBMVEWaaFicapjSpKJuUmHcm8yjmZ/w2Zbe2NtqY5/RqGVlLyhhWI3wzmeqjWHIijyPMzKqoddlU2tnSmWPY09sX4ubWS2r17KVYpVlXJaXeMWPY0tdOVdQNFa8gznHeLSMXpN1m5dRNmmtjne11sg4K1S1moSLaY2wimVYSm94SDY9EipeNDbDfTh6Ti+KWDlIHi/DfME8HCakiXfAfkFykH+4noWBOlqDTj2WgqprQzdFP4dYNUk8NHnDoYB6keQAAADOl0vYplGRmNRraK2TWC6naDGzdjj85tCbp+R1dbXmtlnGikSFicqrtemoq+W3hkvsxmn512yreUjSxLLKt6itmIyISiuZotry2siaZDOMhbJ8g8eLeLPhrFN4esNOSYtyZZNYVZWTaEvlumatdrS0lnOwpqmJarG3pJLIqJWwiMzs6urOyM3xqdeWZkLttejOqeZmWpOrmK2rqM76+PNbW6N2RSzvyLSZl7OsiWy6w+2UhpGNaWjR1/DVtevXtnGLKjIfAAAAgHRSTlP39P////z//+r//2P/+P///yZcZS32/6Kf/6T6IP//Yf9Xbf8jpC2ZjHIdZP//pB///yr//3v/ayey/5X/mf8A/////v///////v///v///v///v////7///3+//////38/vz/9////////f///4H//////////////////////x7zj54AAAydSURBVHja7Zr3c9tIlscRCIKkSIqiRGXZ8njWHk+6Tbe7F9VAAyAySATmnMQkSyKV479+D7TrZndrx1WEvL9cXZuyIBXVH3xf6tcNEkf/5EH8nwb8/uPHjz9//Nux/jUBH3MwuvDqdv2vbve5240m1r8eYL1cliRREkWxDEMsw4UoIS6xu/61fPAbNzbsiw5hOxnPExxLdGxBEC2EEu/XvgrgmxFLda5uy+KtYNviLbzKAoyyhJD1fv37lwP+1ck6ztD96SdXGHo/OYTgdAShUBDKC0bi/frLFUwo92Louv0r+1aM2lJfAqcIVwVBFAQJTEW8//0LFZQch6VKJcfzRpITtVxbKltlSQSC6MtIJm1rPTBgZXt3NHHdSb+UHV64fTREXJ9Llm1RskWQUBYFmqbFA209IODbilyhHMcpuWwJ/oseOFHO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',
    han: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAMAAADVRocKAAABgFBMVEXToaSeZpphW5FtVVmXaWRqZZdiWI3WnNGVXzusmdFcUHClnKI4M1JYSmpYN1tsYY7Wzt0jGCKWZ5tVKjEwKC7Rolmuh3BSICVlSTFMLi59grSIYo+KY5OpO0DHerJnSzQrHikvIydSPWRPMmCrd8dnT1o5L1+n15ZHOWBIOTvrwmqBYEGQXy2Ph5+cPYR5g/B2b8A6QUE8QEKDgqZqSjGRw/k+Nkg3M3HYw74AAAAxJy9wJi6Ql9NSJixOGyWbp+NraKxONziptOiSNDimOTv85s90dbYvGyOFisk6NDimq+SHLDNtNjhuSjRXVZV4esOYotwwFRyLd7KSZ0aNhrRIO0VQS4tKREjxxbb22cVuZZfPqebJyuz5+vipd0qudrbTpWl0VDh8g8jGlFqnp9PU1+3puOrzp9FoWZOwh4vLmmVaW6RkHSi6w+3UtOm3h1RpXKSwiqzRp631tNmyl9HMhcSMesSLWDjz0byulrL+89hTRXWMbLPn5vCVc0aRd5ZOr+ofAAAAgHRSTlP+8J77/eFf//3/KP//Xf8w//Snpmb//+7raPcqZv//qTCsWTT/qTD/jyX/p6gg////I/+VH/+bbv8A/v7//v7//v7//////v/////////+/////v/////////6//////z///////////z///////////3//////////////////4dXwQ4AAAuCSURBVHja5Zpnd+JIFoYlJJENxu3cbnfuCZvzWqqSShIokbNJxmCwwTnn8Nf3Fvb09p6z3TOA59PUBx/sw7mP7n3rhlKZWfmVF/NbASwsLHz+PD09/eyAj141Of/m6fN9K//6mQGv70VRNE2RLjWv2mLy9fMC5pNg2S6Wy8Wyem+LtihGntmDFjx5mePK5bKXo/bFt88OsIt2sWiXg955GwDmm2cGJEW7bNOVfHRA/OEZAGHD9Wnw4XevqchlUAHU5ah585+PX3knVMOjA1wIWcLEm5WFmZmkVxSL3GzLtlst0RS99635+b+HPwqWhVzjAI6QhgyX//fejyAyN/PjDCcm50XIiBbD8C4DKTl2PADDIk1TFr/3T8x7udmZ9ZnZpDfZUlWTu0OWomk5lhkH4EarzEPGcbS2wEXE+/WNmZl1rwopEDE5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',
    tang: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAMAAADVRocKAAABgFBMVEVnX55dVY/XnqWbW1yqnqbm2+KWZJuOXJVbUGVxWmDRrdprXZAsICdVNFowIitgJisxKjNaS2CNW48vJi9OKDFNPFKpd8SjpeJ0bJRkKzDJTkAyJ1Hl0rPWnW3Ge7ZQRl5PMl2TRzQ2MExROkN6iaqw2K+zzdaEaZHQfMOohX49NmCLiKOKLlM8NHVPMDbnwGA8VUalKyjAPjZFRDwAAADRVEFCPEOoODMvJzHHSzzPUT62RDmQltP859BsZ62rtehyJip0draUMzGoquSJKyuGiclNRU2bp+Q6MzpWVpaJdrP12cUpGyaZo920d7PPquWvqdXxxbQ9OEFpWJSMhrSumNP6+fWLarRUJi32tdbNqK9ORXB2ecLup9ROSYq3xfCth4vpt+vJhsjnmMpFODuQd3QxLEPRtrNvZm58gsVvVlXLx8rIy+3RmNCOdpJxZpWthc/ImI9XVFiQZ3F2NDVrRnDn5vKwhq+slrCraaiOeMUwKDFyNkyMWJCTZ5aUho+DkWGlAAAAgHRSTlPpnv/9+//tnyT8/2Qp9WDqmFpr219c//8kpP8m////nC3/TaT///8r//+lJP//Lv//////AP/+//3///////7///7+///+//////7//v/9///////9//////////////////////////3////////8/////////////P+M//b//0E94DUAAAr6SURBVHja7ZpnW+LaFoBDCF2sYy8zTj/tViCEhJ2eQOi9SRF07L17dPzrd+2ApzynXCOeT/cuH5Gi692r7pVsicBfLMT/EGB6/Me+vP1LAONTmqbFQvlYLBwOj748AKvXtJCWD4VCgBh/aYD/NASqY1oIiwaEH18WMK6FYnjpoYGAl0ZeEuDuuyYf1n4GjA8P8Nlsiz8ZAMsHx8RisUdAGH+waLO5nw+w8ZxomzYjAIBwEgT0xvpRhkya8xHvOdk2BCBb5FMiMRH4DhaOFx8eiPkk6Rc5njNKQwFIg+dlkXgXDmmnOElDfU9NYUA8xbe5r2R2KEAOEzh/6BTrzufzOFXNCCS/iDx88pXMDQtwqhys/uf87BsBBhCm/mEBJHn1VdNO8/nQrwWHQOQKnauhLbi+fAidhn4jMeykoveyNBxg0ajtl7VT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',
    song: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAMAAADVRocKAAABgFBMVEVhZZitnKicZpphV5RlV41sVmDTop2XbGnd0LBolJvkzdXQrNYwKTFqW4wmJC4lIClMKjCri3gwKzOboNpZU2+YZp9ROGI1NFeod8Q2H1pNOV0rOksyRU86OEdCOkGQY5g0RVyIY5jGeLFHL26nXDLXnlxSSlJIR1arx9NHKj48RE2PNnx9gX/QfsLt1GmAT39AMTw+f4JyPokAAABYlY0tJjA5aW5BPEU6OkRMRE1PiIVtaKyQl9REeHn5586bqOSqtOp0dbSHicsrR1E9cnYwU1qoq+U0WmNZV5R2esN8g8aYo9uMd7CMh7b01sZLaWzrt+tOSYb6+fS5xO3xqNI6NT2xdrVNSHOKarEmHSitltTNx9DNqOdtZZjHyexKgX2pa6xPV23LicjR2PBDO0M5NTztxretptCKeMKVlZVRVVrKhrquh8trWpLturDPq6xsdnSzlpNnV4xcXaT98tbGlo3Rl9I7OEH4tdiKZ5fUuK/jmcePiY3Rs+1pWZXp5usOxmRXAAAAgHRSTlPn/+udYv7///////9kLecr//+c/Cuh+Oz/J1KwqGWeXPMp/yj//1KX/xpY/////753/2IA//j////+//7///////7//v/////+/////////////////Pv///3////////8////dpH///////////////9V/////5L///////+M/w8fLxMAAAs2SURBVHja7Zr3X+JaFsCTQKiKOtaxTH1t3/YlBsi9IY0UepOiFEUde29jn399zw0448zs8z3A/Wn3fCQEPnC+OfWecKWC/2Wh/kcAQ+sDIOsgc3Ccm5uD188JmI58L/OBn54P8GKHqAyFQvaBSDgyvzi//nyASChsy4P6MABAng9QIrofA0IEsPh8AFttx03kLBQpPR9gaGAgMP+NlGwPBfoGvITHQOnr7LFNaGNeBINz0/0AKNXhnA6xO5GdnZ1vchRyCADO+zR29gFQNjFuRXbCJZDwYyEWLAbmLWzgTUc/ALoq43Ckk5+P9NuAiipLqfO+AOjSlTIqkS8F0AHYEZ6UZHzl2ugP4D9g1MqjGoMj+bNrICQnrxjXQX8A38F5arL0hfDwIICGgRiX62Cprxj4XP5mYz7y2PvkYBeZN31Yo/sEOA5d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',
    ming: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAMAAADVRocKAAABgFBMVEWklaPWqKGcaJxpY5xjWZPl2NrWqNebbl5ZU2lpWI8jHS7Po1yQY51RRVYsJi8nHSRwYJJWN15cT2oeJ00vJVC3xeqYmt4sJjFKNWaLYJZULzBfTFpJN0muj12ZYTTjz6+LcaF7hbCpe8I0TYJGNTXGdrBJODdEPEFLMzd1Wjk7QVvvzms7PEyQMG9wUj03OUmIa1PHfcW5x7yag6KIV13Den9rTDxwP4oAAAA1N0wuJi82SHVDPEVORk6Ol9R0dbVsaKwmKkuqtek5Mzv85tBsaG6bqOQtOmVOVnOIisqoquZsWExLODRVVZCIeW6VdlF4c3MlHCf12ciWhGxLSGyZpNyxd7V0esP7+vWIaUyMeLKOeMOKh7SphFVXRDl7g8loWpQ7UoLrxbbvqNCylmnKhblNSYf5tdd3Y1NwZpLnuO5zVTk7UH2tp9GvmdSvhsqoiGyMabHMmdDLp2eLaJJnW22RZjrV1+rJye3OqucsJzBlSjVlS0q1tc7Lh8Szl7FNtVgAAAAAgHRSTlP9//DtoP//9vNl6v+mWVctL/Ms+Sf/+5coXP+aU////yT4//9b/4qNO+r//2v/nqum//8hWv9y6gD+/v/////+/v///////////////v///f/////+//z///79///////9//////3////9/////////////////f///3P//////18ce80AAAvtSURBVHja7Zr3VxvXEoC3aFXpmG7AdpyevF64W++u2NX2FepdQogiQEh0MAb+9Tcr4Zy8cxInEuSn9+YYS4ul+e7M3Jm5xcTGHyzE/xDghw9PMvGHAManBUFg2TgIG/365QFfC2FB4ONsHCEeXqIzLwxYEARQHYcfEB6xLDvzooDxvv5PAOQDoi8JmAwLqK8/zvN9E+JAGH9BwITAg198tX3KwEfR5wMigan+68y00PfKJ4kPnsb7H3kzOmCxYkoBX8uk75F4/OcI/6+JVxHaMAOjA15JFVEzcGBjfIsVBsL7Eme3+pSwlM2WTp4FIClRMTUHCUJ/BvH9SPQJW6wsaYp2QXaeBWDIi3lF4gdzyM8wX/qzdEsWFUW8IJv3zwAsSkGSPJXkJ8/8pB6sAUIb9P+TbHaeCXi8kGGKop8DBiawWxK+oMhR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',
    qing: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAMAAADVRocKAAABgFBMVEWbZFSklJ9caJqdaptgZl/SqJzfrdljUY3j09+oi2nPn2xdVGjpz7E5XFwmHjRqYJmPUziop9RYKi5dMUtuiqaVZJ4lHCcuLFhUT2Cke8I8aZRsWotcWF5MM2PSZ1WLX5dThWvFeKy4xuuNa5OJTUofFypOOlc3MEkzKVNsTzYqIzSOZlA3MEtpRzVXNk6nLjCSOFlRPTmRcls2R1BFMjIzSEh/P5EwOYPVUD/sw3Q/UU9YhsRBLzUAAAAvKFFGQ3ZtaKw4NmiOltR0dbb85tCbp+WrOTeFicpxJCxNSYSrtuuKKC0yM1apq+ZFPXBXVpK2QzwoGzTOVkeSNzWwd7VMOExzesOZo9z32MZPJzEzJjdUSE1sVlFSVm2LdrYyR26JhLVtHCnqtuzPqujETEJtZm1xNjNqWpVpR07up9ONabKxSUInHUX8+PNsSTROZm3PicRGa1jLhLzGRzx8g8avhVWQeXDpuLLtyZBtZpOyh8xqV2yPZmkyV4iwlNTRl9KxxmqDAAAAgHRSTlP+/vbv9v//Yv/+/yX//fif//z7+P+hVPJc//8rmSb/Xv///yewKV6qI+6cYU6ipv//liywbyM4////bf8rAP///////////////////v///v////78///////+//3//f/9///////////////////9//3//////////////////yvEYocAAAuISURBVHja7Zr3d9pYFoCfKr2DcYtreqbPbN88PUkIgRAITDMdjGk27jaOS+x/fa8gmcmes8kG7Py0ew8h2Ifc791+4QW9/caC/rcAjjdvvingF9s79OZbAr5/57Sjbwl4c3Fx8fSbxgAh7+Y3BPzy9MLu9bLLT74R4J9+ZLMhb4UKzs99A4BjOZtNJBKxWCxPUyy77HgEgIe2vPyo/mk2mo5Go/vZaDYRuzlynZwAwmGhPQ8APKlrquxZMl8+z+7ubu3uptNbgAFLSm7XCct6ZDUpWR4AkClJS8oey/zT/bOzra3drejWSjS6C5YkYiVXTS5qTUp9EOCSkTQtSf+0ZUp0aysNj+xWGoxIJAI+Taszlw8CEJ5jJAml/wqHX0mfgRW7W2mEoqYkEqxUZzjnwyzgLzk6AIqjZysInaV3V9ITgBnwWCLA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'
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
  const PILLAR_DATA_URI = 'data:image/jpeg;base64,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';
  const SILK_DATA_URI = 'data:image/jpeg;base64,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';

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
