import { createClient } from '@supabase/supabase-js';

// 環境変数 (Vite) からURLとキーを取得
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// クライアントの初期化（URLやKEYがない場合はエラーを防ぐための空文字フォールバック）
export const supabase = createClient(
  supabaseUrl || 'https://example.supabase.co', 
  supabaseAnonKey || 'dummy-key'
);
