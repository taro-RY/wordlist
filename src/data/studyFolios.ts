import { MONOGRAPH_PLATES, PlateSpec } from './plates';

export type StudyDiagramId =
  | 'linked-list-reverse'
  | 'binary-tree-traversal'
  | 'kmp-prefix-jump'
  | 'binary-heap-array'
  | 'dijkstra-relaxation'
  | 'process-states'
  | 'tlb-page-walk'
  | 'tcp-handshake'
  | 'cpu-pipeline'
  | 'taylor-approximation'
  | 'lagrange-mvt'
  | 'word-morphology'
  | 'clause-architecture'
  | 'proportion'
  | 'section'
  | 'colophon-grid';

export interface StudyPlateSpec {
  id: string;
  number: string;
  chapter: string;
  title: string;
  subtitle: string;
  metaRight: string;
  imageUrl?: string;
  diagramType?: StudyDiagramId;
  lead: string;
  versoHeading: string;
  versoNotes: string;
  versoQuote: string;
  versoSpecs: Array<{ label: string; value: string }>;
}

export interface StudyFolioVolumeSpec {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  plates: StudyPlateSpec[];
}

function mapArchPlate(plate: PlateSpec): StudyPlateSpec {
  return {
    id: `arch-${plate.id}`,
    number: plate.number,
    chapter: plate.chapter,
    title: plate.title,
    subtitle: plate.subtitle,
    metaRight: `${plate.location} · ${plate.year}`,
    imageUrl: plate.imageUrl,
    diagramType: plate.diagramType,
    lead: plate.lead,
    versoHeading: plate.versoHeading,
    versoNotes: plate.versoNotes,
    versoQuote: plate.versoQuote,
    versoSpecs: plate.versoSpecs,
  };
}

