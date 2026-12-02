import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  CHAPTERS,
  KNOWLEDGE_SETS,
  SUBJECTS,
} from '../../data/knowledgeMockData';
import { CardType, KnowledgeCard } from '../../types/knowledge';

interface CustomCardModalProps {
  isOpen: boolean;
  defaultSubjectId: string;
  onCreateCard: (card: KnowledgeCard) => void;
  onClose: () => void;
}

export const CustomCardModal: React.FC<CustomCardModalProps> = ({
  isOpen,
  defaultSubjectId,
  onCreateCard,
  onClose,
}) => {
  const [subjectId, setSubjectId] = useState(defaultSubjectId);
  const [type, setType] = useState<CardType>('standard');
  const [title, setTitle] = useState('');
  const [prompt, setPrompt] = useState('');
  const [answerText, setAnswerText] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSubjectId(defaultSubjectId || 'custom');
      setType('standard');
      setTitle('');
      setPrompt('');
      setAnswerText('');
      setTagsInput('');
      setError('');
    }
  }, [defaultSubjectId, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !prompt.trim() || !answerText.trim()) {
      setError('请完整填写卡片标题、核心问题与答案内容。');
      return;
    }

    const chapter =
      CHAPTERS.find((c) => c.subjectId === subjectId) ?? CHAPTERS[0];
    const set =
      KNOWLEDGE_SETS.find((s) => s.chapterId === chapter.id) ??
      KNOWLEDGE_SETS[0];
    const tags = tagsInput
      .split(/[,，\s]+/)
      .map((t) => t.trim())
      .filter(Boolean);

    const id = `custom-${Date.now()}`;
    const today = new Date().toISOString().slice(0, 10);

    const base: KnowledgeCard = {
      id,
      subjectId,
      chapterId: chapter.id,
      setId: set.id,
      type,
      title: title.trim(),
      prompt: prompt.trim(),
      tags: tags.length > 0 ? tags : ['自定义'],
      updatedAt: today,
      isCustom: true,
    };

    if (type === 'formula') {
      base.formula = {
        formulaLatex: answerText.trim(),
        conditions: '自定义录入公式卡片',
      };
    } else if (type === 'code') {
      base.code = {
        language: 'typescript',
        code: answerText.trim(),
        keyPoints: ['自定义代码卡片'],
      };
    } else if (type === 'concept') {
      base.concept = {
        definition: answerText.trim(),
        mechanism: '可点击编辑或补充原理解析（本地持久化存储）。',
      };
    } else {
      base.type = 'standard';
      base.standard = {
        answer: answerText.trim(),
      };
    }

    onCreateCard(base);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="新建知识卡片"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2b2926]/55 dark:bg-black/70"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-[24px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#24211d] p-6 shadow-[10px_10px_0_#2b2926] dark:shadow-[10px_10px_0_#000000] space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-dashed border-[#2b2926]/20 dark:border-white/15">
          <h2 className="font-display text-xl font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
            新建知识卡片
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭新建窗口"
            className="p-1.5 rounded-full text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926] dark:hover:text-[#f5f2e8] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="block text-xs font-semibold text-[#5c5852] dark:text-[#b5afa4]">
            所属学科
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="mt-1.5 w-full min-h-[38px] px-3 rounded-xl border-2 border-[#2b2926]/25 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#1d1b18] text-sm text-[#2b2926] dark:text-[#f5f2e8]"
            >
              <optgroup label="11408 考研">
                {SUBJECTS.filter((s) => s.systemId === '11408').map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="考公">
                {SUBJECTS.filter((s) => s.systemId === 'gongkao').map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="其他知识体系">
                {SUBJECTS.filter((s) => s.systemId === 'other').map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>

          <label className="block text-xs font-semibold text-[#5c5852] dark:text-[#b5afa4]">
            卡片类型
            <select
              value={type}
              onChange={(e) => setType(e.target.value as CardType)}
              className="mt-1.5 w-full min-h-[38px] px-3 rounded-xl border-2 border-[#2b2926]/25 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#1d1b18] text-sm text-[#2b2926] dark:text-[#f5f2e8]"
            >
              <option value="standard">普通卡片</option>
              <option value="concept">概念卡片</option>
              <option value="formula">公式卡片 (LaTeX)</option>
              <option value="code">代码卡片</option>
            </select>
          </label>
        </div>

        <label className="block text-xs font-semibold text-[#5c5852] dark:text-[#b5afa4]">
          卡片标题
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例如：柯西中值定理 / 二分查找边界条件"
            className="mt-1.5 w-full min-h-[38px] px-3 rounded-xl border-2 border-[#2b2926]/25 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#1d1b18] text-sm text-[#2b2926] dark:text-[#f5f2e8]"
          />
        </label>

        <label className="block text-xs font-semibold text-[#5c5852] dark:text-[#b5afa4]">
          核心问题 / 提示词
          <textarea
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="写下用来触发主动回忆的问题..."
            className="mt-1.5 w-full p-3 rounded-xl border-2 border-[#2b2926]/25 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#1d1b18] text-sm text-[#2b2926] dark:text-[#f5f2e8]"
          />
        </label>

        <label className="block text-xs font-semibold text-[#5c5852] dark:text-[#b5afa4]">
          {type === 'formula'
            ? 'LaTeX 公式内容'
            : type === 'code'
              ? '代码片段内容'
              : '答案与解析'}
          <textarea
            rows={3}
            value={answerText}
            onChange={(e) => setAnswerText(e.target.value)}
            placeholder={
              type === 'formula'
                ? '例如：\\int_a^b f(x)\\,dx = F(b) - F(a)'
                : '输入对应答案、定义或代码...'
            }
            className="mt-1.5 w-full p-3 rounded-xl border-2 border-[#2b2926]/25 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#1d1b18] text-sm font-mono-tabular text-[#2b2926] dark:text-[#f5f2e8]"
          />
        </label>

        <label className="block text-xs font-semibold text-[#5c5852] dark:text-[#b5afa4]">
          标签（空格或逗号分隔）
          <input
            type="text"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="例如：高频考点, 算法模板"
            className="mt-1.5 w-full min-h-[38px] px-3 rounded-xl border-2 border-[#2b2926]/25 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#1d1b18] text-sm text-[#2b2926] dark:text-[#f5f2e8]"
          />
        </label>

        {error && (
          <p className="text-xs font-medium text-[#9a3412] dark:text-[#f87171]">
            {error}
          </p>
        )}

        <div className="pt-2 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] px-4 py-2 text-xs font-semibold rounded-full border-2 border-[#2b2926]/30 dark:border-[#524c44] text-[#2b2926] dark:text-[#f5f2e8] cursor-pointer"
          >
            取消
          </button>
          <button
            type="submit"
            className="min-h-[38px] px-5 py-2 text-xs font-semibold rounded-full bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926] hover:opacity-90 cursor-pointer"
          >
            保存卡片
          </button>
        </div>
      </form>
    </div>
  );
};
