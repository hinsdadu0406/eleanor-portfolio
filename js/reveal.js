/* ============================================================
   Scroll reveal —— 作品卡／gallery 進入視口時淡入並輕微上移
   - 原生 IntersectionObserver + CSS transition，零依賴
   - 只郁 opacity / transform，唔掂 layout
   - prefers-reduced-motion 或直接無 IO 支援 → 完全唔介入
   ============================================================ */

(function () {
  "use strict";

  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;

  var targets = document.querySelectorAll("[data-reveal]");
  if (!targets.length) return;

  var items = Array.prototype.slice.call(targets);

  items.forEach(function (el, i) {
    el.style.opacity = "0";
    el.style.transform = "translateY(14px)";
    el.dataset.revealIndex = String(i % 3);
  });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting || entry.target.dataset.revealed === "1") return;
      var el = entry.target;
      el.dataset.revealed = "1";

      var delay = Number(el.dataset.revealIndex || 0) * 60;
      el.style.transition =
        "opacity 550ms cubic-bezier(.22,1,.36,1) " + delay + "ms," +
        "transform 550ms cubic-bezier(.22,1,.36,1) " + delay + "ms";
      el.style.opacity = "1";
      el.style.transform = "none";

      io.unobserve(el);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });

  /* 延遲一幀先 observe：確保初始 opacity:0 已被繪製，transition 先會觸發 */
  requestAnimationFrame(function () {
    items.forEach(function (el) { io.observe(el); });
  });
})();
