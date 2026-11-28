import {
  Chapter,
  KnowledgeCard,
  KnowledgeSet,
  Subject,
} from '../types/knowledge';

export const SUBJECTS: Subject[] = [
  {
    id: 'math-1',
    name: '数学（一）',
    shortName: '301 数一',
    description: '301 考纲 · 高等数学、线性代数与概率论与数理统计核心公式及推导。',
    category: 'core',
    accent: 'slate-blue',
    icon: 'sigma',
    syllabusOutline: [
      '函数与极限',
      '导数与微分',
      '导数的应用',
      '不定积分',
      '定积分',
      '多元函数微分学',
      '重积分',
      '微分方程',
      '线性代数',
      '概率论与数理统计',
    ],
  },
  {
    id: 'english-1',
    name: '英语（一）',
    shortName: '201 英一',
    description: '201 考纲 · 高频词根搭配、长难句语法框架，衔接 211 词 3D 翻页词库。',
    category: 'core',
    accent: 'indigo',
    icon: 'languages',
    supportsEnglishFolio: true,
    syllabusOutline: [
      '高频词汇',
      '常见词组',
      '语法知识',
      '阅读理解长难句',
      '新题型与翻译',
      '应用文与大作文',
    ],
  },
  {
    id: 'cs-408',
    name: '408 专业基础',
    shortName: '408 统考',
    description: '408 统考 · 数据结构、计算机组成原理、操作系统与计算机网络全科精要。',
    category: 'core',
    accent: 'teal',
    icon: 'binary',
    syllabusOutline: [
      '线性表',
      '栈、队列和数组',
      '树与二叉树',
      '图与查找排序',
      '计算机组成原理',
      '存储与指令流水线',
      '操作系统',
      '计算机网络',
    ],
  },
  {
    id: 'politics',
    name: '思想政治理论',
    shortName: '101 政治',
    description: '101 考纲 · 马原哲学与政经、毛中特与习思想、近代史纲要及思修法基。',
    category: 'core',
    accent: 'crimson',
    icon: 'landmark',
    syllabusOutline: [
      '马克思主义基本原理',
      '政治经济学与科学社会主义',
      '毛泽东思想与中特理论',
      '习近平新时代中国特色社会主义思想',
      '中国近现代史纲要',
      '思想道德与法治',
      '形势与政策',
    ],
  },
  {
    id: 'cs-tech',
    name: '计算机技术',
    shortName: '前端/工程',
    description: '拓展 · JavaScript 运行时机制、异步调度与 React 状态模型。',
    category: 'other',
    accent: 'amber',
    icon: 'cpu',
  },
  {
    id: 'ai-agent',
    name: 'AI / Agent',
    shortName: 'AI Agent',
    description: '拓展 · 注意力机制公式、ReAct 推理编排与工具调用范式。',
    category: 'other',
    accent: 'violet',
    icon: 'sparkles',
  },
  {
    id: 'custom',
    name: '自定义学科',
    shortName: '自定义',
    description: '其他 · 记录个人方法论、阅读摘录与跨学科笔记卡片。',
    category: 'other',
    accent: 'slate',
    icon: 'folder',
  },
];

