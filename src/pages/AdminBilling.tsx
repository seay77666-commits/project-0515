import React, { useState, useRef } from 'react';
import { BillRecord, money, fmtTok, fmtInt } from '../store/appState';
import { smoothPath, parseYMD } from '../utils/helpers';

interface AdminBillingProps {
  billRecords: BillRecord[];
  billFilters: Record<string, string>;
  onFilterChange: (key: string, value: string) => void;
  onExport: () => void;
}

export default function AdminBilling({ billRecords, billFilters, onFilterChange, onExport }: AdminBillingProps) {
  const [tipData, setTipData] = useState<{ x: number; y: number; date: string; val: number } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const getFiltered = () => {
    const f = billFilters;
    const timeMode = f.time || 'month';
    const dept = f.dept || '全部';
    const model = f.model || '全部';
    const now = new Date(2026, 3, 21, 12, 0, 0).getTime();
    const startOfMonth = new Date(2026, 3, 1).getTime();
    const fromTs = timeMode === 'custom' ? parseYMD(f.from || '') : (timeMode === '7d' ? (now - 7 * 24 * 3600 * 1000) : startOfMonth);
    const toTs = timeMode === 'custom' ? (parseYMD(f.to || '') ? (parseYMD(f.to || '') + 24 * 3600 * 1000 - 1) : 0) : now;
    return billRecords.filter(r => {
      if (dept !== '全部' && r.dept !== dept) return false;
      if (model !== '全部' && r.model !== model) return false;
      const ts = parseYMD(r.date);
      if (fromTs && ts < fromTs) return false;
      if (toTs && ts > toTs) return false;
      return true;
    });
  };

  const list = getFiltered();
  const sumReq = list.reduce((a, x) => a + x.req, 0);
  const sumAct = list.reduce((a, x) => a + x.actual, 0);
  const opusCost = list.filter(x => x.model.includes('opus')).reduce((a, x) => a + x.actual, 0);
  const share = sumAct ? Math.round((opusCost / sumAct) * 100) : 0;

  const byDay: Record<string, number> = {};
  list.forEach(x => { byDay[x.date] = (byDay[x.date] || 0) + x.actual; });
  const days = Object.keys(byDay).sort();
  const vals = days.map(d => byDay[d]);

  const w = 600, h = 200;
  const left = 58, right = 14, top = 10, bottom = 26;
  const max = Math.max(...vals, 1);
  const min = Math.min(...vals, 0);
  const span = (max - min) || 1;
  const xStep = (w - left - right) / Math.max(1, vals.length - 1);
  const pts = vals.map((v, i) => [left + i * xStep, top + (h - top - bottom) * (1 - (v - min) / span)]);
  const lineD = smoothPath(pts);
  const areaD = pts.length ? `${lineD} L${(left + (vals.length - 1) * xStep).toFixed(1)},${(h - bottom).toFixed(1)} L${left.toFixed(1)},${(h - bottom).toFixed(1)} Z` : '';

  const yTicks = 4;
  const yVals = Array.from({ length: yTicks + 1 }).map((_, i) => min + (span * i / yTicks));

  const byModel: Record<string, number> = {};
  list.forEach(x => { byModel[x.model] = (byModel[x.model] || 0) + x.actual; });
  const modelRows = Object.entries(byModel).sort((a, b) => b[1] - a[1]);
  const modelTotal = modelRows.reduce((a, x) => a + x[1], 0) || 1;

  const sorted = [...list].sort((a, b) => parseYMD(b.date) - parseYMD(a.date));

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!days.length || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const idx = Math.round((x / rect.width) * (days.length - 1));
    const clampedIdx = Math.max(0, Math.min(days.length - 1, idx));
    const d = days[clampedIdx];
    const v = byDay[d] || 0;
    const vx = left + clampedIdx * xStep;
    const vy = top + (h - top - bottom) * (1 - (v - min) / span);
    setTipData({ x: (vx / w) * rect.width, y: (vy / h) * rect.height, date: d, val: v });
  };

  const fmtYAxis = (v: number) => {
    if (v >= 10000) return `${(v / 10000).toFixed(0)}万`;
    return String(Math.round(v));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-[28px] font-bold text-[#0F172A] leading-9 tracking-tight">用量与计费</h2>
          <p className="mt-1 text-sm text-[#64748B] leading-[22px]">查看团队资源点消耗、模型调用量与套餐额度使用情况</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <select value={billFilters.time || 'month'} onChange={e => onFilterChange('time', e.target.value)}
            className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-600 focus:outline-none">
            <option value="month">本月</option><option value="7d">近7天</option><option value="custom">自定义</option>
          </select>
          {billFilters.time === 'custom' && (
            <span className="flex items-center gap-2">
              <input type="date" value={billFilters.from || ''} onChange={e => onFilterChange('from', e.target.value)}
                className="h-8 rounded-lg border border-slate-200 px-2.5 text-xs focus:outline-none" />
              <span className="text-xs text-slate-400">至</span>
              <input type="date" value={billFilters.to || ''} onChange={e => onFilterChange('to', e.target.value)}
                className="h-8 rounded-lg border border-slate-200 px-2.5 text-xs focus:outline-none" />
            </span>
          )}
          <select value={billFilters.dept || '全部'} onChange={e => onFilterChange('dept', e.target.value)}
            className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-600 focus:outline-none">
            <option value="全部">部门：全部</option><option>市场</option><option>研发</option><option>财务</option><option>产品</option><option>销售</option>
          </select>
          <select value={billFilters.model || '全部'} onChange={e => onFilterChange('model', e.target.value)}
            className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-600 focus:outline-none">
            <option value="全部">模型：全部</option><option>claude-sonnet-4-6</option><option>claude-opus-4-7</option><option>gpt-5.4</option>
          </select>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4 max-lg:grid-cols-2 gap-4">
        {[
          { n: '剩余资源点', v: '157,820', c: '套餐总额度 200万点' },
          { n: '本月资源消耗', v: money(sumAct), c: '累计请求 ' + fmtInt(sumReq) + ' 次' },
          { n: '平均单次消耗', v: money(sumReq ? sumAct / sumReq : 0), c: '按请求数计算' },
          { n: '高价值模型使用占比', v: `${share}%`, c: '按资源消耗占比' },
        ].map((k, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
            <div className="text-xs font-medium text-slate-500">{k.n}</div>
            <div className="text-2xl font-extrabold text-slate-900 mt-1 tracking-tight">{k.v}</div>
            <div className="text-xs text-slate-500 mt-1.5">{k.c}</div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-[7fr_5fr] max-lg:grid-cols-1 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
          <div className="flex items-baseline justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900">每日资源消耗趋势</h3>
            <span className="text-[11px] text-slate-400">单位：资源点</span>
          </div>
          <div className="relative rounded-xl border border-slate-100 bg-slate-50/50 overflow-hidden">
            <svg ref={svgRef} viewBox="0 0 600 200" preserveAspectRatio="none" className="w-full h-44 block"
              onMouseMove={handleMouseMove} onMouseLeave={() => setTipData(null)}>
              <defs>
                <linearGradient id="billGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(37,99,235,.18)" />
                  <stop offset="100%" stopColor="rgba(37,99,235,0)" />
                </linearGradient>
              </defs>
              {yVals.map((v, i) => {
                const y = top + (h - top - bottom) * (1 - (v - min) / span);
                return <line key={i} x1={left} y1={y} x2={w - right} y2={y} stroke="rgba(148,163,184,.18)" strokeWidth="1" />;
              })}
              {areaD && <path d={areaD} fill="url(#billGrad)" />}
              <path d={lineD} fill="none" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              {tipData && (
                <circle cx={(tipData.x / (svgRef.current?.getBoundingClientRect().width || 1)) * w}
                  cy={(tipData.y / (svgRef.current?.getBoundingClientRect().height || 1)) * h}
                  r="5" fill="#fff" stroke="#2563eb" strokeWidth="2" />
              )}
              {yVals.map((v, i) => {
                const y = top + (h - top - bottom) * (1 - (v - min) / span);
                return <text key={`yl${i}`} x={left - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#94a3b8">{fmtYAxis(v)}</text>;
              })}
              {days.map((d, i) => {
                const step = days.length > 10 ? Math.max(3, Math.round(days.length / 6)) : (days.length > 7 ? 2 : 1);
                if (days.length > 8 && i % step !== 0 && i !== days.length - 1) return null;
                return <text key={`xl${i}`} x={left + i * xStep} y={h - 6} textAnchor="middle" fontSize="11" fill="#94a3b8">{d.slice(5)}</text>;
              })}
            </svg>
            {tipData && (
              <div className="absolute pointer-events-none px-3 py-2 rounded-xl border border-slate-200/50 bg-white/95 shadow-lg text-xs" style={{ left: tipData.x, top: Math.max(6, tipData.y - 50), transform: 'translateX(-50%)' }}>
                <div className="font-bold text-slate-800">{tipData.date.slice(5)}</div>
                <div className="text-slate-500">消耗：<strong className="text-slate-900">{money(tipData.val)}</strong></div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
          <div className="flex items-baseline justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">资源消耗占比</h3>
            <span className="text-[11px] text-slate-400">按模型</span>
          </div>
          <div className="space-y-4">
            {modelRows.map(([m, v]) => {
              const pct = Math.round((v / modelTotal) * 100);
              return (
                <div key={m}>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs font-semibold text-slate-800">{m}</span>
                    <span className="flex items-baseline gap-2">
                      <span className="text-[11px] text-slate-400">{pct}%</span>
                      <span className="text-xs font-bold text-slate-900 tabular-nums">{money(v)}</span>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-blue-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Detail table */}
      <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
        <div className="px-5 py-4 flex items-center justify-between gap-3 border-b border-slate-100">
          <div className="flex items-baseline gap-3">
            <h3 className="text-sm font-bold text-slate-900">消耗明细</h3>
            <span className="text-xs text-slate-400">共 {sorted.length} 条</span>
          </div>
          <button onClick={onExport}
            className="h-8 px-3.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors">
            导出明细
          </button>
        </div>
        <div className="overflow-x-auto max-h-[360px]">
          <table className="w-full">
            <thead className="sticky top-0 z-10">
              <tr className="bg-slate-50/80">
                {['日期', '模型', '部门', '请求数', '输入量', '输出量', '资源消耗'].map(h => (
                  <th key={h} className={`px-4 py-3 text-left text-[11px] font-semibold text-slate-500 whitespace-nowrap ${['请求数','输入量','输出量','资源消耗'].includes(h) ? 'text-right' : ''}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((r, i) => (
                <tr key={i} className="border-t border-slate-100 hover:bg-slate-50/50 transition-colors h-14">
                  <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{r.date.slice(5)}</td>
                  <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{r.model}</td>
                  <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{r.dept}</td>
                  <td className="px-4 py-3 text-xs text-slate-600 text-right tabular-nums">{fmtInt(r.req)}</td>
                  <td className="px-4 py-3 text-xs text-slate-600 text-right tabular-nums">{fmtTok(r.inTok)}</td>
                  <td className="px-4 py-3 text-xs text-slate-600 text-right tabular-nums">{fmtTok(r.outTok)}</td>
                  <td className="px-4 py-3 text-xs font-bold text-slate-900 text-right tabular-nums">{money(r.actual)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
