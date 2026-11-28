# Knowledge Folio — 11408 个人知识卡片库 & 英语 3D 词库

一个面向 **11408 考研学科体系** 的多学科主动回忆（Active Recall）卡片库，同时完整内置原有的 **英语 211 词左轴 3D 翻页词库与双面 Study Folio**。

---

## 1. 核心功能与学科规范

### 11408 考研核心科目（`category: 'core'`）
1. **数学（一） (`math-1` / `301 数一`)**：函数与极限、导数与微分、不定积分等高数/线代/概率论公式与概念，内置 KaTeX 渲染。
2. **英语（一） (`english-1` / `201 英一`)**：高频词汇、词组对照与长难句语法框架，并直接衔接 **211 词 3D 翻页与双面 Study Folio**。
3. **408 专业基础 (`cs-408` / `408 统考`)**：覆盖数据结构（线性表、栈队列、二叉树）、计算机组成原理（Cache 映射）、操作系统（死锁与银行家算法）、计算机网络（TCP 流量/拥塞控制）。
4. **思想政治理论 (`politics` / `101 政治`)**：马原哲学、政治经济学计算公式、习思想/毛中特、史纲及思修法基。

### 其他拓展学科（`category: 'other'`）
- **计算机技术 (`cs-tech`)**：JavaScript 闭包、Event Loop 与 React Hooks 机制。
- **AI / Agent (`ai-agent`)**：Scaled Dot-Product Attention、ReAct 循环、Function Calling 与 RAG 选型对比。
- **自定义学科 (`custom`)**：支持通过「新建卡片」在线录入自定义问答、概念、公式（LaTeX）与代码卡片，数据持久化保存于 `localStorage`。

### 英语 3D Wordlist & Study Folio 专练
- 保留 211 个 Anki 生词（`src/data/wordlist.ts`）。
- 支持左轴固定、右侧向前倾翻的 3D Wordlist 浏览与单页轻扫翻页，以及上下双页核对的 Study Folio、五连抽词试炼与阶段打击感反馈动效。

---

## 2. 技术栈

- **框架**：React 19 + TypeScript + Vite
- **样式**：Tailwind CSS v4（Playful Editorial 风格，支持浅色 / 深色模式切换）
- **图标与排版**：Lucide React + KaTeX 数学公式渲染
- **本地存储**：`localStorage`（收藏、掌握状态、最近浏览、自定义卡片与视图设置）

---

## 3. 目录结构与多 AI 协作约定

> **给协作 AI / 开发者的分工说明**：为避免合并冲突，建议按「数据录入」与「UI/交互逻辑」分离目录进行修改。

```text
src/
├── types/
│   └── knowledge.ts          # 学科 (Subject)、章节 (Chapter)、知识集 (KnowledgeSet)、卡片 (KnowledgeCard) 类型定义
├── data/
│   ├── knowledgeMockData.ts  # 【内容扩展主入口】11408 四科与其他拓展的章节、知识集、知识卡片数据
│   ├── wordlist.ts           # 【英语词汇扩展主入口】211 词英语词汇表 (WordCardSpec[])
│   └── plates.ts             # Study Folio 辅助数据
├── state/
│   ├── knowledgeStore.ts     # 知识库筛选、排序、统计、localStorage 持久化状态逻辑
│   └── learningProgress.ts   # 英语 3D 词库进度、五连抽词与动效触发逻辑
├── physics/
│   └── bookFlipPhysics.ts    # 3D 翻页与 Wordlist 物理运动学模型
├── utils/
│   ├── mathRender.tsx        # KaTeX 行内/块级公式解析器
│   ├── codeHighlight.ts      # 轻量代码语法分词高亮
│   └── soundFeedback.ts      # Web Audio 音效反馈
└── components/
    ├── EnglishWordlistModule.tsx  # 英语 211 词 3D Wordlist & Folio 独立模块
    └── knowledge/                 # Knowledge Folio UI 组件（Dashboard, SubjectDetail, Flashcard 等）
```

### 协作修改规范（防冲突守则）
1. **扩充英语词汇（建议由负责词库的 AI 维护）**：
   - 直接在 `src/data/wordlist.ts` 中追加/修改词条，保持 `WordCardSpec` 字段完整、避免重复词条。
   - 不要改动 `src/physics/bookFlipPhysics.ts` 或 `src/components/EnglishWordlistModule.tsx` 中的物理手势与 UI 布局。
2. **扩充 11408 或其他学科知识卡片**：
   - 在 `src/data/knowledgeMockData.ts` 中追加 `CHAPTERS`、`KNOWLEDGE_SETS` 与 `INITIAL_KNOWLEDGE_CARDS`。
   - 新卡片的 `subjectId` 必须对应 `SUBJECTS` 中已有的 ID（核心科：`math-1` / `english-1` / `cs-408` / `politics`；其他：`cs-tech` / `ai-agent` / `custom`）。
   - 支持五种卡片类型：`formula`（公式）、`code`（代码）、`concept`（概念）、`comparison`（对比）、`standard`（问答）。
   - 卡片内文字与公式支持 `$inline$` 和 `$$display$$` LaTeX 语法。
3. **每次修改完成后必须执行验证**（见下方命令），并在 `CHANGELOG.md` 顶部补充一条简短改动记录。

---

## 4. 本地开发与验证命令

```bash
# 安装依赖
npm install

# 启动开发服务器 (http://localhost:3000)
npm run dev

# TypeScript 类型检查
npm run lint

# 运行纯逻辑与数据完整性单元测试
npx tsx --test src/state/knowledgeStore.test.ts src/physics/bookFlipPhysics.test.ts src/state/learningProgress.test.ts

# 生产构建
npm run build
```
