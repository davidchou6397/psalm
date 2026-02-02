# Vercel 部署指南

## 🚀 快速部署步驟

### 方法 1：使用 Vercel CLI（推薦）

#### 1. 安裝 Vercel CLI
```cmd
npm install -g vercel
```

#### 2. 登入 Vercel
```cmd
vercel login
```
選擇登入方式（GitHub/GitLab/Email）

#### 3. 部署
```cmd
cd psalm-vercel
vercel
```

按照提示操作：
- Set up and deploy? **Y**
- Which scope? 選擇你的帳號
- Link to existing project? **N**
- What's your project's name? **psalm-recommender**
- In which directory is your code located? **./**
- Want to override settings? **N**

#### 4. 設定環境變數（選填）
```cmd
vercel env add OPENAI_API_KEY
```
輸入你的 OpenAI API Key（如果要使用 AI 推薦）

#### 5. 生產部署
```cmd
vercel --prod
```

完成！你會得到一個網址，例如：`https://psalm-recommender.vercel.app`

---

### 方法 2：使用 Vercel 網頁介面

#### 1. 上傳到 GitHub

先將專案上傳到 GitHub：

```cmd
cd psalm-vercel
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/你的用戶名/psalm-recommender.git
git push -u origin main
```

#### 2. 連接 Vercel

1. 訪問 https://vercel.com/
2. 點擊「New Project」
3. 選擇「Import Git Repository」
4. 選擇你的 GitHub 倉庫
5. 點擊「Import」

#### 3. 配置專案

- Framework Preset: **Vite**
- Root Directory: **./（預設）**
- Build Command: **npm run build**
- Output Directory: **dist**

#### 4. 設定環境變數（選填）

在「Environment Variables」區塊：
- Name: `OPENAI_API_KEY`
- Value: 你的 OpenAI API Key
- 選擇所有環境（Production, Preview, Development）

#### 5. 部署

點擊「Deploy」，等待 2-3 分鐘完成部署。

---

## 📁 專案結構

```
psalm-vercel/
├── api/
│   └── recommend.js       ← Serverless Function（後端 API）
├── src/
│   ├── App.jsx           ← React 主組件
│   ├── App.css           ← 樣式
│   └── main.jsx          ← 入口
├── public/               ← 靜態資源
├── index.html            ← HTML 模板
├── package.json          ← 依賴配置
├── vite.config.js        ← Vite 配置
└── vercel.json           ← Vercel 配置

```

---

## 🔧 本地測試

部署前先本地測試：

```cmd
cd psalm-vercel

# 安裝依賴
npm install

# 本地運行
npm run dev
```

訪問 `http://localhost:3000`

---

## 🌐 關於環境變數

### 可選配置

`OPENAI_API_KEY` 是**可選的**：

- ✅ **有設定**：使用 AI 智能推薦
- ✅ **沒設定**：使用本地關鍵字匹配推薦

即使不設定 API Key，系統也能正常運作！

### 設定方式

**CLI 方式**：
```cmd
vercel env add OPENAI_API_KEY
```

**網頁方式**：
1. 進入專案設定
2. Settings → Environment Variables
3. 添加 `OPENAI_API_KEY`

---

## ✅ 部署後檢查

訪問你的網址，確認：

- [ ] 頁面正常載入
- [ ] 可以搜尋詩篇
- [ ] 收藏功能正常
- [ ] AI 推薦或本地推薦正常

---

## 🔄 更新部署

修改程式碼後重新部署：

```cmd
# CLI 方式
vercel --prod

# 或推送到 GitHub（如果使用 Git 整合）
git add .
git commit -m "Update"
git push
```

Vercel 會自動重新部署。

---

## 💡 優勢

- ✅ **Serverless**：無需管理伺服器
- ✅ **自動 HTTPS**：免費 SSL 證書
- ✅ **全球 CDN**：快速訪問
- ✅ **自動部署**：推送即部署
- ✅ **免費額度**：足夠個人使用

---

## 🆘 常見問題

**Q: API 無法連接？**
A: 檢查 `api/recommend.js` 是否存在，Vercel 會自動識別。

**Q: 需要 API Key 嗎？**
A: 不需要！沒有 API Key 會使用本地推薦。

**Q: 如何自訂域名？**
A: Vercel 儀表板 → Settings → Domains → 添加自訂域名

---

祝你部署順利！🚀
