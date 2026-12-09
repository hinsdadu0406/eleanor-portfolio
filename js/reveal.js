/* ============================================================
   Scroll reveal —— 作品卡／gallery 進入視口時淡入並輕微上移
   - transition 預先喺 CSS 定義（html.js-reveal [data-reveal]）
   - JS 只負責開關 class，避免同一 tick 寫 transition + opacity 造成「閃」
   - 原生 IntersectionObserver，零依賴
   - prefers-reduced-motion 或直接無 IO 支援 → 完全唔介入
   ============================================================ */

(function () {
  "use strict";

  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;

  var targets = document.querySelectorAll("[data-reveal]");
  if (!targets.length) return;

  var items = Array.prototype.slice.call(targets);
  var root = document.documentElement;
  var isTouch = window.matchMedia("(hover: none)").matches || window.innerWidth <= 760;
  var step = isTouch ? 40 : 60;

  /* 先設好每張卡嘅 delay，再一次過打開 js-reveal。
     順序好重要：delay 要喺 class 之前設定，否則第一幀會用 0ms delay。 */
  items.forEach(function (el, i) {
    el.style.setProperty("--reveal-delay", (i % 3) * step + "ms");
  });
  root.classList.add("js-reveal");

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting || entry.target.classList.contains("revealed")) return;
      entry.target.classList.add("revealed");
      io.unobserve(entry.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });

  /* 延遲一幀先 observe：確保 opacity:0 已被 paint，class 切換先會觸發 transition */
  requestAnimationFrame(function () {
    items.forEach(function (el) { io.observe(el); });
  });

  /* 安全網：極少數情況 IO 被瀏覽器節流（背景 tab／省電模式）而唔 fire。
     2.5 秒後，仍未 reveal 的元素直接顯示（唔加 transition，避免閃）。 */
  setTimeout(function () {
    items.forEach(function (el) {
      if (!el.classList.contains("revealed")) {
        el.style.transition = "none";
        el.classList.add("revealed");
        el.style.transition = "";
      }
    });
  }, 2500);
})();
