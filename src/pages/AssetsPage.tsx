import React from 'react';
import { Search } from 'lucide-react';
import { AssetItem, assetsData } from '../store/appState';

interface AssetsPageProps {
  view: string;
  assetId: string;
  assetCat: string;
  assetModel: string;
  assetTime: string;
  assetQuery: string;
  onCatChange: (cat: string) => void;
  onModelChange: (m: string) => void;
  onTimeChange: (t: string) => void;
  onQueryChange: (q: string) => void;
  onViewDetail: (id: string) => void;
  onBack: () => void;
  onLoadToWorkspace: (content: string) => void;
  onRegen: (content: string) => void;
  onViewFullChat: () => void;
}

const cats = ['全部', '视频', '文本', '图片', '文件'];

export default function AssetsPage({
  view, assetId, assetCat, assetModel, assetTime, assetQuery,
  onCatChange, onModelChange, onTimeChange, onQueryChange,
  onViewDetail, onBack, onLoadToWorkspace, onRegen, onViewFullChat,
}: AssetsPageProps) {
  const q = assetQuery.trim().toLowerCase();
  let items = assetsData.slice();
  if (assetCat !== '全部') items = items.filter(a => a.type === assetCat);
  if (assetModel !== '全部') items = items.filter(a => a.model === assetModel);
  if (q) items = items.filter(a => (a.title + ' ' + a.desc + ' ' + a.source).toLowerCase().includes(q));

  if (view === 'assetDetail') {
    const asset = assetsData.find(x => x.id === assetId);
    if (!asset) return null;
    return <AssetDetail asset={asset} onBack={onBack} onLoad={onLoadToWorkspace} onRegen={onRegen} onViewChat={onViewFullChat} />;
  }

  return (
    <div>
      <div className="mb-5">
        <h2 className="text-[28px] font-bold text-[#0F172A] leading-9 tracking-tight">成果中心</h2>
        <p className="mt-1 text-sm text-[#64748B] leading-[22px]">管理已沉淀的内容成果，支持检索、复用与加载到工作台</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/60 p-4 mb-4 flex items-center justify-between gap-3 flex-wrap shadow-sm">
        <div className="flex items-center gap-2.5 flex-1 min-w-[280px] bg-slate-50 rounded-xl border border-slate-200 px-3 py-2">
          <Search size={14} className="text-slate-400" />
          <input
            value={assetQuery}
            onChange={e => onQueryChange(e.target.value)}
            placeholder="搜索标题、关键词或内容"
            className="flex-1 bg-transparent border-0 outline-none text-xs text-slate-700"
          />
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50/50 p-0.5">
          {cats.map(cat => (
            <button
              key={cat}
              onClick={() => onCatChange(cat)}
              className={`h-8 px-3.5 rounded-[10px] text-xs font-semibold transition-all ${
                assetCat === cat ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select value={assetModel} onChange={e => onModelChange(e.target.value)}
            className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-600 focus:outline-none">
            <option value="全部">模型：全部</option>
            <option value="Gemini">Gemini</option>
            <option value="GPT-4o">GPT-4o</option>
            <option value="Claude Sonnet">Claude Sonnet</option>
            <option value="Kling">Kling</option>
          </select>
          <select value={assetTime} onChange={e => onTimeChange(e.target.value)}
            className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-600 focus:outline-none">
            <option value="全部">时间：全部</option>
            <option value="近7天">近7天</option>
            <option value="近30天">近30天</option>
            <option value="今年">今年</option>
          </select>
        </div>
      </div>

      <div className="space-y-3">
        {items.map(a => (
          <div key={a.id} className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm hover:shadow-md hover:border-slate-300/60 transition-all flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-slate-900 truncate">{a.title}</h3>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <Pill>{a.type}</Pill>
                <span className="text-[11px] text-slate-400">模型：{a.model}</span>
                <span className="text-[11px] text-slate-400">时间：{a.time}</span>
                <span className="text-[11px] text-slate-400">来源：{a.source}</span>
              </div>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed line-clamp-2">{a.desc}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button onClick={() => onViewDetail(a.id)}
                className="h-8 px-3.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors">
                查看详情
              </button>
              <button onClick={() => onLoadToWorkspace(a.content)}
                className="h-8 px-3.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors">
                加载到工作台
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

function AssetDetail({ asset, onBack, onLoad, onRegen, onViewChat }: {
  asset: AssetItem;
  onBack: () => void;
  onLoad: (content: string) => void;
  onRegen: (content: string) => void;
  onViewChat: () => void;
}) {
  const renderBody = () => {
    if (asset.type === '视频') {
      return (
        <>
          <div className="bg-white rounded-xl border border-slate-200/60 p-4 mb-3">
            <h4 className="text-xs font-bold text-slate-900 mb-3">脚本结构</h4>
            <pre className="bg-slate-50 rounded-xl border border-slate-100 p-4 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">{asset.content}</pre>
          </div>
          <div className="bg-white rounded-xl border border-slate-200/60 p-4">
            <h4 className="text-xs font-bold text-slate-900 mb-3">视频预览</h4>
            <div className="h-52 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 text-sm">播放器占位</div>
          </div>
        </>
      );
    }
    if (asset.type === '图片') {
      return (
        <div className="bg-white rounded-xl border border-slate-200/60 p-4">
          <h4 className="text-xs font-bold text-slate-900 mb-3">图片预览</h4>
          <div className="h-56 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 text-sm">图片占位</div>
          <p className="mt-3 text-xs text-slate-500">{asset.desc}</p>
        </div>
      );
    }
    if (asset.type === '文件') {
      return (
        <div className="bg-white rounded-xl border border-slate-200/60 p-4">
          <h4 className="text-xs font-bold text-slate-900 mb-3">文件信息</h4>
          <p className="text-xs text-slate-500 leading-relaxed">{asset.content}</p>
        </div>
      );
    }
    return (
      <div className="bg-white rounded-xl border border-slate-200/60 p-4">
        <h4 className="text-xs font-bold text-slate-900 mb-3">正文内容</h4>
        <pre className="bg-slate-50 rounded-xl border border-slate-100 p-4 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">{asset.content}</pre>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/60 p-5">
      <div className="flex items-start justify-between mb-5">
        <div className="min-w-0">
          <h2 className="text-base font-extrabold text-slate-900">{asset.title}</h2>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <Pill>{asset.type}</Pill>
            <Pill>{asset.model}</Pill>
            <Pill>{asset.time}</Pill>
            <Pill>{asset.source}</Pill>
          </div>
        </div>
        <button onClick={onBack}
          className="h-8 px-3.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors flex-shrink-0">
          返回成果中心
        </button>
      </div>

      <div className="border-t border-slate-100 pt-5">
        {renderBody()}

        <div className="flex items-center gap-2 mt-5">
          <button onClick={() => onLoad(asset.content)}
            className="h-9 px-4 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors">
            加载到工作台继续处理
          </button>
          <button onClick={() => onRegen(asset.content)}
            className="h-9 px-4 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors">
            基于此结果再生成
          </button>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-100">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900">来源对话</h4>
              <p className="text-xs text-slate-500 mt-1">查看该成果生成时的原始上下文</p>
            </div>
            <button onClick={onViewChat}
              className="text-xs text-blue-600 font-medium hover:underline">
              查看详细对话
            </button>
          </div>
          <div className="space-y-3">
            <div className="max-w-[65%] ml-auto px-4 py-3 rounded-2xl bg-blue-50 border border-blue-100 text-sm text-blue-900">
              生成一条爆款短视频脚本，要求开头钩子强、节奏清晰、结尾有转化。
            </div>
            <div className="max-w-[65%] mr-auto px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm text-slate-700">
              已输出脚本结构与节奏点，可继续拆分镜头与补齐画面细节。
            </div>
            <div className="max-w-[65%] ml-auto px-4 py-3 rounded-2xl bg-blue-50 border border-blue-100 text-sm text-blue-900">
              再补一版镜头拆解，控制在 60 秒内。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
