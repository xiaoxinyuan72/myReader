<<<<<<< HEAD
# Reader

一个极简的本地 TXT 电子书阅读器（Electron + React + Vite）。

## 功能

- 导入 TXT（自动检测 UTF-8 / GBK 编码，识别失败可手动指定）
- 书架：按最近阅读排序，显示进度，支持打开与删除
- 阅读器：连续滚动、字号/行距调节、日间/夜间主题、键盘翻页
- 目录：正则识别章节标题并跳转
- 进度记忆：按滚动比例保存，下次自动续读

## 运行

```bash
npm install
npm run dev      # 开发模式（Vite 热更新 + Electron 窗口）
npm run build    # 构建渲染进程到 dist/
npm start        # 启动应用（需先 build）
```

## 测试

```bash
npm test                    # 文档校验测试
node --test tests/test_*.mjs  # 单元测试 + 端到端测试
npm run smoke               # Electron 全链路冒烟测试
```

> 说明：若从集成环境（如 WorkBuddy）启动，`ELECTRON_RUN_AS_NODE=1` 环境变量会导致 Electron 以纯 Node 模式运行。`scripts/electron.cjs` 启动器会自动清除该变量，确保 GUI 正常启动。

## 数据存储

- 书籍元数据：`electron-store`（应用数据目录）
- 正文：`应用数据目录/books/<id>.txt`（统一 UTF-8）
=======
# myReader
WorkBuddy生成的阅读器
>>>>>>> 74fe86ebbc2fbd6c6292e8e16361293d877a22d3
