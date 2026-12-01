# Knowledge Folio

一个面向 **11408 考研学科体系** 的多学科主动回忆（Active Recall）卡片库，同时内置一套 **英语 3D 翻页词库与双面 Study Folio** 练习系统。纯前端实现，无需后端与账号，学习进度保存在浏览器 LocalStorage。

- 在线体验：<https://wordfire.traesite.cn>
- 技术栈：React 19 · TypeScript · Vite 8 · Tailwind CSS 4 · Motion · KaTeX

---

## 功能特性

### 一、Knowledge Folio · 多学科知识卡片

- **学科体系**：数学（一）、英语（一）、408 专业基础（数据结构 / 计算机组成原理 / 操作系统 / 计算机网络）、思想政治理论，以及计算机技术、AI Agent、自定义学科等扩展分类。
- **5 种卡片类型**，覆盖不同记忆场景：
  | 类型 | 用途 |
  | --- | --- |
  | `formula` | 数学公式与推导，KaTeX 渲染行内 / 独立公式 |
  | `code` | 代码片段（TS / JS / C / C++ / Python）带语法高亮与复杂度说明 |
  | `concept` | 概念定义、运行机制、示例与常见误区 |
  | `comparison` | 多维度概念对比表格 |
  | `standard` | 问答式标准答案卡片 |
- **层级组织**：学科 → 章节 → 卡片集，可逐层浏览与集中练习。
- **学习工具**：仪表盘统计、全局搜索（`Ctrl / Cmd + K`）、收藏、最近浏览、掌握状态标记、自定义卡片创建。
- **阅读体验**：明暗主题、纸页开场动画、模块切换遮幕转场（支持 `prefers-reduced-motion`）、阅读进度提示。

### 二、English Wordlist Folio · 3D 词库

- **词表持续扩充**：词条统一维护在 [`src/data/wordlist.ts`](src/data/wordlist.ts)，包含音标、词性、释义、例句与中英对照、近义词等字段。
- **两种视图**：
  - `Wordlist`：左侧书脊 + 3D 翻页词卡，内置纸张惯性手感预设；
  - `Study Folio`：双面对开图解，正面为结构图 / 知识图谱，背面为要点、引文与规格表。
- **复习机制**：
  - 顺序 / 乱序排列（再次点击可重新洗牌）；
  - 双向回忆遮盖：遮单词或遮释义；
  - 按掌握度筛选（全部 / 未掌握 / 学习中 / 已掌握）；
  - 随机抽卡挑战（5 张一组），连击、突破与里程碑触发特效与震动反馈；
  - 每日目标、连续学习天数、XP 与段位（初启卷 → 全卷通）。
- **Study Folio 图解卷册**：408 数据结构图解、OS / 计网 / 计组架构、数学几何与英语结构、建筑与空间结构图鉴。
- **朗读发音**：基于 Web Speech API 的英文朗读，朗读时自动压低并暂停背景音乐，结束后自动恢复。
- **背景音乐**：内置 3 首钢琴曲（Debussy《Première Arabesque》、Kevin MacLeod《Calmant》、Satie《Gymnopédie No. 1》），支持曲目切换、单曲 / 列表循环与音量调节。

---

## 快速开始

```bash
# 安装依赖
npm install

# 本地开发（默认 http://localhost:3000）
npm run dev

# 生产构建，产物位于 dist/
npm run build

# 预览生产构建
npm run preview

# TypeScript 类型检查
npm run lint

# 运行单元测试（Node.js 内置测试运行器 + tsx）
node --import tsx --test "src/**/*.test.ts"
```

---

## 目录结构

