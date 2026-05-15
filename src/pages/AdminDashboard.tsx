import { useState } from 'react';
import { Zap, Users, Activity, Clock, Cpu, Layers, Gauge as GaugeIcon, Video, UserPlus, BarChart3, Ticket, FlaskConical, ChevronRight, RefreshCw } from 'lucide-react';
import { money } from '../store/appState';

interface AdminDashboardProps {
  onNavigate: (page: string) => void;
}

const models = [
  { m: 'claude-sonnet-4-6', req: 1971, tok: 246.5, act: 116.7383, std: 142.9329 },
  { m: 'claude-opus-4-7', req: 972, tok: 194.3, act: 125.134, std: 149.348 },
  { m: 'claude-opus-4-6', req: 380, tok: 45.4, act: 66.3166, std: 47.3557 },
  { m: 'claude-haiku-4-5-20251001', req: 1210, tok: 43.3, act: 11.6308, std: 13.685 },
  { m: 'gpt-5.4', req: 67, tok: 3.1, act: 0.7799, std: 2.2294 },
];

const sumReq = models.reduce((a, x) => a + x.req, 0);

const recent = [
  { icon: FlaskConical, model: 'claude-sonnet-4-6', ts: '2026-04-20 16:01:04', act: 0.0229, std: 0.0287, tok: 145 },
  { icon: FlaskConical, model: 'claude-sonnet-4-6', ts: '2026-04-20 16:01:00', act: 0.0233, std: 0.0291, tok: 145 },
  { icon: FlaskConical, model: 'claude-sonnet-4-6', ts: '2026-04-20 16:00:56', act: 0.0239, std: 0.0299, tok: 187 },
  { icon: Cpu, model: 'gpt-5.4', ts: '2026-04-20 16:00:53', act: 0.0621, std: 0.1774, tok: 17698 },
  { icon: FlaskConical, model: 'claude-sonnet-4-6', ts: '2026-04-20 16:00:52', act: 0.0284, std: 0.0355, tok: 657 },
];

const donutColors = ['#2563eb', '#0ea5e9', '#f97316', '#10b981', '#64748b'];

