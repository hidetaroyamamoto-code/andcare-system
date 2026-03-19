-- ==============================================================================
-- 介護人材育成・評価・研修管理システム（あんどけあ）
-- テスト用初期マスタ＆サンプルデータ投入スクリプト (seed.sql)
-- ==============================================================================
-- ※注意※ 何度実行してもエラーにならないよう ON CONFLICT を付けています。

-- 必須拡張機能（パスワードのハッシュ化などに必要）
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. 認証ユーザー（auth.users）の作成
-- Supabaseの特殊な認証テーブルに、テスト用の「管理者」と「一般職員」を強制的に作成します。
-- [管理者] email: admin@test.com / pass: password123
-- [一般職員] email: staff@test.com / pass: password123
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
VALUES 
  ('11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin@test.com', crypt('password123', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW()),
  ('22222222-2222-2222-2222-222222222222', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'staff@test.com', crypt('password123', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- 2. 職員マスタ (profiles) に役職を紐付ける
INSERT INTO public.profiles (id, name, department, role_id, job_type, level, experience_years)
VALUES 
  ('11111111-1111-1111-1111-111111111111', '山崎 管理者', '本部', 'admin', '管理者', '事業所管理L4', 10),
  ('22222222-2222-2222-2222-222222222222', '佐藤 職員', '訪問介護第1', 'staff', '訪問介護員', '訪問介護L1', 2)
ON CONFLICT (id) DO NOTHING;

-- 3. 評価サイクルマスタ
INSERT INTO public.evaluation_cycles (id, name, start_date, end_date)
VALUES 
  ('33333333-3333-3333-3333-333333333333', '2024年度 上期キャリア評価', '2024-04-01', '2024-09-30')
ON CONFLICT (id) DO NOTHING;

-- 4. 評価項目マスタ（厚労省 職業能力評価ツール準拠のダミー）
INSERT INTO public.evaluation_items (id, target_level, category, content)
VALUES 
  ('44444444-4444-4444-4444-444444444441', '訪問介護L1', '理念・基本方針', '事業所の理念を理解し、毎日の業務において利用者中心の支援を心掛けている。'),
  ('44444444-4444-4444-4444-444444444442', '訪問介護L1', '接遇・マナー', '相手の状況に合わせた適切な言葉遣い、態度で接することができる。'),
  ('44444444-4444-4444-4444-444444444443', '訪問介護L1', '身体介護', '基本的な入浴・排泄・食事などの介護を安全な手順で実施できる。')
ON CONFLICT (id) DO NOTHING;

-- 5. 研修コンテンツマスタ（eラーニングライブラリ）
INSERT INTO public.training_contents (id, title, description, content_type, tags, target_levels, is_mandatory)
VALUES 
  ('55555555-5555-5555-5555-555555555551', '感染症対策マニュアル基礎', '正しい手洗い・うがいやPPE（個人防護具）の着脱方法', 'video', ARRAY['感染予防'], ARRAY['訪問介護L1', '訪問介護L2'], true),
  ('55555555-5555-5555-5555-555555555552', '認知症サポーター研修', 'BPSDの理解と適切なアプローチ方法', 'video', ARRAY['認知症'], ARRAY['全職員'], true)
ON CONFLICT (id) DO NOTHING;

-- 6. 評価本体の紐付け（佐藤職員用の評価シートを作成）
INSERT INTO public.evaluations (id, profile_id, cycle_id, status)
VALUES 
  ('66666666-6666-6666-6666-666666666666', '22222222-2222-2222-2222-222222222222', '33333333-3333-3333-3333-333333333333', 'self_evaluating')
ON CONFLICT (id) DO NOTHING;

-- 7. 個別研修計画の割り当て（佐藤職員へ感染症対策を割り当て）
INSERT INTO public.training_plans (id, profile_id, content_id, target_purpose, planned_month, priority, status)
VALUES 
  ('77777777-7777-7777-7777-777777777777', '22222222-2222-2222-2222-222222222222', '55555555-5555-5555-5555-555555555551', '訪問先での感染予防の絶対的徹底のため', '2024-05', 'mandatory', 'not_started')
ON CONFLICT (id) DO NOTHING;
