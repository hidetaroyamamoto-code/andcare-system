export type Role = 'admin' | 'manager' | 'staff';
export type JobType = '管理者' | 'サービス提供責任者' | '訪問介護員' | 'その他';
export type CareLevel = '訪問介護L1' | '訪問介護L2' | '訪問介護L3' | '事業所管理L2' | '事業所管理L3' | '事業所管理L4';
export type Score = '◯' | '△' | '×' | null;
export type Priority = 'mandatory' | 'optional';
export type EvalStatus = 'not_started' | 'self_evaluating' | 'manager_evaluating' | 'completed';
export type PlanStatus = 'not_started' | 'in_progress' | 'completed';

export interface Profile {
  id: string; // uuid
  name: string;
  department: string | null;
  role_id: Role;
  job_type: JobType | null;
  level: CareLevel | null;
  experience_years: number | null;
  qualifications: string[] | null;
  joined_at: string | null; // YYYY-MM-DD
  assigned_manager_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface EvaluationCycle {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  created_at: string;
}

export interface EvaluationItem {
  id: string;
  target_level: CareLevel;
  category: string;
  content: string;
}

export interface Evaluation {
  id: string;
  profile_id: string;
  cycle_id: string;
  status: EvalStatus;
  created_at: string;
  updated_at: string;
}

export interface EvaluationAnswer {
  id: string;
  evaluation_id: string;
  item_id: string;
  self_score: Score;
  manager_score: Score;
  comment: string | null;
  updated_at: string;
}

export interface OjtSheet {
  id: string;
  evaluation_id: string;
  current_issues: string | null;
  future_goals: string | null;
  skill_up_plan: string | null;
  questions_for_interview: string | null;
  interview_date: string | null;
  interviewer_id: string | null;
  manager_memo: string | null;
  next_actions: string | null;
  status: 'draft' | 'completed';
  updated_at: string;
}

export interface TrainingContent {
  id: string;
  title: string;
  description: string | null;
  content_type: 'video' | 'pdf' | 'link';
  file_url: string | null;
  tags: string[] | null;
  target_levels: CareLevel[] | null;
  is_mandatory: boolean;
  created_at: string;
}

export interface TrainingPlan {
  id: string;
  profile_id: string;
  content_id: string | null;
  custom_title: string | null;
  target_purpose: string | null;
  planned_month: string | null; // YYYY-MM
  priority: Priority;
  status: PlanStatus;
  updated_at: string;
}

export interface TrainingRecord {
  id: string;
  plan_id: string;
  learned: string | null;
  can_apply: string | null;
  questions: string | null;
  next_learn: string | null;
  viewed_at: string | null;
  manager_checked_at: string | null;
  manager_comment: string | null;
  updated_at: string;
}