export default function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const [redeemOpen, setRedeemOpen] = useState(false);

  const kpis1 = [
    { icon: Zap, label: '本月资源点消耗', value: '42,180', sub: '', bg: 'bg-amber-50', ic: 'text-amber-500', hasProgressBar: true },
    { icon: Users, label: '已授权用户', value: '20', sub: '已开通 20 位 · 可使用 AI Workspace', bg: 'bg-teal-50', ic: 'text-teal-500' },
    { icon: Activity, label: '今日请求', value: '1,310', sub: '总计 4,638 次', bg: 'bg-sky-50', ic: 'text-sky-500' },
    { icon: Clock, label: '平均响应', value: '9.75s', sub: '近 7 天平均', bg: 'bg-slate-100', ic: 'text-slate-500' },
  ];

  const kpis2 = [
    { icon: Cpu, label: '今日消耗', value: '6,240 点', sub: '昨日 5,810 点', bg: 'bg-slate-100', ic: 'text-slate-600' },
    { icon: Layers, label: '资源包余量', value: '62,500 点', sub: '通用资源包 M · 12 月有效', bg: 'bg-emerald-50', ic: 'text-emerald-500' },
    { icon: GaugeIcon, label: '性能指标', value: 'RPM 7', sub: 'TPM 14.3K', bg: 'bg-blue-50', ic: 'text-blue-500' },
    { icon: Video, label: '按次包余量', value: '3 / 25 次', sub: '高价值视频包 · 已用 22 次', bg: 'bg-rose-50', ic: 'text-rose-500' },
  ];

  const renderDonut = () => {
    const r = 74;
    const C = 2 * Math.PI * r;
    let acc = 0;
    const segs = models.map((x, i) => {
      const frac = x.req / (sumReq || 1);
      const dash = frac * C;
      const gap = 2.2;
      const seg = Math.max(0, dash - gap);
      const offset = -C * acc + C * 0.25;
      acc += frac;
      return (
        <circle key={i} r={r} fill="none" stroke={donutColors[i % donutColors.length]}
          strokeWidth={18} strokeLinecap="round"
          strokeDasharray={`${seg.toFixed(2)} ${(C - seg).toFixed(2)}`}
          strokeDashoffset={offset.toFixed(2)} />
      );
    });
    return (
      <svg viewBox="0 0 220 220" width="220" height="220">
        <g transform="translate(110,110)">
          <circle r={74} fill="none" stroke="#f1f5f9" strokeWidth={18} />
          {segs}
          <circle r={54} fill="#ffffff" />
          <text x="0" y="-2" textAnchor="middle" fontSize="13" fill="#64748b" fontWeight="600">总请求</text>
          <text x="0" y="18" textAnchor="middle" fontSize="15" fill="#2563eb" fontWeight="800">{sumReq.toLocaleString()}</text>
        </g>
      </svg>
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[28px] font-bold text-[#0F172A] leading-9 tracking-tight">数据总览</h2>
        <p className="mt-1 text-sm text-[#64748B] leading-[22px]">查看当前账户的资源消耗、模型使用、性能表现与近期调用动态</p>
      </div>

      {/* KPI Row 1 */}
      <div className="grid grid-cols-4 max-lg:grid-cols-2 gap-3">
        {kpis1.map((k, i) => {
          const Icon = k.icon;
          return (
            <div key={i} className="bg-white rounded-[16px] border border-gray-200/70 px-5 py-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)] transition-shadow">
              <div className="flex items-start gap-3">
                <div className={`w-9 h-9 rounded-lg ${k.bg} ${k.ic} flex items-center justify-center flex-shrink-0`}>
                  <Icon size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-medium text-gray-400 tracking-wide">{k.label}</div>
                  <div className="mt-0.5 text-[26px] font-extrabold text-gray-900 leading-tight tracking-tight">{k.value}</div>
                  {k.hasProgressBar ? (
                    <div className="mt-2">
                      <div className="h-[5px] rounded-full bg-amber-100 overflow-hidden">
                        <div className="h-full rounded-full bg-amber-400" style={{ width: '70%' }} />
                      </div>
                      <div className="mt-1.5 text-[11px] text-gray-400">订阅池余量</div>
                      <div className="text-xs font-semibold text-amber-600">17,820 点（30%）</div>
                    </div>
                  ) : (
                    <div className="mt-1 text-[12px] text-gray-400">{k.sub}</div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* KPI Row 2 */}
      <div className="grid grid-cols-4 max-lg:grid-cols-2 gap-3">
        {kpis2.map((k, i) => {
          const Icon = k.icon;
          return (
            <div key={i} className="bg-white rounded-[16px] border border-gray-200/70 px-5 py-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)] transition-shadow">
              <div className="flex items-start gap-3">
                <div className={`w-9 h-9 rounded-lg ${k.bg} ${k.ic} flex items-center justify-center flex-shrink-0`}>
                  <Icon size={18} />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-gray-400 tracking-wide">{k.label}</div>
                  <div className="mt-0.5 text-[26px] font-extrabold text-gray-900 leading-tight tracking-tight">{k.value}</div>
                  <div className="mt-1 text-[12px] text-gray-400">{k.sub}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/60 p-4 shadow-sm flex items-center justify-between flex-wrap gap-3">
        <div />
        <div className="flex items-center gap-3">
          <button className="h-8 px-3.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-1.5">
            <RefreshCw size={14} />
            刷新
          </button>
          <span className="text-xs text-slate-400">粒度：</span>
          <select className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-600 focus:outline-none">
            <option>按天</option>
            <option>按周</option>
            <option>按月</option>
          </select>
        </div>
      </div>

      {/* Model Usage */}
      <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 mb-5">模型使用分析</h3>
        <div className="grid grid-cols-[220px_1fr] max-lg:grid-cols-1 gap-5 items-center">
          <div className="flex justify-center">{renderDonut()}</div>
          <div className="border border-slate-200/60 rounded-xl overflow-hidden">
            <div className="grid grid-cols-[1.6fr_.7fr_.7fr_.8fr] gap-2 px-4 py-3 bg-slate-50 text-[11px] font-semibold text-slate-500">
              <div>模型</div><div>请求</div><div>点数</div><div>资源消耗</div>
            </div>
            {models.map((x, i) => {
              const pct = Math.round((x.req / sumReq) * 100);
              return (
                <div key={i} className="grid grid-cols-[1.6fr_.7fr_.7fr_.8fr] gap-2 px-4 py-3 border-t border-slate-100 text-xs items-center">
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-800 truncate">{x.m}</div>
                    <div className="mt-1.5 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: donutColors[i % donutColors.length] }} />
                    </div>
                  </div>
                  <div className="text-slate-600">{x.req.toLocaleString()}</div>
                  <div className="text-slate-600">{x.tok.toFixed(1)}M</div>
                  <div className="font-bold text-slate-800">{money(x.act)}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom: Recent + Quick Actions */}
      <div className="grid grid-cols-2 max-lg:grid-cols-1 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">最近使用</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">卡片列表 · 消耗高亮</p>
            </div>
            <button onClick={() => onNavigate('用量与计费')} className="h-7 px-3 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 transition-colors">查看全部</button>
          </div>
          <div className="space-y-2.5">
            {recent.map((x, i) => {
              const Icon = x.icon;
              return (
                <div key={i} className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50/50 transition-all cursor-pointer">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-slate-50 text-slate-400 flex items-center justify-center flex-shrink-0">
                      <Icon size={16} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-800 truncate">{x.model}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{x.ts}</div>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-xs font-bold text-slate-800">消耗 {x.tok} 点</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">快捷操作</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">常用管理动作入口</p>
          </div>
          <div className="space-y-3">
            {[
              { icon: UserPlus, t: '授权新用户', d: '为企业成员开通 AI Workspace 使用权限', nav: '权限与审计' },
              { icon: BarChart3, t: '查看使用记录', d: '进入详细调用明细与模型使用分析', nav: '用量与计费' },
              { icon: Ticket, t: '兑换码', d: '输入兑换码补充资源点或套餐额度', nav: '' },
            ].map((act, i) => {
              const Icon = act.icon;
              return (
                <button key={i}
                  onClick={() => act.nav ? onNavigate(act.nav) : setRedeemOpen(!redeemOpen)}
                  className="w-full flex items-center justify-between gap-3 p-4 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50/50 hover:-translate-y-0.5 transition-all text-left">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center flex-shrink-0">
                      <Icon size={18} />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{act.t}</div>
                      <div className="text-xs text-slate-500 mt-1">{act.d}</div>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-slate-300" />
                </button>
              );
            })}
            {redeemOpen && (
              <div className="flex gap-2 mt-2">
                <input placeholder="输入兑换码" className="flex-1 h-9 rounded-xl border border-slate-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50" />
                <button className="h-9 px-4 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors">兑换</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
