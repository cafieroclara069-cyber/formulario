export interface QuestionOption {
  id: string;
  text: string;
  points: number;
}

export interface Question {
  id: string;
  text: string;
  type: 'multiple-choice' | 'text';
  options?: QuestionOption[];
  points?: number;
}

export interface DesignConfig {
  colors: {
    primary: string;
    secondary: string;
    background: string;
    text: string;
  };
  typography: {
    fontFamily: string;
    titleSize: string;
    textSize: string;
  };
  logo?: string | null;
  spacing: 'compact' | 'comfortable' | 'spacious';
}

export interface ScoreTier {
  id: string;
  label: string;
  minScore: number;
  maxScore: number;
  description: string;
  qualifies: boolean; // Se true, qualifica para reunião
}

export interface FormConfig {
  title: string;
  description: string;
  questions: Question[];
  passingScore: number; // Mantido para compatibilidade
  scoreTiers?: ScoreTier[];
  designConfig?: DesignConfig;
}

export interface FormAnswer {
  questionId: string;
  answer: string;
  points: number;
}

export interface FormSubmission {
  answers: FormAnswer[];
  totalScore: number;
  passed: boolean;
}

export interface FormTemplate {
  id: string;
  name: string;
  description?: string;
  thumbnail_url?: string;
  design_config: DesignConfig;
  questions: Question[];
  is_default?: boolean;
}
