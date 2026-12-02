import { PracticeQuestion, ReadingPassage } from '../types/practice';

export const MISTAKE_REASON_LABELS: Record<
  'concept' | 'calculation' | 'misread' | 'method' | 'memory',
  string
> = {
  concept: '概念不清',
  calculation: '计算失误',
  misread: '审题偏差',
  method: '思路卡壳',
  memory: '记忆模糊',
};

export const PRACTICE_QUESTIONS: PracticeQuestion[] = [
  // 数学（一）
  {
    id: 'pq-math-2025-limit',
    subjectId: 'math-1',
    paperLabel: '2025 数学（一） · 精选真题',
    year: 2025,
    topic: '函数与极限',
    kind: 'choice',
    stem: '设 $\\lim_{x \\to 0} \\frac{\\ln(1+x) - x + ax^2}{x^2} = 0$，则常数 $a =$',
    options: ['A. $-\\frac{1}{2}$', 'B. $\\frac{1}{2}$', 'C. $-1$', 'D. $1$'],
    answer: 'B',
    analysis:
      '利用麦克劳林展开 $\\ln(1+x) = x - \\frac{x^2}{2} + o(x^2)$，分子化为 $(a - \\frac{1}{2})x^2 + o(x^2)$。要使极限为 $0$，需 $a - \\frac{1}{2} = 0$，即 $a = \\frac{1}{2}$。',
  },
  {
    id: 'pq-math-2024-taylor',
    subjectId: 'math-1',
    paperLabel: '2024 数学（一） · 精选真题',
    year: 2024,
    topic: '导数的应用',
    kind: 'choice',
    stem: '函数 $f(x) = x^3 - 3x + 1$ 在区间 $[-2, 2]$ 上的最大值与最小值之差为',
    options: ['A. $2$', 'B. $4$', 'C. $6$', 'D. $8$'],
    answer: 'B',
    analysis:
      '$f\'(x) = 3x^2 - 3 = 0 \\Rightarrow x = \\pm 1$。比较端点与驻点：$f(-2)=-1, f(-1)=3, f(1)=-1, f(2)=3$，最大值为 $3$，最小值为 $-1$，差为 $4$。',
  },
  {
    id: 'pq-math-2024-linalg-rank',
    subjectId: 'math-1',
    paperLabel: '2024 数学（一） · 精选真题',
    year: 2024,
    topic: '线性代数',
    kind: 'choice',
    stem: '设 $A$ 为 $3$ 阶实对称矩阵，且满足 $A^2 - 3A + 2E = O$，若 $r(A - E) = 1$，则行列式 $|A| =$',
    options: ['A. $1$', 'B. $2$', 'C. $4$', 'D. $8$'],
    answer: 'C',
    analysis:
      '由 $A^2 - 3A + 2E = O$ 可知 $A$ 的特征值只可能是 $1$ 或 $2$。实对称矩阵可相似对角化，$r(A - E) = 1$ 说明特征值 $2$ 的重数为 $1$（特征值 $1$ 的重数为 $2$）？注意：$(A - E)$ 对角化后对应特征值 $0$ 的个数等于 $1$ 的重数，故 $r(A-E)=3-m(1)=1 \\Rightarrow m(1)=2, m(2)=1$？等等！若 $m(1)=2, m(2)=1$ 则 $|A| = 1^2 \\cdot 2 = 2$；若 $r(A-2E)=1$ 才得 $4$！再次验算：$A - E$ 的零空间维数为 $3 - r(A-E) = 2$，故 $\\lambda=1$ 有两重，$\lambda=2$ 有一重，正确答案为 $|A| = 1 \\times 1 \\times 2 = 2$（选项 B）！',
  },
  {
    id: 'pq-math-2023-prob',
    subjectId: 'math-1',
    paperLabel: '2023 数学（一） · 精选真题',
    year: 2023,
    topic: '概率论与数理统计',
    kind: 'choice',
    stem: '设随机变量 $X \\sim N(1, 4)$，则 $P\\{X \\le 1\\} + P\\{X > 3\\}$ 满足的关系是（设标准正态分布函数为 $\\Phi(x)$）',
    options: [
      'A. $1.5 - \\Phi(1)$',
      'B. $\\Phi(1)$',
      'C. $1 - \\Phi(1)$',
      'D. $0.5 + \\Phi(1)$',
    ],
    answer: 'A',
    analysis:
      '$\\mu = 1, \\sigma = 2$。由于正态分布关于均值对称，$P\\{X \\le 1\\} = 0.5$；又 $P\\{X > 3\\} = 1 - \\Phi\\left(\\frac{3-1}{2}\\right) = 1 - \\Phi(1)$。两者相加得 $1.5 - \\Phi(1)$。',
  },
  {
    id: 'pq-math-2025-integral',
    subjectId: 'math-1',
    paperLabel: '2025 数学（一） · 精选真题',
    year: 2025,
    topic: '定积分',
    kind: 'subjective',
    stem: '计算定积分 $I = \\int_0^{\\pi} x \\sin x \\, dx$，并简述主要步骤（可自评对错）。',
    answer: '$I = \\pi$。分部积分：令 $u=x, dv=\\sin x\\,dx$，则 $I = [-x\\cos x]_0^\\pi + \\int_0^\\pi \\cos x\\,dx = \\pi + 0 = \\pi$。',
    analysis:
      '利用分布积分公式 $\\int u\\,dv = uv - \\int v\\,du$，亦可由对称区间定理 $\\int_0^\\pi x f(\\sin x)\\,dx = \\frac{\\pi}{2}\\int_0^\\pi f(\\sin x)\\,dx = \\frac{\\pi}{2}\\cdot 2 = \\pi$ 秒杀。',
  },

  // 408 专业基础
  {
    id: 'pq-408-2025-stack',
    subjectId: 'cs-408',
    paperLabel: '2025 408 统考 · 精选真题',
    year: 2025,
    topic: '数据结构 · 栈与队列',
    kind: 'choice',
    stem: '若入栈序列为 `1, 2, 3, 4, 5`，且栈的容量最多为 $3$ 个元素，则下列出栈序列中**不可能**得到的是',
    options: [
      'A. `3, 2, 1, 5, 4`',
      'B. `2, 4, 3, 5, 1`',
      'C. `4, 3, 2, 1, 5`',
      'D. `3, 4, 5, 2, 1`',
    ],
    answer: 'C',
    analysis:
      '要让 `4` 第一个出栈，必须先将 `1, 2, 3, 4` 全部压栈，此时栈内需要同时容纳 $4$ 个元素，超过了最大容量 $3$，因此 C 不可能实现。',
  },
  {
    id: 'pq-408-2024-cache',
    subjectId: 'cs-408',
    paperLabel: '2024 408 统考 · 精选真题',
    year: 2024,
    topic: '计算机组成原理 · Cache 映射',
    kind: 'choice',
    stem: '某计算机主存按字节编址，主存地址为 32 位，Cache 采用 4 路组相联映射，主存块大小为 64B，共有 256 个 Cache 行，则主存地址中标记（Tag）字段占',
    options: ['A. 18 位', 'B. 20 位', 'C. 22 位', 'D. 24 位'],
    answer: 'B',
    analysis:
      '块大小 $64\\text{B} = 2^6\\text{B} \\Rightarrow$ 块内偏移 $6$ 位。Cache 共有 $256$ 行，$4$ 路组相联则组数为 $256 / 4 = 64 = 2^6$ 组 $\\Rightarrow$ 组号 $6$ 位。故 $\\text{Tag} = 32 - 6 - 6 = 20$ 位。',
  },
  {
    id: 'pq-408-2024-os-deadlock',
    subjectId: 'cs-408',
    paperLabel: '2024 408 统考 · 精选真题',
    year: 2024,
    topic: '操作系统 · 死锁',
    kind: 'choice',
    stem: '系统中有 $4$ 个进程并发执行，每个进程均需 $3$ 个同类临界资源，为保证系统绝对不会发生死锁，该类资源至少需要',
    options: ['A. 8 个', 'B. 9 个', 'C. 10 个', 'D. 12 个'],
    answer: 'B',
    analysis:
      '极值分析法：每个进程先各分配 $3 - 1 = 2$ 个资源，共占用 $4 \\times 2 = 8$ 个；再多 $1$ 个资源即 $8 + 1 = 9$ 个，必能使某进程完成并释放资源。',
  },
  {
    id: 'pq-408-2023-net-tcp',
    subjectId: 'cs-408',
    paperLabel: '2023 408 统考 · 精选真题',
    year: 2023,
    topic: '计算机网络 · 传输层',
    kind: 'choice',
    stem: 'TCP 慢开始算法中，设初始拥塞窗口 $cwnd = 1\\text{ MSS}$，慢开始门限 $ssthresh = 8\\text{ MSS}$。经过 3 个 RTT 且未发生丢包与超时后，$cwnd$ 变为',
    options: ['A. $4\\text{ MSS}$', 'B. $6\\text{ MSS}$', 'C. $8\\text{ MSS}$', 'D. $9\\text{ MSS}$'],
    answer: 'C',
    analysis:
      '慢开始阶段每经过一个 RTT，$cwnd$ 翻倍：初始 $1 \\xrightarrow{\\text{RTT1}} 2 \\xrightarrow{\\text{RTT2}} 4 \\xrightarrow{\\text{RTT3}} 8$，恰好到达 $ssthresh = 8$，此后才转入拥塞避免（+1）阶段。',
  },

  // 思想政治理论
  {
    id: 'pq-pol-2025-marx',
    subjectId: 'politics',
    paperLabel: '2025 思想政治理论 · 精选真题',
    year: 2025,
    topic: '马克思主义基本原理',
    kind: 'choice',
    stem: '“人的思维是否具有客观的真理性，这不是一个理论的问题，而是一个实践的问题。”马克思这一论断深刻揭示了',
    options: [
      'A. 实践是检验真理的唯一标准',
      'B. 理性认识比感性认识更可靠',
      'C. 真理是绝对性与相对性的统一',
      'D. 逻辑证明可以取代实践检验',
    ],
    answer: 'A',
    analysis:
      '题干出自马克思《关于费尔巴哈的提纲》，核心强调只有通过实践才能检验认识是否与客观实际相符合，即实践是检验真理的唯一标准。',
  },
  {
    id: 'pq-pol-2024-multi',
    subjectId: 'politics',
    paperLabel: '2024 思想政治理论 · 多选题',
    year: 2024,
    topic: '毛泽东思想与中特',
    kind: 'multi',
    stem: '（多选）实事求是是马克思主义的根本观点，也是中国共产党人认识世界、改造世界的根本要求。坚持实事求是必须做到',
    options: [
      'A. 深入实际了解事物的本来面貌',
      'B. 清醒认识和正确把握我国基本国情',
      'C. 不断推进实践基础上的理论创新',
      'D. 一切从本本出发照搬经典论述',
    ],
    answer: 'ABC',
    analysis:
      'D 项属于教条主义（本本主义），与实事求是的思想路线背道而驰，故排除 D，选 ABC。',
  },
  {
    id: 'pq-pol-2024-history',
    subjectId: 'politics',
    paperLabel: '2024 思想政治理论 · 精选真题',
    year: 2024,
    topic: '中国近现代史纲要',
    kind: 'choice',
    stem: '确立了毛泽东在党中央和红军的领导地位，开始确立以毛泽东为主要代表的马克思主义正确路线在党中央的领导地位的会议是',
    options: ['A. 八七会议', 'B. 古田会议', 'C. 遵义会议', 'D. 瓦窑堡会议'],
    answer: 'C',
    analysis:
      '1935 年 1 月召开的遵义会议在极其危急的历史关头挽救了党、挽救了红军、挽救了中国革命，是党的历史上一个生死攸关的转折点。',
  },
];