export const CHAPTERS: Chapter[] = [
  // 数学一
  {
    id: 'math-limits',
    subjectId: 'math-1',
    title: '函数与极限',
    description: '未定式极限、洛必达法则适用前提与泰勒展开替换。',
    order: 1,
  },
  {
    id: 'math-derivatives',
    subjectId: 'math-1',
    title: '导数与微分',
    description: '中值定理、高阶导数与莱布尼茨求导公式。',
    order: 2,
  },
  {
    id: 'math-integrals',
    subjectId: 'math-1',
    title: '不定积分',
    description: '基本积分表、换元法与分部积分法选择顺序。',
    order: 3,
  },

  // 408 数据结构
  {
    id: '408-linear',
    subjectId: 'cs-408',
    title: '线性表',
    description: '顺序表随机存取特性与单链表指针插入操作。',
    order: 1,
  },
  {
    id: '408-stack-queue',
    subjectId: 'cs-408',
    title: '栈、队列和数组',
    description: '受限线性表约束、循环队列判满与表达式求值。',
    order: 2,
  },
  {
    id: '408-tree',
    subjectId: 'cs-408',
    title: '树与二叉树',
    description: '前中后序遍历逻辑、层序队列与线索二叉树性质。',
    order: 3,
  },
  {
    id: '408-coa',
    subjectId: 'cs-408',
    title: '计算机组成原理',
    description: 'IEEE 754 浮点数表示、Cache 地址映射与指令流水线冒险。',
    order: 4,
  },
  {
    id: '408-os',
    subjectId: 'cs-408',
    title: '操作系统',
    description: '进程同步与死锁条件、虚拟内存页面置换与磁盘调度。',
    order: 5,
  },
  {
    id: '408-net',
    subjectId: 'cs-408',
    title: '计算机网络',
    description: 'TCP 三次握手与拥塞控制、子网划分及应用层协议。',
    order: 6,
  },

  // 思想政治理论 (101)
  {
    id: 'pol-marxism',
    subjectId: 'politics',
    title: '马克思主义基本原理',
    description: '唯物辩证法总特征、矛盾规律及马克思主义政治经济学核心公式。',
    order: 1,
  },
  {
    id: 'pol-xisixiang',
    subjectId: 'politics',
    title: '习近平新时代中国特色社会主义思想与毛中特',
    description: '新时代社会主要矛盾、新发展理念与党的领导核心论述。',
    order: 2,
  },
  {
    id: 'pol-history',
    subjectId: 'politics',
    title: '中国近现代史纲要',
    description: '重要历史会议节点、三大改造与道路探索历史逻辑。',
    order: 3,
  },
  {
    id: 'pol-law',
    subjectId: 'politics',
    title: '思想道德与法治',
    description: '社会主义核心价值观与全面依法治国基本格局。',
    order: 4,
  },

  // 英语一
  {
    id: 'eng-vocab',
    subjectId: 'english-1',
    title: '高频词汇',
    description: '考研阅读高频动词辨析、词根派生与熟词僻义。',
    order: 1,
  },
  {
    id: 'eng-phrases',
    subjectId: 'english-1',
    title: '常见词组',
    description: '核心介词搭配与完形填空高频短语对照。',
    order: 2,
  },
  {
    id: 'eng-grammar',
    subjectId: 'english-1',
    title: '语法知识',
    description: '虚拟语气倒装、定语从句与非谓语动词判断。',
    order: 3,
  },

  // 计算机技术
  {
    id: 'tech-js-core',
    subjectId: 'cs-tech',
    title: 'JavaScript 核心机制',
    description: '词法作用域、闭包内存模型与执行上下文。',
    order: 1,
  },
  {
    id: 'tech-async',
    subjectId: 'cs-tech',
    title: '异步与事件循环',
    description: 'Promise 状态流转、微任务队列与并发控制。',
    order: 2,
  },
  {
    id: 'tech-react',
    subjectId: 'cs-tech',
    title: 'React Hooks 与渲染',
    description: 'Hooks 链表顺序、闭包陈旧引用与副作用清理。',
    order: 3,
  },

  // AI / Agent
  {
    id: 'ai-llm',
    subjectId: 'ai-agent',
    title: 'Transformer 与推理基础',
    description: '缩放点积注意力与上下文窗口缩放规律。',
    order: 1,
  },
  {
    id: 'ai-agent-loop',
    subjectId: 'ai-agent',
    title: 'Agent 工具与编排模式',
    description: 'ReAct 思维链循环、Function Calling 与 RAG 选型。',
    order: 2,
  },

  // 自定义学科
  {
    id: 'custom-notes',
    subjectId: 'custom',
    title: '个人知识方法论',
    description: '主动回忆、费曼学习法与个人卡片整理规范。',
    order: 1,
  },
];

export const KNOWLEDGE_SETS: KnowledgeSet[] = [
  {
    id: 'set-math-taylor',
    subjectId: 'math-1',
    chapterId: 'math-limits',
    title: '极限求值与展开核心集',
    description: '涵盖洛必达法则与常用麦克劳林展开式。',
  },
  {
    id: 'set-math-leibniz',
    subjectId: 'math-1',
    chapterId: 'math-derivatives',
    title: '导数与微分判定集',
    description: '可微性判断与高阶导数法则。',
  },
  {
    id: 'set-math-integral',
    subjectId: 'math-1',
    chapterId: 'math-integrals',
    title: '积分公式与分部法则',
    description: '高频积分基本公式与「反对幂指三」顺序。',
  },
  {
    id: 'set-408-list',
    subjectId: 'cs-408',
    chapterId: '408-linear',
    title: '单链表指针操作集',
    description: '头插法、尾插法与原地逆置模板。',
  },
  {
    id: 'set-408-sq',
    subjectId: 'cs-408',
    chapterId: '408-stack-queue',
    title: '栈与队列对比集',
    description: '存取规则、假溢出与工程应用对比。',
  },
  {
    id: 'set-408-tree',
    subjectId: 'cs-408',
    chapterId: '408-tree',
    title: '二叉树遍历精讲',
    description: '递归框架、非递归栈模拟与层序遍历。',
  },
  {
    id: 'set-408-coa',
    subjectId: 'cs-408',
    chapterId: '408-coa',
    title: 'Cache 映射与流水线',
    description: '主存-Cache 地址划分与组相联替换策略。',
  },
  {
    id: 'set-408-os',
    subjectId: 'cs-408',
    chapterId: '408-os',
    title: '进程同步与死锁预防',
    description: '死锁四必要条件、PV 信号量与银行家算法。',
  },
  {
    id: 'set-408-net',
    subjectId: 'cs-408',
    chapterId: '408-net',
    title: 'TCP 可靠传输与拥塞控制',
    description: '慢开始、拥塞避免与快重传机制对照。',
  },
  {
    id: 'set-pol-marxism',
    subjectId: 'politics',
    chapterId: 'pol-marxism',
    title: '马原哲学与政经核心',
    description: '对立统一规律与剩余价值率高频考点。',
  },
  {
    id: 'set-pol-xisixiang',
    subjectId: 'politics',
    chapterId: 'pol-xisixiang',
    title: '习思想与毛中特精要',
    description: '主要矛盾转化、中国式现代化与制度优势。',
  },
  {
    id: 'set-pol-history',
    subjectId: 'politics',
    chapterId: 'pol-history',
    title: '史纲重要节点对比',
    description: '新民主主义向社会主义过渡的历史对比。',
  },
  {
    id: 'set-pol-law',
    subjectId: 'politics',
    chapterId: 'pol-law',
    title: '思修与法治总目标',
    description: '道德规范与全面依法治国核心要义。',
  },
  {
    id: 'set-eng-vocab',
    subjectId: 'english-1',
    chapterId: 'eng-vocab',
    title: '真题核心词根组',
    description: '精选高频考研与雅思核心词汇辨析。',
  },
  {
    id: 'set-eng-phrases',
    subjectId: 'english-1',
    chapterId: 'eng-phrases',
    title: '介词动词短语辨析',
    description: '易混词组语义对比与真题搭配。',
  },
  {
    id: 'set-eng-grammar',
    subjectId: 'english-1',
    chapterId: 'eng-grammar',
    title: '长难句结构公式',
    description: '虚拟倒装与从句嵌套快速拆解。',
  },
  {
    id: 'set-tech-js',
    subjectId: 'cs-tech',
    chapterId: 'tech-js-core',
    title: '闭包与作用域精选',
    description: '词法环境捕获与防抖封装实践。',
  },
  {
    id: 'set-tech-async',
    subjectId: 'cs-tech',
    chapterId: 'tech-async',
    title: 'Promise 与微任务集',
    description: '微任务优先级与并发编排代码模式。',
  },
  {
    id: 'set-tech-react',
    subjectId: 'cs-tech',
    chapterId: 'tech-react',
    title: 'React Hooks 心智模型',
    description: '依赖数组原则与常见闭包陷阱。',
  },
  {
    id: 'set-ai-attention',
    subjectId: 'ai-agent',
    chapterId: 'ai-llm',
    title: 'Attention 数学原理',
    description: 'Scaled Dot-Product 注意力机制推导。',
  },
  {
    id: 'set-ai-orchestration',
    subjectId: 'ai-agent',
    chapterId: 'ai-agent-loop',
    title: 'Agent 架构与工具调用',
    description: 'ReAct 循环、Function Calling 与 RAG 选型。',
  },
  {
    id: 'set-custom-methods',
    subjectId: 'custom',
    chapterId: 'custom-notes',
    title: '学习卡片构建模板',
    description: '高信噪比制卡原则与示范卡片。',
  },
];

