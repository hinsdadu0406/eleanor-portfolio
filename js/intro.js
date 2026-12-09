/* ============================================================
   首頁入場動畫 —— 年輪由內到外逐圈畫出 → 樹幹 → 主頁浮現
   - 只喺 session 首次、且非 prefers-reduced-motion 時播
   - 年輪本體由 main.js 畫；呢個檔只控制 stroke / opacity
   - 測試用：?replay=1 強制重播、?slow=1 放慢 3 倍
   ============================================================ */

(function () {
  "use strict";

  var root = document.documentElement;
  if (!root.classList.contains("intro-pending")) return;

  var svg = document.querySelector(".wheel-svg");
  if (!svg || typeof svg.animate !== "function") {
    root.classList.remove("intro-pending");
    return;
  }

  var SLOW = /[?&]slow=1/.test(location.search) ? 3 : 1;
  function ms(n) { return n * SLOW; }

  /* main.js 已經畫好正規年輪：前 7 條 path 係年輪，後 5 條係樹幹 */
  var paths = Array.prototype.slice.call(svg.querySelectorAll("path"));
  var rings = paths.slice(0, 7);
  var trunks = paths.slice(7);
  var pith = svg.querySelector("circle");
  var heart = svg.querySelector("ellipse");
  var labels = Array.prototype.slice.call(svg.querySelectorAll("text"));
  var nodes = Array.prototype.slice.call(document.querySelectorAll(".wheel-node"));
  var brand = document.querySelector(".brand");
  var chrome = [].concat(
    Array.prototype.slice.call(document.querySelectorAll(".site-nav")),
    Array.prototype.slice.call(document.querySelectorAll(".works")),
    Array.prototype.slice.call(document.querySelectorAll(".wheel-fallback")),
    Array.prototype.slice.call(document.querySelectorAll(".hero-note"))
  );

  if (!paths.length) {
    root.classList.remove("intro-pending");
    return;
  }

  function prep(p) {
    var len = p.getTotalLength();
    p.style.strokeDasharray = len + " " + len;
    p.style.strokeDashoffset = String(len);
    return len;
  }

  var anims = [];
  function draw(p, delay, duration) {
    var len = prep(p);
    anims.push(p.animate(
      [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
      { duration: ms(duration), delay: ms(delay), easing: "cubic-bezier(.4,0,.2,1)", fill: "both" }
    ));
  }
  /* 只郁 opacity：唔好掂 transform，否則會覆蓋 main.js 每幀計緊嘅節點位置 */
  function fadeOnly(el, delay, duration) {
    anims.push(el.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: ms(duration), delay: ms(delay), easing: "ease-out", fill: "both" }
    ));
  }

  /* 樹心 → 7 圈 → 5 條樹幹 → 名字 → 各元素重疊 crossfade 進場 */
  if (pith) fadeOnly(pith, 40, 360);
  if (heart) fadeOnly(heart, 260, 520);
  rings.forEach(function (p, i) { draw(p, 160 + i * 115, 680); });
  trunks.forEach(function (p, i) { draw(p, 980 + i * 100, 620); });
  labels.forEach(function (t) { fadeOnly(t, 1180, 620); });
  nodes.forEach(function (n, i) { fadeOnly(n, 1700 + i * 75, 780); });
  if (brand) fadeOnly(brand, 2300, 1100);
  chrome.forEach(function (el, i) { fadeOnly(el, 2600 + i * 180, 1100); });

  svg.style.visibility = "visible";

  var done = false;
  function finish() {
    if (done) return;
    done = true;
    paths.forEach(function (p) {
      p.style.strokeDasharray = "none";
      p.style.strokeDashoffset = "0";
    });
    [pith, heart, brand].concat(labels, chrome).forEach(function (el) {
      if (!el) return;
      el.style.opacity = "";
      el.style.transform = "";
    });
    /* 節點 transform 係 main.js 定位用，只清 opacity */
    nodes.forEach(function (n) { n.style.opacity = ""; });
    anims.forEach(function (a) { a.cancel(); });
    root.classList.remove("intro-pending");
    try { sessionStorage.setItem("eleanorIntroSeen", "1"); } catch (e) {}
  }

  anims[anims.length - 1].finished.then(finish, finish);
  ["wheel", "touchstart", "pointerdown", "keydown"].forEach(function (evt) {
    window.addEventListener(evt, finish, { once: true, passive: true });
  });

  /* 安全網：背景 tab／省電模式會節流 rAF，animation.finished 可能永不 resolve，
     intro-pending 就會永久卡住、成個首頁內容消失。最長 6 秒後強制完成。 */
  setTimeout(finish, 6000);
})();
