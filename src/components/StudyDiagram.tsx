import React from 'react';
import { ArchitecturalDiagram } from './ArchitecturalDiagram';
import { StudyDiagramId } from '../data/studyFolios';

interface StudyDiagramProps {
  type: StudyDiagramId;
}

export const StudyDiagram: React.FC<StudyDiagramProps> = ({ type }) => {
  if (type === 'proportion' || type === 'section' || type === 'colophon-grid') {
    return <ArchitecturalDiagram type={type} />;
  }

  return (
    <div className="w-full h-full bg-[#F7F6F2] border border-[#E5E4DE] flex items-center justify-center p-2.5 sm:p-3">
      {type === 'linked-list-reverse' && (
        <svg viewBox="0 0 420 170" className="w-full h-full" role="img" aria-label="单链表原地逆置三指针示意图">
          <defs>
            <marker id="arrow-ink" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#141413" />
            </marker>
            <marker id="arrow-cobalt" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#1E3A8A" />
            </marker>
            <marker id="arrow-terra" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#9A3412" />
            </marker>
          </defs>
          {/* Step labels */}
          <text x="16" y="22" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#64645E">
            1. next = curr-&gt;next   2. curr-&gt;next = prev   3. prev = curr, curr = next
          </text>
          {/* Nodes */}
          {[
            { x: 24, label: 'NULL', sub: 'prev', color: '#64645E', dashed: true },
            { x: 118, label: 'Node A', sub: 'prev*', color: '#141413', dashed: false },
            { x: 222, label: 'Node B', sub: 'curr', color: '#1E3A8A', dashed: false },
            { x: 326, label: 'Node C', sub: 'next', color: '#9A3412', dashed: false },
          ].map((n, idx) => (
            <g key={n.label}>
              <rect
                x={n.x}
                y={64}
                width={68}
                height={38}
                rx={4}
                fill={idx === 2 ? '#EEF2FF' : '#FFFFFF'}
                stroke={n.color}
                strokeWidth={idx === 2 ? 1.6 : 1.1}
                strokeDasharray={n.dashed ? '3 3' : undefined}
              />
              <text
                x={n.x + 34}
                y={87}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
                fill={n.color}
              >
                {n.label}
              </text>
            </g>
          ))}
          {/* Reversed link A -> NULL */}
          <line x1="118" y1="83" x2="96" y2="83" stroke="#141413" strokeWidth="1.3" markerEnd="url(#arrow-ink)" />
          {/* Active reversed link B -> A */}
          <path
            d="M 222 76 Q 204 52 188 74"
            fill="none"
            stroke="#1E3A8A"
            strokeWidth="1.8"
            markerEnd="url(#arrow-cobalt)"
          />
          <text x="205" y="50" textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#1E3A8A">
            ② 翻转指向
          </text>
          {/* Old broken link B -X-> C and saved next link */}
          <line x1="290" y1="83" x2="320" y2="83" stroke="#9A3412" strokeWidth="1.1" strokeDasharray="3 3" markerEnd="url(#arrow-terra)" />
          <text x="305" y="75" textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#9A3412">
            ① 暂存
          </text>
          {/* Pointer badges below */}
          <text x="152" y="128" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#141413">
            ▲ prev
          </text>
          <text x="256" y="128" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#1E3A8A" fontWeight="600">
            ▲ curr
          </text>
          <text x="360" y="128" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#9A3412">
            ▲ next
          </text>
          {/* Step 3 shift */}
          <path d="M 152 142 L 250 142" fill="none" stroke="#64645E" strokeWidth="1" strokeDasharray="3 2" markerEnd="url(#arrow-ink)" />
          <path d="M 256 142 L 354 142" fill="none" stroke="#64645E" strokeWidth="1" strokeDasharray="3 2" markerEnd="url(#arrow-ink)" />
          <text x="210" y="158" textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#64645E">
            ③ 窗口整体向右平移一格
          </text>
        </svg>
      )}

      {type === 'binary-tree-traversal' && (
        <svg viewBox="0 0 420 170" className="w-full h-full" role="img" aria-label="二叉树遍历欧拉轨迹图解">
          {/* Edges */}
          <line x1="160" y1="36" x2="100" y2="82" stroke="#141413" strokeWidth="1.2" />
          <line x1="160" y1="36" x2="220" y2="82" stroke="#141413" strokeWidth="1.2" />
          <line x1="100" y1="82" x2="62" y2="132" stroke="#141413" strokeWidth="1.2" />
          <line x1="100" y1="82" x2="136" y2="132" stroke="#141413" strokeWidth="1.2" />
          {/* Euler tour outline */}
          <path
            d="M 140 24 Q 108 50 78 76 Q 42 114 48 144 Q 68 156 80 128 Q 98 96 102 104 Q 112 136 132 150 Q 154 148 148 122 Q 124 88 158 58 Q 192 84 212 100 Q 244 102 238 72 Q 204 42 178 24"
            fill="none"
            stroke="#1E3A8A"
            strokeWidth="1.25"
            strokeDasharray="4 3"
          />
          {/* Tree Nodes */}
          {[
            { cx: 160, cy: 36, t: 'A' },
            { cx: 100, cy: 82, t: 'B' },
            { cx: 220, cy: 82, t: 'C' },
            { cx: 62, cy: 132, t: 'D' },
            { cx: 136, cy: 132, t: 'E' },
          ].map((n, idx) => (
            <g key={n.t}>
              <circle
                cx={n.cx}
                cy={n.cy}
                r={15}
                fill={idx === 0 ? '#1E3A8A' : '#FFFFFF'}
                stroke="#141413"
                strokeWidth="1.3"
              />
              <text
                x={n.cx}
                y={n.cy + 4}
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
                fill={idx === 0 ? '#FFFFFF' : '#141413'}
              >
                {n.t}
              </text>
            </g>
          ))}
          {/* Visit timing dots on A */}
          <circle cx="141" cy="36" r="3" fill="#1E3A8A" />
          <circle cx="160" cy="54" r="3" fill="#9A3412" />
          <circle cx="179" cy="36" r="3" fill="#141413" />
          {/* Legend panel on right */}
          <rect x="266" y="24" width="138" height="122" rx="4" fill="#FFFFFF" stroke="#DEDED8" />
          <text x="278" y="44" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#141413">
            同一欧拉环游轨迹
          </text>
          <text x="278" y="68" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#1E3A8A">
            ● 左侧首遇 → 前序
          </text>
          <text x="286" y="81" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#64645E">
            A B D E C
          </text>
          <text x="278" y="102" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#9A3412">
            ● 底部回穿 → 中序
          </text>
          <text x="286" y="115" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#64645E">
            D B E A C
          </text>
          <text x="278" y="135" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#141413">
            ● 右侧离开 → 后序
          </text>
        </svg>
      )}

      {type === 'kmp-prefix-jump' && (
        <svg viewBox="0 0 420 170" className="w-full h-full" role="img" aria-label="KMP 模式匹配前缀回退示意图">
          <defs>
            <marker id="kmp-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#1E3A8A" />
            </marker>
          </defs>
          <text x="22" y="25" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#64645E">
            主串 S (指针 i 单调不回退)
          </text>
          {['a', 'b', 'a', 'b', 'a', 'c', 'a', 'b'].map((ch, idx) => (
            <g key={`s-${idx}`}>
              <rect
                x={22 + idx * 44}
                y={34}
                width={40}
                height={30}
                rx={3}
                fill={idx === 5 ? '#FEF2F2' : idx < 5 ? '#EEF2FF' : '#FFFFFF'}
                stroke={idx === 5 ? '#9A3412' : '#141413'}
                strokeWidth={idx === 5 ? 1.5 : 1}
              />
              <text
                x={42 + idx * 44}
                y={53}
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
                fill={idx === 5 ? '#9A3412' : '#141413'}
              >
                {ch}
              </text>
            </g>
          ))}
          <text x="262" y="25" textAnchor="middle" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#9A3412">
            ▼ i=5 失配
          </text>

          {/* Pattern P */}
          <text x="22" y="88" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#64645E">
            模式串 P (j=5 查 next[5]=3, 直接滑动至对齐最长真前后缀 &quot;aba&quot;)
          </text>
          {['a', 'b', 'a', 'b', 'a', 'b'].map((ch, idx) => (
            <g key={`p-${idx}`}>
              <rect
                x={22 + idx * 44}
                y={98}
                width={40}
                height={30}
                rx={3}
                fill={idx < 3 ? '#DBEAFE' : idx === 5 ? '#FEF2F2' : '#FFFFFF'}
                stroke={idx === 5 ? '#9A3412' : '#1E3A8A'}
                strokeWidth="1.1"
              />
              <text
                x={42 + idx * 44}
                y={117}
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
                fill={idx === 5 ? '#9A3412' : '#141413'}
              >
                {ch}
              </text>
            </g>
          ))}
          {/* Prefix-suffix arc */}
          <path
            d="M 242 132 Q 198 158 154 132"
            fill="none"
            stroke="#1E3A8A"
            strokeWidth="1.5"
            markerEnd="url(#kmp-arrow)"
          />
          <text x="198" y="160" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#1E3A8A">
            j ← next[5] = 3 (复用前缀 aba)
          </text>
        </svg>
      )}

      {type === 'binary-heap-array' && (
        <svg viewBox="0 0 420 170" className="w-full h-full" role="img" aria-label="大根堆与完全二叉树数组映射图">
          {/* Tree on left */}
          <line x1="115" y1="36" x2="68" y2="78" stroke="#141413" strokeWidth="1.2" />
          <line x1="115" y1="36" x2="162" y2="78" stroke="#141413" strokeWidth="1.2" />
          <line x1="68" y1="78" x2="44" y2="122" stroke="#141413" strokeWidth="1.2" />
          <line x1="68" y1="78" x2="92" y2="122" stroke="#141413" strokeWidth="1.2" />
          <line x1="162" y1="78" x2="138" y2="122" stroke="#141413" strokeWidth="1.2" />

          {[
            { cx: 115, cy: 36, v: '95', i: 0, hi: true },
            { cx: 68, cy: 78, v: '82', i: 1 },
            { cx: 162, cy: 78, v: '74', i: 2 },
            { cx: 44, cy: 122, v: '41', i: 3 },
            { cx: 92, cy: 122, v: '63', i: 4 },
            { cx: 138, cy: 122, v: '28', i: 5 },
          ].map((n) => (
            <g key={n.i}>
              <circle
                cx={n.cx}
                cy={n.cy}
                r={14}
                fill={n.hi ? '#1E3A8A' : '#FFFFFF'}
                stroke="#141413"
                strokeWidth="1.2"
              />
              <text
                x={n.cx}
                y={n.cy + 4}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
                fill={n.hi ? '#FFFFFF' : '#141413'}
              >
                {n.v}
              </text>
              <text x={n.cx + 16} y={n.cy - 6} fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#9A3412">
                [{n.i}]
              </text>
            </g>
          ))}

          {/* Contiguous Array on right */}
          <text x="210" y="34" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#141413">
            连续内存数组映射 (0-based)
          </text>
          {[95, 82, 74, 41, 63, 28].map((val, idx) => (
            <g key={idx}>
              <rect
                x={208 + idx * 32}
                y={48}
                width={32}
                height={32}
                fill={idx === 0 ? '#1E3A8A' : idx <= 2 ? '#EEF2FF' : '#FFFFFF'}
                stroke="#141413"
                strokeWidth="1.1"
              />
              <text
                x={224 + idx * 32}
                y={68}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
                fill={idx === 0 ? '#FFFFFF' : '#141413'}
              >
                {val}
              </text>
              <text x={224 + idx * 32} y={94} textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#64645E">
                {idx}
              </text>
            </g>
          ))}
          <path d="M 224 98 Q 256 122 288 98" fill="none" stroke="#1E3A8A" strokeWidth="1.1" />
          <text x="304" y="130" textAnchor="middle" fontSize="9" fontFamily="JetBrains Mono, monospace" fill="#1E3A8A">
            left = 2i + 1 · right = 2i + 2
          </text>
          <text x="304" y="148" textAnchor="middle" fontSize="9" fontFamily="JetBrains Mono, monospace" fill="#9A3412">
            建堆从 ⌊n/2⌋-1 自底向上下滤 → O(n)
          </text>
        </svg>
      )}

      {type === 'dijkstra-relaxation' && (
        <svg viewBox="0 0 420 170" className="w-full h-full" role="img" aria-label="Dijkstra 最短路径松弛网络图">
          <defs>
            <marker id="dijk-ink" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#141413" />
            </marker>
            <marker id="dijk-cobalt" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#1E3A8A" />
            </marker>
          </defs>
          {/* Highlighted settled frontier circle */}
          <ellipse cx="96" cy="84" rx="76" ry="56" fill="#EEF2FF" stroke="#1E3A8A" strokeDasharray="4 3" />
          <text x="48" y="42" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#1E3A8A">
            已确定集合 S
          </text>
          {/* Edges */}
          <line x1="62" y1="84" x2="122" y2="56" stroke="#1E3A8A" strokeWidth="1.8" markerEnd="url(#dijk-cobalt)" />
          <line x1="62" y1="84" x2="122" y2="112" stroke="#141413" strokeWidth="1.1" markerEnd="url(#dijk-ink)" />
          <line x1="150" y1="54" x2="216" y2="82" stroke="#1E3A8A" strokeWidth="1.8" markerEnd="url(#dijk-cobalt)" />
          <line x1="150" y1="114" x2="216" y2="90" stroke="#9A3412" strokeWidth="1.2" strokeDasharray="3 3" markerEnd="url(#dijk-ink)" />

          {/* Edge weights */}
          <text x="86" y="63" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#1E3A8A">2</text>
          <text x="86" y="110" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#64645E">6</text>
          <text x="186" y="61" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#1E3A8A">3</text>
          <text x="186" y="114" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#9A3412">2</text>

          {/* Vertices */}
          {[
            { cx: 48, cy: 84, t: 'S:0', fill: '#1E3A8A', fg: '#FFFFFF' },
            { cx: 138, cy: 52, t: 'U:2', fill: '#1E3A8A', fg: '#FFFFFF' },
            { cx: 138, cy: 116, t: 'W:6', fill: '#FFFFFF', fg: '#141413' },
            { cx: 234, cy: 84, t: 'V:5', fill: '#FEF3C7', fg: '#9A3412' },
          ].map((v) => (
            <g key={v.t}>
              <circle cx={v.cx} cy={v.cy} r={16} fill={v.fill} stroke="#141413" strokeWidth="1.2" />
              <text x={v.cx} y={v.cy + 4} textAnchor="middle" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill={v.fg}>
                {v.t}
              </text>
            </g>
          ))}

          {/* Relaxation summary panel */}
          <rect x="272" y="28" width="132" height="114" rx="4" fill="#FFFFFF" stroke="#DEDED8" />
          <text x="284" y="48" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#141413">
            松弛更新记录
          </text>
          <text x="284" y="72" fontSize="9" fontFamily="JetBrains Mono, monospace" fill="#1E3A8A">
            d[V] = min(∞, 2+3)
          </text>
          <text x="284" y="90" fontSize="9" fontFamily="JetBrains Mono, monospace" fill="#9A3412">
            2+3=5 &lt; 6+2=8
          </text>
          <text x="284" y="114" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#64645E">
            所有 w ≥ 0 保证
          </text>
          <text x="284" y="128" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#64645E">
            已出队点不再变小
          </text>
        </svg>
      )}

      {type === 'process-states' && (
        <svg viewBox="0 0 420 170" className="w-full h-full" role="img" aria-label="操作系统进程五态模型转换图">
          <defs>
            <marker id="os-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#141413" />
            </marker>
            <marker id="os-cobalt" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#1E3A8A" />
            </marker>
          </defs>
          {[
            { x: 14, y: 54, w: 62, h: 34, t: '新建', fill: '#FFFFFF', stroke: '#64645E' },
            { x: 108, y: 54, w: 72, h: 34, t: '就绪', fill: '#EEF2FF', stroke: '#1E3A8A' },
            { x: 232, y: 54, w: 72, h: 34, t: '运行', fill: '#1E3A8A', stroke: '#1E3A8A', fg: '#FFFFFF' },
            { x: 342, y: 54, w: 62, h: 34, t: '终止', fill: '#FFFFFF', stroke: '#64645E' },
            { x: 170, y: 122, w: 74, h: 32, t: '阻塞', fill: '#FEF2F2', stroke: '#9A3412', fg: '#9A3412' },
          ].map((b) => (
            <g key={b.t}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={5} fill={b.fill} stroke={b.stroke} strokeWidth="1.4" />
              <text x={b.x + b.w / 2} y={b.y + b.h / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="600" fill={b.fg ?? '#141413'}>
                {b.t}
              </text>
            </g>
          ))}
          <line x1="76" y1="71" x2="104" y2="71" stroke="#141413" strokeWidth="1.2" markerEnd="url(#os-arrow)" />
          <line x1="180" y1="64" x2="228" y2="64" stroke="#1E3A8A" strokeWidth="1.4" markerEnd="url(#os-cobalt)" />
          <text x="204" y="56" textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#1E3A8A">调度</text>

          <path d="M 244 54 Q 206 24 166 52" fill="none" stroke="#141413" strokeWidth="1.1" markerEnd="url(#os-arrow)" />
          <text x="206" y="30" textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#64645E">时间片耗尽</text>

          <line x1="304" y1="71" x2="338" y2="71" stroke="#141413" strokeWidth="1.2" markerEnd="url(#os-arrow)" />

          {/* Running -> Blocked -> Ready */}
          <path d="M 268 88 L 246 122" fill="none" stroke="#9A3412" strokeWidth="1.3" markerEnd="url(#os-arrow)" />
          <text x="294" y="110" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#9A3412">等 I/O</text>
          <path d="M 168 136 L 144 91" fill="none" stroke="#1E3A8A" strokeWidth="1.3" markerEnd="url(#os-cobalt)" />
          <text x="118" y="122" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#1E3A8A">唤醒回就绪</text>
        </svg>
      )}

      {type === 'tlb-page-walk' && (
        <svg viewBox="0 0 420 170" className="w-full h-full" role="img" aria-label="TLB 快表与虚拟内存地址翻译图">
          <defs>
            <marker id="tlb-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#1E3A8A" />
            </marker>
          </defs>
          {/* Virtual Address */}
          <rect x="20" y="20" width="96" height="28" fill="#EEF2FF" stroke="#1E3A8A" strokeWidth="1.2" />
          <rect x="116" y="20" width="76" height="28" fill="#FFFFFF" stroke="#141413" strokeWidth="1.2" />
          <text x="68" y="38" textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#1E3A8A">VPN</text>
          <text x="154" y="38" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#141413">Offset</text>

          {/* TLB */}
          <rect x="20" y="72" width="110" height="44" rx="4" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="1.4" />
          <text x="75" y="91" textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#1E3A8A">TLB 快表</text>
          <text x="75" y="106" textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#64645E">硬件并行命中</text>

          {/* Page Table */}
          <rect x="164" y="72" width="108" height="44" rx="4" fill="#FAF9F5" stroke="#9A3412" strokeWidth="1.2" />
          <text x="218" y="91" textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#9A3412">多级页表</text>
          <text x="218" y="106" textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#64645E">Miss 时查主存</text>

          {/* Physical Address */}
          <rect x="230" y="132" width="94" height="28" fill="#1E3A8A" stroke="#141413" strokeWidth="1.2" />
          <rect x="324" y="132" width="76" height="28" fill="#FFFFFF" stroke="#141413" strokeWidth="1.2" />
          <text x="277" y="150" textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#FFFFFF">PFN 帧号</text>
          <text x="362" y="150" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#141413">Offset</text>

          <line x1="68" y1="48" x2="68" y2="68" stroke="#1E3A8A" strokeWidth="1.3" markerEnd="url(#tlb-arrow)" />
          <line x1="130" y1="94" x2="160" y2="94" stroke="#9A3412" strokeWidth="1.1" strokeDasharray="3 2" />
          <path d="M 75 116 L 75 146 L 226 146" fill="none" stroke="#1E3A8A" strokeWidth="1.4" markerEnd="url(#tlb-arrow)" />
          <text x="148" y="140" textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#1E3A8A">TLB Hit 直出 PFN</text>
          <path d="M 192 34 L 362 34 L 362 128" fill="none" stroke="#141413" strokeWidth="1.1" strokeDasharray="4 3" markerEnd="url(#tlb-arrow)" />
          <text x="315" y="28" textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#64645E">页内偏移直通不变</text>
        </svg>
      )}

      {type === 'tcp-handshake' && (
        <svg viewBox="0 0 420 170" className="w-full h-full" role="img" aria-label="TCP 三次握手与四次挥手时序图">
          <defs>
            <marker id="tcp-cobalt" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#1E3A8A" />
            </marker>
            <marker id="tcp-terra" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#9A3412" />
            </marker>
          </defs>
          {/* Left: 3-way handshake */}
          <text x="104" y="18" textAnchor="middle" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#1E3A8A">
            三次握手建立连接
          </text>
          <line x1="42" y1="26" x2="42" y2="152" stroke="#141413" strokeWidth="1.5" />
          <line x1="166" y1="26" x2="166" y2="152" stroke="#141413" strokeWidth="1.5" />
          <line x1="42" y1="42" x2="162" y2="66" stroke="#1E3A8A" strokeWidth="1.4" markerEnd="url(#tcp-cobalt)" />
          <text x="104" y="45" textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#1E3A8A">SYN, seq=x</text>
          <line x1="166" y1="74" x2="46" y2="102" stroke="#1E3A8A" strokeWidth="1.4" markerEnd="url(#tcp-cobalt)" />
          <text x="104" y="83" textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#1E3A8A">SYN+ACK, ack=x+1</text>
          <line x1="42" y1="112" x2="162" y2="138" stroke="#141413" strokeWidth="1.3" markerEnd="url(#tcp-cobalt)" />
          <text x="104" y="121" textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#141413">ACK, ack=y+1</text>

          <line x1="210" y1="16" x2="210" y2="156" stroke="#DEDED8" strokeDasharray="3 3" />

          {/* Right: 4-way teardown */}
          <text x="315" y="18" textAnchor="middle" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#9A3412">
            四次挥手 + 2MSL
          </text>
          <line x1="248" y1="26" x2="248" y2="152" stroke="#141413" strokeWidth="1.5" />
          <line x1="376" y1="26" x2="376" y2="152" stroke="#141413" strokeWidth="1.5" />
          <line x1="248" y1="36" x2="372" y2="54" stroke="#9A3412" strokeWidth="1.3" markerEnd="url(#tcp-terra)" />
          <text x="312" y="39" textAnchor="middle" fontSize="8" fontFamily="JetBrains Mono, monospace" fill="#9A3412">FIN (主动关)</text>
          <line x1="376" y1="62" x2="252" y2="80" stroke="#64645E" strokeWidth="1.2" markerEnd="url(#tcp-terra)" />
          <text x="312" y="66" textAnchor="middle" fontSize="8" fontFamily="JetBrains Mono, monospace" fill="#64645E">ACK (半关闭)</text>
          <line x1="376" y1="90" x2="252" y2="108" stroke="#9A3412" strokeWidth="1.3" markerEnd="url(#tcp-terra)" />
          <text x="312" y="94" textAnchor="middle" fontSize="8" fontFamily="JetBrains Mono, monospace" fill="#9A3412">FIN (余包发完)</text>
          <line x1="248" y1="118" x2="372" y2="136" stroke="#1E3A8A" strokeWidth="1.3" markerEnd="url(#tcp-cobalt)" />
          <text x="312" y="152" textAnchor="middle" fontSize="8.5" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#9A3412">
            TIME_WAIT (2MSL)
          </text>
        </svg>
      )}

      {type === 'cpu-pipeline' && (
        <svg viewBox="0 0 420 170" className="w-full h-full" role="img" aria-label="五级流水线与旁路前递示意图">
          <defs>
            <marker id="cpu-cobalt" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#1E3A8A" />
            </marker>
          </defs>
          <text x="20" y="22" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#64645E">
            时钟周期 T1 → T6 (EX 末直接前递，消除 RAW 数据冒险)
          </text>
          {/* Instruction 1: ADD R1, R2, R3 */}
          <text x="16" y="54" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#141413">I1 ADD</text>
          {['IF', 'ID', 'EX', 'MEM', 'WB'].map((st, idx) => (
            <g key={`i1-${st}`}>
              <rect
                x={74 + idx * 54}
                y={36}
                width={48}
                height={26}
                rx={3}
                fill={st === 'EX' ? '#1E3A8A' : '#FFFFFF'}
                stroke="#141413"
              />
              <text
                x={98 + idx * 54}
                y={53}
                textAnchor="middle"
                fontSize="10"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
                fill={st === 'EX' ? '#FFFFFF' : '#141413'}
              >
                {st}
              </text>
            </g>
          ))}
          {/* Instruction 2: SUB R4, R1, R5 */}
          <text x="16" y="102" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#1E3A8A">I2 SUB</text>
          {['IF', 'ID', 'EX', 'MEM', 'WB'].map((st, idx) => (
            <g key={`i2-${st}`}>
              <rect
                x={128 + idx * 54}
                y={84}
                width={48}
                height={26}
                rx={3}
                fill={st === 'EX' ? '#EEF2FF' : '#FFFFFF'}
                stroke={st === 'EX' ? '#1E3A8A' : '#141413'}
              />
              <text
                x={152 + idx * 54}
                y={101}
                textAnchor="middle"
                fontSize="10"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
                fill="#141413"
              >
                {st}
              </text>
            </g>
          ))}
          {/* Forwarding path from I1 EX end -> I2 EX start */}
          <path
            d="M 230 62 C 230 74, 238 76, 240 84"
            fill="none"
            stroke="#1E3A8A"
            strokeWidth="2"
            markerEnd="url(#cpu-cobalt)"
          />
          <rect x="74" y="128" width="320" height="24" rx="3" fill="#FAF9F5" stroke="#DEDED8" />
          <text x="234" y="144" textAnchor="middle" fontSize="9" fontFamily="JetBrains Mono, monospace" fill="#1E3A8A">
            Forwarding 旁路直连 EX→EX · 若 I1 为 Load 则需插 1 气泡
          </text>
        </svg>
      )}

      {type === 'taylor-approximation' && (
        <svg viewBox="0 0 420 170" className="w-full h-full" role="img" aria-label="泰勒展开多项式局部逼近曲线图">
          {/* Axes */}
          <line x1="36" y1="90" x2="390" y2="90" stroke="#141413" strokeWidth="1.2" />
          <line x1="210" y1="18" x2="210" y2="156" stroke="#141413" strokeWidth="1.2" />
          {/* Exact sin(x) curve */}
          <path
            d="M 52 126 Q 130 152 210 90 T 368 54"
            fill="none"
            stroke="#141413"
            strokeWidth="2"
          />
          {/* 1st order y = x */}
          <line x1="118" y1="154" x2="302" y2="26" stroke="#9A3412" strokeWidth="1.2" strokeDasharray="4 3" />
          {/* 3rd order x - x^3/6 */}
          <path
            d="M 88 148 Q 148 134 210 90 T 332 32"
            fill="none"
            stroke="#1E3A8A"
            strokeWidth="1.5"
          />
          <circle cx="210" cy="90" r="3.5" fill="#1E3A8A" />
          <text x="218" y="104" fontSize="9" fontFamily="JetBrains Mono, monospace" fill="#141413">(0, 0)</text>
          <text x="308" y="24" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#9A3412">1阶: x</text>
          <text x="336" y="42" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#1E3A8A">3阶: x - x³/6</text>
          <text x="372" y="66" fontSize="8.5" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#141413">sin x</text>
          <text x="42" y="28" fontSize="9" fontFamily="JetBrains Mono, monospace" fill="#64645E">
            阶数越高，展开邻域内贴合越久
          </text>
        </svg>
      )}

      {type === 'lagrange-mvt' && (
        <svg viewBox="0 0 420 170" className="w-full h-full" role="img" aria-label="拉格朗日中值定理切线与割线平行图">
          {/* Axes */}
          <line x1="42" y1="146" x2="380" y2="146" stroke="#141413" strokeWidth="1.2" />
          <line x1="56" y1="18" x2="56" y2="154" stroke="#141413" strokeWidth="1.2" />
          {/* Smooth arc */}
          <path d="M 96 122 C 158 34, 250 38, 326 68" fill="none" stroke="#141413" strokeWidth="2" />
          {/* Secant line AB */}
          <line x1="80" y1="126" x2="346" y2="63" stroke="#64645E" strokeWidth="1.3" strokeDasharray="4 3" />
          {/* Parallel tangent at xi */}
          <line x1="112" y1="74" x2="296" y2="31" stroke="#1E3A8A" strokeWidth="1.7" />
          {/* Vertical projections */}
          <line x1="96" y1="122" x2="96" y2="146" stroke="#CFCFC7" strokeDasharray="2 2" />
          <line x1="204" y1="53" x2="204" y2="146" stroke="#1E3A8A" strokeDasharray="3 2" />
          <line x1="326" y1="68" x2="326" y2="146" stroke="#CFCFC7" strokeDasharray="2 2" />
          <circle cx="96" cy="122" r="3.5" fill="#141413" />
          <circle cx="204" cy="53" r="4" fill="#1E3A8A" />
          <circle cx="326" cy="68" r="3.5" fill="#141413" />
          <text x="96" y="160" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#141413">a</text>
          <text x="204" y="160" textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#1E3A8A">ξ</text>
          <text x="326" y="160" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#141413">b</text>
          <text x="204" y="25" textAnchor="middle" fontSize="9" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#1E3A8A">
            切线斜率 f&apos;(ξ) // 端点割线斜率
          </text>
        </svg>
      )}

      {type === 'word-morphology' && (
        <svg viewBox="0 0 420 170" className="w-full h-full" role="img" aria-label="英语词根词缀三维解剖图">
          {[
            { y: 26, p: 'ab-', pm: '偏离', r: 'norm', rm: '标准', s: '-al', sm: '形容词' },
            { y: 74, p: 'con-', pm: '共同', r: 'struct', rm: '建造', s: '-ion', sm: '名词' },
            { y: 122, p: 'un-', pm: '否定', r: 'predict', rm: '预言', s: '-able', sm: '可…的' },
          ].map((row) => (
            <g key={row.r}>
              <rect x="26" y={row.y} width="96" height="32" rx="4" fill="#FEF3C7" stroke="#9A3412" />
              <text x="74" y={row.y + 14} textAnchor="middle" fontSize="11" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#9A3412">
                {row.p}
              </text>
              <text x="74" y={row.y + 27} textAnchor="middle" fontSize="8.5" fill="#64645E">前缀 · {row.pm}</text>

              <rect x="138" y={row.y} width="136" height="32" rx="4" fill="#EEF2FF" stroke="#1E3A8A" strokeWidth="1.4" />
              <text x="206" y={row.y + 14} textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#1E3A8A">
                {row.r}
              </text>
              <text x="206" y={row.y + 27} textAnchor="middle" fontSize="8.5" fill="#1E3A8A">核心词根 · {row.rm}</text>

              <rect x="290" y={row.y} width="104" height="32" rx="4" fill="#FFFFFF" stroke="#141413" />
              <text x="342" y={row.y + 14} textAnchor="middle" fontSize="11" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#141413">
                {row.s}
              </text>
              <text x="342" y={row.y + 27} textAnchor="middle" fontSize="8.5" fill="#64645E">后缀 · {row.sm}</text>
            </g>
          ))}
        </svg>
      )}

      {type === 'clause-architecture' && (
        <svg viewBox="0 0 420 170" className="w-full h-full" role="img" aria-label="英语长难句主干剥离框架图">
          {/* Core spine */}
          <rect x="22" y="24" width="112" height="34" rx="4" fill="#1E3A8A" />
          <text x="78" y="45" textAnchor="middle" fontSize="10.5" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#FFFFFF">
            主语 S
          </text>
          <rect x="154" y="24" width="112" height="34" rx="4" fill="#141413" />
          <text x="210" y="45" textAnchor="middle" fontSize="10.5" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#FFFFFF">
            核心谓语 V
          </text>
          <rect x="286" y="24" width="112" height="34" rx="4" fill="#1E3A8A" />
          <text x="342" y="45" textAnchor="middle" fontSize="10.5" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#FFFFFF">
            宾语 / 表语 O
          </text>
          <line x1="134" y1="41" x2="154" y2="41" stroke="#141413" strokeWidth="1.8" />
          <line x1="266" y1="41" x2="286" y2="41" stroke="#141413" strokeWidth="1.8" />

          {/* Hanging modifier brackets */}
          <line x1="78" y1="58" x2="78" y2="86" stroke="#9A3412" strokeDasharray="3 2" />
          <rect x="22" y="86" width="144" height="58" rx="4" fill="#FFFFFF" stroke="#9A3412" strokeDasharray="3 2" />
          <text x="94" y="106" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#9A3412">定语从句 / 分词后置</text>
          <text x="94" y="124" textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#64645E">which / that / done</text>

          <line x1="210" y1="58" x2="210" y2="86" stroke="#64645E" strokeDasharray="3 2" />
          <rect x="182" y="86" width="216" height="58" rx="4" fill="#FFFFFF" stroke="#64645E" strokeDasharray="3 2" />
          <text x="290" y="106" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#141413">状语从句 · 插入语 · 介词短语</text>
          <text x="290" y="124" textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#64645E">although / , however, / in terms of</text>
        </svg>
      )}
    </div>
  );
};
