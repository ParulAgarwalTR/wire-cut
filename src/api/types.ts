export type Difficulty = 'easy' | 'medium' | 'hard';

export interface DifficultyInfo {
  id: Difficulty;
  label: string;
  sentenceCount: number;
  wordLimit: number;
  blurb: string;
}

export interface Sentence {
  id: string;
  text: string;
}

export interface Draft {
  id: string;
  difficulty: Difficulty;
  section: string;
  headline: string;
  wordLimit: number;
  timeLimitSeconds: number;
  sentences: Sentence[];
}

export interface DailyInfo {
  date: string; // ISO date
  difficulties: DifficultyInfo[];
}

export interface SubmitRequest {
  draftId: string;
  keptSentenceIds: string[];
  secondsLeft: number | null; // null in relaxed mode
  relaxed: boolean;
}

export interface SentenceVerdict {
  id: string;
  kept: boolean;
  isOpinion: boolean;
  correct: boolean;
}

export interface SubmitResult {
  score: number;
  wordCount: number;
  wordLimit: number;
  verdicts: SentenceVerdict[];
}
