export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface Lesson {
  id: string;
  moduleId: string;
  moduleName: string;
  title: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  summary: string;
  plainEnglish: string[];
  keyPoints: string[];
  realExample: {
    companyContext: string;
    scenario: string;
    baAction: string;
  };
  mermaidTitle: string;
  mermaidCode: string;
  assignment: string;
}

export interface BATemplate {
  id: string;
  code: string;
  title: string;
  purpose: string;
  whenToUse: string;
  content: string;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  category: 'BA Core' | 'Agile' | 'Modeling' | 'Strategy' | 'Technical';
  definition: string;
  example: string;
}

export interface ReferenceSheet {
  id: string;
  title: string;
  subtitle: string;
  items: { label: string; detail: string }[];
}
