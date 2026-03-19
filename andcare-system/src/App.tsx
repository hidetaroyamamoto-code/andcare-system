import React, { useState, useEffect } from 'react';
import { Home, Users, FileText, BookOpen, Settings, LogOut, HeartHandshake } from 'lucide-react';
import { supabase } from './lib/supabase';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Staff from './pages/Staff';
import Evaluation from './pages/Evaluation';
import Training from './pages/Training';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // セッションの初期取得
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else setLoading(false);
    });

    // ログイン状況の監視
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (data) setProfile(data);
    setLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  // もし認証されていなければログイン画面を表示
  if (!session) {
    return <Login />;
  }

  // プロフィール取得中など
  if (loading) {
    return <div className="flex h-screen w-full items-center justify-center">読み込み中...</div>;
  }

  const navItems = [
    { id: 'dashboard', label: 'ダッシュボード', icon: Home },
    { id: 'staff', label: '職員管理', icon: Users },
    { id: 'evaluation', label: '評価・面談', icon: FileText },
    { id: 'training', label: '研修・eラーニング', icon: BookOpen },
    { id: 'settings', label: 'システム管理', icon: Settings },
  ];

  return (
    <div className="flex w-full h-screen bg-gray-50 overflow-hidden text-gray-800">
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col p-4 shadow-sm flex-shrink-0 print-hidden h-full">
        <div className="flex items-center gap-2 mb-8 px-2">
          <div className="bg-primary text-white p-2 rounded-lg flex">
            <HeartHandshake size={20} />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-gray-900">あんどけあ</h1>
        </div>
        
        <nav className="flex-1 flex flex-col gap-1">
          {navItems.map(item => (
            <div 
              key={item.id} 
              className={`flex items-center gap-3 px-3 py-3 rounded-lg cursor-pointer transition-colors text-sm font-medium
                ${currentPage === item.id 
                  ? 'bg-primary-light text-primary font-semibold' 
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
              onClick={() => setCurrentPage(item.id)}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </div>
          ))}
        </nav>

        <div className="pt-4 border-t border-gray-200 mt-auto">
          <div className="flex items-center gap-3 mb-4 px-2">
             <div className="w-10 h-10 rounded-full bg-primary-light text-primary flex items-center justify-center font-bold text-lg flex-shrink-0">
               {profile?.name ? profile.name.charAt(0) : 'U'}
             </div>
             <div className="overflow-hidden">
               <div className="font-bold text-sm text-gray-900 truncate">{profile?.name || session.user.email}</div>
               <div className="text-xs text-gray-500 truncate">{profile?.job_type || profile?.role_id}</div>
             </div>
          </div>
          <button 
            className="flex items-center justify-center gap-2 w-full px-4 py-2 text-sm text-danger border border-danger rounded hover:bg-red-50 transition-colors"
            onClick={handleLogout}
          >
            <LogOut size={16} /> ログアウト
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-full overflow-y-auto w-full">
        <header className="print-hidden p-6 bg-white border-b border-gray-200 flex justify-between items-center sticky top-0 z-10 w-full min-w-0">
           <h2 className="text-2xl font-bold text-gray-800">
             {navItems.find(n => n.id === currentPage)?.label}
           </h2>
        </header>
        
        <div className="p-6 max-w-7xl mx-auto w-full w-full">
          {currentPage === 'dashboard' && <Dashboard user={profile} />}
          {currentPage === 'staff' && <Staff />}
          {currentPage === 'evaluation' && <Evaluation />}
          {currentPage === 'training' && <Training />}
          
          {(currentPage !== 'dashboard' && currentPage !== 'staff' && currentPage !== 'evaluation' && currentPage !== 'training') && (
             <div className="card">
               <div className="text-center py-16 px-8 text-gray-500">
                 <p className="text-lg font-medium">{navItems.find(n => n.id === currentPage)?.label}機能は現在開発中です。</p>
                 <p className="mt-2 text-sm">MVP版にて順次実装を行います。</p>
               </div>
             </div>
          )}
        </div>
      </main>
    </div>
  );
}
