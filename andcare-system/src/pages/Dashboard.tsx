import React from 'react';
import { Users, FileText, AlertCircle, CheckCircle } from 'lucide-react';

export default function Dashboard({ user }: { user: any }) {
  const stats = [
    { label: '担当職員', count: 12, icon: Users, color: '#2563eb' },
    { label: '未実施の評価', count: 5, icon: AlertCircle, color: '#f59e0b' },
    { label: '承認待ち面談', count: 3, icon: FileText, color: '#ef4444' },
    { label: '完了した評価', count: 8, icon: CheckCircle, color: '#22c55e' }
  ];

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {stats.map((stat, i) => (
          <div key={i} className="card flex items-center" style={{ gap: '1rem' }}>
             <div style={{ padding: '1rem', borderRadius: '0.5rem', background: `${stat.color}15`, color: stat.color, display: 'flex' }}>
               <stat.icon size={24} />
             </div>
             <div>
               <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stat.count}</div>
               <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{stat.label}</div>
             </div>
          </div>
        ))}
      </div>
      
      <div className="card">
        <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', marginBottom: '1rem' }}>担当メンバーのステータス</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
             <thead>
               <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                 <th style={{ padding: '1rem 0.5rem' }}>職員名</th>
                 <th style={{ padding: '1rem 0.5rem' }}>レベル</th>
                 <th style={{ padding: '1rem 0.5rem' }}>自己評価</th>
                 <th style={{ padding: '1rem 0.5rem' }}>上司評価</th>
                 <th style={{ padding: '1rem 0.5rem' }}>面談・計画</th>
               </tr>
             </thead>
             <tbody>
               {[1,2,3].map(item => (
                 <tr key={item} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.875rem' }}>
                   <td style={{ padding: '1rem 0.5rem', fontWeight: '500' }}>テスト職員 {item}</td>
                   <td style={{ padding: '1rem 0.5rem' }}>訪問介護L1</td>
                   <td style={{ padding: '1rem 0.5rem' }}><span style={{ background:'var(--success)', color:'white', padding:'0.25rem 0.5rem', borderRadius:'1rem', fontSize:'0.75rem', fontWeight: 500 }}>入力済</span></td>
                   <td style={{ padding: '1rem 0.5rem' }}><span style={{ background:'var(--warning)', color:'white', padding:'0.25rem 0.5rem', borderRadius:'1rem', fontSize:'0.75rem', fontWeight: 500 }}>未入力</span></td>
                   <td style={{ padding: '1rem 0.5rem', color:'var(--text-muted)' }}>-</td>
                 </tr>
               ))}
             </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
