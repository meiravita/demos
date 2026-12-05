/* LILIMEI WhatsApp button: white outline logo (Meirav 29.11.26, no green).
   White over photos and dark areas; switches to a dark outline over light (cream) sections
   so it never disappears. Checks what is behind the button on scroll and resize. */
(function () {
  var b = document.querySelector('.wa'); if (!b) return;
  var cv = document.createElement('canvas').getContext('2d');
  function rgb(s) { cv.fillStyle = '#000'; cv.fillStyle = s; var m = cv.fillStyle; if (m[0] === '#') return [parseInt(m.substr(1, 2), 16), parseInt(m.substr(3, 2), 16), parseInt(m.substr(5, 2), 16), 1];
    var p = m.match(/[\d.]+/g) || [0, 0, 0, 0]; return [+p[0], +p[1], +p[2], p[3] === undefined ? 1 : +p[3]]; }
  function light() {
    var r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    var stack = document.elementsFromPoint(x, y);
    for (var i = 0; i < stack.length; i++) {
      var el = stack[i];
      if (el === b || b.contains(el) || (el.closest && el.closest('#a11y-root'))) continue;
      if (/^(IMG|VIDEO|PICTURE|CANVAS|IFRAME)$/.test(el.tagName)) return false;   // photo: keep white
      var cs = getComputedStyle(el);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return false;
      var c = rgb(cs.backgroundColor);
      if (c[3] > 0.5) return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255 > 0.6;
    }
    return true;   // page background (cream)
  }
  var t = 0;
  function check() { t = 0; b.classList.toggle('on-light', light()); }
  function q() { if (!t) t = setTimeout(check, 60); }   // timer, not rAF: keeps working in background tabs
  addEventListener('scroll', q, { passive: true }); addEventListener('resize', q);
  addEventListener('load', check); check();
  setInterval(function () { if (!document.hidden) check(); }, 1000);   // safety net (momentum scrolling on phones)
})();
