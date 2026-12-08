/* ameizing-style language toggle (one round button: globe, current language, arrow; opens a list).
   Shared file: <script src="/lilimei-vintage-preview/assets/lang-toggle.js" defer></script>. It finds the page's existing
   language control and turns it into the dropdown, keeping the site's own switching logic:
     1. a box of buttons with data-lang / data-l  (.lang, .lang-toggle, #langs)  -> the buttons become the list
     2. one-button toggles  <button class="tog" onclick="setLang('he')">  (legal pages)  -> list of both languages
     3. a header link to the other-language page  <a lang="he" href="he.html">  (demos)  -> list with both pages
   Colors follow the header: the button takes the surrounding text color; the list is dark on dark headers
   and white on light ones. Keyboard: Enter/Space opens, arrows move, Escape closes. */
(function () {
  if (window.__amzLT) return; window.__amzLT = true;
  var NAMES = { en: 'English', he: 'עברית', es: 'Español', de: 'Deutsch', ar: 'العربية' };
  var SHORT = { en: 'EN', he: 'עב', es: 'ES', de: 'DE', ar: 'ع' };
  var WORD = { en: 'Language', he: 'שפה', es: 'Idioma', de: 'Sprache', ar: 'اللغة' };
  var GLOBE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9s1.3-6.3 3.8-9z"/></svg>';
  var CARET = '<svg class="lt-caret" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';

  var st = document.createElement('style'); st.id = 'lt-shared-css';
  st.textContent = [
    '.lt-wrap{position:relative;display:inline-flex;vertical-align:middle}',
    '.lt-btn{display:inline-flex;align-items:center;gap:7px;background:none;border:1.5px solid currentColor;border-radius:999px;padding:6px 13px;min-height:34px;font-family:inherit;font-weight:700;font-size:13px;line-height:1;color:inherit;cursor:pointer;letter-spacing:0;text-transform:none;white-space:nowrap}',
    '.lt-btn svg{width:15px;height:15px;flex:none}',
    '.lt-btn .lt-caret{width:10px;height:10px;transition:transform .2s}',
    '.lt-wrap.open .lt-caret{transform:rotate(180deg)}',
    '.lt-btn:focus-visible{outline:3px solid currentColor;outline-offset:3px}',
    '.lt-list{display:none!important;position:absolute;top:calc(100% + 8px);inset-inline-end:0;flex-direction:column;gap:2px;padding:6px;border-radius:12px;min-width:140px;z-index:200;box-shadow:0 10px 30px rgba(0,0,0,.3);border:1px solid rgba(128,128,128,.3)}',
    '.lt-wrap.open .lt-list{display:flex!important}',
    '.lt-list>*{display:block!important;width:100%;box-sizing:border-box;text-align:start;padding:10px 12px!important;min-height:40px!important;font-family:inherit;font-size:15px!important;font-weight:500;letter-spacing:0!important;text-transform:none!important;border:0!important;border-radius:8px;background:none!important;color:inherit!important;opacity:.85;text-decoration:none!important;cursor:pointer;margin:0!important;line-height:1.3}',
    '.lt-list>*:hover,.lt-list>*:focus-visible{opacity:1;background:rgba(128,128,128,.15)!important}',
    '.lt-list>.on{opacity:1;font-weight:800}',
    '.lt-list>.on::after{content:" \\2713"}',
    '@media(max-width:600px){.lt-btn{padding:5px 9px;min-height:30px;gap:5px;font-size:12px}.lt-btn svg{width:13px;height:13px}}'
  ].join('\n');
  document.head.appendChild(st);

  function isLight(c) { var m = String(c).match(/[\d.]+/g); if (!m) return true; return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255 > 0.55; }

  /* build one dropdown. items: [{code, el}] where el is the clickable thing (moved into the list). */
  function build(anchor, items, current, listEl) {
    var acs0 = getComputedStyle(anchor), acs = {};   // read before our classes change it
    ['position', 'top', 'right', 'bottom', 'left', 'zIndex', 'backgroundColor', 'boxShadow'].forEach(function (p) { acs[p] = acs0[p]; });
    var acsColor = getComputedStyle(anchor.querySelector('button:not(.active),a:not(.active)') || anchor.querySelector('button,a') || anchor).color;   // not the highlighted one (white on its dark pill)
    var wrap = document.createElement('div'); wrap.className = 'lt-wrap';
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'lt-btn'; btn.setAttribute('aria-expanded', 'false');
    var list = listEl || document.createElement('div'); list.classList.add('lt-list');
    if (!list.id) list.id = 'lt-list-' + Math.random().toString(36).slice(2, 7);
    btn.setAttribute('aria-controls', list.id);
    if (/fixed|absolute/.test(acs.position)) {        // a floating switch: the new button floats in the same spot, same backdrop
      ['position', 'top', 'right', 'bottom', 'left', 'zIndex'].forEach(function (p) { wrap.style[p] = acs[p]; });
      // pin ONE corner only: computed style gives all four sides in px, and a phone's screen grows when the
      // address bar hides on scroll, so top+bottom together stretched the button into a tall oval (Lili 8.12.26)
      if (acs.top !== 'auto') wrap.style.bottom = 'auto';
      if (acs.right !== 'auto' && acs.left !== 'auto') wrap.style.left = 'auto';
      wrap.style.height = 'auto'; wrap.style.alignItems = 'flex-start';
      btn.style.background = acs.backgroundColor; btn.style.boxShadow = acs.boxShadow; btn.style.borderColor = 'transparent';
      wrap.style.color = acsColor;
    }
    anchor.parentNode.insertBefore(wrap, anchor);
    wrap.appendChild(btn); wrap.appendChild(list);
    items.forEach(function (it) { if (it.el.parentNode !== list) list.appendChild(it.el);
      it.el.textContent = NAMES[it.code] || it.el.textContent; it.el.setAttribute('lang', it.code);
      it.el.removeAttribute('aria-label'); it.el.removeAttribute('style'); it.el.classList.remove('active'); it.el.removeAttribute('aria-pressed'); });
    function theme() { var light = isLight(getComputedStyle(wrap).color);
      list.style.background = light ? '#141414' : '#fff'; list.style.color = light ? '#fff' : '#15131a'; }
    function paint() { var l = current(); if (!NAMES[l]) l = 'en';
      btn.innerHTML = GLOBE + '<span aria-hidden="true">' + SHORT[l] + '</span>' + CARET;
      btn.setAttribute('aria-label', (WORD[l] || WORD.en) + ': ' + NAMES[l]);
      items.forEach(function (it) { var on = it.code === l; it.el.classList.toggle('on', on); it.el.setAttribute('aria-current', on ? 'true' : 'false'); });
      theme(); }
    function open(o) { wrap.classList.toggle('open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      if (o) { theme(); var c = list.querySelector('.on') || items[0].el; c && c.focus(); } }
    btn.addEventListener('click', function (e) { e.stopPropagation(); open(!wrap.classList.contains('open')); });
    items.forEach(function (it) { it.el.addEventListener('click', function () { setTimeout(function () { paint(); open(false); if (document.body.contains(btn)) btn.focus(); }, 0); }); });
    document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) open(false); });
    wrap.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && wrap.classList.contains('open')) { open(false); btn.focus(); }
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && wrap.classList.contains('open')) { e.preventDefault();
        var els = items.map(function (x) { return x.el; }), i = els.indexOf(document.activeElement);
        i = (i + (e.key === 'ArrowDown' ? 1 : -1) + els.length) % els.length; els[i].focus(); } });
    wrap.addEventListener('focusout', function () { setTimeout(function () { if (!wrap.contains(document.activeElement)) open(false); }, 0); });
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'class'] });
    if (document.body) new MutationObserver(paint).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    paint();
    return { paint: paint };
  }
  function htmlLang() { return (document.documentElement.lang || 'en').slice(0, 2).toLowerCase(); }

  function init() {
    /* 1. boxes of language buttons */
    document.querySelectorAll('.lang, .lang-toggle, #langs').forEach(function (box) {
      if (box.closest('.lt-wrap') || box.dataset.lt) return;
      var bs = [].slice.call(box.querySelectorAll('button[data-lang], button[data-l]'));
      if (bs.length < 2) return; box.dataset.lt = '1';
      var items = bs.map(function (b) { return { code: (b.getAttribute('data-lang') || b.getAttribute('data-l')).slice(0, 2), el: b }; });
      // remember which one the site marks active, before we take over the class names
      items.forEach(function (it) { if (it.el.classList.contains('active') || it.el.getAttribute('aria-pressed') === 'true') it.el.classList.add('on-site'); });
      items.forEach(function (it) { it.el.addEventListener('click', function () { items.forEach(function (x) { x.el.classList.toggle('on-site', x === it); }); }); });
      box.removeAttribute('aria-label');                 // keep the site's class names: its own scripts may still look for them
      build(box, items, function () { var a = items.filter(function (it) { return it.el.classList.contains('on-site'); })[0]; return a ? a.code : htmlLang(); }, box);
    });
    /* 2. one-button toggles on the legal pages (each language block has its own header) */
    document.querySelectorAll('button.tog').forEach(function (tg) {
      if (tg.closest('.lt-wrap')) return;
      var block = tg.closest('[lang]'), here = ((block && block.getAttribute('lang')) || htmlLang()).slice(0, 2);
      var m = (tg.getAttribute('onclick') || '').match(/setLang\(['"](\w+)['"]\)/), other = m ? m[1] : (here === 'he' ? 'en' : 'he');
      var self = document.createElement('button'); self.type = 'button';
      var oth = document.createElement('button'); oth.type = 'button';
      oth.addEventListener('click', function () { if (typeof window.setLang === 'function') window.setLang(other); else tg.click(); });
      self.addEventListener('click', function () {});
      var items = here === 'he' || other === 'en' ? [{ code: 'en', el: here === 'en' ? self : oth }, { code: 'he', el: here === 'he' ? self : oth }]
                                                    : [{ code: here, el: self }, { code: other, el: oth }];
      build(tg, items, function () { return here; });
      tg.remove();
    });
    /* 3. a header link to the other-language page */
    document.querySelectorAll('header a[lang][href$=".html"], header a[lang][href*=".html?"]').forEach(function (a) {
      if (a.closest('.lt-wrap')) return;
      var other = a.getAttribute('lang').slice(0, 2), here = htmlLang();
      if (other === here) return;
      var self = document.createElement('a'); self.href = location.pathname.split('/').pop() || './'; self.addEventListener('click', function (e) { e.preventDefault(); });
      var oth = a.cloneNode(false); oth.removeAttribute('class');
      var items = [{ code: 'en', el: here === 'en' ? self : oth }, { code: 'he', el: here === 'he' ? self : oth }];
      if (here !== 'en' && here !== 'he') items = [{ code: here, el: self }, { code: other, el: oth }];
      build(a, items, function () { return here; });
      a.remove();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
