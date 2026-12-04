/* liliana-orbach.com: galleries + lightbox. No outside code. */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function btn(cls, label, text) {
    var b = document.createElement("button");
    b.type = "button"; b.className = cls; b.setAttribute("aria-label", label); b.textContent = text;
    return b;
  }

  /* paginated grid: rows x cols per page, arrows when there is more */
  document.querySelectorAll(".g-grid").forEach(function (g) {
    var items = Array.prototype.slice.call(g.querySelectorAll(".g-i"));
    var per = parseInt(g.getAttribute("data-per"), 10) || items.length;
    if (items.length <= per) return;
    var page = 0, pages = Math.ceil(items.length / per);
    var count = document.createElement("span"); count.className = "g-count"; count.setAttribute("aria-live", "polite");
    var prev = btn("g-prev", "Previous images", "‹"), next = btn("g-next", "Next images", "›");
    function show() {
      items.forEach(function (it, i) { it.hidden = Math.floor(i / per) !== page; });
      count.textContent = (page + 1) + "/" + pages;
    }
    prev.onclick = function () { page = (page + pages - 1) % pages; show(); };
    next.onclick = function () { page = (page + 1) % pages; show(); };
    g.classList.add("paged"); g.appendChild(prev); g.appendChild(next); g.appendChild(count); show();
  });

  /* slideshow: one image, arrows */
  document.querySelectorAll(".g-slide").forEach(function (g) {
    var items = Array.prototype.slice.call(g.querySelectorAll(".g-i"));
    if (items.length < 2) return;
    var i = 0;
    var prev = btn("g-prev", "Previous image", "‹"), next = btn("g-next", "Next image", "›");
    var count = document.createElement("span"); count.className = "g-count"; count.setAttribute("aria-live", "polite");
    function show() { items.forEach(function (it, n) { it.hidden = n !== i; }); count.textContent = (i + 1) + "/" + items.length; }
    prev.onclick = function () { i = (i + items.length - 1) % items.length; show(); };
    next.onclick = function () { i = (i + 1) % items.length; show(); };
    g.appendChild(prev); g.appendChild(next); g.appendChild(count); show();
  });

  /* inquiry form: until the site has its own form inbox, it opens a ready email to Lili */
  document.querySelectorAll("form[data-mailto]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!f.reportValidity()) return;
      var d = new FormData(f), lines = [];
      ["first", "last", "email", "message"].forEach(function (k) { if (d.get(k)) lines.push(k.charAt(0).toUpperCase() + k.slice(1) + ": " + d.get(k)); });
      location.href = "mailto:" + f.getAttribute("data-mailto") + "?subject=" + encodeURIComponent(f.getAttribute("data-subject") || "Inquiry") +
        "&body=" + encodeURIComponent(lines.join("\n"));
    });
  });

  /* lightbox for every gallery image */
  var links = Array.prototype.slice.call(document.querySelectorAll("a.g-i"));
  if (!links.length) return;
  var dlg = document.createElement("dialog"); dlg.className = "lb"; dlg.setAttribute("aria-label", "Image viewer");
  dlg.innerHTML = '<figure><img alt=""><figcaption><strong></strong><span></span></figcaption></figure>';
  var close = btn("lb-close", "Close", "×"), lp = btn("lb-prev", "Previous image", "‹"), ln = btn("lb-next", "Next image", "›");
  dlg.appendChild(close); dlg.appendChild(lp); dlg.appendChild(ln); document.body.appendChild(dlg);
  var img = dlg.querySelector("img"), cap = dlg.querySelector("figcaption"), set = [], at = 0, opener = null;
  function load() {
    var a = set[at];
    img.src = a.getAttribute("data-full"); img.alt = a.getAttribute("data-title") || a.getAttribute("data-desc") || (a.querySelector("img") || {}).alt || "";
    cap.querySelector("strong").textContent = a.getAttribute("data-title") || "";
    cap.querySelector("span").textContent = a.getAttribute("data-desc") || "";
    cap.hidden = !(a.getAttribute("data-title") || a.getAttribute("data-desc"));
    lp.hidden = ln.hidden = set.length < 2;
  }
  links.forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (!dlg.showModal) return; /* very old browser: just open the image */
      e.preventDefault();
      var g = a.closest(".g-grid, .g-slide, .g-mason");
      set = g ? Array.prototype.slice.call(g.querySelectorAll("a.g-i")) : [a];
      at = set.indexOf(a); opener = a; load(); dlg.showModal(); close.focus();
    });
  });
  lp.onclick = function () { at = (at + set.length - 1) % set.length; load(); };
  ln.onclick = function () { at = (at + 1) % set.length; load(); };
  close.onclick = function () { dlg.close(); };
  dlg.addEventListener("close", function () { if (opener) opener.focus(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") lp.onclick();
    if (e.key === "ArrowRight") ln.onclick();
  });
  if (reduce) dlg.classList.add("still");
})();
