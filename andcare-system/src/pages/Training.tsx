import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { TrainingPlan, TrainingRecord } from '../types/database';
import { Printer, Save, PlayCircle, ExternalLink, FileText } from 'lucide-react';

export default function Training() {
  const [tab, setTab] = useState<'plan'|'record'>('plan');
  const [isSaving, setIsSaving] = useState(false);

  // Mock data mapping to the new schema
  const plans = [
    { id: '1', priority: 'mandatory', tag: '感染予防', title: '感染症対策と緊急対応', purpose: '正しいPPE着脱の復習と緊急時の初期対応方法', method: '動画研修', targetLevel: '全職員', date: '2024-05', status: 'completed' },
    { id: '2', priority: 'mandatory', tag: '認知症', title: '認知症におけるBPSDの理解と対応', purpose: '不穏時の適切な声掛けと対応力の向上', method: '外部研修', targetLevel: '訪問介護L2以上', date: '2024-07', status: 'not_started' }
  ];

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await new Promise(r => setTimeout(r, 600)); // mock network delay
      alert('保存しました。');
    } catch (e) {
      alert('エラーが発生しました。');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full">
      <div className="print-hidden flex gap-4 border-b border-gray-200 mb-6">
        <button 
          onClick={() => setTab('plan')} 
          className={`py-3 px-6 font-medium border-b-2 ${tab === 'plan' ? 'border-primary text-primary font-bold' : 'border-transparent text-gray-500 hover:text-primary transition-colors'}`}
        >
          個別研修計画 (年度方針)
        </button>
        <button 
          onClick={() => setTab('record')} 
          className={`py-3 px-6 font-medium border-b-2 ${tab === 'record' ? 'border-primary text-primary font-bold' : 'border-transparent text-gray-500 hover:text-primary transition-colors'}`}
        >
          受講記録・振り返り入力
        </button>
      </div>

      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-gray-800">
          {tab === 'plan' ? '個別研修計画一覧 (2024年度)' : '受講記録・振り返りシート'}
        </h3>
        <button className="btn print-hidden border border-gray-300 bg-white hover:bg-gray-50" onClick={() => window.print()}>
          <Printer size={16} /> PDF・印刷出力
        </button>
      </div>

      {tab === 'plan' && (
        <div className="card">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="p-3 border-b-2 border-gray-200 text-gray-500 text-sm whitespace-nowrap">優先度</th>
                <th className="p-3 border-b-2 border-gray-200 text-gray-500 text-sm whitespace-nowrap">関連タグ</th>
                <th className="p-3 border-b-2 border-gray-200 text-gray-500 text-sm w-[20%]">研修名</th>
                <th className="p-3 border-b-2 border-gray-200 text-gray-500 text-sm w-[25%]">目的</th>
                <th className="p-3 border-b-2 border-gray-200 text-gray-500 text-sm whitespace-nowrap">実施方法</th>
                <th className="p-3 border-b-2 border-gray-200 text-gray-500 text-sm whitespace-nowrap">対象</th>
                <th className="p-3 border-b-2 border-gray-200 text-gray-500 text-sm whitespace-nowrap">予定月</th>
                <th className="p-3 border-b-2 border-gray-200 text-gray-500 text-sm whitespace-nowrap">状況</th>
              </tr>
            </thead>
            <tbody>
              {plans.map(p => (
                <tr key={p.id}>
                  <td className="p-3 border-b border-gray-200 align-top">
                    <span className={`text-xs font-bold border px-2 py-1 rounded ${p.priority === 'mandatory' ? 'border-danger text-danger' : 'border-gray-400 text-gray-500'}`}>
                      {p.priority === 'mandatory' ? '必須' : '任意'}
                    </span>
                  </td>
                  <td className="p-3 border-b border-gray-200 align-top">
                    <span className="text-xs bg-primary-light text-primary px-2 py-1 rounded">
                      {p.tag}
                    </span>
                  </td>
                  <td className="p-3 border-b border-gray-200 align-top font-medium text-gray-800">{p.title}</td>
                  <td className="p-3 border-b border-gray-200 align-top text-sm">{p.purpose}</td>
                  <td className="p-3 border-b border-gray-200 align-top text-sm">{p.method}</td>
                  <td className="p-3 border-b border-gray-200 align-top text-sm whitespace-nowrap">{p.targetLevel}</td>
                  <td className="p-3 border-b border-gray-200 align-top text-sm whitespace-nowrap">{p.date}</td>
                  <td className="p-3 border-b border-gray-200 align-top">
                    <span className={`text-sm text-white px-3 py-1 rounded-full whitespace-nowrap ${p.status === 'completed' ? 'bg-success' : 'bg-warning'}`}>
                      {p.status === 'completed' ? '完了' : '未実施'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          <div className="print-hidden flex justify-center mt-8">
            <button className="btn btn-primary" onClick={handleSave} disabled={isSaving}>
              <Save size={18} /> {isSaving ? '保存中...' : '研修計画を保存する'}
            </button>
          </div>
        </div>
      )}

      {tab === 'record' && (
        <div className="card">
          <div className="flex justify-between items-center mb-6 pl-3 border-l-4 border-primary">
             <h4 className="font-bold text-lg text-gray-800">
               受講記録：感染症対策マニュアル (2024-05-20 受講)
             </h4>
             <button className="btn border border-gray-300 bg-white hover:bg-gray-50 text-sm print-hidden">
               <PlayCircle size={16} /> 教材を再視聴する
             </button>
          </div>
          
          <div className="grid grid-cols-1 gap-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="font-bold text-sm text-success">💡 学んだこと</label>
                <textarea rows={4} className="w-full p-3 rounded border border-gray-300" 
                  defaultValue="マスクとグローブの正しい外し方と、各過程でのタイミングの良いアルコール消毒の徹底について再確認しました。"></textarea>
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-bold text-sm text-success">🚀 現場で活かせること</label>
                <textarea rows={4} className="w-full p-3 rounded border border-gray-300"
                  defaultValue="訪問先を出る前の手指消毒と、バッグの中に常に予備の感染対策セットを清潔な状態で確保しておくことを実践します。"></textarea>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="font-bold text-sm text-warning">❓ 疑問点（あれば）</label>
                <textarea rows={3} className="w-full p-3 rounded border border-gray-300"></textarea>
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-bold text-sm text-primary">⏭️ 次回学びたいこと</label>
                <textarea rows={3} className="w-full p-3 rounded border border-gray-300"
                  defaultValue="新型コロナ以外の特殊な感染症（疥癬など）の発生時の具体的な対応フローも知りたいです。"></textarea>
              </div>
            </div>

            <div className="border-t-2 border-dashed border-gray-200 pt-6 mt-2">
                <label className="font-bold text-sm text-gray-800 block mb-2">管理者確認欄</label>
                <div className="flex items-start gap-4">
                   <textarea rows={3} className="w-full p-3 rounded border border-gray-300" 
                     defaultValue="確認しました。訪問バックの中身のルール化について、次回MTGで共有させてください！"></textarea>
                </div>
                <div className="print-hidden flex justify-end mt-4">
                   <button className="btn btn-primary" onClick={handleSave} disabled={isSaving}>
                     <Save size={18} /> 受講記録の更新・確認状態を保存
                   </button>
                </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
