import { useState } from 'react';
import { AlertTriangle, ShieldAlert, LogIn, Download, XCircle, Moon } from 'lucide-react';
import { PermUser, RiskEvent } from '../store/appState';
import { parsePermLastTs } from '../utils/helpers';

interface AdminPermissionsProps {
  permUsers: PermUser[];
  permFilters: { dept: string; role: string; status: string };
  permRisks: RiskEvent[];
  seatLimit: number;
  onFilterChange: (key: string, value: string) => void;
  onNewAuth: () => void;
  onEditPerm: (user: PermUser) => void;
  onRiskAction: (risk: RiskEvent) => void;
  onRiskDone: (riskId: string) => void;
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    '已启用': 'bg-emerald-50 text-emerald-700 border-emerald-100',
    '已停用': 'bg-slate-100 text-slate-500 border-slate-200',
  };
  const cls = map[status] || 'bg-slate-100 text-slate-500 border-slate-200';
  return <span className={`inline-flex items-center h-5 px-2.5 rounded-full text-[11px] font-semibold border ${cls}`}>{status}</span>;
}

export default function AdminPermissions({
  permUsers, permFilters, permRisks, seatLimit,
  onFilterChange, onNewAuth, onEditPerm, onRiskAction, onRiskDone,
}: AdminPermissionsProps) {
  const filtered = permUsers
    .filter(u => {
      if (permFilters.dept !== '全部' && u.dept !== permFilters.dept) return false;
      if (permFilters.role !== '全部' && u.role !== permFilters.role) return false;
      if (permFilters.status !== '全部' && u.status !== permFilters.status) return false;
      return true;
    })
    .sort((a, b) => {
      const order: Record<string, number> = { '已启用': 0, '已停用': 1 };
      const oa = order[a.status] ?? 2;
      const ob = order[b.status] ?? 2;
      if (oa !== ob) return oa - ob;
      return parsePermLastTs(b.last) - parsePermLastTs(a.last);
    });

  const [riskFilter, setRiskFilter] = useState('全部');

  const sortedRisks = [...permRisks].sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0));

  const displayedRisks = sortedRisks.filter(r => {
    if (riskFilter === '全部') return true;
    if (riskFilter === '敏感词检测') return r.kind === '敏感词检测';
    if (riskFilter === '异地登录') return r.kind === '异地登录';
    if (riskFilter === '大量导出') return r.kind === '短时间大量导出';
    return r.kind !== '敏感词检测' && r.kind !== '异地登录' && r.kind !== '短时间大量导出';
  });

  const activeCount = permUsers.filter(u => u.status === '已启用').length;
  const highPermCount = permUsers.filter(u => u.role === '部门管理员' || u.role === 'IT 管理员' || u.role === 'IT管理员' || u.role === '高权限用户').length;

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[28px] font-bold text-[#0F172A] leading-9 tracking-tight">权限与审计</h2>
          <p className="mt-1 text-sm text-[#64748B] leading-[22px]">管理用户授权、风险事件、审计记录与安全处理流程</p>
        </div>
        <button onClick={onNewAuth}
          className="h-9 px-4 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors flex-shrink-0">
          新建授权
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 max-md:grid-cols-1 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
          <div className="text-xs font-medium text-slate-500">已授权用户</div>
          <div className="text-3xl font-extrabold text-slate-900 mt-1">{activeCount}</div>
          <div className="text-xs text-slate-500 mt-1.5">已开通可用 AI Workspace</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
          <div className="text-xs font-medium text-slate-500">高权限用户</div>
          <div className="text-3xl font-extrabold text-slate-900 mt-1">{highPermCount}</div>
          <div className="text-xs text-slate-500 mt-1.5">部门管理员 / IT 管理员</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-sm">
          <div className="text-xs font-medium text-slate-500">席位使用</div>
          <div className="text-3xl font-extrabold text-slate-900 mt-1">{permUsers.length}<span className="text-lg text-slate-400 font-normal">/{seatLimit}</span></div>
          <div className="mt-2 h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full rounded-full bg-blue-500 transition-all" style={{ width: `${Math.min(100, (permUsers.length / seatLimit) * 100)}%` }} />
          </div>
        </div>
      </div>

      {/* User Table */}
      <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
        <div className="px-5 py-4 flex items-center justify-between gap-3 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-900">用户授权与权限管理</h3>
          <div className="flex items-center gap-2">
            <select value={permFilters.dept === '全部' ? '部门：全部' : permFilters.dept}
              onChange={e => onFilterChange('dept', e.target.value.replace('部门：', ''))}
              className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-600 focus:outline-none">
              <option>部门：全部</option><option>市场</option><option>研发</option><option>产品</option><option>销售</option><option>财务</option>
            </select>
            <select value={permFilters.role === '全部' ? '角色：全部' : permFilters.role}
              onChange={e => onFilterChange('role', e.target.value.replace('角色：', ''))}
              className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-600 focus:outline-none">
              <option>角色：全部</option><option>普通员工</option><option>部门管理员</option><option>IT 管理员</option><option>高权限用户</option>
            </select>
            <select value={permFilters.status === '全部' ? '状态：全部' : permFilters.status}
              onChange={e => onFilterChange('status', e.target.value.replace('状态：', ''))}
              className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-600 focus:outline-none">
              <option>状态：全部</option><option>已启用</option><option>已停用</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px]">
            <thead>
              <tr className="bg-slate-50/80">
                {['用户名', '绑定邮箱', '部门', '角色', '状态', '模型档位', '可用能力', '额度使用', '稳定模式', '最近使用', '操作'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => {
                const displayAbilities = u.abilities.slice(0, 2);
                const extraCount = u.abilities.length - 2;
                return (
                  <tr key={u.id} className="border-t border-slate-100 hover:bg-slate-50/50 transition-colors h-14">
                    <td className="px-4 py-3 text-xs font-semibold text-slate-800 whitespace-nowrap">{u.name}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 max-w-[180px] truncate">{u.email || '-'}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{u.dept}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{u.role}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={u.status} />
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center h-5 px-2 rounded-full text-[11px] font-medium border whitespace-nowrap ${
                        u.backendTier === '旗舰' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                        u.backendTier === '高级' ? 'bg-sky-50 text-sky-700 border-sky-100' :
                        'bg-slate-50 text-slate-600 border-slate-200'
                      }`}>{u.backendTier}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 flex-nowrap">
                        {displayAbilities.map(a => (
                          <span key={a} className="h-5 px-2 rounded-full border border-slate-200 bg-white text-[11px] text-slate-700 inline-flex items-center whitespace-nowrap">{a}</span>
                        ))}
                        {extraCount > 0 && (
                          <span className="text-[11px] text-slate-400 whitespace-nowrap">+{extraCount}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{u.quota}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center h-5 px-2 rounded-full text-[11px] font-medium border whitespace-nowrap ${
                        u.stableMode ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-slate-50 text-slate-500 border-slate-200'
                      }`}>{u.stableMode ? '已开' : '关闭'}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{u.last}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => onEditPerm(u)}
                        className="h-7 px-3 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-600 hover:bg-slate-50 transition-colors whitespace-nowrap">
                        编辑权限
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={11} className="px-4 py-10 text-center text-xs text-slate-400">暂无符合条件的用户</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Risk Events */}
      <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-bold text-slate-900">风险事件</h3>
            <div className="flex items-center gap-1.5">
              {['全部', '敏感词检测', '异地登录', '大量导出', '其他'].map(f => (
                <button
                  key={f}
                  onClick={() => setRiskFilter(f)}
                  className={`h-6 px-2.5 rounded-md text-[11px] font-medium transition-all ${
                    riskFilter === f
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <span className="text-[11px] text-slate-400">{sortedRisks.filter(r => !r.done).length} 待处理</span>
        </div>
        <div className="divide-y divide-slate-100">
          {displayedRisks.map(r => {
            const isSensitive = r.kind === '敏感词检测';
            const kindStyle = isSensitive
              ? 'bg-red-50 text-red-700 border-red-100'
              : r.kind === '异地登录'
                ? 'bg-amber-50 text-amber-700 border-amber-100'
                : r.kind === '短时间大量导出'
                  ? 'bg-orange-50 text-orange-700 border-orange-100'
                  : r.kind === '夜间异常访问'
                    ? 'bg-slate-100 text-slate-600 border-slate-200'
                    : 'bg-blue-50 text-blue-700 border-blue-100';
            const KindIcon = isSensitive ? ShieldAlert
              : r.kind === '异地登录' ? LogIn
              : r.kind === '短时间大量导出' ? Download
              : r.kind === '夜间异常访问' ? Moon
              : r.kind === '高频失败' ? XCircle
              : AlertTriangle;

            return (
              <div key={r.id} className={`px-5 py-4 flex items-start justify-between gap-4 transition-opacity ${r.done ? 'opacity-40' : ''}`}>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {!r.done && (
                      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${isSensitive ? 'bg-red-500' : 'bg-blue-500'}`} />
                    )}
                    <span className="text-sm font-semibold text-slate-800">{r.user}</span>
                    <span className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md border font-medium ${kindStyle}`}>
                      <KindIcon size={11} />
                      {r.kind}
                    </span>
                    {isSensitive && !r.done && (
                      <span className="inline-flex items-center h-4 px-1.5 rounded bg-red-500 text-white text-[9px] font-bold">HIGH</span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500">{r.desc}</p>
                </div>
                <div className="flex-shrink-0 flex flex-col items-end gap-2">
                  <span className="text-[11px] text-slate-400">{r.time}</span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => onRiskAction(r)}
                      className={`h-7 px-3 rounded-lg text-white text-[11px] font-semibold transition-colors ${
                        isSensitive ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
                      }`}>
                      {r.action}
                    </button>
                    {!r.done && (
                      <button onClick={() => onRiskDone(r.id)}
                        className="text-[11px] text-slate-500 font-medium hover:text-slate-800 hover:underline">
                        标记已处理
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {displayedRisks.length === 0 && (
            <div className="px-5 py-8 text-center text-xs text-slate-400">暂无风险事件</div>
          )}
        </div>
      </div>
    </div>
  );
}