export const INITIAL_KNOWLEDGE_CARDS: KnowledgeCard[] = [
  // ======================== 数学一 ========================
  {
    id: 'card-math-lhopital',
    subjectId: 'math-1',
    chapterId: 'math-limits',
    setId: 'set-math-taylor',
    type: 'formula',
    title: '洛必达法则 (L’Hôpital’s Rule)',
    prompt: '满足什么条件时可以对未定式极限直接上下求导？最容易忽略的失效前提是什么？',
    tags: ['极限', '未定式', '必考前提'],
    updatedAt: '2026-11-26',
    formula: {
      formulaLatex:
        '\\lim_{x \\to a} \\frac{f(x)}{g(x)} = \\lim_{x \\to a} \\frac{f\'(x)}{g\'(x)}',
      conditions:
        '1. 属于 0/0 或 ∞/∞ 型未定式；2. 在去心邻域内 f(x), g(x) 可导且 g\'(x) ≠ 0；3. 右侧导数比值的极限必须存在（或为无穷大）。',
      variables: [
        { symbol: 'f\'(x)/g\'(x)', meaning: '分子分母分别求导，切忌按商的求导法则计算' },
        { symbol: 'x \\to a', meaning: '可推广至单侧极限或 x → ∞ 情形' },
      ],
      derivation:
        '若右侧极限震荡不存在（例如 lim (x + sin x)/x 在 x→∞ 时导数比 1 + cos x 震荡），不能反推原极限不存在，应改用抓大放小或泰勒展开。',
    },
  },
  {
    id: 'card-math-taylor',
    subjectId: 'math-1',
    chapterId: 'math-limits',
    setId: 'set-math-taylor',
    type: 'formula',
    title: '常用麦克劳林泰勒展开式',
    prompt: '写出 e^x、sin x 与 ln(1+x) 在 x=0 处的三阶泰勒展开及佩亚诺余项。',
    tags: ['泰勒公式', '麦克劳林', '等价无穷小升级'],
    updatedAt: '2026-11-25',
    formula: {
      formulaLatex:
        '\\begin{aligned} e^x &= 1 + x + \\frac{x^2}{2!} + \\frac{x^3}{3!} + o(x^3) \\\\ \\sin x &= x - \\frac{x^3}{3!} + o(x^3), \\quad \\ln(1+x) = x - \\frac{x^2}{2} + \\frac{x^3}{3} + o(x^3) \\end{aligned}',
      conditions: '加减法消去低阶项时（分子分母相减），展开阶数必须对齐到首个非零系数项。',
      variables: [
        { symbol: 'o(x^n)', meaning: '佩亚诺余项，表示比 x^n 更高阶的无穷小' },
        { symbol: 'A - B', meaning: '上下同阶原则：若分母为 x^k，分子需展到 k 次幂' },
      ],
      derivation:
        '做 0/0 型加减极限时，泰勒展开比反复洛必达更不容易算错系数，尤其含三角函数与指数复合时。',
    },
  },
  {
    id: 'card-math-diff-concept',
    subjectId: 'math-1',
    chapterId: 'math-derivatives',
    setId: 'set-math-leibniz',
    type: 'concept',
    title: '一元函数可导、可微与连续的等价关系',
    prompt: '在一元函数与多元函数中，「可导」与「可微」的关系有何根本区别？',
    tags: ['可微性', '概念辨析'],
    updatedAt: '2026-11-24',
    concept: {
      definition:
        '一元函数中：可导 ⇔ 可微 ⇒ 连续；且线性主部 dy = f\'(x)dx 唯一确定。',
      mechanism:
        '一元时只有沿 x 轴一个方向逼近，导数存在即说明增量 Δy - f\'(x)Δx = o(Δx)；而多元函数沿坐标轴偏导存在，无法保证沿任意方向或平面切线存在。',
      example:
        '多元函数需偏导数存在、连续（充分条件），或直接验证 lim [Δz - f_x Δx - f_y Δy] / √(Δx²+Δy²) = 0。',
      pitfall: '切忌把「各偏导数都存在」误认为多元函数可微或连续。',
    },
  },
  {
    id: 'card-math-integral-table',
    subjectId: 'math-1',
    chapterId: 'math-integrals',
    setId: 'set-math-integral',
    type: 'formula',
    title: '基本积分公式与分部积分口诀',
    prompt: '写出分部积分公式及 ∫ 1/(x² + a²) dx、∫ 1/√(a² - x²) dx 的原函数。',
    tags: ['不定积分', '分部积分'],
    updatedAt: '2026-11-23',
    formula: {
      formulaLatex:
        '\\int u\\,dv = uv - \\int v\\,du, \\qquad \\int \\frac{dx}{x^2+a^2} = \\frac{1}{a}\\arctan\\frac{x}{a} + C',
      conditions:
        '同时记住 ∫ dx / √(a² - x²) = arcsin(x/a) + C（a > 0）。分部积分凑微分顺序口诀：「反对幂指三」。',
      variables: [
        { symbol: 'u', meaning: '优先选反三角、对数函数作为 u（留在积分外）' },
        { symbol: 'dv', meaning: '优先把三角、指数、幂函数放进 d(...) 中凑微分' },
      ],
      derivation:
        '遇到 ∫ e^{ax} sin(bx) dx 等指数与三角乘积时，连续两次分部积分即可形成方程解出原函数。',
    },
  },

  // ======================== 408 数据结构 ========================
  {
    id: 'card-408-head-insert',
    subjectId: 'cs-408',
    chapterId: '408-linear',
    setId: 'set-408-list',
    type: 'code',
    title: '单链表头插法建表与原地逆置',
    prompt: '带头结点单链表使用头插法插入新结点时，指针修改的严格先后顺序是什么？为什么？',
    tags: ['单链表', '指针顺序', '408真题'],
    updatedAt: '2026-11-26',
    code: {
      language: 'c',
      code: `typedef struct LNode {
  int data;
  struct LNode *next;
} LNode, *LinkList;

void ListHeadInsert(LinkList L, int x) {
  LNode *s = (LNode *)malloc(sizeof(LNode));
  s->data = x;
  s->next = L->next;  // 1. 先让新结点接住原首元结点
  L->next = s;        // 2. 再更新头结点指向新结点
}`,
      complexity: '单次插入时间 O(1) · 整表构建 O(n) · 额外空间 O(1)',
      keyPoints: [
        '顺序不可颠倒：若先执行 L->next = s，会直接丢失原后续链表地址造成断链。',
        '头插法生成的链表元素顺序与输入顺序相反，因此常直接用于单链表原地逆置。',
      ],
    },
  },
  {
    id: 'card-408-stack-queue-cmp',
    subjectId: 'cs-408',
    chapterId: '408-stack-queue',
    setId: 'set-408-sq',
    type: 'comparison',
    title: '栈 (Stack) 与队列 (Queue) 核心对比',
    prompt: '从操作约束、底层数组防溢出方案与典型算法应用三个维度对比栈与队列。',
    tags: ['栈', '队列', '结构对比'],
    updatedAt: '2026-11-25',
    comparison: {
      items: ['栈 (Stack)', '队列 (Queue)'],
      rows: [
        { dimension: '存取原则', values: ['LIFO 后进先出（仅栈顶操作）', 'FIFO 先进先出（队尾入、队头出）'] },
        { dimension: '顺序存储痛点', values: ['两栈共享空间提升利用率', '普通数组存在假溢出，需循环取模 % MAX'] },
        { dimension: '判空与判满', values: ['top == -1 空 / top == MAX-1 满', '牺牲 1 单元：(rear + 1) % MAX == front 为满'] },
        { dimension: '经典算法应用', values: ['函数调用栈、括号匹配、DFS、表达式求值', '二叉树层序遍历、BFS、OS 任务缓冲区'] },
      ],
      summary:
        '两个栈可以模拟一个队列（输入栈 + 输出栈，均摊 O(1)）；递归改非递归本质也是显式维护栈帧。',
    },
  },
  {
    id: 'card-408-tree-traversal',
    subjectId: 'cs-408',
    chapterId: '408-tree',
    setId: 'set-408-tree',
    type: 'code',
    title: '二叉树前序 / 中序非递归与层序模板',
    prompt: '如何用队列实现二叉树层序遍历？若要输出树高或每层节点数，循环该如何控制？',
    tags: ['二叉树', 'BFS', '队列'],
    updatedAt: '2026-11-24',
    code: {
      language: 'cpp',
      code: `void LevelOrder(BiTree root) {
  if (!root) return;
  queue<BiTree> q;
  q.push(root);
  while (!q.empty()) {
    int levelSize = q.size(); // 锁定当前层节点数
    for (int i = 0; i < levelSize; ++i) {
      BiTree node = q.front(); q.pop();
      visit(node);
      if (node->lchild) q.push(node->lchild);
      if (node->rchild) q.push(node->rchild);
    }
  }
}`,
      complexity: '时间复杂度 O(n) · 空间复杂度 O(w)（w 为树最大宽度）',
      keyPoints: [
        '已知前序+中序或后序+中序可以唯一确定一棵二叉树；前序+后序无法唯一确定。',
        '记录 levelSize 后，可一次遍历直接求出二叉树最大宽度或最大深度。',
      ],
    },
  },
  {
    id: 'card-408-coa-cache',
    subjectId: 'cs-408',
    chapterId: '408-coa',
    setId: 'set-408-coa',
    type: 'formula',
    title: '计组 Cache 组相联映射主存地址划分',
    prompt: '在 k 路组相联 Cache 中，主存物理地址如何拆分为 Tag、组号（Index）和块内偏移（Offset）？总容量与 Tag 位宽如何计算？',
    tags: ['计算机组成原理', 'Cache', '408必考'],
    updatedAt: '2026-11-26',
    formula: {
      formulaLatex:
        '\\text{主存地址} = \\underbrace{\\text{Tag}}_{n - s - b} \\;|\\; \\underbrace{\\text{Index}}_{s = \\log_2(\\text{组数})} \\;|\\; \\underbrace{\\text{Offset}}_{b = \\log_2(\\text{块大小})}',
      conditions:
        '设 Cache 总共有 C 个数据块、采用 k 路组相联，则组数 S = C / k；每次按主存块大小 B（字节）划分 Offset 位数。',
      variables: [
        { symbol: 'Tag', meaning: '主存高区标记位，此外每行还需 1 位有效位（Valid）与脏位/替换位' },
        { symbol: 'S = C / k', meaning: 'k=1 时退化为直接映射；S=1 时退化为全相联映射' },
      ],
      derivation:
        '408 计算题常考「Cache 总位数 = 数据块位数 + Tag 位数 + 有效位 + LRU/修改位」，切勿漏算标志位开销。',
    },
  },
  {
    id: 'card-408-os-deadlock',
    subjectId: 'cs-408',
    chapterId: '408-os',
    setId: 'set-408-os',
    type: 'concept',
    title: '操作系统：死锁四个必要条件与预防策略',
    prompt: '产生系统死锁必须同时满足哪四个必要条件？银行家算法属于死锁预防还是死锁避免？',
    tags: ['操作系统', '死锁', '银行家算法'],
    updatedAt: '2026-11-25',
    concept: {
      definition:
        '死锁四个必要条件：互斥条件、不剥夺条件、请求与保持条件、循环等待条件；缺一不可。',
      mechanism:
        '死锁预防通过破坏四个必要条件之一实现（如按序编号分配资源破坏循环等待）；而银行家算法属于「死锁避免」，在动态分配前通过安全性检测判断系统是否处于安全状态。',
      example:
        '若系统有 m 个同类型资源供 n 个进程竞争且每个进程最大需求为 k，则保证绝不死锁的最小资源数为 n(k - 1) + 1。',
      pitfall: '系统处于「不安全状态」并不意味着已经或必然死锁，只是存在进入死锁的风险；但安全状态一定不会死锁。',
    },
  },
  {
    id: 'card-408-net-tcp',
    subjectId: 'cs-408',
    chapterId: '408-net',
    setId: 'set-408-net',
    type: 'comparison',
    title: '计网 TCP 流量控制 vs. 拥塞控制',
    prompt: '从控制对象、核心窗口变量与触发调整机制对比 TCP 流量控制与拥塞控制。',
    tags: ['计算机网络', 'TCP', '拥塞控制'],
    updatedAt: '2026-11-24',
    comparison: {
      items: ['流量控制 (Flow Control)', '拥塞控制 (Congestion Control)'],
      rows: [
        { dimension: '作用范围', values: ['点对点：防止发送方把接收方缓存填满', '全局网络：防止过多数据注入造成路由器拥塞'] },
        { dimension: '核心窗口', values: ['接收窗口 rwnd（由接收方报文头部告知）', '拥塞窗口 cwnd（发送方动态探测维护）'] },
        { dimension: '调节策略', values: ['滑动窗口机制，rwnd=0 时启动持续计时器', '慢开始（指数翻倍）→ 拥塞避免（线性+1）→ 快重传/快恢复'] },
      ],
      summary:
        '发送方的实际发送窗口上限取 Min(rwnd, cwnd)；收到 3 个重复 ACK 触发快重传与快恢复（cwnd 减半后线性增长），超时则 ssthresh 减半且 cwnd 置 1。',
    },
  },

  // ======================== 思想政治理论 (101) ========================
  {
    id: 'card-pol-dialectics',
    subjectId: 'politics',
    chapterId: 'pol-marxism',
    setId: 'set-pol-marxism',
    type: 'concept',
    title: '马原：唯物辩证法的两大总特征与实质核心',
    prompt: '唯物辩证法的两大总特征是什么？为什么说对立统一规律是唯物辩证法的实质和核心？',
    tags: ['马原', '唯物辩证法', '分析题高频'],
    updatedAt: '2026-11-27',
    concept: {
      definition:
        '普遍联系和永恒发展是唯物辩证法的两大总特征；对立统一规律（矛盾规律）是唯物辩证法体系的实质和核心。',
      mechanism:
        '对立统一规律揭示了事物普遍联系的根本内容和永恒发展的内在动力，提供了认识世界和改造世界的根本方法——矛盾分析法（两点论与重点论统一、具体问题具体分析）。',
      example:
        '分析题作答常结合「矛盾的普遍性与特殊性辩证关系」（共性与个性统一），阐释中国式现代化既有各国现代化的共同特征，更有基于自己国情的中国特色。',
      pitfall: '做选择题需区分：「物质决定意识」属于唯物论，「联系发展矛盾」属于辩证法，「实践决定认识」属于认识论。',
    },
  },
  {
    id: 'card-pol-surplus-value',
    subjectId: 'politics',
    chapterId: 'pol-marxism',
    setId: 'set-pol-marxism',
    type: 'formula',
    title: '政经：剩余价值率与资本有机构成计算公式',
    prompt: '写出马原政治经济学中剩余价值率 m\' 与资本有机构成的公式，区分不变资本 c 与可变资本 v。',
    tags: ['马原政经', '计算考点', '剩余价值'],
    updatedAt: '2026-11-26',
    formula: {
      formulaLatex:
        "m' = \\frac{m}{v} = \\frac{\\text{剩余劳动时间}}{\\text{必要劳动时间}}, \\qquad \\text{资本有机构成} = \\frac{c}{v}",
      conditions:
        '生产商品所耗费的全部劳动价值 W = c + v + m；只有可变资本 v（购买劳动力的资本）才能创造出剩余价值 m。',
      variables: [
        { symbol: 'c', meaning: '不变资本（厂房、机器、原材料），价值转移到新产品中但不发生增值' },
        { symbol: 'v', meaning: '可变资本（工人工资），再生产自身价值并创造剩余价值' },
      ],
      derivation:
        '相对剩余价值依靠全社会劳动生产率提高、缩短必要劳动时间获得；超额剩余价值则是个别企业率先提高劳动生产率的结果。',
    },
  },
  {
    id: 'card-pol-contradiction-cmp',
    subjectId: 'politics',
    chapterId: 'pol-xisixiang',
    setId: 'set-pol-xisixiang',
    type: 'comparison',
    title: '习思想与史纲：我国社会主要矛盾的历史性转化',
    prompt: '对照党的八大、十一届六中全会与党的十九大以来对我国社会主要矛盾的表述变化与理论内涵。',
    tags: ['习思想', '史纲', '主要矛盾'],
    updatedAt: '2026-11-25',
    comparison: {
      items: ['1956 党的八大 / 1981 十一届六中全会', '党的十九大以来（新时代）'],
      rows: [
        { dimension: '主要矛盾表述', values: ['人民日益增长的物质文化需要同落后的社会生产之间的矛盾', '人民日益增长的美好生活需要和不平衡不充分的发展之间的矛盾'] },
        { dimension: '时代判断', values: ['社会主义制度建立后，解决「有没有」「够不够」', '进入新时代，重点解决发展质量与结构性「好不好」'] },
        { dimension: '不变的定位', values: ['我国仍处于并将长期处于社会主义初级阶段', '基本国情与最大发展中国家国际地位没有变'] },
      ],
      summary:
        '主要矛盾变化没有改变我们对我国社会主义所处历史阶段的判断（变的是主要矛盾，不变的是初级阶段基本国情）。',
    },
  },
  {
    id: 'card-pol-rule-of-law',
    subjectId: 'politics',
    chapterId: 'pol-law',
    setId: 'set-pol-law',
    type: 'standard',
    title: '思修法基：全面依法治国总目标与法治体系布局',
    prompt: '全面推进依法治国的总目标是什么？推进全面依法治国的十六字基本方针是什么？',
    tags: ['思修法基', '全面依法治国'],
    updatedAt: '2026-11-24',
    standard: {
      answer:
        '总目标：建设中国特色社会主义法治体系，建设社会主义法治国家。十六字方针：科学立法、严格执法、公正司法、全民守法。',
      notes:
        '法治国家是目标，法治政府是主体（重点任务与突破口），法治社会是基础；三者一体建设是全面依法治国的工作布局。',
    },
  },

  // ======================== 英语一 ========================
  {
    id: 'card-eng-vocab-abide',
    subjectId: 'english-1',
    chapterId: 'eng-vocab',
    setId: 'set-eng-vocab',
    type: 'standard',
    title: '核心高频动词辨析：abide / comply / adhere',
    prompt: '表示「遵守（规则、法律、决定）」时，abide、comply、adhere 各自必须搭配哪个介词？',
    tags: ['高频词汇', '介词搭配', '完形必考'],
    updatedAt: '2026-11-26',
    standard: {
      answer:
        'abide by + 规则/协议；comply with + 法规/指令；adhere to + 原则/信念（亦表黏附）。',
      notes:
        '例句：He would not abide by the mandate.（他不愿遵守这项指令。）完整 211 词 3D 词卡与双面 Folio 练习可在上方「英语 3D 词库」入口进入。',
    },
  },
  {
    id: 'card-eng-phrase-cmp',
    subjectId: 'english-1',
    chapterId: 'eng-phrases',
    setId: 'set-eng-phrases',
    type: 'comparison',
    title: '常见高频词组对照：account for vs. attribute to',
    prompt: '区分 account for、attribute A to B 与 result in / result from 的因果方向。',
    tags: ['词组辨析', '因果方向'],
    updatedAt: '2026-11-23',
    comparison: {
      items: ['account for', 'attribute A to B'],
      rows: [
        { dimension: '核心含义', values: ['解释原因；占……比例', '把结果 A 归因于原因 B'] },
        { dimension: '主客体方向', values: ['主语（原因/部分）→ 宾语（现象/整体）', 'A（结果）← B（原因）'] },
        { dimension: '同义替换', values: ['explain / make up (比例)', 'ascribe A to B / owe A to B'] },
      ],
      summary:
        '记忆口诀：result in 引出「结果」，result from 源自「原因」；被动语态 be attributed to 极常出现在考研阅读主旨题中。',
    },
  },
  {
    id: 'card-eng-grammar-inversion',
    subjectId: 'english-1',
    chapterId: 'eng-grammar',
    setId: 'set-eng-grammar',
    type: 'concept',
    title: '否定词置句首的部分倒装结构',
    prompt: '当 Seldom、Never、Not only 或 Only + 状语置于句首时，主句语序应如何调整？',
    tags: ['语法', '部分倒装', '长难句'],
    updatedAt: '2026-11-22',
    concept: {
      definition:
        '部分倒装只把助动词、情态动词或 be 动词提前至主语之前，实义动词仍留在主语后。',
      mechanism:
        '结构：否定/半否定词 + 助动词(do/did/have/can/is) + 主语 + 动词原形/分词。若由 Not only ... but also 连接两个分句，仅前句倒装，后句保持正常语序。',
      example:
        'Not only did the policy curb inflation, but it also restored investor confidence.',
      pitfall: 'Only 后接的必须是「状语」（副词/介词短语/状语从句）才倒装；若 Only 修饰主语（如 Only you know），不倒装。',
    },
  },

  // ======================== 计算机技术 ========================
  {
    id: 'card-tech-closure',
    subjectId: 'cs-tech',
    chapterId: 'tech-js-core',
    setId: 'set-tech-js',
    type: 'code',
    title: 'JavaScript 闭包与防抖函数模型',
    prompt: '闭包的本质是什么？在下面防抖实现中，timer 变量为何不会在 createDebounce 返回后被回收？',
    tags: ['JavaScript', '闭包', '词法作用域'],
    updatedAt: '2026-11-26',
    code: {
      language: 'typescript',
      code: `function createDebounce<T extends (...args: unknown[]) => void>(
  fn: T,
  delayMs: number
) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delayMs);
  };
}`,
      complexity: '空间注意：长生命周期闭包持续持有外层 LexicalEnvironment 引用',
      keyPoints: [
        '闭包 = 函数 + 其声明时所处的词法作用域环境（[[Environment]] 内部槽）。',
        '优化实践：组件卸载或不再需要时应清理 timer 并将大对象引用置为 null，防止内存泄漏。',
      ],
    },
  },
  {
    id: 'card-tech-promise',
    subjectId: 'cs-tech',
    chapterId: 'tech-async',
    setId: 'set-tech-async',
    type: 'code',
    title: 'Promise 微任务调度与并发控制',
    prompt: '区分 Promise.all、Promise.allSettled 与 Promise.race 的状态敲定条件，并判断同步代码与微任务输出顺序。',
    tags: ['Promise', 'Event Loop', '微任务'],
    updatedAt: '2026-11-24',
    code: {
      language: 'javascript',
      code: `console.log('1: sync start');
Promise.resolve().then(() => console.log('3: microtask'));
setTimeout(() => console.log('4: macrotask'), 0);
console.log('2: sync end');
// 严格输出顺序：1 -> 2 -> 3 -> 4`,
      complexity: '微任务队列在当前宏任务清空后、下一次渲染/宏任务前全部排空',
      keyPoints: [
        'new Promise(executor) 中的 executor 是同步立即执行的，只有 .then/.catch/.finally 回调才进入微任务队列。',
        'Promise.all 遇到首个 reject 立即失败；Promise.allSettled 会等待全部任务敲定并返回各自结果状态。',
      ],
    },
  },
  {
    id: 'card-tech-hooks',
    subjectId: 'cs-tech',
    chapterId: 'tech-react',
    setId: 'set-tech-react',
    type: 'concept',
    title: 'React Hooks 链表规则与陈旧闭包 (Stale Closure)',
    prompt: '为什么 React Hooks 不能写在条件分支内？在 useEffect 中只写空依赖 [] 时为何可能读到旧 state？',
    tags: ['React', 'Hooks', '渲染机制'],
    updatedAt: '2026-11-23',
    concept: {
      definition:
        'React 在 Fiber 节点上通过单向链表按调用次序索引每个 Hook 的状态槽，因此每次渲染的 Hook 调用顺序必须严格一致。',
      mechanism:
        '每次组件函数执行都是一次独立渲染快照；若 useEffect 依赖为空 []，其回调闭包将永久捕获首次渲染时的 state 常量值。',
      example:
        '更新依赖旧值时优先使用函数式更新 setCount(c => c + 1)，或把最新回调引用存入 useRef 并同步读取。',
      pitfall: '不要在循环、if 判断或早退 return 之后调用 useState / useEffect。',
    },
  },

  // ======================== AI / Agent ========================
  {
    id: 'card-ai-attention',
    subjectId: 'ai-agent',
    chapterId: 'ai-llm',
    setId: 'set-ai-attention',
    type: 'formula',
    title: 'Scaled Dot-Product Attention 注意力公式',
    prompt: '写出 Transformer 缩放点积注意力公式，并解释为什么点积后要除以 √d_k。',
    tags: ['Transformer', 'Attention', 'LLM 基础'],
    updatedAt: '2026-11-26',
    formula: {
      formulaLatex:
        '\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V',
      conditions:
        '假设 Q 与 K 各分量独立同分布（均值 0、方差 1），其点积方差为 d_k；除以 √d_k 可将方差拉回 1。',
      variables: [
        { symbol: 'Q, K, V', meaning: 'Query、Key、Value 矩阵，由输入线性投影得到' },
        { symbol: '\\sqrt{d_k}', meaning: 'Key 向量维度的平方根，防止 Softmax 进入梯度极小饱和区' },
      ],
      derivation:
        '若不缩放，当 d_k 较大时 QK^T 幅度剧增，Softmax 分布会急剧尖锐（one-hot 化），导致反向传播梯度趋近于 0。',
    },
  },
  {
    id: 'card-ai-react',
    subjectId: 'ai-agent',
    chapterId: 'ai-agent-loop',
    setId: 'set-ai-orchestration',
    type: 'concept',
    title: 'ReAct (Reason + Act) 智能体执行闭环',
    prompt: 'ReAct 模式相比单轮直接回答解决了什么核心问题？其单步循环由哪三个环节组成？',
    tags: ['Agent', 'ReAct', '推理编排'],
    updatedAt: '2026-11-25',
    concept: {
      definition:
        'ReAct 将大模型的显式推理轨迹（Thought）与外部工具动作（Action）交替耦合，使模型能根据真实环境返回（Observation）动态修正下一步计划。',
      mechanism:
        '闭环流程：Thought（分析目标与缺口）→ Action（选择工具并生成结构化参数）→ Observation（注入工具执行结果）→ 循环直至满足终止条件输出最终答案。',
      example:
        '查询实时文档或运行代码测试时，模型先调用搜索/执行工具，依据报错观察再决定修正策略，而非凭空编造。',
      pitfall: '必须设定 maxSteps 上限与工具参数校验，防止 Agent 在无效工具调用中陷入死循环。',
    },
  },
  {
    id: 'card-ai-tool-schema',
    subjectId: 'ai-agent',
    chapterId: 'ai-agent-loop',
    setId: 'set-ai-orchestration',
    type: 'code',
    title: 'Agent Function Calling 工具声明与调度模板',
    prompt: '设计稳定的 LLM 工具调用协议时，Schema 与执行结果回传需要注意哪些关键点？',
    tags: ['Function Calling', 'Tool Use'],
    updatedAt: '2026-11-24',
    code: {
      language: 'typescript',
      code: `const searchNotesTool = {
  name: 'search_knowledge_cards',
  description: '按关键词与学科筛选知识卡片，返回最匹配条目摘要',
  parameters: {
    type: 'object',
    properties: {
      query: { type: 'string', description: '检索关键词' },
      subjectId: { type: 'string', description: '可选学科 ID' },
    },
    required: ['query'],
  },
};`,
      complexity: '参数描述越清晰，模型零样本选对工具与填对字段的概率越高',
      keyPoints: [
        'description 必须写清「何时调用」以及「返回什么」，避免与同类工具语义重叠。',
        '工具执行异常时应把可恢复的错误文本作为 Observation 返回给模型，而非直接静默崩溃。',
      ],
    },
  },
  {
    id: 'card-ai-rag-vs-ft',
    subjectId: 'ai-agent',
    chapterId: 'ai-agent-loop',
    setId: 'set-ai-orchestration',
    type: 'comparison',
    title: 'RAG（检索增强生成）vs. Fine-Tuning（微调）',
    prompt: '在构建个人知识库或垂直业务应用时，应该优先选择 RAG 还是微调？',
    tags: ['RAG', '微调', '架构选型'],
    updatedAt: '2026-11-23',
    comparison: {
      items: ['RAG 检索增强', 'Fine-Tuning 模型微调'],
      rows: [
        { dimension: '核心擅长', values: ['注入实时、私有、频繁更新的外部知识', '内化特定输出风格、领域术语与结构化格式'] },
        { dimension: '幻觉与溯源', values: ['可附带原文引用片段，易于核查真伪', '知识压缩进权重，难以逐条溯源'] },
        { dimension: '更新成本', values: ['极低（更新向量/文档索引即可生效）', '较高（需重新构造训练集与训练管线）'] },
      ],
      summary:
        '工程黄金法则：需要「新知识/私有库」优先用 RAG，需要「稳定行为/语气/特定任务精度」再叠加微调。',
    },
  },

  // ======================== 自定义学科 ========================
  {
    id: 'card-custom-feynman',
    subjectId: 'custom',
    chapterId: 'custom-notes',
    setId: 'set-custom-methods',
    type: 'standard',
    title: '高效个人知识卡片的「原子化」原则',
    prompt: '制作一张适合长期复习的知识卡片时，为什么建议每张卡片只聚焦一个核心问题？',
    tags: ['制卡方法', '主动回忆'],
    updatedAt: '2026-11-25',
    standard: {
      answer:
        '一张卡片只承载一个可检验的认知断点，能让「遮住答案 → 主动提取 → 对照核验」的反馈周期控制在 15 秒内，避免产生「好像都懂了」的熟悉度错觉。',
      notes:
        '你可以随时在「自定义学科」中点击右上角「新建卡片」，添加自己的公式、代码或问答笔记，所有内容会自动保存到本地浏览器。',
    },
  },
];