export const STUDY_FOLIO_VOLUMES: StudyFolioVolumeSpec[] = [
  {
    id: 'ds-algo',
    number: 'I',
    title: '408 数据结构图解',
    subtitle: '链表指针、二叉树、KMP、堆映射与最短路径结构图谱',
    plates: [
      {
        id: 'ds-linked-list-reverse',
        number: '01',
        chapter: '线性表',
        title: '单链表原地逆置指针手术',
        subtitle: '三指针窗口顺序翻转 next 方向，避免断链丢失后继',
        metaRight: 'O(n) · O(1)',
        diagramType: 'linked-list-reverse',
        lead: '先以 next = curr->next 锁定后继节点，再将 curr->next 指向 prev，整体窗口右移。',
        versoHeading: '三指针推进与防断链不变式',
        versoNotes:
          '单链表缺乏前驱指针，直接改写 curr->next 会立即丢失后续节点入口。必须在断链前用临时指针 next 接管后继，随后依次更新 prev = curr、curr = next。',
        versoQuote: '指针手术的核心纪律：先保后继，再改流向，最后整体步进。',
        versoSpecs: [
          { label: '时间复杂度', value: 'O(n) 单趟扫描' },
          { label: '空间复杂度', value: 'O(1) 原地三指针' },
          { label: '核心语句', value: 'curr->next = prev' },
          { label: '高频陷阱', value: '头结点须置 NULL' },
        ],
      },
      {
        id: 'ds-binary-tree-traversal',
        number: '02',
        chapter: '树与二叉树',
        title: '二叉树遍历轨迹与栈深',
        subtitle: '前 / 中 / 后序沿欧拉环游轨迹在三次经过节点时输出',
        metaRight: 'DFS · 欧拉序',
        diagramType: 'binary-tree-traversal',
        lead: '同一棵树的递归访问路径完全一致，差异仅在于节点在左/中/右哪个时机打印。',
        versoHeading: '三次驻留点与迭代栈映射',
        versoNotes:
          '将遍历想象为绕树外缘逆时针行走：首次触达左侧输出为前序，从左子树返回底部输出为中序，从右子树返回右侧输出为后序；非递归栈显式保存待回溯节点。',
        versoQuote: '前中后序不是三条不同路径，而是同一条旅程上的三个停靠站。',
        versoSpecs: [
          { label: '前序序列', value: '根 → 左 → 右 (A B D E C)' },
          { label: '中序序列', value: '左 → 根 → 右 (D B E A C)' },
          { label: '空间上界', value: 'O(h) 树高栈深' },
          { label: '唯一确定', value: '中序 + 前/后/层序' },
        ],
      },
      {
        id: 'ds-kmp-prefix-jump',
        number: '03',
        chapter: '串匹配',
        title: 'KMP 前缀函数与零回溯跳转',
        subtitle: '利用已匹配前缀的最长相等前后缀长度计算 j 的回退位',
        metaRight: 'O(n + m)',
        diagramType: 'kmp-prefix-jump',
        lead: '主串指针 i 永不回退，失配时模式串指针 j 依据 next[j] 直接滑动到对齐前缀。',
        versoHeading: '最长公共前后缀驱动的确定性跳转',
        versoNotes:
          '若主串与模式串在 j 处失配，说明前 j-1 个字符已经完全匹配。next[j] 给出该已匹配子串的最长真前后缀边界，使模式串一次跨过所有必然失配的中间位置。',
        versoQuote: 'KMP 把过去匹配过的历史信息压缩进 next 数组，换取主串指针的单调前进。',
        versoSpecs: [
          { label: '匹配复杂度', value: 'O(n + m) 线性' },
          { label: '主串指针 i', value: '单调递增不回退' },
          { label: 'nextVal 优化', value: '消除连续同字符冗余' },
          { label: '核心性质', value: '最长真前缀 = 真后缀' },
        ],
      },
      {
        id: 'ds-binary-heap-array',
        number: '04',
        chapter: '排序与堆',
        title: '完全二叉树与大根堆数组映射',
        subtitle: '无需指针即可在连续内存中定位父子索引并下滤建堆',
        metaRight: 'Floyd O(n)',
        diagramType: 'binary-heap-array',
        lead: '利用完全二叉树层序编号的几何刚性，O(1) 计算父节点与左右孩子数组下标。',
        versoHeading: '自底向上 Floyd 建堆的线性复杂度',
        versoNotes:
          '从最后一个非叶节点 ⌊n/2⌋-1 开始逐一向下调整（SiftDown）。由于越靠近底层的节点数量越多且下沉步数越少，整棵堆的建堆总代价收敛为 O(n) 而非 O(n log n)。',
        versoQuote: '完全二叉树的整齐结构让数组本身化身为免指针的树形容器。',
        versoSpecs: [
          { label: '左孩子下标', value: '2i + 1 (0-based)' },
          { label: '父节点下标', value: '⌊(i - 1) / 2⌋' },
          { label: '建堆时间', value: 'O(n) 自底向上' },
          { label: '排序稳定性', value: '不稳定 · 原地 O(1)' },
        ],
      },
      {
        id: 'ds-dijkstra-relaxation',
        number: '05',
        chapter: '图论',
        title: 'Dijkstra 最短路径贪心松弛',
        subtitle: '非负权图中每次锁定全局最近未定顶点并松弛其出边',
        metaRight: 'O((V+E)log V)',
        diagramType: 'dijkstra-relaxation',
        lead: '当所有边权非负时，已出队的最小 dist[u] 绝不可能再被其他绕行路径缩短。',
        versoHeading: '边松弛不等式与负权失效边界',
        versoNotes:
          '每确定一个最近顶点 u，便检查其所有邻接边 (u, v)：若 dist[u] + w < dist[v]，则刷新 dist[v]。一旦存在负权边，后续绕行可能压低已锁定顶点的值，破坏贪心不变式。',
        versoQuote: '非负边权保证了距离波前只增不减，这是贪心锁点的基石。',
        versoSpecs: [
          { label: '松弛条件', value: 'd[u] + w(u,v) < d[v]' },
          { label: '堆优化', value: 'O((V + E) log V)' },
          { label: '适用前提', value: '边权必须 >= 0' },
          { label: '负权替代', value: 'Bellman-Ford / SPFA' },
        ],
      },
    ],
  },
  {
    id: 'sys-arch',
    number: 'II',
    title: 'OS / 计网 / 计组架构',
    subtitle: '进程状态机、TLB 虚实地址转换、TCP 时序与五级流水线图解',
    plates: [
      {
        id: 'sys-process-states',
        number: '01',
        chapter: '操作系统',
        title: '进程五态模型与调度转换',
        subtitle: '就绪、运行、阻塞三态间的因果触发与非法直连边界',
        metaRight: 'PCB · 调度',
        diagramType: 'process-states',
        lead: '只有就绪态能经调度器进入运行态；阻塞事件解除后必须先回就绪队列排队。',
        versoHeading: '核心状态变迁的唯一合法通道',
        versoNotes:
          '阻塞态等待的是 I/O 或信号量等外部事件，唤醒后 CPU 可能正忙于其他任务，因此不能直接跳入运行态。时间片耗尽会让运行态主动退回就绪态。',
        versoQuote: '阻塞是主动等资源，就绪是万事俱备只欠 CPU。',
        versoSpecs: [
          { label: '阻塞 → 运行', value: '禁止（须先回就绪）' },
          { label: '时间片到', value: '运行 → 就绪（抢占）' },
          { label: '等待 I/O', value: '运行 → 阻塞（主动）' },
          { label: '切换载体', value: 'PCB 上下文保存' },
        ],
      },
      {
        id: 'sys-tlb-page-walk',
        number: '02',
        chapter: '虚拟内存',
        title: 'TLB 快表与页表地址翻译',
        subtitle: 'VPN 并行检索快表命中直达物理帧，未命中触发多级页表',
        metaRight: 'MMU · 局部性',
        diagramType: 'tlb-page-walk',
        lead: '页内偏移量 Offset 在翻译全程保持不变，硬件仅将虚拟页号 VPN 替换为物理帧号 PFN。',
        versoHeading: '快表命中与缺页异常的两级路径',
        versoNotes:
          'CPU 发出虚拟地址后首先并行查询高速相联存储器 TLB。命中仅需 1 次访存即可拿到数据；若 TLB 缺失则查内存页表并回填 TLB；若有效位为 0 则触发缺页中断。',
        versoQuote: 'TLB 用几十条高速缓存项，托起了 GB 级虚拟地址空间的近零开销映射。',
        versoSpecs: [
          { label: '地址拆解', value: 'VPN | Page Offset' },
          { label: 'TLB 命中', value: '1 次主存访问完成' },
          { label: '页表缺失', value: '有效位=0 → 缺页异常' },
          { label: '偏移保留', value: '低 12 位 (4KB页) 不变' },
        ],
      },
      {
        id: 'sys-tcp-handshake',
        number: '03',
        chapter: '计算机网络',
        title: 'TCP 三次握手与 2MSL 状态图',
        subtitle: '双向初始序号同步及四次挥手 TIME_WAIT 的保护窗口',
        metaRight: 'RFC 9293',
        diagramType: 'tcp-handshake',
        lead: '三次握手确认双端收发能力均正常；主动关闭方等待 2MSL 确保最后 ACK 抵挡滞留包。',
        versoHeading: '序号确认机制与半关闭状态解耦',
        versoNotes:
          '挥手需要四次，因为收到对方的 FIN 仅代表对方无数据可发，本端仍可能有未发完的报文，故先回 ACK 进入 CLOSE_WAIT，待本端发完再独立发送 FIN。',
        versoQuote: '第三次握手不仅确认了连接，更挡住了历史滞留 SYN 造成的幽灵连接。',
        versoSpecs: [
          { label: '握手次数', value: '3 次（双端 SEQ 同步）' },
          { label: '挥手次数', value: '4 次（半关闭独立）' },
          { label: 'TIME_WAIT', value: '等待 2MSL 报文寿命' },
          { label: 'SYN 洪泛', value: '半连接队列 + Cookie' },
        ],
      },
      {
        id: 'sys-cpu-pipeline',
        number: '04',
        chapter: '计算机组成',
        title: '五级流水线与数据前递旁路',
        subtitle: 'IF / ID / EX / MEM / WB 重叠执行及 RAW 冒险转发解决',
        metaRight: 'CPI → 1',
        diagramType: 'cpu-pipeline',
        lead: '旁路转发将 EX/MEM 段刚算出的结果直接送回下一条指令 ALU 输入端，免去写回等待。',
        versoHeading: '数据冒险的旁路化解与 Load-Use 气泡',
        versoNotes:
          '普通算术指令在 EX 阶段末即产出新值，通过前递总线可直接消除停顿；唯独 Load 指令要到 MEM 阶段结束才拿到内存数据，紧邻其后的依赖指令仍不可避免插入 1 个气泡（Stall）。',
        versoQuote: '流水线不缩短单条指令延迟，而是以阶段重叠成倍提升吞吐率。',
        versoSpecs: [
          { label: '五个阶段', value: 'IF · ID · EX · MEM · WB' },
          { label: '主要冒险', value: '结构 · 数据 · 控制' },
          { label: '前递作用', value: '消除 ALU-ALU RAW 停顿' },
          { label: 'Load-Use', value: '至少 1 周期气泡 / 调度' },
        ],
      },
    ],
  },
  {
    id: 'math-lang',
    number: 'III',
    title: '数学几何与英语结构',
    subtitle: '泰勒多项式逼近、中值定理切线、英语词根解剖与长难句树图',
    plates: [
      {
        id: 'ml-taylor-approx',
        number: '01',
        chapter: '高等数学',
        title: '泰勒展开局部多项式逼近',
        subtitle: '用各阶导数在展开点处对齐，阶数越高贴合区间越宽广',
        metaRight: 'Maclaurin · o(xⁿ)',
        diagramType: 'taylor-approximation',
        lead: '在 x = 0 处同时匹配函数值与前 n 阶导数，将复杂超越函数转化为可控多项式。',
        versoHeading: '等价无穷小替换的阶数对齐原则',
        versoNotes:
          '求极限做加减抵消时，一般等价无穷小往往阶数不足导致误差。利用泰勒展开保留到第一个系数不为零的最高阶项，即可在复杂分式求极限中做到万无一失。',
        versoQuote: '泰勒公式是在某一点处用多项式「吻合」曲线弯曲程度的精密放大镜。',
        versoSpecs: [
          { label: 'sin x 展开', value: 'x - x³/6 + x⁵/120 + o(x⁵)' },
          { label: 'eˣ 展开', value: '1 + x + x²/2! + x³/3!' },
          { label: '加减原则', value: '上下同阶 · 宁高勿低' },
          { label: '余项形式', value: 'Peano(极限) / Lagrange(证明)' },
        ],
      },
      {
        id: 'ml-lagrange-mvt',
        number: '02',
        chapter: '微分中值',
        title: '拉格朗日中值定理几何图景',
        subtitle: '闭区间连续且开区间可导曲线上必有与端点割线平行的切线',
        metaRight: '∃ ξ ∈ (a, b)',
        diagramType: 'lagrange-mvt',
        lead: '把区间两端点连线的平均斜率，映射到区间内部某一点 ξ 的瞬时导数斜率。',
        versoHeading: '从平均变化率到瞬时变化率的桥梁',
        versoNotes:
          '罗尔定理是割线水平（f(a)=f(b)）时的特例；拉格朗日中值定理去掉了端点等高限制，通过构造辅助函数消除斜率差，成为证明不等式与导数估计的第一主力。',
        versoQuote: '无论曲线如何起伏，总有一刻的瞬时速度恰好等于全程的平均速度。',
        versoSpecs: [
          { label: '必要前提', value: '[a,b]连续 · (a,b)可导' },
          { label: '核心等式', value: 'f(b)-f(a) = f′(ξ)(b-a)' },
          { label: '高频构造', value: 'f(x) - f(a) - k(x-a)' },
          { label: '不等式推论', value: '控制导数界即控制增量界' },
        ],
      },
      {
        id: 'ml-word-morphology',
        number: '03',
        chapter: '英语词汇',
        title: '英语词根词缀三维解剖矩阵',
        subtitle: '前缀定方向、词根定核心语义、后缀定词性与语法功能',
        metaRight: 'Prefix + Root + Suffix',
        diagramType: 'word-morphology',
        lead: '拆解 ab-norm-al 与 con-struct-ion，以词根网络代替死记硬背孤立拼写。',
        versoHeading: '词缀协同构词与熟词僻义推导',
        versoNotes:
          '前缀通常不改变词性，只扭转空间方向、否定或程度（如 ab- 偏离、con- 共同）；词根承载核心动作或意象；后缀精准决定动词、名词或形容词属性。',
        versoQuote: '记住一个高频词根，相当于为整个同源词族点亮了路标。',
        versoSpecs: [
          { label: 'ab- (偏离)', value: 'abnormal / abuse / absent' },
          { label: 'struct (建造)', value: 'construct / obstruct / destroy' },
          { label: 'duct (引导)', value: 'conduct / induce / deduce' },
          { label: '后缀功能', value: '-tion(n.) / -ive(adj.)' },
        ],
      },
      {
        id: 'ml-clause-arch',
        number: '04',
        chapter: '考研英一',
        title: '英语长难句主干剥离框架图',
        subtitle: '先定谓语动词划分句子主干，再逐层剥离定语、状语与插入语',
        metaRight: 'S + V + O 核心骨架',
        diagramType: 'clause-architecture',
        lead: '长难句之所以难读，往往是修饰语与非谓语结构打断了主谓宾的视觉连续性。',
        versoHeading: '三步定位长难句真实语义结构',
        versoNotes:
          '第一步标出所有连词与引导词（which / that / although），找出不被从句包裹的唯一核心谓语；第二步将介词短语、分词短语暂放括号；第三步将主干顺译后再回填修饰细节。',
        versoQuote: '先把骨架立稳，再把修饰枝叶挂回对应节点，再长的句子也不会迷路。',
        versoSpecs: [
          { label: '找谓语原则', value: '排除 to do / doing / done' },
          { label: '剥离标志', value: '双逗号插入语 / 破折号' },
          { label: '指代回溯', value: 'which/it 就近或指代前句' },
          { label: '翻译策略', value: '顺译主干 · 后置定语前置' },
        ],
      },
    ],
  },
  {
    id: 'arch-monograph',
    number: 'IV',
    title: '建筑与空间结构图鉴',
    subtitle: '保留初版经典建筑构造摄影、比例网格与剖面采光图解',
    plates: MONOGRAPH_PLATES.map(mapArchPlate),
  },
];
