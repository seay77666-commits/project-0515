import { Search, Download, Tag, Trash2 } from 'lucide-react';
import { AmItem } from '../store/appState';
import { parseTs } from '../utils/helpers';

interface AdminAssetsMgmtProps {
  amItems: AmItem[];
  amTags: string[];
  amFilters: Record<string, string>;
  amPage: number;
  onFilterChange: (key: string, value: string) => void;
  onPageChange: (page: number) => void;
  onClearFilters: () => void;
  onTagManage: () => void;
  onTagItem: (item: AmItem) => void;
  onDeleteItem: (item: AmItem) => void;
}

export default function AdminAssetsMgmt({
  amItems, amTags, amFilters, amPage,
  onFilterChange, onPageChange, onClearFilters, onTagManage, onTagItem, onDeleteItem,
}: AdminAssetsMgmtProps) {
  const applyFilters = () => {
    const f = amFilters;
    const q = String(f.q || '').trim();
    return amItems.filter(x => {
      if (f.type !== '全部' && x.type !== f.type) return false;
      if (f.model !== '全部' && x.model !== f.model) return false;
      if (f.dept !== '全部' && x.dept !== f.dept) return false;
      if (f.source !== '全部' && x.source !== f.source) return false;
      if (f.owner !== '全部' && x.owner !== f.owner) return false;
      if (f.tag && f.tag !== '全部') {
        if (!(x.tags || []).includes(f.tag)) return false;
      }
      if (f.time === '7d') {
        const now = new Date(2026, 3, 21, 12, 0, 0).getTime();
        if (now - parseTs(x.updated) > 7 * 24 * 3600 * 1000) return false;
      }
      if (q && !(x.title + ' ' + x.keywords).includes(q)) return false;
      return true;
    }).sort((a, b) => parseTs(b.updated) - parseTs(a.updated));
  };

  const rows = applyFilters();
  const pageSize = 10;
  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, amPage), totalPages);
  const pageRows = rows.slice((safePage - 1) * pageSize, safePage * pageSize);

  const owners = Array.from(new Set(amItems.map(x => x.owner))).filter(Boolean);

  const tagColorClass = (i: number) => {
    const cs = ['bg-blue-50 text-blue-700 border-blue-100', 'bg-teal-50 text-teal-700 border-teal-100', 'bg-slate-50 text-slate-600 border-slate-200'];
    return cs[i % cs.length];
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[28px] font-bold text-[#0F172A] leading-9 tracking-tight">成果管理</h2>
          <p className="mt-1 text-sm text-[#64748B] leading-[22px]">统一管理团队沉淀成果，支持分类、权限与复用状态查看</p>
        </div>
        <button onClick={onTagManage}
          className="h-9 px-4 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors flex-shrink-0">
          标签管理
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
        {/* Toolbar */}
        <div className="space-y-3 mb-4">
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="flex-1 min-w-[280px] flex items-center gap-2 bg-slate-50 rounded-xl border border-slate-200 px-3 py-2">
              <Search size={14} className="text-slate-400" />
              <input value={amFilters.q || ''} onChange={e => onFilterChange('q', e.target.value)}
                placeholder="搜索成果名称 / 内容片段" className="flex-1 bg-transparent border-0 outline-none text-xs text-slate-700" />
            </div>
            {[
              { key: 'type', opts: ['全部', '文本', '图片', '视频', '文件', '对话结果'], pre: '类型' },
              { key: 'dept', opts: ['全部', '市场', '销售', '产品', '研发', '财务'], pre: '部门' },
              { key: 'owner', opts: ['全部', ...owners], pre: '创建人' },
              { key: 'tag', opts: ['全部', ...amTags], pre: '标签' },
              { key: 'time', opts: [{ v: '7d', l: '近7天' }, { v: 'all', l: '全部' }], pre: '时间' },
            ].map(f => (
              <select key={f.key} value={amFilters[f.key] || '全部'}
                onChange={e => onFilterChange(f.key, e.target.value)}
                className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-600 focus:outline-none">
                {Array.isArray(f.opts) && f.opts.map(o => {
                  if (typeof o === 'object') return <option key={o.v} value={o.v}>{o.l}</option>;
                  return <option key={o} value={o}>{o === '全部' ? `${f.pre}：全部` : o}</option>;
                })}
              </select>
            ))}
            <button onClick={onClearFilters}
              className="h-8 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors">
              清空筛选
            </button>
          </div>
          <div className="flex items-center gap-2 opacity-70">
            <select value={amFilters.model || '全部'} onChange={e => onFilterChange('model', e.target.value)}
              className="h-7 rounded-lg border border-slate-200 bg-slate-50 px-2 text-[11px] text-slate-600 focus:outline-none">
              <option value="全部">模型：全部</option><option>claude-sonnet-4-6</option><option>claude-opus-4-7</option><option>gpt-5.4</option>
            </select>
            <select value={amFilters.source || '全部'} onChange={e => onFilterChange('source', e.target.value)}
              className="h-7 rounded-lg border border-slate-200 bg-slate-50 px-2 text-[11px] text-slate-600 focus:outline-none">
              <option value="全部">来源：全部</option><option>工作台</option><option>成果中心</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="border border-slate-200/60 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="bg-slate-50/80">
                  <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 whitespace-nowrap" style={{ minWidth: 200 }}>成果名称</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 whitespace-nowrap w-32">类型/标签</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 whitespace-nowrap w-20">创建人</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 whitespace-nowrap w-20">部门</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 whitespace-nowrap w-20">来源</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 whitespace-nowrap w-36">模型</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 whitespace-nowrap w-32">更新时间</th>
                  <th className="px-4 py-3 text-right text-[11px] font-semibold text-slate-500 whitespace-nowrap w-40">操作</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map(x => (
                  <tr key={x.id} className="border-t border-slate-100 hover:bg-slate-50/50 transition-colors h-14">
                    <td className="px-4 py-3 text-xs font-semibold text-slate-900 max-w-[260px] truncate">{x.title}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 flex-nowrap">
                        <span className="inline-flex items-center h-5 px-2 rounded-full border border-slate-200 bg-slate-50 text-[11px] font-medium text-slate-600 whitespace-nowrap">{x.type}</span>
                        {(x.tags || []).slice(0, 1).map((t, ti) => (
                          <span key={t} className={`inline-flex items-center h-5 px-2 rounded-full text-[11px] font-medium border whitespace-nowrap ${tagColorClass(ti)}`}>{t}</span>
                        ))}
                        {(x.tags || []).length > 1 && (
                          <span className="text-[11px] text-slate-400 whitespace-nowrap">+{(x.tags || []).length - 1}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{x.owner}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{x.dept}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{x.source}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 truncate max-w-[140px]">{x.model}</td>
                    <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{x.updated}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1 flex-nowrap">
                        <button className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900 transition-colors px-2 py-1 rounded-lg hover:bg-slate-100 whitespace-nowrap">
                          <Download size={13} />
                          下载
                        </button>
                        <button onClick={() => onTagItem(x)} className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900 transition-colors px-2 py-1 rounded-lg hover:bg-slate-100 whitespace-nowrap">
                          <Tag size={13} />
                          标签
                        </button>
                        <button onClick={() => onDeleteItem(x)} className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-800 transition-colors px-2 py-1 rounded-lg hover:bg-red-50 whitespace-nowrap">
                          <Trash2 size={13} />
                          删除
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {pageRows.length === 0 && (
                  <tr><td colSpan={8} className="px-4 py-10 text-center text-xs text-slate-400">暂无符合条件的成果</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pager */}
        <div className="flex items-center justify-end gap-3 mt-4">
          <span className="text-xs text-slate-400">共 {total} 条 · 10条/页</span>
          <button disabled={safePage <= 1} onClick={() => onPageChange(safePage - 1)}
            className="h-7 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
            上一页
          </button>
          <div className="flex gap-1.5">
            {Array.from({ length: totalPages }).map((_, i) => (
              <button key={i} onClick={() => onPageChange(i + 1)}
                className={`h-7 w-7 rounded-lg text-xs font-medium transition-colors ${
                  i + 1 === safePage ? 'bg-blue-600 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}>
                {i + 1}
              </button>
            ))}
          </div>
          <button disabled={safePage >= totalPages} onClick={() => onPageChange(safePage + 1)}
            className="h-7 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
            下一页
          </button>
        </div>
      </div>

      {/* Department overview */}
      <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 mb-4">部门与生命周期概览</h3>
        <div className="space-y-3">
          {[
            { d: '市场', v: 4120, pct: 62 },
            { d: '研发', v: 3060, pct: 46 },
            { d: '产品', v: 2280, pct: 34 },
            { d: '销售', v: 1920, pct: 29 },
          ].map(r => (
            <div key={r.d} className="grid grid-cols-[80px_1fr_auto] gap-3 items-center text-xs">
              <span className="text-slate-600 font-medium">{r.d}</span>
              <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full rounded-full bg-blue-500" style={{ width: `${r.pct}%` }} />
              </div>
              <span className="text-slate-500 tabular-nums">{r.v.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
