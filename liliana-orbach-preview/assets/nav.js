/* liliana-orbach.com phone menu: the MENU button opens the menu panel from the right, like the Wix phone site. No outside code. */
(function () {
  "use strict";
  var b = document.querySelector(".mbtn"), nav = document.getElementById("mnav");
  if (!b || !nav) return;
  var x = nav.querySelector(".mclose");
  function set(open) {
    document.body.classList.toggle("menu-open", open);
    b.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) (x || nav).focus(); else b.focus();
  }
  b.addEventListener("click", function () { set(true); });
  if (x) x.addEventListener("click", function () { set(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && document.body.classList.contains("menu-open")) set(false); });
  document.addEventListener("click", function (e) {
    if (document.body.classList.contains("menu-open") && !nav.contains(e.target) && !b.contains(e.target)) set(false);
  });
  /* keyboard stays inside the open panel */
  nav.addEventListener("keydown", function (e) {
    if (e.key !== "Tab" || !document.body.classList.contains("menu-open")) return;
    var f = nav.querySelectorAll("a,button"), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
})();
