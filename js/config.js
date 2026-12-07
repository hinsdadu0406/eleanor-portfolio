/* ============================================================
   站點設定 — 想改嘢多數係改呢個檔
   EMAIL：全站 footer 自動代入（改呢度就得）
   WHEEL：首頁年輪上嘅節點（細點，hover 展開資料卡）
     ring  : 0 = 最內圈（2020）… 6 = 最外圈（2026）
     theta : 節點喺圈上嘅角度（0-360，隨便調唔會壞）
     將來加項目：複製一行、改 num/ring/theta/url 就得
     （節點係細點，加幾多個都唔會迫爆）
   ============================================================ */

window.SITE = {
  email: "hello@eleanorcheng.com",

  rings: { inner: 2020, outer: 2026 },

  wheel: [
    { num: "08", title: "450 Chair",                meta: "2020 · Taiwan",   ring: 0, theta: 66,  url: "projects/08-450-chair.html" },
    { num: "09", title: "House of Rooms",           meta: "2022",            ring: 2, theta: 317, url: "projects/09-house-of-rooms.html" },
    { num: "05", title: "Paper-folding Art Museum", meta: "2023",            ring: 3, theta: 257, url: "projects/05-paper-folding-art-museum.html" },
    { num: "07", title: "Water House",              meta: "2023 · Lei Yue Mun", ring: 3, theta: 13, url: "projects/07-water-house.html" },
    { num: "04", title: "Lar Dupla",                meta: "2024 · Macau",    ring: 4, theta: 169, url: "projects/04-lar-dupla.html" },
    { num: "06", title: "Municipal Service Building", meta: "2024 · Shek Tong Tsui", ring: 4, theta: 54, url: "projects/06-municipal-service-building.html" },
    { num: "01", title: "Yau Ma Tei Greenewal",     meta: "2025 · Hong Kong", ring: 5, theta: 210, url: "projects/01-yau-ma-tei-greenewal.html" },
    { num: "02", title: "A Journey of Growth",      meta: "2025 · Tai O",    ring: 5, theta: 119, url: "projects/02-a-journey-of-growth.html" },
    { num: "03", title: "Business School",          meta: "2026",            ring: 6, theta: 336, url: "projects/03-business-school.html" }
  ]
};
