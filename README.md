# Lottery Wheel (React + Vite + Tailwind)

此版本将 `index.html` 的入口由 `/src/main.jsx` 改为 `./src/main.jsx`，并在 `vite.config.js` 中设置 `base: './'`，以避免部分平台构建时解析绝对路径失败。

## 本地运行
```bash
npm i
npm run dev
```

## 生产构建
```bash
npm run build
npm run preview
```

## 部署到 Vercel（推荐）
Framework: **Vite**；Build: `vite build`；Output: `dist/`。
