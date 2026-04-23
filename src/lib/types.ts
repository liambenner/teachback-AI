export interface Question {
  id: string;
  concept: string;
  prompt: string;
  referenceAnswer: string;
  difficulty: "easy" | "medium" | "hard";
}

export interface Quiz {
  id: string;
  subject: string;
  description: string;
  icon: string;
  questions: Question[];
}

export type TurnRole = "student" | "tutor";

export interface Turn {
  role: TurnRole;
  text: string;
}

export interface TutorDecision {
  action: "ask" | "stop";
  text: string;
}

export interface Evaluation {
  accuracyScore: number;
  clarityScore: number;
  completenessScore: number;
  accuracy: string;
  clarity: string;
  completeness: string;
  suggestion: string;
}
