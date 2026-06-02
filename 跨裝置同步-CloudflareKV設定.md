# 跨裝置同步（Cloudflare Pages + KV）設定

你目前的 Demo 原本用 `localStorage`，只會儲存在「本機瀏覽器」，所以不同裝置/不同人打開會睇唔到同一份資料。  
以下做法會改為：**把資料存到 Cloudflare KV（雲端）**，任何裝置打開同一網址都會讀到同一份狀態。

本專案已經準備好：
- 前端會優先讀寫 `/api/state`（雲端）
- 雲端失敗會 fallback 暫存 `localStorage`
- 後端使用 **Cloudflare Pages Functions**：`/functions/api/state.js`

---

## 1) GitHub Repo 應有的檔案/結構

請把以下檔案放到同一個 repo（跟你 Pages 專案連接的 repo）：

```text
/
  index.html                  # 你的 Demo（把「支付劵額-Demo.html」改名為 index.html）
  functions/
    api/
      state.js                # 雲端 API（已提供）
```

> 注意：首頁必須叫 `index.html`（全小寫），否則會 404。

---

## 2) Cloudflare 建立 KV Namespace

Cloudflare Dashboard → **Workers & Pages** → **KV** → Create a namespace

建議命名例如：`coupon_html_kv`

---

## 3) 把 KV 綁定到 Pages 專案

Cloudflare Dashboard → **Workers & Pages** → Pages → 選你的 project（例如 `coupon-html`）→ **Settings** → **Functions** / **Bindings**

新增 KV Binding：
- **Variable name（綁定名）**：`COUPON_KV`
- **KV namespace**：選你剛建立的 namespace（例如 `coupon_html_kv`）

> 綁定名必須是 `COUPON_KV`，因為 `functions/api/state.js` 會用 `env.COUPON_KV`。

---

## 4) Pages Build 設定（靜態站）

Pages → Settings → Build & deployments：
- Framework preset：`None`
- Build command：留空或 `true`
- Output directory：依你實際檔案位置
  - 如果 `index.html` 係 repo 根目錄 → `./`（或留空）
  - 如果 `index.html` 係 `public/index.html` → `public`

---

## 5) 驗證是否成功

部署完成後：

1. 開 `https://<你的專案>.pages.dev/`  
2. 隨便輸入一個金額 / 切換已使用  
3. 用另一部手機/電腦打開同一網址  
4. 應該會看到相同資料（狀態列會顯示「已從雲端載入 / 已同步到雲端」）

---

## 6)（可選）資料共用的注意事項

你選擇「全部人共用同一份資料、唔需要保護」，所以：
- 任何人有網址就可以改資料
- 最後寫入會覆蓋之前狀態（last write wins）

如之後想加簡單保護（例如共用 PIN），我可以幫你加一個簡單的「編輯密碼」機制。

