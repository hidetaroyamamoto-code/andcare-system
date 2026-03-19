import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { EvaluationAnswer, OjtSheet } from '../types/database';
import { Printer, Save } from 'lucide-react';

export default function Evaluation() {
  const [tab, setTab] = useState<'sheet'|'ojt'>('sheet');
  const [isSaving, setIsSaving] = useState(false);

  const items = [
    { id: 'item1', category: '理念・基本方針', text: '事業所の理念を理解し、業務に反映している' },
    { id: 'item2', category: '接遇・マナー', text: '利用者と家族に対し、適切な言葉遣いと態度で接している' },
    { id: 'item3', category: '身体介護', text: '安全かつ適切な手順で身体介護を実施できる' }
  ];

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // 実際には各テーブル(evaluation_answers, ojt_sheets)に対してupsertを実施
      await new Promise(r => setTimeout(r, 600)); // mock network delay
      alert('評価と面談記録を保存しました。');
    } catch (e) {
      alert('エラーが発生しました。ネットワーク接続を確認してください。');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full">
      <div className="print-hidden flex gap-4 border-b border-gray-200 mb-6">
        <button 
          onClick={() => setTab('sheet')} 
          className={`py-3 px-6 font-medium border-b-2 ${tab === 'sheet' ? 'border-primary text-primary font-bold' : 'border-transparent text-gray-500 hover:text-primary transition-colors'}`}
        >
          能力評価シート入力
        </button>
        <button 
          onClick={() => setTab('ojt')} 
          className={`py-3 px-6 font-medium border-b-2 ${tab === 'ojt' ? 'border-primary text-primary font-bold' : 'border-transparent text-gray-500 hover:text-primary transition-colors'}`}
        >
          OJT・面談記録入力
        </button>
      </div>

      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-gray-800">
          {tab === 'sheet' ? '評価シート入力 (訪問介護L1)' : 'OJTコミュニケーション入力'}
        </h3>
        <button className="btn print-hidden border border-gray-300 bg-white hover:bg-gray-50" onClick={() => window.print()}>
          <Printer size={16} /> PDF・印刷出力
        </button>
      </div>

      {tab === 'sheet' && (
        <div className="card">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="p-3 border-b-2 border-gray-200 text-gray-500 text-sm w-[15%]">大項目</th>
                <th className="p-3 border-b-2 border-gray-200 text-gray-500 text-sm w-[35%]">評価項目</th>
                <th className="p-3 border-b-2 border-gray-200 text-gray-500 text-sm text-center w-[12%]">自己評価</th>
                <th className="p-3 border-b-2 border-gray-200 text-gray-500 text-sm text-center w-[12%]">上司評価</th>
                <th className="p-3 border-b-2 border-gray-200 text-gray-500 text-sm w-[26%]">項目コメント</th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr key={item.id}>
                  <td className="p-3 border-b border-gray-200 font-medium align-top">{item.category}</td>
                  <td className="p-3 border-b border-gray-200 align-top">{item.text}</td>
                  <td className="p-3 border-b border-gray-200 align-top text-center">
                    <select className="w-full p-2 rounded border border-gray-300">
                      <option>-</option><option>◯</option><option>△</option><option>×</option>
                    </select>
                  </td>
                  <td className="p-3 border-b border-gray-200 align-top text-center">
                    <select className="w-full p-2 rounded border border-gray-300 bg-gray-50">
                      <option>-</option><option selected>◯</option><option>△</option><option>×</option>
                    </select>
                  </td>
                  <td className="p-3 border-b border-gray-200 align-top">
                    <input type="text" placeholder="評価に対するコメント..." className="w-full p-2 rounded border border-gray-300 text-sm" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          <div className="mt-6 flex flex-col gap-2">
            <label className="font-bold text-sm text-gray-800">全体特記事項（評価者より）</label>
            <textarea rows={3} placeholder="全体を通しての評価や特記事項を入力..." className="w-full p-3 rounded border border-gray-300"></textarea>
          </div>
          
          <div className="print-hidden flex justify-center mt-8">
            <button className="btn btn-primary" onClick={handleSave} disabled={isSaving}>
              <Save size={18} /> {isSaving ? '保存中...' : '評価内容を一時保存・確定する'}
            </button>
          </div>
        </div>
      )}

      {tab === 'ojt' && (
        <div className="card">
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div className="flex flex-col gap-2">
              <label className="font-bold text-sm text-primary">【職員本人】現在の課題</label>
              <textarea rows={4} placeholder="現状感じている課題を入力..." className="w-full p-3 rounded border border-gray-300"></textarea>
            </div>
            <div className="flex flex-col gap-2">
              <label className="font-bold text-sm text-green-600">【職員本人】今後の目標</label>
              <textarea rows={4} placeholder="半年先・１年先の目標を入力..." className="w-full p-3 rounded border border-gray-300"></textarea>
            </div>
            <div className="flex flex-col gap-2">
              <label className="font-bold text-sm text-primary">【職員本人】スキルアップ活動計画</label>
              <textarea rows={4} placeholder="目標達成のために行う具体的な学習や活動..." className="w-full p-3 rounded border border-gray-300"></textarea>
            </div>
            <div className="flex flex-col gap-2">
              <label className="font-bold text-sm text-primary">【職員本人】面談で確認したいこと</label>
              <textarea rows={4} placeholder="上司へ相談したい内容..." className="w-full p-3 rounded border border-gray-300"></textarea>
            </div>
          </div>

          <div className="border-t-2 border-dashed border-gray-200 my-8 py-6">
            <h4 className="font-bold text-lg mb-6 text-gray-800">▼ キャリア面談・OJT結果記録</h4>
            
            <div className="flex gap-6 mb-6">
              <div className="flex-1 flex flex-col gap-2">
                <label className="font-bold text-sm text-gray-800">面談実施日</label>
                <input type="date" className="w-full p-3 rounded border border-gray-300" defaultValue="2024-05-15" />
              </div>
              <div className="flex-1 flex flex-col gap-2">
                <label className="font-bold text-sm text-gray-800">面談担当者（上司・評価者）</label>
                <input type="text" className="w-full p-3 rounded border border-gray-300" defaultValue="山崎 管理者" />
              </div>
            </div>

            <div className="flex flex-col gap-2 mb-6">
              <label className="font-bold text-sm text-gray-800">面談メモ・上司コメント（課題・強み・育成方針の整理）</label>
              <textarea rows={5} placeholder="評価ギャップのすり合わせや、面談での本人の意向に対するフィードバックを入力..." className="w-full p-3 rounded border border-gray-300"></textarea>
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-bold text-sm text-gray-800">次回までのアクション（上司・本人双方の行動計画）</label>
              <textarea rows={4} placeholder="次回の面談までに誰が具体的に何をするか（例：OOの研修を受講する、OJTで△△を指導する等）" className="w-full p-3 rounded border border-gray-300"></textarea>
            </div>
          </div>

          <div className="print-hidden flex justify-center mt-6">
            <button className="btn btn-primary" onClick={handleSave} disabled={isSaving}>
              <Save size={18} /> {isSaving ? '保存中...' : 'OJT面談記録を保存・確定する'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
