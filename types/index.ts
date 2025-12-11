// User types
export interface User {
  id: number;
  name: string;
  email: string;
  created_at: Date;
  updated_at: Date;
}

// Goal types
export type Priority = 'High' | 'Medium' | 'Low';
export type GoalStatus = 'Active' | 'Completed' | 'Paused';

export interface Goal {
  id: number;
  user_id: number;
  goal_name: string;
  description?: string;
  target_amount: number;
  current_amount: number;
  deadline?: string;
  priority: Priority;
  category?: string;
  status: GoalStatus;
  created_at: Date;
  updated_at: Date;
}

export interface CreateGoalInput {
  goal_name: string;
  description?: string;
  target_amount: number;
  current_amount?: number;
  deadline?: string;
  priority?: Priority;
  category?: string;
}

export interface UpdateGoalInput extends Partial<CreateGoalInput> {
  status?: GoalStatus;
}

// Contribution types
export interface Contribution {
  id: number;
  goal_id: number;
  user_id: number;
  amount: number;
  contribution_date: string;
  notes?: string;
  created_at: Date;
  updated_at: Date;
  goal_name?: string;
}

export interface CreateContributionInput {
  goal_id: number;
  amount: number;
  contribution_date: string;
  notes?: string;
}

export interface UpdateContributionInput extends Partial<CreateContributionInput> {}

// Analytics types
export interface MonthlyData {
  month: string;
  amount: number;
}

export interface CategoryData {
  category: string;
  amount: number;
  percentage: number;
}

export interface UpcomingDeadline {
  goal_id: number;
  goal_name: string;
  deadline: string;
  days_remaining: number;
  progress_percentage: number;
}

export interface DashboardStats {
  total_budget: number;
  total_spend: number;
  no_of_budgets: number;
}

export interface LatestBudget {
  id: number;
  goal_name: string;
  category: string;
  target_amount: number;
  current_amount: number;
  progress_percentage: number;
  remaining: number;
  deadline?: string;
  priority?: Priority;
}