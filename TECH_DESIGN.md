# 电子书阅读器 MVP 技术方案

## 一、技术选型

| 层面 | 选型 | 理由 |
| --- | --- | --- |
| 桌面框架 | Electron | 跨平台，具备本地文件系统访问能力 |
| 界面 | React + Vite | 生态成熟、热更新快，后续扩展顺畅 |
| 编码探测 | `jschardet` + `iconv-lite` | 识别 UTF-8 / GBK 等编码并统一转码 |
| 元数据存储 | `electron-store` | 轻量 JSON 持久化，零配置 |
| 正文存储 | 应用数据目录下的 `books/*.txt` | 避免把大段正文塞进 JSON |
| 样式 | 原生 CSS / CSS Modules | MVP 不引入 UI 组件库 |

## 二、整体架构

采用 Electron 三层结构，渲染进程不直接访问文件系统：

- **主进程**：文件对话框、文件读写、编码转换、数据持久化，通过 IPC 对外提供服务。
- **preload**：用 `contextBridge` 暴露受限 API，隔离渲染进程与 Node 能力。
- **渲染进程（React）**：书架、阅读器等界面，只通过 preload 暴露的 API 与主进程通信。

所有 TXT 在导入时统一转为 UTF-8 落盘，之后读取链路不再处理编码问题。

## 三、项目目录结构

```
reader/
├── src/
│   ├── main/
│   │   ├── index.js        # 应用入口、创建窗口
│   │   ├── ipc.js          # IPC 处理函数
│   │   ├── importer.js     # 文件读取、编码检测、转码
│   │   └── store.js        # electron-store 封装
│   ├── preload/
│   │   └── index.js        # contextBridge API
│   └── renderer/
│       ├── main.jsx
│       ├── App.jsx
│       ├── components/
│       │   ├── Shelf.jsx   # 书架
│       │   └── Reader.jsx  # 阅读器
│       └── styles/
├── tests/
└── package.json
```

## 四、数据模型

```js
// 书籍元数据（存入 electron-store）
Book = {
  id: string,          // uuid
  name: string,        // 文件名
  encoding: string,    // 检测到的原始编码
  chapters: Chapter[], // 目录
  progress: number,    // 阅读比例 0~1
  createdAt: number,
  lastReadAt: number
}

Chapter = {
  title: string,       // 章节标题
  offset: number       // 在正文中的字符偏移
}
```

正文以 `${id}.txt` 存于应用数据目录，`Book` 中只保留元数据和偏移，不存全文。

## 五、核心模块设计

### 1. 导入与编码
- 主进程弹出文件对话框（或接收拖拽路径），读取为 Buffer。
- `jschardet` 探测编码 → `iconv-lite` 解码为 UTF-8。
- 置信度过低时在界面提供手动选择编码的入口。
- 转码后的正文写入 `books/${id}.txt`，元数据写入 store。

### 2. 存储
- `store.js` 统一封装 electron-store 的读写，键为 books 数组。
- 删除书籍时同时移除正文文件与元数据条目。

### 3. 阅读器
- 渲染进程从 IPC 拿到全文字符串，按段落渲染为连续滚动的长列表。
- 字号、行距通过 CSS 变量控制，切换主题即切换变量集。
- 滚动为主，保留键盘方向键滚动。

### 4. 目录
- 导入时对正文逐行匹配章节正则：
  - `^第[零一二三四五六七八九十百千\d]+[章节回部篇].*$`
  - `^Chapter\s+\d+.*$`（忽略大小写）
- 记录每个标题的字符偏移，生成 `chapters`。
- 点击目录项时按偏移定位并滚动过去；无匹配则目录为空，不影响阅读。

### 5. 进度记忆
- 滚动时计算比例：`progress = scrollTop / (scrollHeight - clientHeight)`。
- 重新打开时按该比例还原滚动位置。
- **存比例而非绝对像素**，这样字号或窗口变化后仍能大致对上位置。

## 六、关键技术点与风险

- **大文件性能**：几十 MB 的 TXT 一次性渲染可能卡顿。MVP 先接受，把正文按段落切分成块渲染；若仍卡，再按需加载。
- **编码兜底**：探测失败必须给用户手动选择，否则乱码会直接毁掉体验。
- **比例进度**：务必用比例而非像素，规避字号/窗口变化导致的错位。
- **章节识别容错**：正则宜松不宜紧，宁可多识别几个标题，也不要漏掉。

## 七、IPC 接口约定

| 通道 | 方向 | 说明 |
| --- | --- | --- |
| `dialog:openTxt` | 渲染 → 主 | 打开文件选择对话框，返回路径 |
| `book:import` | 渲染 → 主 | 导入路径，转码落盘，返回 Book |
| `book:list` | 渲染 → 主 | 返回书籍列表 |
| `book:content` | 渲染 → 主 | 按 id 读取正文 |
| `book:progress` | 渲染 → 主 | 保存阅读进度 |
| `book:delete` | 渲染 → 主 | 删除书籍与正文文件 |

## 八、开发阶段

1. **阶段一**：脚手架搭建 + TXT 导入 + 书架展示。
2. **阶段二**：阅读器、排版调节、日/夜主题。
3. **阶段三**：目录识别与跳转、进度记忆。
4. **阶段四**：整体测试、边界处理（乱码、大文件、空目录）。

## 九、测试策略

- 编码转换：准备 UTF-8 与 GBK 样例文件，验证转码正确。
- 章节识别：用含多种标题格式的样例验证正则覆盖率。
- 进度记忆：滚动到某处 → 关闭重开 → 验证位置恢复。
- 端到端：导入 → 阅读 → 调排版 → 跳目录 → 删除，全链路走通。
