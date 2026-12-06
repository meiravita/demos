/* ameizing accessibility menu (our own, no third party, no tracking).
   One file, loaded on every page: <script src="/assets/a11y-menu.js" defer></script>
   Optional data-statement="URL" on the tag points the menu's link at that site's own statement.
   Optional data-look="outline": white outline icon that turns dark over light sections.
   Optional data-host="CSS selector": the button sits inside that element (e.g. header); put data-a11y-before on the element it should precede.
   It does not replace building to IS 5568 / WCAG AA; it adds visitor preferences on top.
   Settings are kept only in this browser (localStorage "ameizing_a11y"). */
(function () {
  if (window.__amzA11y) return; window.__amzA11y = true;
  var KEY = 'ameizing_a11y', SIZES = [1, 1.15, 1.3, 1.5];
  var ME = document.currentScript, STATEMENT = (ME && ME.getAttribute('data-statement')) || '';   // optional: link to this site's own statement
  var HOST = (ME && ME.getAttribute('data-host')) || '';   // optional: CSS selector; the button sits inside that element (e.g. the site header) instead of floating
  var LOOK = (ME && ME.getAttribute('data-look')) || '';   // optional: "outline" = white outline icon, dark over light sections (matches a site's own floating buttons)
  var T = {
    en: { open: 'Accessibility menu', title: 'Accessibility', size: 'Text size', smaller: 'Smaller text', larger: 'Larger text',
      contrast: 'High contrast', gray: 'Black and white', font: 'Readable font', space: 'Text spacing', links: 'Highlight links',
      still: 'Stop animations', cursor: 'Big cursor', guide: 'Reading guide', reset: 'Reset all', statement: 'Accessibility statement', close: 'Close' },
    he: { open: 'תפריט נגישות', title: 'נגישות', size: 'גודל טקסט', smaller: 'הקטנת טקסט', larger: 'הגדלת טקסט',
      contrast: 'ניגודיות גבוהה', gray: 'שחור לבן', font: 'גופן קריא', space: 'ריווח טקסט', links: 'הדגשת קישורים',
      still: 'עצירת אנימציות', cursor: 'סמן גדול', guide: 'סרגל קריאה', reset: 'איפוס הכל', statement: 'הצהרת נגישות', close: 'סגירה' },
    es: { open: 'Menú de accesibilidad', title: 'Accesibilidad', size: 'Tamaño del texto', smaller: 'Reducir texto', larger: 'Aumentar texto',
      contrast: 'Alto contraste', gray: 'Blanco y negro', font: 'Fuente legible', space: 'Espaciado del texto', links: 'Resaltar enlaces',
      still: 'Detener animaciones', cursor: 'Cursor grande', guide: 'Guía de lectura', reset: 'Restablecer todo', statement: 'Declaración de accesibilidad', close: 'Cerrar' },
    de: { open: 'Menü Barrierefreiheit', title: 'Barrierefreiheit', size: 'Textgröße', smaller: 'Text verkleinern', larger: 'Text vergrößern',
      contrast: 'Hoher Kontrast', gray: 'Schwarz-Weiß', font: 'Lesbare Schrift', space: 'Textabstand', links: 'Links hervorheben',
      still: 'Animationen stoppen', cursor: 'Großer Mauszeiger', guide: 'Leselineal', reset: 'Alles zurücksetzen', statement: 'Erklärung zur Barrierefreiheit', close: 'Schließen' },
    ar: { open: 'قائمة إمكانية الوصول', title: 'إمكانية الوصول', size: 'حجم النص', smaller: 'تصغير النص', larger: 'تكبير النص',
      contrast: 'تباين عالٍ', gray: 'أبيض وأسود', font: 'خط واضح', space: 'تباعد النص', links: 'إبراز الروابط',
      still: 'إيقاف الحركة', cursor: 'مؤشر كبير', guide: 'دليل القراءة', reset: 'إعادة الضبط', statement: 'بيان إمكانية الوصول', close: 'إغلاق' }
  };
  var TOGGLES = ['contrast', 'gray', 'font', 'space', 'links', 'still', 'cursor', 'guide'];
  var state = { size: 0 };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || '{}'); if (saved && typeof saved === 'object') state = saved; } catch (e) {}
  state.size = Math.max(0, Math.min(SIZES.length - 1, parseInt(state.size, 10) || 0));

  var root = document.documentElement;
  function lang() { var l = (root.lang || 'en').slice(0, 2).toLowerCase(); return T[l] ? l : 'en'; }
  function t(k) { return T[lang()][k]; }

  /* ---------- styles ---------- */
  var CUR = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='44' height='44' viewBox='0 0 24 24'%3E%3Cpath d='M4 2l15 11-6.5 1 3.8 7.2-2.6 1.4-3.8-7.3L4 20z' fill='%23000' stroke='%23fff' stroke-width='1.4'/%3E%3C/svg%3E\") 5 3, auto";
  var EX = ':not(#a11y-root):not(#a11y-root *)';
  var css = [
    '#a11y-root{all:initial}',
    '#a11y-root *{box-sizing:border-box;font-family:system-ui,-apple-system,"Segoe UI",Arial,"Noto Sans Hebrew","Noto Sans Arabic",sans-serif;letter-spacing:0;line-height:1.35}',
    '#a11y-btn{position:fixed;right:16px;bottom:16px;z-index:9000;width:52px;height:52px;border-radius:50%;background:#111;color:#fff;border:2px solid #d9b56c;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:5px 5px 0 rgba(0,0,0,.2);padding:0}',
    '#a11y-btn svg{width:30px;height:30px;display:block}',
    '#a11y-root.a11y-outline #a11y-btn{width:56px;height:56px;right:22px;bottom:22px;background:transparent;border:2px solid #fff;color:#fff;box-shadow:none;filter:drop-shadow(3px 3px 0 rgba(0,0,0,.2))}',
    '#a11y-root.a11y-outline #a11y-btn svg{width:32px;height:32px}',
    '#a11y-root.a11y-outline.on-light #a11y-btn{border-color:#1d1a17;color:#1d1a17}',
    '#a11y-root.a11y-outline #a11y-panel{right:22px;bottom:88px}',
    '#a11y-btn.a11y-hosted{position:static;right:auto;bottom:auto;width:auto;height:auto;background:none;border:0;box-shadow:none;filter:none;color:inherit;padding:4px;border-radius:6px;line-height:0}',
    '#a11y-btn.a11y-hosted svg{width:1em;height:1em}',
    '#a11y-btn:focus-visible,#a11y-panel button:focus-visible,#a11y-panel a:focus-visible{outline:3px solid #ffd400;outline-offset:2px}',
    '#a11y-panel{position:fixed;right:16px;bottom:80px;z-index:9001;width:min(340px,calc(100vw - 32px));max-height:calc(100vh - 100px);max-height:calc(100dvh - 100px);overflow:auto;background:#fff;color:#111;border:2px solid #111;border-radius:14px;padding:14px;box-shadow:6px 6px 0 rgba(0,0,0,.2);font-size:15px}',
    '#a11y-panel[hidden]{display:none}',
    '#a11y-panel .a-head{display:flex;align-items:center;justify-content:space-between;margin:0 0 10px}',
    '#a11y-panel h2{margin:0;font-size:18px;font-weight:700;color:#111}',
    '#a11y-panel .a-x{background:none;border:0;color:#111;font-size:26px;width:40px;height:40px;cursor:pointer;border-radius:8px;line-height:1}',
    '#a11y-panel .a-size{display:flex;align-items:center;gap:8px;margin:0 0 10px;padding:8px 10px;border:1.5px solid #111;border-radius:10px}',
    '#a11y-panel .a-size span{flex:1;font-size:15px;color:#111}',
    '#a11y-panel .a-size b{min-width:46px;text-align:center;font-size:15px;color:#111}',
    '#a11y-panel .a-size button{width:40px;height:40px;border-radius:8px;border:1.5px solid #111;background:#fff;color:#111;font-weight:700;cursor:pointer}',
    '#a11y-panel .a-size button:disabled{opacity:.35;cursor:default}',
    '#a11y-panel .a-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
    '#a11y-panel .a-opt{min-height:52px;padding:8px 10px;border-radius:10px;border:1.5px solid #111;background:#fff;color:#111;font-size:14px;font-weight:600;cursor:pointer;text-align:start}',
    '#a11y-panel .a-opt[aria-pressed="true"]{background:#111;color:#fff}',
    '#a11y-panel .a-opt[aria-pressed="true"]::after{content:" \\2713";color:#d9b56c}',
    '#a11y-panel .a-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:12px}',
    '#a11y-panel .a-reset{padding:9px 14px;border-radius:10px;border:1.5px solid #111;background:#fff;color:#111;font-size:14px;font-weight:600;cursor:pointer}',
    '#a11y-panel a{color:#111;font-size:14px;text-decoration:underline;text-underline-offset:3px}',
    '#a11y-guide{position:fixed;left:0;right:0;height:14px;margin-top:-7px;z-index:8999;pointer-events:none;background:rgba(255,212,0,.32);border-top:2px solid #000;border-bottom:2px solid #000;display:none}',
    'html.a11y-guide #a11y-guide{display:block}',
    /* high contrast */
    'html.a11y-contrast body,html.a11y-contrast body *' + EX + '{background-color:#000!important;background-image:none!important;color:#fff!important;-webkit-text-fill-color:#fff!important;text-shadow:none!important;border-color:#fff!important}',
    'html.a11y-contrast body a' + EX + ',html.a11y-contrast body a' + EX + ' *{color:#ffeb3b!important;-webkit-text-fill-color:#ffeb3b!important}',
    'html.a11y-contrast body :is(img,video,picture,svg,canvas,iframe)' + EX + '{background-color:transparent!important}',
    /* black and white */
    'html.a11y-gray body>*:not(#a11y-root){filter:grayscale(1)!important}',
    /* readable font */
    'html.a11y-font body *' + EX + ':not(svg):not(svg *){font-family:Arial,Helvetica,"Noto Sans Hebrew","Noto Sans Arabic",sans-serif!important;font-style:normal!important}',
    /* spacing */
    'html.a11y-space body :is(p,li,label,dd,dt,blockquote,td,th,summary,figcaption)' + EX + '{line-height:1.9!important;word-spacing:.16em!important}',
    'html.a11y-space:not([lang="ar"]) body :is(p,li,label,dd,dt,blockquote,td,th,summary,figcaption)' + EX + '{letter-spacing:.05em!important}',
    'html.a11y-space body p' + EX + '{margin-bottom:1.2em}',
    /* links */
    'html.a11y-links body a' + EX + '{text-decoration:underline!important;text-underline-offset:3px!important;outline:2px dashed #ffd400!important;outline-offset:2px!important}',
    /* stop animations (same as the page\'s own reduced-motion rules, forced) */
    'html.a11y-still *,html.a11y-still *::before,html.a11y-still *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}',
    'html.a11y-still :is(.fab .fw,.figure .w,.rv,.work-head h2 .ch,.work-head .eyebrow,.work-head p){opacity:1!important;transform:none!important}',
    /* big cursor */
    'html.a11y-cursor,html.a11y-cursor *{cursor:' + CUR + '!important}',
    '@media print{#a11y-root{display:none}}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'a11y-menu-css'; st.textContent = css; document.head.appendChild(st);

  /* ---------- text size: scales every piece of text under 24px, headings stay ---------- */
  var scaled = [], rescaleTimer = null;
  function inMenu(el) { return el.id === 'a11y-root' || (el.closest && el.closest('#a11y-root')); }
  function applySize() {
    var f = SIZES[state.size];
    // 1) undo our scaling so new elements are measured at their real size
    for (var i = 0; i < scaled.length; i++) { var e = scaled[i]; e.style.fontSize = e.__a11yInline || ''; }
    if (f === 1) { scaled = scaled.filter(function (e) { return e.isConnected; }); return; }
    // 2) measure anything not yet measured
    var all = document.body.getElementsByTagName('*');
    for (var j = 0; j < all.length; j++) {
      var el = all[j];
      if (el.__a11yFs !== undefined || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|svg|path|IMG|VIDEO|SOURCE|BR)$/i.test(el.tagName) || el instanceof SVGElement || inMenu(el)) continue;
      var px = parseFloat(getComputedStyle(el).fontSize) || 0;
      el.__a11yFs = px; el.__a11yInline = el.style.fontSize || '';
      if (px && px < 24) scaled.push(el);
    }
    // 3) apply
    scaled = scaled.filter(function (e) { return e.isConnected; });
    for (var k = 0; k < scaled.length; k++) { var s = scaled[k]; s.style.setProperty('font-size', (s.__a11yFs * f).toFixed(2) + 'px', 'important'); }
  }
  new MutationObserver(function (muts) {
    if (!state.size) return;
    for (var i = 0; i < muts.length; i++) { if (muts[i].target.closest && muts[i].target.closest('#a11y-root')) continue;
      clearTimeout(rescaleTimer); rescaleTimer = setTimeout(applySize, 150); return; }
  }).observe(document.body, { childList: true, subtree: true });

  /* ---------- videos when animations stop ---------- */
  var pausedByUs = [];
  function applyStill(on) {
    var vids = document.querySelectorAll('video');
    if (on) { vids.forEach(function (v) { if (!v.paused) { v.pause(); pausedByUs.push(v); } }); }
    else { pausedByUs.forEach(function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }); pausedByUs = []; }
  }

  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function applyAll() {
    TOGGLES.forEach(function (k) { root.classList.toggle('a11y-' + k, !!state[k]); });
    applyStill(!!state.still);
    applySize();
    render();
  }

  /* ---------- UI ---------- */
  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="4.2" r="2.1" fill="currentColor"/><path d="M4 7.6c2.7.8 5.3 1.2 8 1.2s5.3-.4 8-1.2l.5 1.9c-2 .7-4.1 1.1-6.2 1.3v3.4l2.4 7.4-1.9.6L12 15.1l-2.8 7.1-1.9-.6 2.4-7.4v-3.4c-2.1-.2-4.2-.6-6.2-1.3z" fill="currentColor"/></svg>';
  var wrap = document.createElement('div'); wrap.id = 'a11y-root';
  wrap.innerHTML =
    '<button type="button" id="a11y-btn" aria-expanded="false" aria-controls="a11y-panel">' + ICON + '</button>' +
    '<div id="a11y-panel" role="dialog" aria-labelledby="a11y-h" hidden>' +
      '<div class="a-head"><h2 id="a11y-h" tabindex="-1"></h2><button type="button" class="a-x"><span aria-hidden="true">&times;</span></button></div>' +
      '<div class="a-size" role="group" aria-labelledby="a11y-sz"><span id="a11y-sz"></span>' +
        '<button type="button" class="a-dn"><span aria-hidden="true" style="font-size:13px">A</span></button>' +
        '<b aria-live="polite"></b>' +
        '<button type="button" class="a-up"><span aria-hidden="true" style="font-size:20px">A</span></button></div>' +
      '<div class="a-grid">' + TOGGLES.map(function (k) { return '<button type="button" class="a-opt" data-k="' + k + '" aria-pressed="false"></button>'; }).join('') + '</div>' +
      '<div class="a-foot"><button type="button" class="a-reset"></button><a class="a-stmt" href="/accessibility/"></a></div>' +
    '</div>' +
    '<div id="a11y-guide" aria-hidden="true"></div>';
  document.body.appendChild(wrap);
  var btn = wrap.querySelector('#a11y-btn'), panel = wrap.querySelector('#a11y-panel'), guide = wrap.querySelector('#a11y-guide');

  /* outline look: white over photos and dark areas, dark over light sections */
  /* data-host: one or more selectors separated by "|", tried in order; the first VISIBLE match wins.
     Re-checked when the page language changes (legal pages show a different header per language). */
  var vis = function (el) { return el === document.body || !!(el.offsetParent || el.getClientRects().length); };
  var findHost = function () { if (!HOST) return null; var sels = HOST.split('|');
    for (var i = 0; i < sels.length; i++) { var all = document.querySelectorAll(sels[i].trim());
      for (var j = 0; j < all.length; j++) if (vis(all[j])) return all[j]; } return null; };
  var hostEl = findHost();
  var placeBtn = function () { var h = findHost(); if (!h) return; hostEl = h;
    var before = h.querySelector('[data-a11y-before]');
    if (btn.parentNode !== h) { if (before) h.insertBefore(btn, before); else h.appendChild(btn); } };
  if (hostEl) {                                   // button lives in the site's header; the panel opens under it
    btn.classList.add('a11y-hosted'); wrap.classList.add('a11y-has-host'); placeBtn();
    new MutationObserver(function () { setTimeout(placeBtn, 0); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  if (LOOK === 'outline' && !hostEl) {
    wrap.classList.add('a11y-outline');
    var _c = document.createElement('canvas').getContext('2d');
    var lum = function (str) { _c.fillStyle = '#000'; _c.fillStyle = str; var m = _c.fillStyle;
      if (m[0] === '#') return [parseInt(m.substr(1, 2), 16), parseInt(m.substr(3, 2), 16), parseInt(m.substr(5, 2), 16), 1];
      var p = m.match(/[\d.]+/g) || [0, 0, 0, 0]; return [+p[0], +p[1], +p[2], p[3] === undefined ? 1 : +p[3]]; };
    var behindIsLight = function () {
      var r = btn.getBoundingClientRect(), st = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      for (var i = 0; i < st.length; i++) { var el = st[i];
        if (wrap.contains(el)) continue;
        if (/^(IMG|VIDEO|PICTURE|CANVAS|IFRAME)$/.test(el.tagName)) return false;
        var cs = getComputedStyle(el); if (cs.backgroundImage && cs.backgroundImage !== 'none') return false;
        var c = lum(cs.backgroundColor); if (c[3] > 0.5) return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255 > 0.6; }
      return true; };
    var _t = 0, lookCheck = function () { _t = 0; wrap.classList.toggle('on-light', behindIsLight()); };
    addEventListener('scroll', function () { if (!_t) _t = setTimeout(lookCheck, 60); }, { passive: true });
    addEventListener('resize', lookCheck); addEventListener('load', lookCheck); lookCheck();
    setInterval(function () { if (!document.hidden) lookCheck(); }, 1000);
  }

  function render() {
    btn.setAttribute('aria-label', t('open'));
    wrap.querySelector('#a11y-h').textContent = t('title');
    wrap.querySelector('#a11y-sz').textContent = t('size');
    wrap.querySelector('.a-dn').setAttribute('aria-label', t('smaller'));
    wrap.querySelector('.a-up').setAttribute('aria-label', t('larger'));
    wrap.querySelector('.a-dn').disabled = state.size === 0;
    wrap.querySelector('.a-up').disabled = state.size === SIZES.length - 1;
    wrap.querySelector('.a-size b').textContent = Math.round(SIZES[state.size] * 100) + '%';
    wrap.querySelector('.a-x').setAttribute('aria-label', t('close'));
    wrap.querySelector('.a-reset').textContent = t('reset');
    var a = wrap.querySelector('.a-stmt'); a.textContent = t('statement');
    a.href = STATEMENT || ('/accessibility/' + (lang() === 'he' ? '?lang=he' : ''));
    wrap.querySelectorAll('.a-opt').forEach(function (b) { var k = b.getAttribute('data-k'); b.textContent = t(k); b.setAttribute('aria-pressed', state[k] ? 'true' : 'false'); });
    panel.dir = root.dir || 'ltr'; panel.lang = lang();
  }

  function placePanel() {
    if (!hostEl) return;
    var r = btn.getBoundingClientRect(), w = panel.offsetWidth;
    if (r.top > innerHeight / 2) {                // host bar at the bottom of the screen: the panel opens above it
      panel.style.top = 'auto'; panel.style.bottom = Math.round(innerHeight - r.top + 10) + 'px';
      panel.style.maxHeight = 'calc(100vh - ' + Math.round(innerHeight - r.top + 24) + 'px)';
    } else {
      panel.style.top = Math.round(r.bottom + 10) + 'px'; panel.style.bottom = 'auto';
      panel.style.maxHeight = 'calc(100vh - ' + Math.round(r.bottom + 24) + 'px)';
    }
    var left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), innerWidth - w - 8);
    panel.style.left = Math.round(left) + 'px'; panel.style.right = 'auto';
  }
  function openPanel() { panel.hidden = false; placePanel(); btn.setAttribute('aria-expanded', 'true'); wrap.querySelector('#a11y-h').focus(); }
  function closePanel(focusBtn) { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (focusBtn) btn.focus(); }
  btn.addEventListener('click', function () { panel.hidden ? openPanel() : closePanel(false); });
  wrap.querySelector('.a-x').addEventListener('click', function () { closePanel(true); });
  wrap.querySelector('.a-dn').addEventListener('click', function () { if (state.size > 0) { state.size--; save(); applySize(); render(); } });
  wrap.querySelector('.a-up').addEventListener('click', function () { if (state.size < SIZES.length - 1) { state.size++; save(); applySize(); render(); } });
  wrap.querySelectorAll('.a-opt').forEach(function (b) {
    b.addEventListener('click', function () { var k = b.getAttribute('data-k'); state[k] = !state[k]; save(); applyAll(); });
  });
  wrap.querySelector('.a-reset').addEventListener('click', function () { state = { size: 0 }; save(); applyAll(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) closePanel(true); });
  document.addEventListener('click', function (e) { if (!panel.hidden && !wrap.contains(e.target) && !btn.contains(e.target)) closePanel(false); });
  document.addEventListener('mousemove', function (e) { if (state.guide) guide.style.top = e.clientY + 'px'; }, { passive: true });

  // labels follow the page language toggle
  new MutationObserver(render).observe(root, { attributes: true, attributeFilter: ['lang', 'dir'] });

  if (document.readyState === 'complete') applyAll(); else { render(); TOGGLES.forEach(function (k) { root.classList.toggle('a11y-' + k, !!state[k]); }); addEventListener('load', applyAll); }
})();
