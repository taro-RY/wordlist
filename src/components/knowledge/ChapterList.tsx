import React from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { getCardStatus } from '../../state/knowledgeStore';
import {
  Chapter,
  KnowledgeCard,
  KnowledgeSet,
  KnowledgeUserState,
} from '../../types/knowledge';

interface ChapterListProps {
  subjectId: string;
  chapters: Chapter[];
  sets: KnowledgeSet[];
  subjectCards: KnowledgeCard[];
  userState: KnowledgeUserState;
  onOpenChapter: (chapterId: string) => void;
  onOpenSet: (chapterId: string, setId: string) => void;
}

export const ChapterList: React.FC<ChapterListProps> = ({
  chapters,
  sets,
  subjectCards,
  userState,
  onOpenChapter,
  onOpenSet,
}) => {
  return (
    <div className="space-y-4">
      {chapters.map((chapter) => {
        const chapterCards = subjectCards.filter(
          (c) => c.chapterId === chapter.id
        );
        const chapterSets = sets.filter((s) => s.chapterId === chapter.id);
        const masteredCount = chapterCards.filter(
          (c) => getCardStatus(userState, c.id) === 'mastered'
        ).length;

        return (
          <div
            key={chapter.id}
            className="rounded-[20px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#24211d] p-5 sm:p-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs text-[#b45309] dark:text-[#fbbf24] font-mono-tabular font-semibold">
                  第 {String(chapter.order).padStart(2, '0')} 章 · {chapterCards.length} 张卡片 · 已掌握 {masteredCount}
                </div>
                <h3 className="font-display text-xl font-semibold text-[#2b2926] dark:text-[#f5f2e8] mt-1">
                  {chapter.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#5c5852] dark:text-[#b5afa4] mt-1">
                  {chapter.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onOpenChapter(chapter.id)}
                className="min-h-[38px] px-4 py-2 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full border-2 border-[#2b2926] dark:border-[#524c44] bg-[#fffef2] dark:bg-[#1d1b18] text-[#2b2926] dark:text-[#f5f2e8] hover:bg-[#2b2926] hover:text-[#fffef2] dark:hover:border-[#fbbf24] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
              >
                <span>浏览本章卡片</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {chapterSets.length > 0 && (
              <div className="mt-4 pt-4 border-t border-dashed border-[#2b2926]/15 dark:border-white/15 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {chapterSets.map((setItem) => {
                  const setCount = chapterCards.filter(
                    (c) => c.setId === setItem.id
                  ).length;
                  return (
                    <button
                      key={setItem.id}
                      type="button"
                      onClick={() => onOpenSet(chapter.id, setItem.id)}
                      className="group text-left rounded-xl border border-[#2b2926]/25 dark:border-white/15 bg-[#fffef2] dark:bg-[#1d1b18] hover:border-[#2b2926] dark:hover:border-[#fbbf24] p-3.5 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
                          <BookOpen
                            className="w-3.5 h-3.5 text-[#b45309] dark:text-[#fbbf24] shrink-0"
                            aria-hidden="true"
                          />
                          <span className="truncate">{setItem.title}</span>
                        </div>
                        <p className="text-xs text-[#5c5852] dark:text-[#b5afa4] truncate mt-1">
                          {setItem.description}
                        </p>
                      </div>
                      <span className="font-mono-tabular text-xs font-medium text-[#5c5852] dark:text-[#b5afa4] shrink-0">
                        {setCount} 卡
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
