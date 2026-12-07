# Eleanor Cheng — Portfolio Site

純靜態網站：HTML + CSS + 少量 JS，零依賴、零 build，直接上 GitHub Pages。

## 改嘢指南（日常維護）

| 想改咩 | 改邊度 |
|---|---|
| Email | `js/config.js` 入面 `email`（一個位，全站 footer 自動更新） |
| 首頁年輪上嘅項目卡（角度、圈、文字） | `js/config.js` 入面 `wheel` |
| 項目文字／圖 | 對應 `projects/0X-*.html` 同 `images/projects/<slug>/` |
| 高清圖替換 | 用同名檔案覆蓋 `images/projects/<slug>/hero.jpg` 等即可 |
| 顏色／字體 | `css/style.css` 頂部 `:root` |

## GitHub Pages 部署步驟

1. 開一個新 repo（例如 `eleanor-portfolio`），把 **本資料夾內容**（不是外層）push 上去：
   ```
   cd site
   git init
   git add .
   git commit -m "portfolio site"
   git branch -M main
   git remote add origin https://github.com/<帳號>/eleanor-portfolio.git
   git push -u origin main
   ```
2. Repo → Settings → Pages → Source 選 `Deploy from a branch`，Branch 選 `main` / root → Save。
3. 等一兩分鐘，網址會係 `https://<帳號>.github.io/eleanor-portfolio/`。
   （所有連結都用相對路徑，放喺子路徑都唔會爛；日後綁 custom domain 亦唔使改 code。）
4. 驗證：開首頁、點入任一項目、確認圖片顯示同年輪會轉。

## 常見失敗

- 網站 404：確認 push 嘅係 `site` 資料夾**內容**（`index.html` 必須喺 repo 根目錄）。
- 樣式失效：確認 `css/style.css` 相對路徑冇改。
- 字體載入慢：Google Fonts CDN，首次會慢少少；斷網時會用系統字體 fallback，唔會爛版。
