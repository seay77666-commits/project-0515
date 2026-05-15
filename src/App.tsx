import React, { useState, useRef, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Modal from './components/Modal';
import Toast, { type ToastItem } from './components/Toast';
import WorkspaceHome from './pages/WorkspaceHome';
import AssetsPage from './pages/AssetsPage';
import PgAssetsPage from './pages/PgAssetsPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminAssetsMgmt from './pages/AdminAssetsMgmt';
import AdminPermissions from './pages/AdminPermissions';
import AdminBilling from './pages/AdminBilling';
import AdminPayment from './pages/AdminPayment';
import AdminUserRoles from './pages/AdminUserRoles';
import OrderPaymentPage from './pages/OrderPaymentPage';
import { type OrderSubmitData } from './components/PaymentFlow';
import {
  createInitialState, workspaceAdminMenu, apiUserMenu,
  saveHistory, generateAmItems, generateBillRecords, money,
  type AppState, type AdminPage, type PermUser, type RiskEvent, type AmItem, type Invoice, type OrderRecord,
} from './store/appState';
import { parseYMD } from './utils/helpers';

export default function App() {
  const [state, setState] = useState<AppState>(() => {
    const s = createInitialState();
    if (!s.amItems.length) s.amItems = generateAmItems(s.amTags);
    if (!s.billRecords.length) s.billRecords = generateBillRecords();
    return s;
  });

  const [planInfo, setPlanInfo] = useState({
    name: '企业版（年度）',
    expiry: '2026-12-31',
    points: '200万点',
    seatTotal: 30,
    seatUsed: 25,
  });

  const promptRef = useRef<HTMLTextAreaElement | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback((t: Omit<ToastItem, 'id'>) => {
    const id = `t_${Date.now()}_${Math.random().toString(16).slice(2, 6)}`;
    setToasts(prev => [...prev, { ...t, id }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const [modal, setModal] = useState<{
    open: boolean;
    title: string;
    body: React.ReactNode;
    footer: React.ReactNode;
  }>({ open: false, title: '', body: null, footer: null });

  const closeModal = () => setModal(m => ({ ...m, open: false }));

  const update = useCallback((patch: Partial<AppState>) => {
    setState(s => ({ ...s, ...patch }));
  }, []);

  const setActiveNav = useCallback((page: string) => {
    setState(s => ({ ...s, page }));
  }, []);

  const menu = state.consoleView === 'workspace' ? workspaceAdminMenu : apiUserMenu;

  const handleNavClick = useCallback((key: string, action: string, admin?: string) => {
    setActiveNav(key);
    if (action === 'home') {
      update({ activeId: '', view: 'home' });
      return;
    }
    if (action === 'assets') {
      update({ view: 'assets' });
      return;
    }
    if (action === 'admin' && admin) {
      update({ view: 'adminHome', adminPage: admin as AdminPage });
      return;
    }
  }, [update, setActiveNav]);

  const handleViewChange = useCallback((v: string) => {
    if (v === 'workspace') {
      update({ consoleView: 'workspace', view: 'home', page: '工作台' });
    } else {
      update({ consoleView: 'api', view: 'home', page: '数据看板' });
    }
  }, [update]);

  const handleSend = useCallback((text: string) => {
    const t = text.trim();
    if (!t) return;
    const ts = Date.now();
    const newHistory = [{
      id: `${ts}_${Math.random().toString(16).slice(2)}`,
      ts,
      text: t,
      page: state.page,
      model: state.model,
      ability: null,
    }, ...state.history].slice(0, 50);
    saveHistory(newHistory);
    update({ history: newHistory });
  }, [state.page, state.model, state.history, update]);

  const goHome = useCallback(() => {
    update({ activeId: '', view: 'home' });
  }, [update]);

  const activeTab = (state.view === 'assets' || state.view === 'assetDetail') ? 'assets' as const : 'home' as const;

  const handleAdminNavigate = useCallback((page: string) => {
    update({ adminPage: page as AdminPage, page, view: 'adminHome' });
  }, [update]);

  const handleExportBill = useCallback(() => {
    const f = state.billFilters;
    const timeMode = f.time || 'month';
    const dept = f.dept || '全部';
    const model = f.model || '全部';
    const now = new Date(2026, 3, 21, 12, 0, 0).getTime();
    const startOfMonth = new Date(2026, 3, 1).getTime();
    const fromTs = timeMode === 'custom' ? parseYMD(f.from || '') : (timeMode === '7d' ? (now - 7 * 24 * 3600 * 1000) : startOfMonth);
    const toTs = timeMode === 'custom' ? (parseYMD(f.to || '') ? (parseYMD(f.to || '') + 24 * 3600 * 1000 - 1) : 0) : now;
    const rows = state.billRecords.filter(r => {
      if (dept !== '全部' && r.dept !== dept) return false;
      if (model !== '全部' && r.model !== model) return false;
      const ts = parseYMD(r.date);
      if (fromTs && ts < fromTs) return false;
      if (toTs && ts > toTs) return false;
      return true;
    }).sort((a, b) => parseYMD(a.date) - parseYMD(b.date));

    const header = ['日期', '模型', '部门', '请求数', '输入量', '输出量', '资源消耗'];
    const csv = [header.join(',')].concat(
      rows.map(r => [r.date, r.model, r.dept, r.req, r.inTok, r.outTok, r.actual.toFixed(4)]
        .map(x => `"${String(x).replace(/"/g, '""')}"`)
        .join(','))
    ).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `消耗明细_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }, [state.billRecords, state.billFilters]);

  // --- Settlement flow ---
  const openSettleModal = useCallback((msgText: string) => {
    const demoPrompts = [
      { text: '生成一张黑色鳄鱼纹托特包的电商主图，白色极简背景，模特手持包袋，画面干净高级，突出包身纹理和质感，适合女包品牌官网展示。', checked: true },
      { text: '基于这张图修改，把背景调整得更干净，增强包身皮革纹理，整体更像高端品牌广告图。', checked: true },
      { text: '继续优化光影，让包袋边缘更清晰，减少背景杂色。', checked: false },
      { text: '改成适合小红书封面的竖版构图。', checked: false },
    ];

    let formData = { name: '', type: '图片', tags: [] as string[], visibility: '仅自己', notes: '', settledPrompt: '', linkedPrompts: demoPrompts.map(p => p.checked) };

    const FormContent = () => {
      const [fd, setFd] = useState(formData);
      const [prompts, setPrompts] = useState(demoPrompts);
      const [optimizing, setOptimizing] = useState(false);
      formData = { ...fd, settledPrompt: fd.settledPrompt, linkedPrompts: prompts.map(p => p.checked) };

      const syncSettledPrompt = (ps: typeof demoPrompts) => {
        const selected = ps.filter(p => p.checked).map(p => p.text);
        setFd(prev => ({ ...prev, settledPrompt: selected.join('\n\n') }));
      };

      const handlePromptToggle = (idx: number) => {
        const next = prompts.map((p, i) => i === idx ? { ...p, checked: !p.checked } : p);
        setPrompts(next);
        syncSettledPrompt(next);
      };

      const handleAiOptimize = () => {
        setOptimizing(true);
        setTimeout(() => {
          const optimized = `任务目标：\n生成一张黑色鳄鱼纹托特包电商主图。\n\n主体要求：\n黑色鳄鱼纹托特包，突出包身纹理、皮革质感和高级感。\n\n画面要求：\n白色极简背景，模特局部手持包袋，画面干净、明亮、适合品牌官网展示。\n\n风格要求：\n高级电商主图、轻奢品牌视觉、无文字、无 Logo、无水印。`;
          setFd(prev => ({ ...prev, settledPrompt: optimized }));
          setOptimizing(false);
        }, 1200);
      };

      return (
        <div className="space-y-4 max-h-[70vh] overflow-auto pr-1">
          <div>
            <div className="text-xs text-slate-400 mb-1.5">成果名称</div>
            <input value={fd.name} onChange={e => setFd({ ...fd, name: e.target.value })}
              placeholder="输入成果名称" className="w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-xs text-slate-400 mb-1.5">成果类型</div>
              <select value={fd.type} onChange={e => setFd({ ...fd, type: e.target.value })}
                className="w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs focus:outline-none">
                {['文本', '图片', '视频', '文件', '对话结果'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <div className="text-xs text-slate-400 mb-1.5">可见范围</div>
              <select value={fd.visibility} onChange={e => setFd({ ...fd, visibility: e.target.value })}
                className="w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs focus:outline-none">
                {['仅自己', '部门可见', '全员可见'].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400 mb-1.5">标签</div>
            <div className="flex flex-wrap gap-2">
              {state.amTags.map(t => (
                <label key={t} className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={fd.tags.includes(t)}
                    onChange={e => setFd({ ...fd, tags: e.target.checked ? [...fd.tags, t] : fd.tags.filter(x => x !== t) })}
                    className="accent-blue-600" />
                  {t}
                </label>
              ))}
            </div>
          </div>

          {/* Linked prompts */}
          <div>
            <div className="text-xs text-slate-400 mb-1">关联提示词</div>
            <p className="text-[11px] text-slate-400 mb-2.5 leading-relaxed">选择本次成果生成过程中需要沉淀的关键提示词，系统会自动汇总到下方，可继续编辑或使用 AI 优化。</p>
            <div className="space-y-2 p-3 rounded-xl border border-slate-200 bg-slate-50/50">
              {prompts.map((p, idx) => (
                <label key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={p.checked} onChange={() => handlePromptToggle(idx)}
                    className="accent-blue-600 mt-0.5 flex-shrink-0" />
                  <span className="leading-relaxed">{p.text}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Settled prompt */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <div>
                <div className="text-xs text-slate-400">沉淀提示词</div>
                <p className="text-[11px] text-slate-400 mt-0.5">用于后续基于该成果再次生成时复用，可由系统汇总，也可自行编辑。</p>
              </div>
              <button onClick={handleAiOptimize} disabled={optimizing}
                className="h-7 px-3 rounded-lg border border-blue-200 bg-blue-50 text-[11px] font-semibold text-blue-700 hover:bg-blue-100 transition-colors disabled:opacity-50 flex items-center gap-1 flex-shrink-0">
                {optimizing && <div className="w-3 h-3 border-2 border-blue-300 border-t-blue-600 rounded-full animate-spin" />}
                AI 优化
              </button>
            </div>
            <textarea value={fd.settledPrompt} onChange={e => setFd({ ...fd, settledPrompt: e.target.value })}
              placeholder="勾选上方提示词后自动汇总，也可直接编辑"
              className="w-full h-32 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-blue-50" />
          </div>

          {/* Notes */}
          <div>
            <div className="text-xs text-slate-400 mb-1.5">备注</div>
            <textarea value={fd.notes} onChange={e => setFd({ ...fd, notes: e.target.value })}
              placeholder="可补充该成果的使用场景、版本说明或注意事项"
              className="w-full h-20 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs resize-none focus:outline-none focus:ring-2 focus:ring-blue-50" />
          </div>

          {/* Content preview */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <div className="text-[11px] text-slate-400 mb-1">内容预览</div>
            <div className="text-xs text-slate-600 line-clamp-3 whitespace-pre-wrap">{msgText.slice(0, 200)}{msgText.length > 200 ? '...' : ''}</div>
          </div>
          <input type="hidden" id="settleFormData" value={JSON.stringify({ name: fd.name, type: fd.type, tags: fd.tags, visibility: fd.visibility, notes: fd.notes, settledPrompt: fd.settledPrompt })} />
        </div>
      );
    };

    setModal({
      open: true,
      title: '沉淀至成果中心',
      body: <FormContent />,
      footer: (
        <>
          <button onClick={closeModal} className="h-9 px-4 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors">暂不沉淀</button>
          <button onClick={() => {
            const el = document.getElementById('settleFormData') as HTMLInputElement | null;
            const fd = el ? JSON.parse(el.value) : formData;
            if (!fd.name.trim()) {
              addToast({ type: 'warning', title: '请输入成果名称' });
              return;
            }
            const now = new Date();
            const ts = `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
            setState(s => ({
              ...s,
              settledResults: [...s.settledResults, {
                id: `sr_${Date.now()}`,
                title: fd.name,
                type: fd.type,
                tags: fd.tags,
                visibility: fd.visibility,
                notes: fd.notes,
                settledAt: ts,
                sourceId: s.activeId || '',
                settledPrompt: fd.settledPrompt || '',
              }],
            }));
            closeModal();
            addToast({ type: 'success', title: '沉淀成功', desc: `"${fd.name}" 已保存至成果中心` });
          }} className="h-9 px-4 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors">确认沉淀</button>
        </>
      ),
    });
  }, [state.amTags, state.activeId, addToast]);

  // --- Permission edit modal ---
  const openPermEditModal = useCallback((u: PermUser) => {
    const absAll = ['生成', '分析', '导出', '批量'];
    let formData = { role: u.role, tier: u.tier, abilities: [...u.abilities], quota: u.quota, status: u.status, email: u.email, stableMode: u.stableMode, resourcePoints: u.resourcePoints };

    const FormContent = () => {
      const [fd, setFd] = useState(formData);
      formData = fd;
      return (
        <div className="space-y-4">
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-4">
            <div className="text-xs font-semibold text-slate-500 mb-3">当前信息（只读）</div>
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div><span className="text-slate-400">用户名</span><div className="mt-1 px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-700">{u.name}</div></div>
              <div><span className="text-slate-400">邮箱</span><div className="mt-1 px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 truncate">{u.email || '-'}</div></div>
              <div><span className="text-slate-400">部门</span><div className="mt-1 px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-700">{u.dept}</div></div>
            </div>
          </div>
          <div className="space-y-3">
            <div className="text-xs font-semibold text-slate-500">变更配置</div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-slate-400 mb-1.5">角色</div>
                <select value={fd.role} onChange={e => setFd({ ...fd, role: e.target.value })}
                  className="w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50">
                  {['普通员工', '部门管理员', 'IT管理员', '高权限用户'].map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <div className="text-xs text-slate-400 mb-1.5">模型档位</div>
                <div className="flex gap-4 mt-2">
                  {['基础', '高级', '旗舰'].map(t => (
                    <label key={t} className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                      <input type="radio" checked={fd.tier === t} onChange={() => setFd({ ...fd, tier: t })} className="accent-blue-600" />
                      {t}
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400 mb-1.5">可用能力</div>
              <div className="flex gap-4">
                {absAll.map(k => (
                  <label key={k} className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                    <input type="checkbox" checked={fd.abilities.includes(k)}
                      onChange={e => setFd({ ...fd, abilities: e.target.checked ? [...fd.abilities, k] : fd.abilities.filter(a => a !== k) })}
                      className="accent-blue-600" />
                    {k}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs text-slate-400">员工额度</span>
                <button type="button" onClick={() => setFd({ ...fd, quota: '3000点/天' })}
                  className="text-[11px] text-blue-600 hover:underline">重置为 3000点/天</button>
              </div>
              <input value={fd.quota} onChange={e => setFd({ ...fd, quota: e.target.value })}
                className="w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-400 mb-1.5">状态</div>
                <div className="flex gap-4">
                  {['已启用', '已停用'].map(s => (
                    <label key={s} className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                      <input type="radio" checked={fd.status === s} onChange={() => setFd({ ...fd, status: s })} className="accent-blue-600" />
                      {s}
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-400 mb-1.5">稳定模式</div>
                <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={fd.stableMode} onChange={e => setFd({ ...fd, stableMode: e.target.checked })} className="accent-blue-600" />
                  {fd.stableMode ? '已开启' : '已关闭'}
                </label>
              </div>
            </div>
          </div>
        </div>
      );
    };

    setModal({
      open: true,
      title: '编辑权限',
      body: <FormContent />,
      footer: (
        <>
          <button onClick={closeModal} className="h-9 px-4 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors">取消</button>
          <button onClick={() => {
            setState(s => ({
              ...s,
              permUsers: s.permUsers.map(x => x.id === u.id ? { ...x, ...formData, last: '刚刚' } : x),
            }));
            closeModal();
            addToast({ type: 'success', title: '权限已更新', desc: `${u.name} 的权限配置已保存` });
          }} className="h-9 px-4 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors">确定</button>
        </>
      ),
    });
  }, [addToast]);

  // --- New auth modal with email binding ---
  const openNewAuthModal = useCallback(() => {
    let formData = { name: '', email: '', dept: '市场', role: '普通员工', tier: '基础', abilities: ['生成'] as string[], quota: '3000点/天', status: '已启用', currentPlan: '标准版', backendTier: '基础', resourcePoints: 1000, stableMode: false };

    const FormContent = () => {
      const [fd, setFd] = useState(formData);
      const [emailErr, setEmailErr] = useState('');
      formData = fd;

      const validateEmail = (val: string) => {
        if (!val.trim()) { setEmailErr('邮箱不能为空'); return; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) { setEmailErr('邮箱格式不正确'); return; }
        setEmailErr('');
      };

      return (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-xs text-slate-400 mb-1.5">用户名</div>
              <input value={fd.name} onChange={e => setFd({ ...fd, name: e.target.value })}
                className="w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50" />
            </div>
            <div>
              <div className="text-xs text-slate-400 mb-1.5">邮箱</div>
              <input value={fd.email} onChange={e => { setFd({ ...fd, email: e.target.value }); validateEmail(e.target.value); }}
                placeholder="user@company.com"
                className={`w-full h-9 rounded-xl border bg-white px-3 text-xs focus:outline-none focus:ring-2 ${emailErr ? 'border-red-300 focus:ring-red-50' : 'border-slate-200 focus:ring-blue-50'}`} />
              {emailErr && <p className="text-[11px] text-red-500 mt-1">{emailErr}</p>}
            </div>
            <div>
              <div className="text-xs text-slate-400 mb-1.5">部门</div>
              <select value={fd.dept} onChange={e => setFd({ ...fd, dept: e.target.value })}
                className="w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50">
                {['市场', '研发', '产品', '销售', '财务'].map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <div className="text-xs text-slate-400 mb-1.5">角色</div>
              <select value={fd.role} onChange={e => setFd({ ...fd, role: e.target.value })}
                className="w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50">
                {['普通员工', '部门管理员', 'IT管理员', '高权限用户'].map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <div className="text-xs text-slate-400 mb-1.5">员工额度</div>
              <input value={fd.quota} onChange={e => setFd({ ...fd, quota: e.target.value })}
                className="w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50" />
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400 mb-1.5">模型档位</div>
            <div className="flex gap-4">
              {['基础', '高级', '旗舰'].map(t => (
                <label key={t} className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                  <input type="radio" checked={fd.tier === t} onChange={() => setFd({ ...fd, tier: t })} className="accent-blue-600" />{t}
                </label>
              ))}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400 mb-1.5">可用能力</div>
            <div className="flex gap-4">
              {['生成', '分析', '导出', '批量'].map(k => (
                <label key={k} className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={fd.abilities.includes(k)}
                    onChange={e => setFd({ ...fd, abilities: e.target.checked ? [...fd.abilities, k] : fd.abilities.filter(a => a !== k) })}
                    className="accent-blue-600" />{k}
                </label>
              ))}
            </div>
          </div>
          <input type="hidden" id="newAuthFormData" value={JSON.stringify(fd)} />
        </div>
      );
    };

    setModal({
      open: true,
      title: '新建授权',
      body: <FormContent />,
      footer: (
        <>
          <button onClick={closeModal} className="h-9 px-4 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors">取消</button>
          <button onClick={() => {
            const el = document.getElementById('newAuthFormData') as HTMLInputElement | null;
            if (!el) return;
            const fd = JSON.parse(el.value);
            if (!fd.name.trim()) { addToast({ type: 'warning', title: '请输入用户名' }); return; }
            if (!fd.email.trim()) { addToast({ type: 'warning', title: '请输入邮箱' }); return; }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fd.email)) { addToast({ type: 'error', title: '邮箱格式不正确' }); return; }
            const seatUsed = state.permUsers.filter(u => u.status === '已启用').length;
            if (seatUsed >= state.seatLimit) {
              addToast({ type: 'error', title: '席位不足', desc: `当前已用 ${seatUsed}/${state.seatLimit} 席位，请先升级套餐或释放席位` });
              return;
            }
            const dup = state.permUsers.some(u => u.email === fd.email);
            if (dup) { addToast({ type: 'error', title: '邮箱已存在', desc: '该邮箱已绑定其他用户' }); return; }
            setState(s => ({
              ...s,
              permUsers: [...s.permUsers, {
                id: `u_${Date.now()}`,
                name: fd.name,
                email: fd.email,
                dept: fd.dept,
                role: fd.role,
                status: '已启用',
                tier: fd.tier,
                abilities: fd.abilities,
                quota: fd.quota,
                last: '-',
                currentPlan: fd.currentPlan,
                backendTier: fd.backendTier,
                resourcePoints: fd.resourcePoints,
                stableMode: fd.stableMode,
              }],
            }));
            closeModal();
            addToast({ type: 'success', title: '授权已创建', desc: `已向 ${fd.email} 发送邀请` });
          }} className="h-9 px-4 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors">确定</button>
        </>
      ),
    });
  }, [state.permUsers, state.seatLimit, addToast]);

  const openRiskActionModal = useCallback((risk: RiskEvent) => {
    setModal({
      open: true,
      title: risk.action,
      body: (
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200">
            <span className="text-xs text-slate-500">策略开关</span>
            <label className="flex items-center gap-1.5 text-xs cursor-pointer">
              <input type="checkbox" defaultChecked={risk.enabled} id="riskToggle" className="accent-blue-600" />
              {risk.enabled ? '启用' : '关闭'}
            </label>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">{risk.help}</p>
        </div>
      ),
      footer: (
        <>
          <button onClick={closeModal} className="h-9 px-4 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors">取消</button>
          <button onClick={() => {
            setState(s => ({
              ...s,
              permRisks: s.permRisks.map(r => r.id === risk.id ? { ...r, done: true } : r),
            }));
            closeModal();
            addToast({ type: 'success', title: '风险已处理', desc: `${risk.kind} 事件已标记为已处理` });
          }} className="h-9 px-4 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors">确认</button>
        </>
      ),
    });
  }, [addToast]);

  const openTagManageModal = useCallback(() => {
    const TagManager = () => {
      const [tags, setTags] = useState([...state.amTags]);
      const [newTag, setNewTag] = useState('');
      return (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-slate-200">
            <div className="text-sm font-semibold text-slate-900 mb-3">新增标签</div>
            <div className="flex gap-2">
              <input value={newTag} onChange={e => setNewTag(e.target.value)}
                placeholder="标签名称" className="flex-1 h-9 rounded-xl border border-slate-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50" />
              <button onClick={() => {
                const v = newTag.trim();
                if (v && !tags.includes(v)) {
                  const next = [...tags, v];
                  setTags(next);
                  update({ amTags: next });
                }
                setNewTag('');
              }} className="h-9 px-4 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold hover:bg-white transition-colors">+ 添加</button>
            </div>
          </div>
          <div className="p-4 rounded-xl border border-slate-200">
            <div className="text-sm font-semibold text-slate-900 mb-3">标签列表</div>
            <div className="flex flex-wrap gap-2">
              {tags.map(t => (
                <span key={t} className="h-7 px-3 rounded-full bg-slate-100 border border-slate-200 text-xs text-slate-600 inline-flex items-center gap-1.5">
                  {t}
                  <button onClick={() => {
                    const next = tags.filter(x => x !== t);
                    setTags(next);
                    update({ amTags: next });
                  }} className="text-slate-400 hover:text-slate-700 ml-0.5">x</button>
                </span>
              ))}
            </div>
          </div>
        </div>
      );
    };
    setModal({ open: true, title: '标签管理', body: <TagManager />, footer: null });
  }, [state.amTags, update]);

  const openTagItemModal = useCallback((item: AmItem) => {
    const TagSelector = () => {
      const [selected, setSelected] = useState<string[]>([...(item.tags || [])]);
      return (
        <div className="space-y-4">
          <div className="text-sm font-semibold text-slate-900">{item.title}</div>
          <div className="text-xs text-slate-400 mb-2">选择标签（多选）</div>
          <div className="flex flex-wrap gap-3">
            {state.amTags.map(t => (
              <label key={t} className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                <input type="checkbox" checked={selected.includes(t)}
                  onChange={e => setSelected(e.target.checked ? [...selected, t] : selected.filter(s => s !== t))}
                  className="accent-blue-600" />
                {t}
              </label>
            ))}
          </div>
          <input type="hidden" id="tagSelectedData" value={JSON.stringify(selected)} />
        </div>
      );
    };
    setModal({
      open: true,
      title: '打标签',
      body: <TagSelector />,
      footer: (
        <>
          <button onClick={closeModal} className="h-9 px-4 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors">取消</button>
          <button onClick={() => {
            const el = document.getElementById('tagSelectedData') as HTMLInputElement | null;
            const selected = el ? JSON.parse(el.value) : [];
            setState(s => ({
              ...s,
              amItems: s.amItems.map(x => x.id === item.id ? { ...x, tags: selected } : x),
            }));
            closeModal();
            addToast({ type: 'success', title: '标签已更新' });
          }} className="h-9 px-4 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors">确认</button>
        </>
      ),
    });
  }, [state.amTags, addToast]);

  const openDeleteItemModal = useCallback((item: AmItem) => {
    setModal({
      open: true,
      title: '删除成果',
      body: (
        <div className="text-xs text-slate-600 leading-relaxed">
          <p>删除后不可恢复，确认删除该成果吗？</p>
          <p className="mt-3 text-sm font-bold text-slate-900">{item.title}</p>
        </div>
      ),
      footer: (
        <>
          <button onClick={closeModal} className="h-9 px-4 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors">取消</button>
          <button onClick={() => {
            setState(s => ({ ...s, amItems: s.amItems.filter(x => x.id !== item.id) }));
            closeModal();
            addToast({ type: 'success', title: '成果已删除' });
          }} className="h-9 px-4 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition-colors">确认删除</button>
        </>
      ),
    });
  }, [addToast]);


  const openInvoiceViewModal = useCallback((inv: Invoice) => {
    setModal({
      open: true,
      title: '发票详情',
      body: (
        <div className="text-xs text-slate-700 space-y-2">
          {[
            ['发票编号', inv.invNo],
            ['申请时间', inv.t],
            ['发票类型', inv.invType],
            ['开票点数', money(inv.amt)],
            ['对应订单', inv.orderIds.join(', ')],
            ['状态', inv.status],
            ['接收邮箱', inv.email || '-'],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between"><span className="text-slate-400">{k}</span><span className="font-bold">{v}</span></div>
          ))}
        </div>
      ),
      footer: <button onClick={closeModal} className="h-9 px-4 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors">关闭</button>,
    });
  }, []);

  const openInvoiceApplyModal = useCallback(() => {
    const FormContent = () => {
      const [checked, setChecked] = useState<string[]>([]);
      const [email, setEmail] = useState('finance@framefly.com');
      const [title, setTitle] = useState('Framefly 科技有限公司');
      const [taxNo, setTaxNo] = useState('9133XXXXXXXXXXXXXX');
      const [invType, setInvType] = useState('增值税普通发票');
      const [titleType, setTitleType] = useState('企业');

      const sum = checked.reduce((a, oid) => {
        const o = state.ppOrders.find(x => x.id === oid);
        return a + (o ? o.amt : 0);
      }, 0);

      return (
        <div className="space-y-5">
          <div>
            <div className="text-xs text-slate-400 mb-2">A. 选择可开票订单</div>
            <div className="space-y-2">
              {state.ppOrders.map(o => {
                const disabled = o.status !== '可开票';
                return (
                  <label key={o.id} className={`flex justify-between items-center p-3 rounded-xl border border-slate-200 ${disabled ? 'opacity-50 bg-slate-50' : 'bg-white'}`}>
                    <span className="flex items-center gap-2.5">
                      <input type="checkbox" disabled={disabled} checked={checked.includes(o.id)}
                        onChange={e => setChecked(e.target.checked ? [...checked, o.id] : checked.filter(c => c !== o.id))}
                        className="accent-blue-600" />
                      <span>
                        <span className="text-xs font-bold text-slate-900 block">{o.id}</span>
                        <span className="text-[11px] text-slate-400">{o.t}</span>
                      </span>
                    </span>
                    <span className="text-xs font-bold text-slate-900 tabular-nums">{money(o.amt)}</span>
                  </label>
                );
              })}
            </div>
            <div className="flex justify-between mt-3 text-xs">
              <span className="text-slate-400">开票点数</span>
              <span className="font-bold text-slate-900 tabular-nums">{money(sum)}</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400 mb-2">B. 开票信息</div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-[11px] text-slate-400 mb-1">发票类型</div>
                <select value={invType} onChange={e => setInvType(e.target.value)}
                  className="w-full h-9 rounded-xl border border-slate-200 px-3 text-xs focus:outline-none">
                  <option>增值税普通发票</option><option>增值税专用发票</option>
                </select>
              </div>
              <div>
                <div className="text-[11px] text-slate-400 mb-1">抬头类型</div>
                <select value={titleType} onChange={e => setTitleType(e.target.value)}
                  className="w-full h-9 rounded-xl border border-slate-200 px-3 text-xs focus:outline-none">
                  <option>个人</option><option>企业</option>
                </select>
              </div>
              <div>
                <div className="text-[11px] text-slate-400 mb-1">发票抬头</div>
                <input value={title} onChange={e => setTitle(e.target.value)}
                  className="w-full h-9 rounded-xl border border-slate-200 px-3 text-xs focus:outline-none" />
              </div>
              {titleType === '企业' && (
                <div>
                  <div className="text-[11px] text-slate-400 mb-1">税号</div>
                  <input value={taxNo} onChange={e => setTaxNo(e.target.value)}
                    className="w-full h-9 rounded-xl border border-slate-200 px-3 text-xs focus:outline-none" />
                </div>
              )}
              <div>
                <div className="text-[11px] text-slate-400 mb-1">接收邮箱</div>
                <input value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full h-9 rounded-xl border border-slate-200 px-3 text-xs focus:outline-none" />
              </div>
            </div>
          </div>
          <input type="hidden" id="invoiceFormData" value={JSON.stringify({ checked, email, title, taxNo, invType, titleType, sum })} />
        </div>
      );
    };

    setModal({
      open: true,
      title: '申请开票',
      body: <FormContent />,
      footer: (
        <>
          <button onClick={closeModal} className="h-9 px-4 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors">取消</button>
          <button onClick={() => {
            const el = document.getElementById('invoiceFormData') as HTMLInputElement | null;
            if (!el) return;
            const fd = JSON.parse(el.value);
            if (!fd.checked.length || !fd.email.trim() || !fd.title.trim()) return;
            const invNo = `INV-20260421-${Math.random().toString(16).slice(2, 6).toUpperCase()}`;
            setState(s => ({
              ...s,
              ppInvoices: [{
                id: `pi_${Math.random().toString(16).slice(2, 8)}`,
                invNo,
                t: '04-21 12:10',
                invType: fd.invType,
                titleType: fd.titleType,
                title: fd.title,
                taxNo: fd.taxNo,
                amt: fd.sum,
                status: '待处理',
                email: fd.email,
                phone: '',
                orderIds: fd.checked,
              }, ...s.ppInvoices],
              ppOrders: s.ppOrders.map(o => fd.checked.includes(o.id) ? { ...o, status: '已申请' } : o),
            }));
            closeModal();
            addToast({ type: 'success', title: '发票申请已提交', desc: `点数：${money(fd.sum)}` });
          }} className="h-9 px-4 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors">提交申请</button>
        </>
      ),
    });
  }, [state.ppOrders, addToast]);

  // --- Submit order from confirmation modal ---
  const handleOrderSubmit = useCallback((data: OrderSubmitData) => {
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const seq = String(Math.floor(Math.random() * 9000) + 1000);
    const orderId = `ORD-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${seq}`;

    let orderType: '套餐续费' | '套餐升级' | '资源包增购' | '席位增购' | '发票申请' = '套餐续费';
    if (data.type === 'upgrade') orderType = '套餐升级';
    else if (data.type === 'purchase') orderType = data.subType === 'seat' ? '席位增购' : '资源包增购';

    const newOrder: OrderRecord = {
      id: `or_${Date.now()}`,
      orderId,
      type: orderType,
      content: data.content,
      amount: data.amount,
      payMethod: '-',
      status: '待支付',
      createdAt: dateStr,
    };

    setState(s => ({
      ...s,
      orderRecords: [newOrder, ...s.orderRecords],
      currentPayingOrder: newOrder,
      view: 'orderPayment' as const,
    }));
  }, []);

  // --- Continue pay existing order ---
  const handleContinuePay = useCallback((order: OrderRecord) => {
    setState(s => ({ ...s, currentPayingOrder: order, view: 'orderPayment' as const }));
  }, []);

  // --- Cancel order ---
  const handleCancelOrder = useCallback((orderId: string) => {
    setState(s => ({
      ...s,
      orderRecords: s.orderRecords.map(o => o.id === orderId ? { ...o, status: '已取消' as const } : o),
    }));
    addToast({ type: 'info', title: '订单已取消' });
  }, [addToast]);

  // --- Payment success from OrderPaymentPage ---
  const handlePaymentSuccess = useCallback((orderId: string, method: string) => {
    setState(s => {
      const order = s.orderRecords.find(o => o.id === orderId);
      if (!order) return s;

      const updated = s.orderRecords.map(o =>
        o.id === orderId ? { ...o, status: '支付成功' as const, payMethod: method } : o
      );

      return { ...s, orderRecords: updated, currentPayingOrder: null, view: 'adminHome' as const, adminPage: '套餐与支付' as const };
    });

    const order = state.orderRecords.find(o => o.id === orderId);
    if (!order) return;

    if (order.type === '套餐续费') {
      setPlanInfo(prev => ({ ...prev, expiry: '2027-12-31' }));
      addToast({ type: 'success', title: '续费成功', desc: '套餐到期时间已更新至 2027-12-31' });
    } else if (order.type === '套餐升级') {
      setPlanInfo({ name: '旗舰版（年度）', expiry: '2026-12-31', points: '800万点', seatTotal: 100, seatUsed: 25 });
      setState(s => ({ ...s, seatLimit: 100 }));
      addToast({ type: 'success', title: '升级成功', desc: '已升级至旗舰版（年度）' });
    } else if (order.type === '资源包增购') {
      const packPoints: Record<string, number> = { 'pack-s': 12000, 'pack-m': 62500, 'pack-l': 265000, 'pack-xl': 1375000 };
      const pts = packPoints[order.content.includes('S') ? 'pack-s' : order.content.includes('XL') ? 'pack-xl' : order.content.includes('L') ? 'pack-l' : 'pack-m'] || 62500;
      setState(s => ({
        ...s,
        resourcePacks: [...s.resourcePacks, { id: `rp_${Date.now()}`, name: order.content.split('，')[0], total: pts, used: 0, expiry: '2027-05-14' }],
      }));
      addToast({ type: 'success', title: '资源包增购成功', desc: `${order.content} 已生效` });
    } else if (order.type === '席位增购') {
      const seatMatch = order.content.match(/(\d+)/);
      const seats = seatMatch ? parseInt(seatMatch[1]) : 5;
      setPlanInfo(prev => ({ ...prev, seatTotal: prev.seatTotal + seats }));
      setState(s => ({ ...s, seatLimit: s.seatLimit + seats }));
      addToast({ type: 'success', title: '席位增购成功', desc: `已新增 ${seats} 个席位` });
    }
  }, [state.orderRecords, addToast]);

  // --- Back from payment page ---
  const handleBackFromPayment = useCallback(() => {
    setState(s => ({ ...s, currentPayingOrder: null, view: 'adminHome' as const, adminPage: '套餐与支付' as const }));
  }, []);

  // --- Payment fail ---
  const handlePaymentFail = useCallback((orderId: string, method: string) => {
    setState(s => ({
      ...s,
      orderRecords: s.orderRecords.map(o =>
        o.id === orderId ? { ...o, status: '支付失败' as const, payMethod: method } : o
      ),
      currentPayingOrder: null,
      view: 'adminHome' as const,
      adminPage: '套餐与支付' as const,
    }));
  }, []);

  // --- Payment processing ---
  const handlePaymentProcessing = useCallback((orderId: string, method: string) => {
    setState(s => ({
      ...s,
      orderRecords: s.orderRecords.map(o =>
        o.id === orderId ? { ...o, status: '支付处理中' as const, payMethod: method } : o
      ),
      currentPayingOrder: null,
      view: 'adminHome' as const,
      adminPage: '套餐与支付' as const,
    }));
  }, []);

  // --- View order after pay (scroll + highlight + open drawer) ---
  const [highlightOrderId, setHighlightOrderId] = useState<string | null>(null);
  const [autoOpenOrderId, setAutoOpenOrderId] = useState<string | null>(null);

  const handleViewOrderAfterPay = useCallback((orderId: string, method: string) => {
    setState(s => ({
      ...s,
      orderRecords: s.orderRecords.map(o =>
        o.id === orderId ? { ...o, status: '支付成功' as const, payMethod: method } : o
      ),
      currentPayingOrder: null,
      view: 'adminHome' as const,
      adminPage: '套餐与支付' as const,
    }));
    setHighlightOrderId(orderId);
    setAutoOpenOrderId(orderId);
    setTimeout(() => setHighlightOrderId(null), 2500);
  }, []);

  const renderContent = () => {
    if (state.view === 'adminHome') {
      switch (state.adminPage) {
        case '数据总览':
          return <AdminDashboard onNavigate={handleAdminNavigate} />;
        case '成果管理':
          return (
            <AdminAssetsMgmt
              amItems={state.amItems}
              amTags={state.amTags}
              amFilters={state.amFilters}
              amPage={state.amPage}
              onFilterChange={(k, v) => update({ amFilters: { ...state.amFilters, [k]: v }, amPage: 1 })}
              onPageChange={p => update({ amPage: p })}
              onClearFilters={() => update({ amFilters: { q: '', type: '全部', model: '全部', dept: '全部', source: '全部', owner: '全部', tag: '全部', time: '7d' }, amPage: 1 })}
              onTagManage={openTagManageModal}
              onTagItem={openTagItemModal}
              onDeleteItem={openDeleteItemModal}
            />
          );
        case '权限与审计':
          return (
            <AdminPermissions
              permUsers={state.permUsers}
              permFilters={state.permFilters}
              permRisks={state.permRisks}
              seatLimit={state.seatLimit}
              onFilterChange={(k, v) => update({ permFilters: { ...state.permFilters, [k]: v } })}
              onNewAuth={openNewAuthModal}
              onEditPerm={openPermEditModal}
              onRiskAction={openRiskActionModal}
              onRiskDone={id => {
                update({ permRisks: state.permRisks.map(r => r.id === id ? { ...r, done: true } : r) });
                addToast({ type: 'info', title: '风险事件已标记为已处理' });
              }}
            />
          );
        case '用户管理':
          return <AdminUserRoles />;
        case '用量与计费':
          return (
            <AdminBilling
              billRecords={state.billRecords}
              billFilters={state.billFilters}
              onFilterChange={(k, v) => update({ billFilters: { ...state.billFilters, [k]: v } })}
              onExport={handleExportBill}
            />
          );
        case '套餐与支付':
          return (
            <AdminPayment
              ppOrders={state.ppOrders}
              ppInvoices={state.ppInvoices}
              resourcePacks={state.resourcePacks}
              orderRecords={state.orderRecords}
              orderFilters={state.orderFilters}
              planName={planInfo.name}
              planExpiry={planInfo.expiry}
              planPoints={planInfo.points}
              seatTotal={planInfo.seatTotal}
              seatUsed={planInfo.seatUsed}
              highlightOrderId={highlightOrderId}
              autoOpenOrderId={autoOpenOrderId}
              onClearAutoOpen={() => setAutoOpenOrderId(null)}
              onOrderFilterChange={(k, v) => update({ orderFilters: { ...state.orderFilters, [k]: v } })}
              onApplyInvoice={openInvoiceApplyModal}
              onViewInvoice={openInvoiceViewModal}
              onSubmitOrder={handleOrderSubmit}
              onContinuePay={handleContinuePay}
              onCancelOrder={handleCancelOrder}
              onViewOrder={() => {}}
            />
          );
        default:
          return (
            <div className="bg-white rounded-2xl border border-slate-200/60 p-8 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900">页面建设中</h3>
              <p className="text-xs text-slate-500 mt-2">当前页面：{state.adminPage}</p>
            </div>
          );
      }
    }

    if (state.view === 'assets' || state.view === 'assetDetail') {
      return (
        <AssetsPage
          view={state.view}
          assetId={state.assetId}
          assetCat={state.assetCat}
          assetModel={state.assetModel}
          assetTime={state.assetTime}
          assetQuery={state.assetQuery}
          onCatChange={cat => update({ assetCat: cat })}
          onModelChange={m => update({ assetModel: m })}
          onTimeChange={t => update({ assetTime: t })}
          onQueryChange={q => update({ assetQuery: q })}
          onViewDetail={id => update({ assetId: id, view: 'assetDetail' })}
          onBack={() => update({ view: 'assets' })}
          onLoadToWorkspace={content => {
            update({ view: 'home' });
            setTimeout(() => { if (promptRef.current) { promptRef.current.value = content; promptRef.current.focus(); } }, 50);
          }}
          onRegen={content => {
            update({ view: 'home', workspace: 'text' });
            setTimeout(() => { if (promptRef.current) { promptRef.current.value = content; promptRef.current.focus(); } }, 50);
          }}
          onViewFullChat={() => {
            update({ view: 'detail', activeId: 'h1' });
          }}
        />
      );
    }

    if (state.view === 'pgAssets' || state.view === 'pgAssetDetail') {
      return (
        <PgAssetsPage
          view={state.view}
          pgType={state.pgType}
          pgModel={state.pgModel}
          pgId={state.pgId}
          onTypeChange={t => update({ pgType: t })}
          onModelChange={m => update({ pgModel: m })}
          onViewDetail={id => update({ pgId: id, view: 'pgAssetDetail' })}
          onBack={() => update({ view: 'pgAssets' })}
        />
      );
    }

    return (
      <WorkspaceHome
        view={state.view}
        workspace={state.workspace}
        model={state.model}
        activeId={state.activeId}
        onWorkspaceChange={ws => update({ workspace: ws })}
        onModelChange={m => update({ model: m })}
        onSend={handleSend}
        promptRef={promptRef}
        onSettleResult={openSettleModal}
      />
    );
  };

  const showTabs = state.view !== 'adminHome' && state.view !== 'orderPayment';

  if (state.view === 'orderPayment' && state.currentPayingOrder) {
    return (
      <>
        <OrderPaymentPage
          order={state.currentPayingOrder}
          onBack={handleBackFromPayment}
          onPaymentSuccess={handlePaymentSuccess}
          onPaymentFail={handlePaymentFail}
          onPaymentProcessing={handlePaymentProcessing}
          onViewOrderAfterPay={handleViewOrderAfterPay}
        />
        <Toast items={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <div className="h-screen flex bg-slate-50/50">
      <Sidebar
        menu={menu}
        activePage={state.page}
        consoleView={state.consoleView}
        onViewChange={handleViewChange}
        onNavClick={handleNavClick}
        onDocsClick={() => {}}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          view={state.view}
          showTabs={showTabs}
          activeTab={activeTab}
          onTabHome={goHome}
          onTabAssets={() => update({ view: 'assets' })}
          onNavigateAdmin={handleAdminNavigate}
          onSelectHistory={id => update({ activeId: id, view: 'detail' })}
          onNewChat={goHome}
          activeId={state.activeId}
        />
        <main className="flex-1 overflow-auto px-6 pb-6 pt-6">
          {renderContent()}
        </main>
      </div>

      <Modal open={modal.open} onClose={closeModal} title={modal.title} footer={modal.footer}>
        {modal.body}
      </Modal>

      <Toast items={toasts} onDismiss={dismissToast} />
    </div>
  );
}
