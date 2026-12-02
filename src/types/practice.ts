export type MistakeReason =
  | 'concept'
  | 'calculation'
  | 'misread'
  | 'method'
  | 'memory';

export type QuestionKind = 'choice' | 'multi' | 'subjective';

export type ReadingFontSize = 'standard' | 'large';

export interface PracticeQuestion {
  id: string;
  subjectId: string;
  paperLabel: string;
  year: number;
  topic: string;
  kind: QuestionKind;
  stem: string;
  options?: string[];
  answer: string;
  analysis: string;
  imageUrl?: string;
  isCustom?: boolean;
}

export interface WrongbookEntry {
  questionId: string;
  wrongCount: number;
  reasons: MistakeReason[];
  note: string;
  lastWrongAt: string;
  resolved: boolean;
}

export interface QuizScoreRecord {
  id: string;
  label: string;
  subjectId: string;
  score: number;
  maxScore: number;
  correctCount: number;
  totalCount: number;
  completedAt: string;
}

export interface SavedReadingWord {
  word: string;
  phonetic: string;
  meaning: string;
  freqLabel: string;
  passageId: string;
  savedAt: string;
  inCoreWordlist: boolean;
}

export interface ReadingParagraph {
  id: string;
  en: string;
  zh: string;
}

export interface ReadingPassage {
  id: string;
  year: number;
  examType: '英语一' | '英语二';
  sectionLabel: string;
  title: string;
  sourceNote: string;
  paragraphs: ReadingParagraph[];
  keyTakeaway: string;
}

export interface LexiconEntry {
  word: string;
  phonetic: string;
  meaning: string;
  freqCount: number;
  inCoreWordlist: boolean;
}

export interface PracticeUserState {
  wrongbook: Record<string, WrongbookEntry>;
  starredQuestionIds: Record<string, boolean>;
  savedWords: Record<string, SavedReadingWord>;
  scoreRecords: QuizScoreRecord[];
  customQuestions: PracticeQuestion[];
  readingFontSize: ReadingFontSize;
  recentPassageIds: string[];
}
