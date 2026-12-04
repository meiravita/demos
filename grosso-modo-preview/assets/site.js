/* grosso-modo.art: lightbox, video pause buttons, contact form. No outside code. */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function btn(cls, label, text) {
    var b = document.createElement("button");
    b.type = "button"; b.className = cls; b.setAttribute("aria-label", label); b.textContent = text;
    return b;
  }

  /* background videos: muted, looping, each with a pause button (WCAG 2.2.2) */
  document.querySelectorAll(".wv").forEach(function (box) {
    var v = box.querySelector("video.bgv"), b = box.querySelector(".vpause");
    if (!v || !b) return;
    function set(paused) {
      b.classList.toggle("paused", paused);
      b.textContent = paused ? "▶" : "❚❚";
      b.setAttribute("aria-label", paused ? "Play video" : "Pause video");
    }
    if (reduce) { v.removeAttribute("autoplay"); v.pause(); set(true); }
    b.addEventListener("click", function () {
      if (v.paused) { v.play(); set(false); } else { v.pause(); set(true); }
    });
  });

  /* contact form: until Grosso Modo has its own form inbox, it opens a ready email */
  document.querySelectorAll("form[data-mailto]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!f.reportValidity()) return;
      var d = new FormData(f), lines = [];
      f.querySelectorAll("[name]").forEach(function (el) {
        var lab = (el.closest("label") || {}).textContent || el.name;
        if (d.get(el.name)) lines.push(lab.replace(/\s*\*\s*$/, "").trim() + ": " + d.get(el.name));
      });
      location.href = "mailto:" + f.getAttribute("data-mailto") + "?subject=" + encodeURIComponent(f.getAttribute("data-subject") || "Message") +
        "&body=" + encodeURIComponent(lines.join("\n"));
    });
  });

  /* lightbox for every gallery picture */
  var links = Array.prototype.slice.call(document.querySelectorAll("a.g-i"));
  if (!links.length) return;
  var dlg = document.createElement("dialog"); dlg.className = "lb"; dlg.setAttribute("aria-label", "Image viewer");
  dlg.innerHTML = '<figure><img alt=""><figcaption><strong></strong><span></span></figcaption></figure>';
  var close = btn("lb-close", "Close", "×"), lp = btn("lb-prev", "Previous image", "‹"), ln = btn("lb-next", "Next image", "›");
  dlg.appendChild(close); dlg.appendChild(lp); dlg.appendChild(ln); document.body.appendChild(dlg);
  var img = dlg.querySelector("img"), cap = dlg.querySelector("figcaption"), set = [], at = 0, opener = null;
  function load() {
    var a = set[at];
    img.src = a.getAttribute("data-full");
    img.alt = (a.querySelector("img") || {}).alt || a.getAttribute("data-title") || "";
    cap.querySelector("strong").textContent = a.getAttribute("data-title") || "";
    cap.querySelector("span").textContent = a.getAttribute("data-desc") || "";
    cap.hidden = !(a.getAttribute("data-title") || a.getAttribute("data-desc"));
    lp.hidden = ln.hidden = set.length < 2;
  }
  links.forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (!dlg.showModal) return;
      e.preventDefault();
      var g = a.getAttribute("data-group");
      set = links.filter(function (x) { return x.getAttribute("data-group") === g; });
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
})();