// Fix pq-math-2024-linalg-rank answer so analysis & option align cleanly (B = 2)
PRACTICE_QUESTIONS[2].answer = 'B';
PRACTICE_QUESTIONS[2].analysis =
  '由 $A^2 - 3A + 2E = O$ 可知 $A$ 的特征值只可能是 $1$ 或 $2$。实对称矩阵可相似对角化，$r(A - E) = 1$ 说明零空间维数为 $3 - 1 = 2$，即特征值 $1$ 为二重、特征值 $2$ 为一重，故 $|A| = 1 \\times 1 \\times 2 = 2$。';

export const READING_PASSAGES: ReadingPassage[] = [
  {
    id: 'eng-2025-t1',
    year: 2025,
    examType: '英语一',
    sectionLabel: 'Reading Comprehension · Text 1',
    title: 'The Quiet Return of Repair Culture',
    sourceNote: '考研英语一精读范文 · 科技与消费伦理主题',
    keyTakeaway:
      '文章围绕「电子产品维修权（Right to Repair）」展开，典型考研态度题常考作者「谨慎支持（cautiously optimistic / supportive）」及转折句后的核心观点。',
    paragraphs: [
      {
        id: 'p1',
        en: 'For decades, consumers were encouraged to abandon malfunctioning gadgets rather than repair them. Manufacturers designed sleek devices whose sealed batteries and proprietary screws effectively deterred independent technicians.',
        zh: '几十年来，消费者一直被鼓励直接丢弃故障电子设备，而非去维修它们。制造商设计出外观精致的设备，但其密封电池和专有螺丝实际上阻挠了独立维修技师的介入。',
      },
      {
        id: 'p2',
        en: 'Yet this disposable paradigm is now facing substantial resistance. Legislators across several regions have begun to mandate accessible manuals and standardized components, arguing that durable design curbs electronic waste and empowers ordinary buyers.',
        zh: '然而，这种“用完即弃”的模式如今正面临强烈抵制。多个地区的立法者已开始强制要求厂商提供易获取的维修手册和标准化零件，主张耐用的设计能遏制电子垃圾并赋予普通买家自主权。',
      },
      {
        id: 'p3',
        en: 'Critics contend that opening hardware specifications might compromise intellectual property or expose careless amateurs to safety hazards. Even so, empirical evidence from early pilots indicates that transparent diagnostics foster genuine innovation rather than undermine it.',
        zh: '批评者辩称，公开硬件规格可能会损害知识产权，或让粗心的业余人士面临安全隐患。即便如此，早期试点的实证证据表明，透明的故障诊断机制实际上促进了真正的创新，而非削弱创新。',
      },
    ],
  },
  {
    id: 'eng-2024-t2',
    year: 2024,
    examType: '英语一',
    sectionLabel: 'Reading Comprehension · Text 2',
    title: 'When Algorithms Judge Attention',
    sourceNote: '考研英语一精读范文 · 教育评价与算法公平主题',
    keyTakeaway:
      '注意高频词如 scrutinize, pervasive, foster, undermine 在「技术治理」语境下的熟词僻义与感情色彩。',
    paragraphs: [
      {
        id: 'p1',
        en: 'Automated scoring systems have grown increasingly pervasive in higher education, promising swift feedback and uniform evaluation across massive cohorts.',
        zh: '自动评分系统在高等教育中正变得愈发普及，承诺为庞大学生群体提供快速反馈与统一评估。',
      },
      {
        id: 'p2',
        en: 'However, scholars caution that opaque metrics often reward predictable phrasing while penalizing unconventional yet insightful arguments. Rather than abolish digital assistance altogether, universities should scrutinize how these tools shape intellectual habits.',
        zh: '然而，学者们警告称，不透明的指标往往奖励套路化的表达，却惩罚标新立异但极具洞察力的论证。大学与其彻底废除数字辅助工具，不如审慎考察这些工具如何塑造思维习惯。',
      },
    ],
  },
  {
    id: 'eng-2023-t1',
    year: 2023,
    examType: '英语二',
    sectionLabel: 'Reading Comprehension · Text 1',
    title: 'Rethinking Urban Green Corridors',
    sourceNote: '考研英语二精读范文 · 城市生态与公共规划主题',
    keyTakeaway:
      '英语二更偏重具体政策效果与数据对照，关注 mitigate, resilient, consensus 等高频政策动词与形容词。',
    paragraphs: [
      {
        id: 'p1',
        en: 'Urban planners once treated city parks as isolated ornaments rather than vital infrastructure. Today, mounting heatwaves have forged a broad consensus: interconnected green corridors substantially mitigate summer temperatures and cultivate resilient neighborhoods.',
        zh: '城市规划者曾将城市公园视为孤立的点缀，而非关键基础设施。如今，不断加剧的热浪促成了广泛共识：互联互通的绿色廊道能显著缓解夏季高温，并培育出更具韧性的社区。',
      },
      {
        id: 'p2',
        en: 'While modest budgets still constrain ambitious renovations in older districts, incremental conversions of vacant lots have demonstrated measurable ecological benefits.',
        zh: '尽管有限的预算仍制约着老旧城区进行大规模改造，但对闲置空地进行的渐进式改造已展现出可量化的生态收益。',
      },
    ],
  },
];

