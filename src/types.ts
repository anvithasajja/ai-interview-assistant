export type Difficulty = 'easy' | 'medium' | 'hard';

export interface ResumeFields {
  name?: string;
  email?: string;
  phone?: string;
}

export interface QA {
  id: string;
  difficulty: Difficulty;
  question: string;
  answer?: string;
  autoSubmitted?: boolean;
  secondsAllocated: number;
  secondsUsed?: number;
  score?: number; // 0-10
  rubric?: string; // short reason
  askedAt?: number; // epoch ms
  answeredAt?: number;
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  startedAt: number;
  finishedAt?: number;
  qas: QA[];
  totalScore?: number; // 0-60
  summary?: string;
  resumeMeta?: { fileName?: string; extracted?: ResumeFields; };
}

export interface SessionState {
  activeCandidateId?: string;
  step: 'collecting' | 'interview' | 'finished';
  currentIndex: number; // 0..5
  currentQuestionStart?: number; // epoch ms
  paused?: boolean;
}