```text
.
├── index.html                  # 入口 HTML（含 SEO / 社交分享 meta）
├── public/audio/               # 背景音乐（mp3）
├── src/
│   ├── App.tsx                 # 路由与全局状态编排（Knowledge / English 双模块）
│   ├── main.tsx                # 应用入口
│   ├── index.css               # Tailwind 与全局主题变量
│   ├── components/
│   │   ├── knowledge/          # 知识库：仪表盘、学科、章节、卡片、搜索、设置
│   │   ├── EnglishWordlistModule.tsx  # 英语 3D 词库主模块
│   │   ├── WordlistDeck.tsx    # 3D 翻页词卡
│   │   ├── BookFolioDeck.tsx   # 双面 Study Folio 对开本
│   │   ├── BookLeaf.tsx        # 书页正反面渲染
│   │   ├── ContentsDrawer.tsx  # 目录抽屉（卷册 / 章节导航）
│   │   ├── StudyDiagram.tsx    # Study Folio 结构图解
│   │   ├── StudyFeedbackBanner.tsx  # 复习状态、遮盖与排序控制
│   │   ├── AgreeableMusicBar.tsx / MusicContext.tsx  # 背景音乐
│   │   ├── ImpactFxOverlay.tsx # 连击 / 突破特效
│   │   └── motion/             # 开场动画与路由遮幕
│   ├── data/
│   │   ├── wordlist.ts         # 英语词表数据（词汇唯一数据源）
│   │   ├── knowledgeMockData.ts# 学科 / 章节 / 卡片集 / 内置知识卡片
│   │   ├── studyFolios.ts      # Study Folio 卷册与图解规格
│   │   └── plates.ts           # 建筑图鉴插图数据
│   ├── state/
│   │   ├── knowledgeStore.ts   # 知识库状态与持久化
│   │   └── learningProgress.ts # 词库学习进度、抽卡、排序、遮盖、统计
│   ├── utils/                  # 数学渲染、代码高亮、音乐协调、朗读、音效
│   ├── physics/                # 翻页物理与手感参数
│   └── types/knowledge.ts      # 知识库领域类型定义
└── vite.config.ts
```

---

## 数据结构

### 英语词条 `WordCardSpec`

```ts
interface WordCardSpec {
  id: string;          // 唯一标识（小写单词）
  index: string;       // 三位序号，如 "001"，需保持连续
  word: string;
  phonetic: string;
  partOfSpeech: string;
  domain: string;      // 考试 / 词库来源
  etymology: string;
  definition: string;
  example: string;     // 英文例句
  exampleZh: string;   // 例句中文
  synonym: string;
}
```

新增或调整词条时：

1. 修改 [`src/data/wordlist.ts`](src/data/wordlist.ts)，保证 `id` 唯一、`index` 连续；
2. 运行 `npm run lint` 与单元测试，确认数据类型与统计逻辑正常；
3. 词数不写死在文案或 README 中，词表可随时扩充。

### 知识卡片 `KnowledgeCard`

```ts
interface KnowledgeCard {
  id: string;
  subjectId: string;
  chapterId: string;
  setId: string;
  type: 'formula' | 'code' | 'concept' | 'comparison' | 'standard';
  title: string;
  prompt: string;
  tags: string[];
  updatedAt: string;
  isCustom?: boolean;
  formula?: FormulaCardPayload;
  code?: CodeCardPayload;
  concept?: ConceptCardPayload;
  comparison?: ComparisonCardPayload;
  standard?: StandardCardPayload;
}
```

内置内容位于 [`src/data/knowledgeMockData.ts`](src/data/knowledgeMockData.ts)，自定义卡片在运行时创建并持久化。

### 本地持久化

| Key | 内容 |
| --- | --- |
| `knowledge_folio_state_v1` | 知识库：主题、收藏、掌握状态、最近浏览、自定义卡片、偏好设置 |
| `lexis_folio_learning_progress_v1` | 英语词库：单词 / 图解掌握记录、XP、连胜、每日目标、排序与遮盖设置 |

---

## 部署

项目为纯静态站点，`npm run build` 后将 `dist/` 发布到任意静态托管即可，无需环境变量或后端服务。

---

## 维护约定

- 功能、页面结构或数据结构发生变更时，**同步更新本 README** 并随代码一起提交。
- 提交前建议至少执行：`npm run lint`、`npm run build` 与单元测试。
- 词表数量、图解数量等易变信息不在文档中写死，以代码数据为准。