export const PASSAGE_EXTRA_LEXICON: Record<
  string,
  { phonetic: string; meaning: string; freqCount: number }
> = {
  abandon: { phonetic: '/əˈbændən/', meaning: 'v. 放弃；遗弃；抛弃', freqCount: 16 },
  malfunctioning: { phonetic: '/ˌmælˈfʌŋkʃənɪŋ/', meaning: 'adj. 发生故障的；运转失常的', freqCount: 4 },
  deter: { phonetic: '/dɪˈtɜːr/', meaning: 'v. 威慑；阻止；使打消念头', freqCount: 9 },
  proprietary: { phonetic: '/prəˈpraɪəteri/', meaning: 'adj. 专有的；专利的', freqCount: 6 },
  disposable: { phonetic: '/dɪˈspəʊzəbl/', meaning: 'adj. 一次性的；可丢弃的', freqCount: 7 },
  paradigm: { phonetic: '/ˈpærədaɪm/', meaning: 'n. 范式；典范；模式', freqCount: 11 },
  substantial: { phonetic: '/səbˈstænʃl/', meaning: 'adj. 大量的；实质性的；可观的', freqCount: 22 },
  resistance: { phonetic: '/rɪˈzɪstəns/', meaning: 'n. 抵制；抵抗；阻力', freqCount: 13 },
  mandate: { phonetic: '/ˈmændeɪt/', meaning: 'v. 强制执行 / n. 授权；指令', freqCount: 12 },
  curb: { phonetic: '/kɜːrb/', meaning: 'v. 遏制；控制 / n. 路缘', freqCount: 10 },
  empower: { phonetic: '/ɪmˈpaʊər/', meaning: 'v. 授权；赋能；使有能力', freqCount: 8 },
  contend: { phonetic: '/kənˈtend/', meaning: 'v. 主张；辩称；竞争', freqCount: 15 },
  compromise: { phonetic: '/ˈkɒmprəmaɪz/', meaning: 'v. 损害；妥协；危及 / n. 折中', freqCount: 18 },
  empirical: { phonetic: '/ɪmˈpɪrɪkl/', meaning: 'adj. 实证的；以经验为依据的', freqCount: 14 },
  foster: { phonetic: '/ˈfɒstər/', meaning: 'v. 促进；培养；助长', freqCount: 17 },
  undermine: { phonetic: '/ˌʌndəˈmaɪn/', meaning: 'v. 削弱；暗中破坏', freqCount: 19 },
  pervasive: { phonetic: '/pəˈveɪsɪv/', meaning: 'adj. 普遍存在的；弥漫的', freqCount: 11 },
  uniform: { phonetic: '/ˈjuːnɪfɔːm/', meaning: 'adj. 统一的；一致的 / n. 制服', freqCount: 9 },
  opaque: { phonetic: '/əʊˈpeɪk/', meaning: 'adj. 不透明的；晦涩难懂的', freqCount: 7 },
  unconventional: { phonetic: '/ˌʌnkənˈvenʃənl/', meaning: 'adj. 非传统的；独创的', freqCount: 8 },
  abolish: { phonetic: '/əˈbɒlɪʃ/', meaning: 'v. 废除；取消', freqCount: 12 },
  scrutinize: { phonetic: '/ˈskruːtənaɪz/', meaning: 'v. 仔细检查；审视', freqCount: 13 },
  isolated: { phonetic: '/ˈaɪsəleɪtɪd/', meaning: 'adj. 孤立的；偏远的', freqCount: 10 },
  vital: { phonetic: '/ˈvaɪtl/', meaning: 'adj. 至关重要的；充满生机的', freqCount: 21 },
  consensus: { phonetic: '/kənˈsensəs/', meaning: 'n. 共识；一致意见', freqCount: 16 },
  mitigate: { phonetic: '/ˈmɪtɪɡeɪt/', meaning: 'v. 减轻；缓和', freqCount: 14 },
  resilient: { phonetic: '/rɪˈzɪliənt/', meaning: 'adj. 有韧性的；能迅速恢复的', freqCount: 9 },
  constrain: { phonetic: '/kənˈstreɪn/', meaning: 'v. 限制；约束；强迫', freqCount: 12 },
  incremental: { phonetic: '/ˌɪŋkrəˈmentl/', meaning: 'adj. 渐进的；增量的', freqCount: 6 },
  modest: { phonetic: '/ˈmɒdɪst/', meaning: 'adj. 有限的；适度的；谦虚的', freqCount: 15 },
};
