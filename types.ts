
export interface Flashcard {
  question: string;
  answer: string;
}

export interface MCQ {
  question: string;
  options: string[];
  correctAnswer: string;
}

export interface ExamQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface PredictedQuestions {
  long: string[];
  short: string[];
  mcqs: MCQ[];
}

export interface ConceptBreakdown {
  concept: string;
  simpleExplanation: string;
  analogy: string;
}

export interface PracticeQuestion {
  id: string;
  type: 'MCQ' | 'SHORT';
  question: string;
  options?: string[];
  correctAnswer: string;
}

export interface StudyDay {
  day: string;
  topics: string[];
  practiceGoal: string;
}

export interface StudyMaterials {
  title: string;
  examSummary: string;
  predictedQuestions: PredictedQuestions;
  conceptBreakdown: ConceptBreakdown[];
  quickRevision: string[];
  practiceTest: PracticeQuestion[];
  studyPlan: StudyDay[];
  motivation: string;
  keyTerms: { term: string; definition: string }[];
}

export interface EvaluationResult {
  weakTopics: string[];
  mistakeExplanations: { questionId: string; whatWasWrong: string; correctLogic: string }[];
  revisionAdvice: string;
}

export interface CinematicTurn {
  round: number;
  cinematic_scene: string;
  boss_dialogue: string;
  question: string;
  type: 'mcq' | 'short';
  options: string[] | null;
  correct_answer: string;
  on_correct: {
    scene: string;
    boss_reaction: string;
    damage_to_boss: number;
    reward_message: string;
  };
  on_wrong: {
    scene: string;
    boss_reaction: string;
    damage_to_player: number;
    hint: string;
  };
  difficulty_level: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface PlayerProfile {
  codename: string;
  avatarId: string;
  rank: string;
  xp: number;
  level: number;
  email?: string;
  provider?: 'email' | 'google' | 'github' | 'apple';
}

export enum AppState {
  AUTH = 'AUTH',
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  HUB = 'HUB',
  GAME = 'GAME',
  EVALUATING = 'EVALUATING',
  ERROR = 'ERROR'
}
