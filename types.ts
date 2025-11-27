export interface BudgetData {
  department: string;
  budget_allocated: number;
  budget_spent: number;
}

export interface AnalyzedBudget extends BudgetData {
  percentage_spent: number;
  is_efficient: boolean;
  analysis_suggestion: string; // New field for detailed analysis
  remaining_to_threshold: number; // New field: How much more can be spent before hitting threshold
}

export interface AnalysisResult {
  items: AnalyzedBudget[];
  total_allocated: number;
  total_spent: number;
  total_saved: number;
  average_percentage: number;
}

export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}