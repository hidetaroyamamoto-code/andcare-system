import React, { useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';

export default function Staff() {
  const [staffList, setStaffList] = useState([
    { id: 1, name: 'テスト職員 1', level: '訪問介護L1', role: '一般', status: '在籍' },
    { id: 2, name: 'テスト職員 2', level: '訪問介護L2', role: 'サ責', status: '在籍' },
    { id: 3, name: 'テスト職員 3', level: '事業所管理L2', role: '管理者', status: '在籍' }
  ]);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
        <button className="btn btn-primary">
          <Plus size={16} /> 新規登録
        </button>
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
           <thead>
             <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
               <th style={{ padding: '1rem 0.5rem' }}>ID</th>
               <th style={{ padding: '1rem 0.5rem' }}>職員名</th>
               <th style={{ padding: '1rem 0.5rem' }}>適用レベル</th>
               <th style={{ padding: '1rem 0.5rem' }}>権限</th>
               <th style={{ padding: '1rem 0.5rem' }}>在籍状況</th>
               <th style={{ padding: '1rem 0.5rem' }}>操作</th>
             </tr>
           </thead>
           <tbody>
             {staffList.map(item => (
               <tr key={item.id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.875rem' }}>
                 <td style={{ padding: '1rem 0.5rem' }}>{String(item.id).padStart(4, '0')}</td>
                 <td style={{ padding: '1rem 0.5rem', fontWeight: 'bold' }}>{item.name}</td>
                 <td style={{ padding: '1rem 0.5rem' }}>{item.level}</td>
                 <td style={{ padding: '1rem 0.5rem' }}>{item.role}</td>
                 <td style={{ padding: '1rem 0.5rem' }}>{item.status}</td>
                 <td style={{ padding: '1rem 0.5rem', display: 'flex', gap: '0.5rem' }}>
                   <button className="btn" style={{ background: 'transparent', padding: '0.25rem' }}><Edit2 size={16} color="var(--text-muted)"/></button>
                   <button className="btn" style={{ background: 'transparent', padding: '0.25rem' }}><Trash2 size={16} color="var(--danger)"/></button>
                 </td>
               </tr>
             ))}
           </tbody>
        </table>
      </div>
    </div>
  );
}
