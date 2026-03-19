-- ==============================================================================
-- 介護人材育成・評価・研修管理システム（あんどけあ）
-- Supabase 初期構築用 SQL スクリプト (PostgreSQL)
-- ==============================================================================

-- 1. 職員マスタ (profiles)
-- Auth (auth.users) と 1:1 で紐づく拡張プロフィールテーブル
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  name TEXT NOT NULL,
  department TEXT,
  role_id TEXT NOT NULL DEFAULT 'staff', -- 'admin', 'manager', 'staff'
  job_type TEXT, -- 訪問介護員, サービス提供責任者, 管理者など
  level TEXT, -- 訪問介護L1, 訪問介護L2, 訪問介護L3など
  experience_years INTEGER,
  qualifications TEXT[],
  joined_at DATE,
  assigned_manager_id UUID REFERENCES public.profiles(id),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);
COMMENT ON TABLE public.profiles IS '職員マスタ';

-- 2. 評価サイクルマスタ
CREATE TABLE public.evaluation_cycles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL, -- 例: 2024年度 上期評価
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. 評価項目マスタ (厚労省準拠)
CREATE TABLE public.evaluation_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  target_level TEXT NOT NULL, -- 訪問介護L1など
  category TEXT NOT NULL, -- 理念・基本方針など
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. 評価本体 (evaluations)
CREATE TABLE public.evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) NOT NULL,
  cycle_id UUID REFERENCES public.evaluation_cycles(id) NOT NULL,
  status TEXT DEFAULT 'not_started', -- not_started, self_evaluating, manager_evaluating, completed
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(profile_id, cycle_id)
);

-- 5. 評価ごとの全回答 (evaluation_answers)
CREATE TABLE public.evaluation_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evaluation_id UUID NOT NULL REFERENCES public.evaluations(id) ON DELETE CASCADE,
  item_id UUID NOT NULL REFERENCES public.evaluation_items(id),
  self_score TEXT, -- ◯, △, ×
  manager_score TEXT,
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(evaluation_id, item_id)
);

-- 6. OJT・面談コミュニケーションシート (ojt_sheets)
CREATE TABLE public.ojt_sheets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evaluation_id UUID NOT NULL UNIQUE REFERENCES public.evaluations(id) ON DELETE CASCADE,
  current_issues TEXT,
  future_goals TEXT,
  skill_up_plan TEXT,
  questions_for_interview TEXT,
  interview_date DATE,
  interviewer_id UUID REFERENCES public.profiles(id),
  manager_memo TEXT,
  next_actions TEXT,
  status TEXT DEFAULT 'draft', -- draft, completed
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. 研修コンテンツマスタ (training_contents)
CREATE TABLE public.training_contents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  content_type TEXT, -- video, pdf, link
  file_url TEXT,
  tags TEXT[], -- 感染予防、認知症など
  target_levels TEXT[],
  is_mandatory BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- 8. 個別研修計画・割り当て (training_plans)
CREATE TABLE public.training_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id),
  content_id UUID REFERENCES public.training_contents(id),
  custom_title TEXT, -- マスタ紐付けがない独自の事業所内OJT研修等
  target_purpose TEXT, -- 本来の目的
  planned_month TEXT, -- YYYY-MM
  priority TEXT DEFAULT 'optional', -- mandatory, optional
  status TEXT DEFAULT 'not_started', -- completed, in_progress, not_started
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. 受講記録・振り返りシート (training_records)
CREATE TABLE public.training_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL UNIQUE REFERENCES public.training_plans(id) ON DELETE CASCADE,
  learned TEXT,
  can_apply TEXT,
  questions TEXT,
  next_learn TEXT,
  viewed_at TIMESTAMPTZ,
  manager_checked_at TIMESTAMPTZ,
  manager_comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- Row Level Security (RLS) Policies
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluation_cycles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluation_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluation_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ojt_sheets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.training_contents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.training_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.training_records ENABLE ROW LEVEL SECURITY;

-- 【Profiles（職員マスタ）】
CREATE POLICY "ログインユーザーは全プロファイルを閲覧可 (TODO: admin/manager制御に発展)" 
  ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "ユーザーは自分のプロファイルを更新可"
  ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

-- 【Evaluations（評価本体）】
CREATE POLICY "ログインユーザーは自身の評価のみ閲覧・更新可"
  ON public.evaluations FOR ALL TO authenticated 
  USING (
    profile_id = auth.uid() OR
    (SELECT role_id FROM public.profiles WHERE id = auth.uid()) IN ('admin', 'manager')
  );

-- 【Evaluation Answers（回答）】
CREATE POLICY "ログインユーザーは自身の回答のみ閲覧・更新可"
  ON public.evaluation_answers FOR ALL TO authenticated 
  USING (
    (SELECT profile_id FROM public.evaluations WHERE id = evaluation_id) = auth.uid() OR
    (SELECT role_id FROM public.profiles WHERE id = auth.uid()) IN ('admin', 'manager')
  );

-- 【OJT Sheets（面談関連）】
CREATE POLICY "ログインユーザーは自身のOJTシートのみ閲覧・更新可"
  ON public.ojt_sheets FOR ALL TO authenticated 
  USING (
    (SELECT profile_id FROM public.evaluations WHERE id = evaluation_id) = auth.uid() OR
    (SELECT role_id FROM public.profiles WHERE id = auth.uid()) IN ('admin', 'manager')
  );

-- 【Training Plans（研修計画）】
CREATE POLICY "ログインユーザーは自身の研修計画のみ閲覧・更新可"
  ON public.training_plans FOR ALL TO authenticated 
  USING (
    profile_id = auth.uid() OR
    (SELECT role_id FROM public.profiles WHERE id = auth.uid()) IN ('admin', 'manager')
  );

-- 【Training Records（受講記録）】
CREATE POLICY "ログインユーザーは自身の受講記録のみ閲覧・更新可"
  ON public.training_records FOR ALL TO authenticated 
  USING (
    (SELECT profile_id FROM public.training_plans WHERE id = plan_id) = auth.uid() OR
    (SELECT role_id FROM public.profiles WHERE id = auth.uid()) IN ('admin', 'manager')
  );

-- ==============================================================================
-- Function & Triggers (Update timestamp automatically)
-- ==============================================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_modtime BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_evaluations_modtime BEFORE UPDATE ON public.evaluations FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_answers_modtime BEFORE UPDATE ON public.evaluation_answers FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_ojt_sheets_modtime BEFORE UPDATE ON public.ojt_sheets FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_t_contents_modtime BEFORE UPDATE ON public.training_contents FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_t_plans_modtime BEFORE UPDATE ON public.training_plans FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_t_records_modtime BEFORE UPDATE ON public.training_records FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
