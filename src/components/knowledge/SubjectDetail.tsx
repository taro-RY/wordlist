import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  ClipboardCheck,
  FileText,
  Play,
  Plus,
} from 'lucide-react';
import {
  CHAPTERS,
  KNOWLEDGE_SETS,
  SUBJECTS,
} from '../../data/knowledgeMockData';
import { WORDLIST_CARDS } from '../../data/wordlist';
import {
  CARD_TYPE_LABELS,
  computeSubjectSummaryStats,
  getSystemForSubject,
} from '../../state/knowledgeStore';
import {
  KnowledgeCard,
  KnowledgeRoute,
  KnowledgeUserState,
} from '../../types/knowledge';
import { ChapterList } from './ChapterList';
import { ProgressIndicator } from './ProgressIndicator';
import { SUBJECT_ACCENTS, SubjectIcon } from './themeTokens';

interface SubjectDetailProps {
  subjectId: string;
  allCards: KnowledgeCard[];
  userState: KnowledgeUserState;
  unresolvedWrongCount?: number;
  onNavigate: (route: KnowledgeRoute) => void;
  onOpenNewCard: (defaultSubjectId: string) => void;
}

export const SubjectDetail: React.FC<SubjectDetailProps> = ({
  subjectId,
  allCards,
  userState,
  unresolvedWrongCount = 0,
  onNavigate,
  onOpenNewCard,
}) => {
  const subject = SUBJECTS.find((s) => s.id === subjectId) ?? SUBJECTS[0];
  const accent = SUBJECT_ACCENTS[subject.accent];
  const subjectCards = allCards.filter((c) => c.subjectId === subject.id);
  const chapters = CHAPTERS.filter((ch) => ch.subjectId === subject.id).sort(
    (a, b) => a.order - b.order
  );
  const sets = KNOWLEDGE_SETS.filter((s) => s.subjectId === subject.id);
  const stats = computeSubjectSummaryStats(subject.id, allCards, userState);

  const recentInSubject = React.useMemo(() => {
    const map = new Map(subjectCards.map((c) => [c.id, c]));
    return userState.recentIds
      .map((id) => map.get(id))
      .filter((c): c is KnowledgeCard => Boolean(c))
      .slice(0, 3);
  }, [subjectCards, userState.recentIds]);

  const parentSystem = getSystemForSubject(subject.id);

  return (
    <div className="space-y-9">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() =>
            onNavigate({ view: 'system', systemId: parentSystem.id })
          }
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926] dark:hover:text-[#f5f2e8] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>返回 {parentSystem.title}</span>
        </button>
      </div>

      {/* Subject Overview Banner */}
      <section className="rounded-[24px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#fffef2] dark:bg-[#24211d] p-6 sm:p-8 shadow-[6px_6px_0_#2b2926] dark:shadow-[6px_6px_0_#000000]">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="flex items-start gap-4 max-w-2xl">
            <div
              className={`w-12 h-12 rounded-xl border border-[#2b2926]/20 dark:border-white/15 flex items-center justify-center shrink-0 ${accent.iconBg} ${accent.text}`}
            >
              <SubjectIcon name={subject.icon} className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-[#5c5852] dark:text-[#b5afa4] font-mono-tabular">
                {stats.chapterCount} 个章节 · {stats.cardCount} 张知识卡片 · 已收藏 {stats.favoriteCount}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2b2926] dark:text-[#f5f2e8] mt-1">
                {subject.name}
              </h1>
              <p className="text-sm text-[#5c5852] dark:text-[#b5afa4] mt-1.5 leading-relaxed">
                {subject.description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {subjectCards.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  onNavigate({
                    view: 'study',
                    scope: { kind: 'subject', subjectId: subject.id },
                    cardId: subjectCards[0].id,
                  })
                }
                className="min-h-[40px] px-4 py-2 inline-flex items-center gap-2 text-xs font-semibold rounded-full bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926] hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>开始卡片学习</span>
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                onNavigate({
                  view: 'collection',
                  scope: { kind: 'subject', subjectId: subject.id },
                })
              }
              className="min-h-[40px] px-4 py-2 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#1d1b18] text-[#2b2926] dark:text-[#f5f2e8] hover:border-[#b45309] dark:hover:border-[#fbbf24] transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>全部卡片集</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenNewCard(subject.id)}
              className="min-h-[40px] px-3.5 py-2 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full border-2 border-dashed border-[#2b2926]/50 dark:border-[#6b6358] text-[#2b2926] dark:text-[#f5f2e8] hover:border-[#2b2926] dark:hover:border-[#fbbf24] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>新增卡片</span>
            </button>

            {['math-1', 'cs-408', 'politics'].includes(subject.id) && (
              <button
                type="button"
                onClick={() =>
                  onNavigate({
                    view: 'practice-quiz',
                    subjectId: subject.id,
                  })
                }
                className="min-h-[40px] px-4 py-2 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full border-2 border-[#b45309] dark:border-[#fbbf24] bg-[#fffef2] dark:bg-[#1d1b18] text-[#b45309] dark:text-[#fbbf24] hover:bg-[#f59e0b]/10 transition-colors whitespace-nowrap cursor-pointer"
              >
                <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>真题刷题{unresolvedWrongCount > 0 ? ` · 错题 ${unresolvedWrongCount}` : ''}</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-dashed border-[#2b2926]/20 dark:border-white/15">
          <ProgressIndicator
            mastered={stats.masteredCount}
            review={stats.reviewCount}
            total={stats.cardCount}
            barClassName={accent.bar}
          />
        </div>
      </section>

      {/* Special Preserved Launcher for English 211-word 3D & Reading Passage Lab */}
      {subject.supportsEnglishFolio && (
        <section className="rounded-[20px] border-2 border-[#b45309] dark:border-[#fbbf24] bg-[#ffffff] dark:bg-[#24211d] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#f59e0b]/15 text-[#b45309] dark:text-[#fbbf24] flex items-center justify-center shrink-0">
              <BookOpenCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
                英语一 {WORDLIST_CARDS.length} 词 3D 翻页 & 真题精读
              </h2>
              <p className="text-xs text-[#5c5852] dark:text-[#b5afa4] mt-0.5">
                3D 核心词库专练与真题段落点词查义无缝联动，支持加入我的词本。
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate({ view: 'english-reading' })}
              className="min-h-[40px] px-4 py-2 inline-flex items-center gap-2 text-xs font-semibold rounded-full border-2 border-[#b45309] dark:border-[#fbbf24] bg-[#fffef2] dark:bg-[#1d1b18] text-[#b45309] dark:text-[#fbbf24] hover:bg-[#f59e0b]/10 transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>英语真题精读</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ view: 'english-folio' })}
              className="min-h-[40px] px-4 py-2 inline-flex items-center gap-2 text-xs font-semibold rounded-full bg-[#b45309] dark:bg-[#f59e0b] text-[#ffffff] dark:text-[#2b2926] hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
            >
              <span>进入 3D 词库专练</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {/* Chapters & Knowledge Sets */}
      <section aria-labelledby="chapters-heading">
        <div className="mb-4">
          <h2
            id="chapters-heading"
            className="font-hand text-3xl text-[#2b2926] dark:text-[#f5f2e8]"
          >
            章节与知识集
          </h2>
        </div>

        <ChapterList
          subjectId={subject.id}
          chapters={chapters}
          sets={sets}
          subjectCards={subjectCards}
          userState={userState}
          onOpenChapter={(chapterId) =>
            onNavigate({
              view: 'collection',
              scope: { kind: 'chapter', subjectId: subject.id, chapterId },
            })
          }
          onOpenSet={(chapterId, setId) =>
            onNavigate({
              view: 'collection',
              scope: { kind: 'set', subjectId: subject.id, chapterId, setId },
            })
          }
        />
      </section>

      {/* Optional Syllabus Roadmap (Math-1 / 408) */}
      {subject.syllabusOutline && subject.syllabusOutline.length > 0 && (
        <section className="rounded-[20px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#fffef2] dark:bg-[#24211d] p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
            考纲章节图谱
          </h2>
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
            {subject.syllabusOutline.map((title, idx) => {
              const matchedChapter = chapters.find((ch) => ch.title === title);
              if (matchedChapter) {
                return (
                  <button
                    key={title}
                    type="button"
                    onClick={() =>
                      onNavigate({
                        view: 'collection',
                        scope: {
                          kind: 'chapter',
                          subjectId: subject.id,
                          chapterId: matchedChapter.id,
                        },
                      })
                    }
                    className="text-left px-3 py-2.5 rounded-xl border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#1d1b18] hover:border-[#b45309] dark:hover:border-[#fbbf24] transition-colors cursor-pointer"
                  >
                    <span className="font-mono-tabular text-[11px] font-semibold text-[#b45309] dark:text-[#fbbf24]">
                      {String(idx + 1).padStart(2, '0')} · 已收录
                    </span>
                    <p className="text-xs font-semibold text-[#2b2926] dark:text-[#f5f2e8] truncate mt-0.5">
                      {title}
                    </p>
                  </button>
                );
              }
              return (
                <div
                  key={title}
                  className="px-3 py-2.5 rounded-xl border border-dashed border-[#2b2926]/25 dark:border-white/15 text-[#78736a] dark:text-[#8b857b]"
                >
                  <span className="font-mono-tabular text-[11px]">
                    {String(idx + 1).padStart(2, '0')} · 待补充
                  </span>
                  <p className="text-xs truncate mt-0.5">{title}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Recent in this subject */}
      {recentInSubject.length > 0 && (
        <section>
          <h2 className="font-hand text-2xl text-[#2b2926] dark:text-[#f5f2e8] mb-3">
            本学科最近学习
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentInSubject.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() =>
                  onNavigate({
                    view: 'study',
                    scope: { kind: 'subject', subjectId: subject.id },
                    cardId: card.id,
                  })
                }
                className="text-left rounded-[16px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#24211d] hover:shadow-[4px_4px_0_#2b2926] dark:hover:shadow-[4px_4px_0_#000000] p-4 transition-all cursor-pointer"
              >
                <span className="font-hand text-base text-[#b45309] dark:text-[#fbbf24]">
                  {CARD_TYPE_LABELS[card.type]}
                </span>
                <p className="font-display text-base font-semibold text-[#2b2926] dark:text-[#f5f2e8] truncate mt-0.5">
                  {card.title}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
