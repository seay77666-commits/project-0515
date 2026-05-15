import React from 'react';
import { fmtMMDDHHmm, getPgData7d } from '../store/appState';

interface PgAssetsPageProps {
  view: string;
  pgType: string;
  pgModel: string;
  pgId: string;
  onTypeChange: (t: string) => void;
  onModelChange: (m: string) => void;
  onViewDetail: (id: string) => void;
  onBack: () => void;
}

const types = ['全部', '文本', '图片', '视频'];

export default function PgAssetsPage({ view, pgType, pgModel, pgId, onTypeChange, onModelChange, onViewDetail, onBack }: PgAssetsPageProps) {
  let items = getPgData7d();
  if (pgType !== '全部') items = items.filter(x => x.type === pgType);
  if (pgModel !== '全部') items = items.filter(x => x.model === pgModel);

  if (view === 'pgAssetDetail') {
    const a = getPgData7d().find(x => x.id === pgId);
    if (!a) return null;
    return (
      <div className="bg-white rounded-2xl border border-slate-200/60 p-5">
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">{a.title}</h2>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <Pill>{a.type}</Pill>
              <Pill>{a.model}</Pill>
              <Pill>{fmtMMDDHHmm(a.ts)}</Pill>
              <Pill>{a.from}</Pill>
            </div>
          </div>
          <button onClick={onBack}
            className="h-8 px-3.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors">
            返回成果中心
          </button>
        </div>
        <div className="border-t border-slate-100 pt-5">
          <pre className="bg-slate-50 rounded-xl border border-slate-100 p-4 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">{a.content}</pre>
          <div className="flex justify-end mt-4">
            <button className="h-8 px-3.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors">下载</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-5">
        <h2 className="text-[28px] font-bold text-[#0F172A] leading-9 tracking-tight">成果中心</h2>
        <p className="mt-1 text-sm text-[#64748B] leading-[22px]">管理已沉淀的内容成果，支持检索、复用与加载到工作台</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/60 p-4 mb-4 flex items-center justify-between gap-3 flex-wrap shadow-sm">
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50/50 p-0.5">
          {types.map(t => (
            <button key={t} onClick={() => onTypeChange(t)}
              className={`h-8 px-3.5 rounded-[10px] text-xs font-semibold transition-all ${
                pgType === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}>
              {t}
            </button>
          ))}
        </div>
        <select value={pgModel} onChange={e => onModelChange(e.target.value)}
          className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-600 focus:outline-none">
          <option value="全部">模型：全部</option>
          <option value="Gemini">Gemini</option>
          <option value="GPT-4o">GPT-4o</option>
        </select>
      </div>

      <div className="space-y-3">
        {items.map(a => (
          <div key={a.id} className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm hover:shadow-md hover:border-slate-300/60 transition-all flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-slate-900 truncate">{a.title}</h3>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <Pill>{a.type}</Pill>
                <span className="text-[11px] text-slate-400">{a.model}</span>
                <span className="text-[11px] text-slate-400">{fmtMMDDHHmm(a.ts)}</span>
                <span className="text-[11px] text-slate-400">{a.from}</span>
              </div>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed line-clamp-2">{a.desc}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button onClick={() => onViewDetail(a.id)}
                className="h-8 px-3.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors">
                查看
              </button>
              <button className="h-8 px-3.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors">
                下载
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center h-5 px-2.5 rounded-full border border-slate-200 bg-slate-50 text-[11px] font-medium text-slate-600">
      {children}
    </span>
  );
}
