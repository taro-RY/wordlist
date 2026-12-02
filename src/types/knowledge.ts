export type CardType = 'formula' | 'code' | 'concept' | 'comparison' | 'standard';

export type CardMasteryStatus = 'unseen' | 'mastered' | 'review';

export type ThemeMode = 'light' | 'dark';

export type SubjectAccentKey =
  | 'slate-blue'
  | 'teal'
  | 'indigo'
  | 'crimson'
  | 'amber'
  | 'violet'
  | 'slate';

export type SubjectIconName =
  | 'sigma'
  | 'binary'
  | 'languages'
  | 'landmark'
  | 'cpu'
  | 'sparkles'
  | 'folder';

export type KnowledgeSystemId = '11408' | 'gongkao' | 'other';

export interface KnowledgeSystemSpec {
  id: KnowledgeSystemId;
  indexLabel: string;
  title: string;
  kicker: string;
  subtitle: string;
  accent: SubjectAccentKey;
  hasEnglishFolio?: boolean;
}

export type SubjectCategory = 'core' | 'gongkao' | 'other';

export interface Subject {
  id: string;
  name: string;
  shortName: string;
  description: string;
  category: SubjectCategory;
  systemId: KnowledgeSystemId;
  accent: SubjectAccentKey;
  icon: SubjectIconName;
  syllabusOutline?: string[];
  supportsEnglishFolio?: boolean;
}

export interface Chapter {
  id: string;
  subjectId: string;
  title: string;
  description: string;
  order: number;
}

export interface KnowledgeSet {
  id: string;
  subjectId: string;
  chapterId: string;
  title: string;
  description: string;
}

export interface FormulaCardPayload {
  formulaLatex: string;
  conditions?: string;
  variables?: Array<{ symbol: string; meaning: string }>;
  derivation?: string;
}

export interface CodeCardPayload {
  language: 'typescript' | 'javascript' | 'c' | 'cpp' | 'python';
  code: string;
  complexity?: string;
  keyPoints: string[];
}

export interface ConceptCardPayload {
  definition: string;
  mechanism: string;
  example?: string;
  pitfall?: string;
}

export interface ComparisonRow {
  dimension: string;
  values: string[];
}

export interface ComparisonCardPayload {
  items: string[];
  rows: ComparisonRow[];
  summary: string;
}

export interface StandardCardPayload {
  answer: string;
  notes?: string;
}

export interface KnowledgeCard {
  id: string;
  subjectId: string;
  chapterId: string;
  setId: string;
  type: CardType;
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

export type CollectionScope =
  | { kind: 'all' }
  | { kind: 'favorites' }
  | { kind: 'recent' }
  | { kind: 'system'; systemId: KnowledgeSystemId }
  | { kind: 'subject'; subjectId: string }
  | { kind: 'chapter'; subjectId: string; chapterId: string }
  | { kind: 'set'; subjectId: string; chapterId: string; setId: string };

export type KnowledgeRoute =
  | { view: 'dashboard' }
  | { view: 'system'; systemId: KnowledgeSystemId }
  | { view: 'subject'; subjectId: string }
  | { view: 'collection'; scope: CollectionScope }
  | { view: 'study'; scope: CollectionScope; cardId: string }
  | { view: 'english-folio' }
  | {
      view: 'practice-quiz';
      subjectId?: string;
      mode?: 'all' | 'topic' | 'redo' | 'starred';
    }
  | { view: 'wrongbook'; subjectId?: string }
  | { view: 'english-reading'; passageId?: string };

export type CollectionSortBy = 'default' | 'recent' | 'unmastered' | 'title';
export type CollectionLayoutMode = 'grid' | 'list';

export interface KnowledgeSettings {
  hideAnswerByDefault: boolean;
  preferredLayout: CollectionLayoutMode;
}

export interface KnowledgeUserState {
  theme: ThemeMode;
  favorites: Record<string, boolean>;
  mastery: Record<string, CardMasteryStatus>;
  recentIds: string[];
  customCards: KnowledgeCard[];
  settings: KnowledgeSettings;
}
