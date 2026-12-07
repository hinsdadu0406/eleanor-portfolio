/* ============================================================
   Eleanor Cheng portfolio — 主程式
   1. 年輪 hero：SVG 有機年輪（木色、樹心）＋ JS 假 3D 卡片
      —— 拖曳旋轉（有慣性），唔會劫持頁面捲動
      —— 卡片全部時間都可以點（後面自動縮細調暗做深度）
      —— reduced-motion：唔自動轉，但可以拖
   2. footer email 注入（資料源：config.js）
   3. 圖片 lightbox
   ============================================================ */

(function () {
  "use strict";

  var SITE = window.SITE || { email: "", wheel: [] };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- footer email ---------- */

  document.querySelectorAll("[data-email]").forEach(function (el) {
    var mail = SITE.email;
    if (!mail) return;
    el.textContent = mail;
    el.setAttribute("href", "mailto:" + mail);
  });

  var yearEl = document.querySelector("[data-year]");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* 由 bfcache 返回上一頁時，個別圖片可能未完成解碼 → 強制重載一次 */
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    document.querySelectorAll("img").forEach(function (img) {
      if (!img.complete || img.naturalWidth === 0) {
        var src = img.src;
        img.src = "";
        img.src = src;
      }
    });
  });

  /* ---------- 手機／降級索引 ---------- */

  var fallback = document.querySelector(".wheel-fallback");

  function fallbackHTML(p) {
    return (
      '<a href="' + p.url + '">' +
      '<span class="wn-num">' + p.num + "</span>" +
      '<span class="wn-title">' + p.title + "</span>" +
      '<span class="wn-meta">' + p.meta + "</span>" +
      "</a>"
    );
  }

  if (fallback) {
    /* 年輪按年份圈排；文字索引按項目編號 01→09 排 */
    var sorted = SITE.wheel.slice().sort(function (a, b) {
      return Number(a.num) - Number(b.num);
    });
    fallback.innerHTML = sorted.map(fallbackHTML).join("");
  }

  /* ---------- 年輪 hero（假 3D） ---------- */

  var stage = document.querySelector(".wheel-stage");

  if (stage) {
    var SVG_NS = "http://www.w3.org/2000/svg";
    var R0 = 110;          // 最內圈半徑（2020）
    var STEP = 62;         // 每圈間距
    var FLAT = 0.42;       // 橢圓壓扁率（模擬俯視傾角）
    var RINGS = 7;         // 2020–2026
    var VW = 1120, VH = 760;
    var CONTENT_MID = 94;  // 內容（年輪＋根）上下不對稱，置中補償

    var fitEl = document.createElement("div");
    fitEl.className = "wheel-fit";
    stage.appendChild(fitEl);

    /* --- SVG：有機年輪 --- */
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "wheel-svg");
    svg.setAttribute("viewBox", "-560 -280 1120 760");
    svg.setAttribute("aria-hidden", "true");

    function wobbleRingPath(rx, ry, seed) {
      var pts = [];
      for (var i = 0; i < 72; i++) {
        var a = (i / 72) * Math.PI * 2;
        var f = 1 + 0.032 * Math.sin(3 * a + seed) + 0.02 * Math.sin(7 * a + seed * 1.7);
        pts.push([Math.cos(a) * rx * f, Math.sin(a) * ry * f]);
      }
      var d = "";
      for (var j = 0; j < pts.length; j++) {
        d += (j === 0 ? "M" : "L") + pts[j][0].toFixed(1) + " " + pts[j][1].toFixed(1);
      }
      return d + "Z";
    }

    for (var ri = 0; ri < RINGS; ri++) {
      var rr = R0 + ri * STEP;
      var path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("d", wobbleRingPath(rr, rr * FLAT, ri * 2.3));
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", "var(--wood)");
      path.setAttribute("stroke-width", ri === RINGS - 1 ? "1.6" : "1.2");
      path.setAttribute("stroke-opacity", ri === RINGS - 1 ? "0.7" : String(0.62 - ri * 0.05));
      svg.appendChild(path);

      /* 只標最內／最外兩圈，其餘年份留白（避免細螢幕擠埋一齊） */
      if (ri === 0 || ri === RINGS - 1) {
        var label = document.createElementNS(SVG_NS, "text");
        label.setAttribute("x", ri === RINGS - 1 ? rr - 54 : rr + 10);
        label.setAttribute("y", "4");
        label.textContent = String(2020 + ri);
        label.setAttribute("style", "font: 11px var(--sans); fill: var(--muted); opacity: 0.85;");
        svg.appendChild(label);
      }
    }

    /* 樹心（pith） */
    var pith = document.createElementNS(SVG_NS, "circle");
    pith.setAttribute("r", "5");
    pith.setAttribute("fill", "var(--wood)");
    pith.setAttribute("fill-opacity", "0.9");
    svg.appendChild(pith);

    var heart = document.createElementNS(SVG_NS, "ellipse");
    heart.setAttribute("rx", "38");
    heart.setAttribute("ry", "16");
    heart.setAttribute("fill", "none");
    heart.setAttribute("stroke", "var(--wood)");
    heart.setAttribute("stroke-opacity", "0.45");
    svg.appendChild(heart);

    /* 極簡樹幹：淡木色填充＋兩條主根，打破「行星環」聯想 */
    var trunkPath = document.createElementNS(SVG_NS, "path");
    trunkPath.setAttribute(
      "d",
      "M -58 196 C -56 258 -58 300 -64 332 C -104 366 -150 390 -190 400 " +
      "C -132 398 -82 380 -50 350 L 50 350 C 82 380 132 398 190 400 " +
      "C 150 390 104 366 64 332 C 58 300 56 258 58 196 Z"
    );
    trunkPath.setAttribute("fill", "var(--wood)");
    trunkPath.setAttribute("fill-opacity", "0.14");
    trunkPath.setAttribute("stroke", "var(--wood)");
    trunkPath.setAttribute("stroke-width", "1.2");
    trunkPath.setAttribute("stroke-opacity", "0.55");
    svg.appendChild(trunkPath);

    [
      "M 0 350 C 2 390 -2 430 0 462",
      "M -96 372 C -110 398 -126 412 -146 420",
      "M 96 372 C 110 398 126 412 146 420"
    ].forEach(function (d) {
      var ln = document.createElementNS(SVG_NS, "path");
      ln.setAttribute("d", d);
      ln.setAttribute("fill", "none");
      ln.setAttribute("stroke", "var(--wood)");
      ln.setAttribute("stroke-width", "1.2");
      ln.setAttribute("stroke-opacity", "0.55");
      ln.setAttribute("stroke-linecap", "round");
      svg.appendChild(ln);
    });

    fitEl.appendChild(svg);

    /* --- 節點：細點（帶編號）＋ hover 展開資料卡 --- */
    function nodeHTML(p) {
      return (
        '<span class="wn-dot">' + p.num + "</span>" +
        '<span class="wn-card">' +
        '<span class="wn-title">' + p.title + "</span>" +
        '<span class="wn-meta">' + p.meta + "</span>" +
        "</span>"
      );
    }

    var cards = SITE.wheel.map(function (p) {
      var a = document.createElement("a");
      a.className = "wheel-node";
      a.href = p.url;
      a.innerHTML = nodeHTML(p);
      fitEl.appendChild(a);
      return { el: a, theta: p.theta, r: R0 + p.ring * STEP };
    });

    /* --- 尺寸適配：年輪隨屏幕縮放；節點反縮放保持可讀 --- */
    var fitScale = 1;
    function fit() {
      var w = stage.clientWidth || 1;
      var h = stage.clientHeight || 1;
      fitScale = Math.min(w / (VW + 40), h / (VH + 40), 1.12);
      fitEl.style.setProperty("--wscale", String(fitScale));
      fitEl.style.marginTop = (-CONTENT_MID * fitScale).toFixed(1) + "px";
      svg.querySelectorAll("text").forEach(function (t) {
        t.setAttribute("style", "font: " + (11 / fitScale).toFixed(1) + "px var(--sans); fill: var(--muted); opacity: 0.85;");
      });
    }
    fit();
    window.addEventListener("resize", function () { fit(); place(); });

    /* --- 旋轉：慢速自轉＋拖曳慣性＋懸停平滑減速（唔會突然停） --- */
    var spin = 0;
    var vel = 0;
    var speed = 0.04;        // 目前每幀速度，向 target 平滑過渡
    var visible = true;
    var hoveringStage = false;
    var hoveringNode = false;
    var dragging = false;
    var lastX = 0;
    var movedTotal = 0;

    function place() {
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        var a = ((c.theta + spin) * Math.PI) / 180;
        var sin = Math.sin(a);
        var cos = Math.cos(a);
        var d = (sin + 1) / 2;
        /* 用 transform 定位（唔掂 left/top，避免每帧 reflow → 唔卡） */
        var s = ((0.9 + 0.16 * d) / fitScale).toFixed(3);
        c.el.style.transform =
          "translate(" + (cos * c.r).toFixed(1) + "px," + (sin * c.r * FLAT).toFixed(1) + "px)" +
          " translate(-50%, -50%) scale(" + s + ")";
        /* zIndex／opacity 分段更新，減少無謂 style 寫入 */
        var z = String(10 + Math.round((d * 90) / 5) * 5);
        if (c._z !== z) { c.el.style.zIndex = z; c._z = z; }
        /* 經過右側年份標籤帶時虛化，唔好擋住年份 */
        var sinLim = 21 / (FLAT * c.r);
        var ghost = 0;
        if (cos > 0 && Math.abs(sin) < sinLim) ghost = 1 - Math.abs(sin) / sinLim;
        var o = ((0.6 + 0.4 * d) * (1 - 0.62 * ghost)).toFixed(2);
        /* 淡色只套落粒點；展開嘅資料卡保持全黑字、唔受深度影響 */
        if (c._o !== o) { c.el.style.setProperty("--dot-opacity", o); c._o = o; }
        /* 上半圈嘅節點：資料卡向下展開；下半圈：向上展開 */
        c.el.classList.toggle("flip", sin < 0);
      }
    }

    place();

    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
    }).observe(stage);

    stage.addEventListener("pointerenter", function () { hoveringStage = true; });
    stage.addEventListener("pointerleave", function () { hoveringStage = false; });
    cards.forEach(function (c) {
      c.el.addEventListener("pointerenter", function () { hoveringNode = true; });
      c.el.addEventListener("pointerleave", function () { hoveringNode = false; });
    });

    if (!reduceMotion) {
      (function loop() {
        if (visible) {
          /* 只有滑鼠指住節點先停（平滑減速）；其他時候照常轉 */
          var target = (dragging || hoveringNode) ? 0 : 0.04;
          speed += (target - speed) * 0.08;
          if (Math.abs(vel) > 0.002) { spin += vel; vel *= 0.94; }
          spin += speed;
          if (spin > 360) spin -= 360;
          if (spin < 0) spin += 360;
          place();
        }
        window.requestAnimationFrame(loop);
      })();
    } else {
      place();
    }

    /* 拖曳旋轉（滑鼠／觸控；touch-action: pan-y 令手機直掃照樣捲頁） */
    stage.addEventListener("pointerdown", function (e) {
      dragging = true;
      lastX = e.clientX;
      movedTotal = 0;
      stage.classList.add("dragging");
    });

    window.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastX;
      lastX = e.clientX;
      movedTotal += Math.abs(dx);
      vel -= dx * 0.012;
      if (vel > 4) vel = 4;
      if (vel < -4) vel = -4;
      if (!reduceMotion) {
        spin -= dx * 0.25;
        place();
      }
    });

    window.addEventListener("pointerup", function () {
      dragging = false;
      stage.classList.remove("dragging");
    });

    /* 拖完唔要誤觸連結 */
    stage.addEventListener(
      "click",
      function (e) {
        if (movedTotal > 6) {
          e.preventDefault();
          e.stopPropagation();
          movedTotal = 0;
        }
      },
      true
    );
  }

  /* ---------- lightbox ---------- */

  var lb = document.querySelector(".lb");
  if (lb) {
    var lbImg = lb.querySelector("img");
    document.querySelectorAll(".gallery img, .project-hero img, .about-hero img").forEach(function (img) {
      img.addEventListener("click", function () {
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt;
        lb.hidden = false;
      });
    });
    function closeLb() {
      lb.hidden = true;
      lbImg.src = "";
    }
    lb.addEventListener("click", closeLb);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !lb.hidden) closeLb();
    });
  }
})();
