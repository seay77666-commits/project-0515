import { useState } from 'react';
import { Search, Plus, CreditCard as Edit2, RotateCcw, X } from 'lucide-react';

interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  dept: string;
  role: string;
  status: string;
  lastLogin: string;
}

interface DeptRow {
  id: string;
  name: string;
  level: number;
  parent: string;
  leader: string;
  members: number;
  children: number;
  status: string;
}

interface Role {
  id: string;
  code: string;
  name: string;
  desc: string;
  isAdmin: boolean;
  builtIn: boolean;
  userCount: number;
  sort: number;
}

const initialMembers: Member[] = [
  { id: 'm1', name: '张三', email: 'zhangsan@framefly.com', phone: '138****1234', dept: '产品部', role: '管理员', status: '启用', lastLogin: '2026-05-06 15:40' },
  { id: 'm2', name: '李四', email: 'lisi@framefly.com', phone: '139****5678', dept: '研发部', role: '普通成员', status: '启用', lastLogin: '2026-05-06 11:12' },
  { id: 'm3', name: '王五', email: 'wangwu@framefly.com', phone: '137****9012', dept: '产品部', role: '普通成员', status: '禁用', lastLogin: '2026-05-04 10:06' },
  { id: 'm4', name: '赵六', email: 'zhaoliu@framefly.com', phone: '136****3456', dept: '研发部', role: '普通成员', status: '启用', lastLogin: '2026-05-05 09:20' },
  { id: 'm5', name: '孙七', email: 'sunqi@framefly.com', phone: '135****7890', dept: '产品部', role: '超级管理员', status: '启用', lastLogin: '2026-05-06 16:00' },
];

const initialDepts: DeptRow[] = [
  { id: 'd1', name: '产品部', level: 1, parent: '', leader: '未设置', members: 3, children: 1, status: '启用' },
  { id: 'd1a', name: '测试组', level: 2, parent: '产品部', leader: '未设置', members: 1, children: 0, status: '启用' },
  { id: 'd2', name: '研发部', level: 1, parent: '', leader: '未设置', members: 2, children: 0, status: '启用' },
];

const initialRoles: Role[] = [
  { id: 'r1', code: 'owner', name: '超级管理员', desc: '系统超级管理员，拥有最高管理权限', isAdmin: true, builtIn: true, userCount: 1, sort: 0 },
  { id: 'r2', code: 'admin', name: '管理员', desc: '可进入管理后台，管理用户和配置', isAdmin: true, builtIn: true, userCount: 1, sort: 1 },
  { id: 'r3', code: 'member', name: '普通成员', desc: '普通使用者，使用工作台基础功能', isAdmin: false, builtIn: true, userCount: 4, sort: 2 },
];

function StatusBadge({ status }: { status: string }) {
  if (status === '启用') return <span className="inline-flex items-center h-6 px-2.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">启用</span>;
  return <span className="inline-flex items-center h-6 px-2.5 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-500 border border-gray-200">禁用</span>;
}

function ModalWrapper({ open, onClose, title, children, footer }: {
  open: boolean; onClose: () => void; title: string; children: React.ReactNode; footer: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" />
      <div className="relative max-w-lg w-full max-h-[85vh] flex flex-col bg-white rounded-xl shadow-2xl border border-gray-200/60" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="text-[15px] font-bold text-gray-900">{title}</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
            <X size={18} />
          </button>
        </div>
        <div className="px-6 py-5 flex-1 overflow-auto">{children}</div>
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100">{footer}</div>
      </div>
    </div>
  );
}

export default function AdminUserRoles() {
  const [tab, setTab] = useState<'members' | 'depts' | 'roles'>('members');
  const [members, setMembers] = useState<Member[]>(initialMembers);
  const [depts, setDepts] = useState<DeptRow[]>(initialDepts);
  const [roles, setRoles] = useState<Role[]>(initialRoles);

  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('全部');
  const [filterRole, setFilterRole] = useState('全部');
  const [filterStatus, setFilterStatus] = useState('全部');

  const [inviteOpen, setInviteOpen] = useState(false);
  const [editMemberOpen, setEditMemberOpen] = useState(false);
  const [resetPwdOpen, setResetPwdOpen] = useState(false);
  const [deptModalOpen, setDeptModalOpen] = useState(false);
  const [editDeptOpen, setEditDeptOpen] = useState(false);
  const [deleteDeptOpen, setDeleteDeptOpen] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [editRoleOpen, setEditRoleOpen] = useState(false);

  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [editingDept, setEditingDept] = useState<DeptRow | null>(null);
  const [editingRole, setEditingRole] = useState<Role | null>(null);

  const [invForm, setInvForm] = useState({ email: '', phone: '', name: '', dept: '', role: '普通成员', password: '' });
  const [invErrors, setInvErrors] = useState<string[]>([]);
  const [emForm, setEmForm] = useState({ name: '', email: '', phone: '', dept: '', role: '', status: '启用' });
  const [newPwd, setNewPwd] = useState('');
  const [pwdError, setPwdError] = useState('');
  const [deptForm, setDeptForm] = useState({ name: '', parent: '' });
  const [roleForm, setRoleForm] = useState({ code: '', name: '', desc: '', isAdmin: false, sort: 0 });
  const [roleErrors, setRoleErrors] = useState<string[]>([]);

  const allDeptNames = depts.filter(d => d.level === 1).map(d => d.name);
  const allRoleNames = roles.map(r => r.name);

  const filteredMembers = members.filter(m => {
    if (search && !m.name.includes(search) && !m.email.includes(search) && !m.phone.includes(search)) return false;
    if (filterDept !== '全部' && m.dept !== filterDept) return false;
    if (filterRole !== '全部' && m.role !== filterRole) return false;
    if (filterStatus !== '全部' && m.status !== filterStatus) return false;
    return true;
  });

  const handleInvite = () => {
    const errs: string[] = [];
    if (!invForm.name.trim()) errs.push('显示名为必填项');
    if (!invForm.phone.trim()) errs.push('手机号为必填项');
    if (!invForm.role) errs.push('角色为必填项');
    if (!invForm.password || invForm.password.length < 8) errs.push('初始密码至少 8 位');
    if (errs.length) { setInvErrors(errs); return; }
    const newMember: Member = {
      id: `m_${Date.now()}`, name: invForm.name, email: invForm.email,
      phone: invForm.phone, dept: invForm.dept || '未指定', role: invForm.role, status: '启用', lastLogin: '-',
    };
    setMembers(prev => [...prev, newMember]);
    setInviteOpen(false);
    setInvForm({ email: '', phone: '', name: '', dept: '', role: '普通成员', password: '' });
    setInvErrors([]);
  };

  const openEditMember = (m: Member) => {
    setEditingMember(m);
    setEmForm({ name: m.name, email: m.email, phone: m.phone, dept: m.dept, role: m.role, status: m.status });
    setEditMemberOpen(true);
  };
  const handleSaveMember = () => {
    if (!editingMember) return;
    setMembers(prev => prev.map(m => m.id === editingMember.id ? { ...m, ...emForm } : m));
    setEditMemberOpen(false);
  };

  const openResetPwd = (m: Member) => {
    setEditingMember(m);
    setNewPwd('');
    setPwdError('');
    setResetPwdOpen(true);
  };
  const handleResetPwd = () => {
    if (!newPwd || newPwd.length < 8) { setPwdError('新密码至少 8 位'); return; }
    setResetPwdOpen(false);
  };

  const openNewDept = (parentName = '') => {
    setDeptForm({ name: '', parent: parentName });
    setDeptModalOpen(true);
  };
  const handleCreateDept = () => {
    if (!deptForm.name.trim()) return;
    const level = deptForm.parent ? 2 : 1;
    const newDept: DeptRow = { id: `d_${Date.now()}`, name: deptForm.name, level, parent: deptForm.parent, leader: '未设置', members: 0, children: 0, status: '启用' };
    if (deptForm.parent) {
      setDepts(prev => {
        const parentIdx = prev.findIndex(d => d.name === deptForm.parent);
        const updated = prev.map(d => d.name === deptForm.parent ? { ...d, children: d.children + 1 } : d);
        const insertIdx = parentIdx + 1;
        while (insertIdx < updated.length && updated[insertIdx]?.level === 2) { break; }
        updated.splice(parentIdx + 1 + (prev.filter((d, i) => i > parentIdx && d.parent === deptForm.parent).length), 0, newDept);
        return updated;
      });
    } else {
      setDepts(prev => [...prev, newDept]);
    }
    setDeptModalOpen(false);
  };
  const openEditDept = (d: DeptRow) => {
    setEditingDept(d);
    setDeptForm({ name: d.name, parent: d.parent });
    setEditDeptOpen(true);
  };
  const handleSaveDept = () => {
    if (!editingDept) return;
    setDepts(prev => prev.map(d => d.id === editingDept.id ? { ...d, name: deptForm.name, parent: deptForm.parent } : d));
    setEditDeptOpen(false);
  };
  const openDeleteDept = (d: DeptRow) => { setEditingDept(d); setDeleteDeptOpen(true); };
  const handleDeleteDept = () => {
    if (!editingDept) return;
    setDepts(prev => {
      const filtered = prev.filter(d => d.id !== editingDept.id && d.parent !== editingDept.name);
      return filtered.map(d => d.name === editingDept.parent ? { ...d, children: Math.max(0, d.children - 1) } : d);
    });
    setDeleteDeptOpen(false);
  };

  const openNewRole = () => {
    setRoleForm({ code: '', name: '', desc: '', isAdmin: false, sort: 0 });
    setRoleErrors([]);
    setRoleModalOpen(true);
  };
  const handleCreateRole = () => {
    const errs: string[] = [];
    if (!roleForm.code.trim()) errs.push('编码为必填项');
    if (!roleForm.name.trim()) errs.push('名称为必填项');
    if (roles.some(r => r.code === roleForm.code)) errs.push('编码已存在');
    if (errs.length) { setRoleErrors(errs); return; }
    setRoles(prev => [...prev, { id: `r_${Date.now()}`, ...roleForm, builtIn: false, userCount: 0 }]);
    setRoleModalOpen(false);
  };
  const openEditRole = (r: Role) => {
    setEditingRole(r);
    setRoleForm({ code: r.code, name: r.name, desc: r.desc, isAdmin: r.isAdmin, sort: r.sort });
    setRoleErrors([]);
    setEditRoleOpen(true);
  };
  const handleSaveRole = () => {
    if (!editingRole) return;
    setRoles(prev => prev.map(r => r.id === editingRole.id ? { ...r, name: roleForm.name, desc: roleForm.desc, isAdmin: editingRole.builtIn ? r.isAdmin : roleForm.isAdmin, sort: roleForm.sort } : r));
    setEditRoleOpen(false);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[28px] font-bold text-[#0F172A] leading-9 tracking-tight">用户管理</h2>
        <p className="mt-1 text-sm text-[#64748B] leading-[22px]">管理企业组织部门、成员账号、角色权限与访问范围</p>
      </div>

      <div className="flex items-center gap-1 border-b border-gray-200">
        {([['members', '成员管理'], ['depts', '部门管理'], ['roles', '角色权限']] as const).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`h-10 px-5 text-sm font-semibold border-b-2 transition-colors ${
              tab === k ? 'border-blue-600 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >{label}</button>
        ))}
      </div>

      {/* Members Tab */}
      {tab === 'members' && (
        <div className="space-y-3 animate-[fadeIn_200ms_ease-out]">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="搜索姓名/邮箱/手机"
                  className="h-9 pl-9 pr-3 rounded-lg border border-gray-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-50 focus:border-blue-200 w-52" />
              </div>
              <select value={filterDept} onChange={e => setFilterDept(e.target.value)} className="h-9 rounded-lg border border-gray-200 bg-white px-3 text-xs text-gray-600">
                <option value="全部">部门：全部</option>
                {allDeptNames.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <select value={filterRole} onChange={e => setFilterRole(e.target.value)} className="h-9 rounded-lg border border-gray-200 bg-white px-3 text-xs text-gray-600">
                <option value="全部">角色：全部</option>
                {allRoleNames.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="h-9 rounded-lg border border-gray-200 bg-white px-3 text-xs text-gray-600">
                <option value="全部">状态：全部</option>
                <option value="启用">启用</option>
                <option value="禁用">禁用</option>
              </select>
            </div>
            <button onClick={() => { setInvForm({ email: '', phone: '', name: '', dept: '', role: '普通成员', password: '' }); setInvErrors([]); setInviteOpen(true); }}
              className="h-9 px-4 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20 flex items-center gap-1.5">
              <Plus size={14} />
              邀请用户
            </button>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  {['姓名', '邮箱/手机', '部门', '角色', '状态', '最近登录', '操作'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredMembers.map(m => (
                  <tr key={m.id} className="border-t border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium text-gray-800">{m.name}</td>
                    <td className="px-4 py-3 text-xs text-gray-600">{m.email}<br/><span className="text-gray-400">{m.phone}</span></td>
                    <td className="px-4 py-3 text-xs text-gray-600">{m.dept}</td>
                    <td className="px-4 py-3 text-xs text-gray-600">{m.role}</td>
                    <td className="px-4 py-3"><StatusBadge status={m.status} /></td>
                    <td className="px-4 py-3 text-xs text-gray-500">{m.lastLogin}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEditMember(m)} className="text-xs text-blue-600 hover:underline flex items-center gap-1"><Edit2 size={12} /> 编辑</button>
                        <button onClick={() => openResetPwd(m)} className="text-xs text-blue-600 hover:underline flex items-center gap-1"><RotateCcw size={12} /> 重置密码</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredMembers.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-12 text-center text-xs text-gray-400">暂无成员</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Depts Tab */}
      {tab === 'depts' && (
        <div className="space-y-3 animate-[fadeIn_200ms_ease-out]">
          <div className="flex items-center justify-end">
            <button onClick={() => openNewDept('')}
              className="h-9 px-4 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20 flex items-center gap-1.5">
              <Plus size={14} />
              新建部门
            </button>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">部门名称</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">部门层级</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">上级部门</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">部门负责人</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500">成员数</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500">子部门数</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500">状态</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">操作</th>
                </tr>
              </thead>
              <tbody>
                {depts.map(d => (
                  <tr key={d.id} className={`border-t border-gray-100 hover:bg-gray-50 transition-colors ${d.level === 2 ? 'bg-gray-50/50' : ''}`}>
                    <td className="px-4 py-3 text-sm font-medium text-gray-800">
                      {d.level === 2 ? <span className="text-gray-400 mr-1.5">└</span> : null}
                      {d.name}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">{d.level === 1 ? '一级部门' : '二级部门'}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{d.parent || '-'}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{d.leader}</td>
                    <td className="px-4 py-3 text-xs text-gray-600 text-center">{d.members}</td>
                    <td className="px-4 py-3 text-xs text-gray-600 text-center">{d.children}</td>
                    <td className="px-4 py-3 text-center"><StatusBadge status={d.status} /></td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button onClick={() => openNewDept(d.name)} className="text-xs text-blue-600 hover:underline whitespace-nowrap">添加子部门</button>
                        <button onClick={() => openEditDept(d)} className="text-xs text-blue-600 hover:underline">编辑</button>
                        <button onClick={() => openDeleteDept(d)} className="text-xs text-red-500 hover:underline">删除</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {depts.length === 0 && (
                  <tr><td colSpan={8} className="px-4 py-12 text-center text-xs text-gray-400">暂无部门</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Roles Tab */}
      {tab === 'roles' && (
        <div className="space-y-3 animate-[fadeIn_200ms_ease-out]">
          <div className="flex items-center justify-end">
            <button onClick={openNewRole}
              className="h-9 px-4 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20 flex items-center gap-1.5">
              <Plus size={14} />
              新建角色
            </button>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  {['编码', '名称', '描述', '管理权限', '系统内置', '用户数', '操作'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {roles.map(r => (
                  <tr key={r.id} className="border-t border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-xs font-mono text-gray-700">{r.code}</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-800">{r.name}</td>
                    <td className="px-4 py-3 text-xs text-gray-500 max-w-[200px] truncate">{r.desc}</td>
                    <td className="px-4 py-3">
                      {r.isAdmin
                        ? <span className="inline-flex items-center h-6 px-2.5 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-700 border border-orange-200/60">是</span>
                        : <span className="inline-flex items-center h-6 px-2.5 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-500 border border-gray-200">否</span>}
                    </td>
                    <td className="px-4 py-3">
                      {r.builtIn && <span className="inline-flex items-center h-6 px-2.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-600 border border-blue-200/60">内置</span>}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">{r.userCount}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => openEditRole(r)} className="text-xs text-blue-600 hover:underline flex items-center gap-1"><Edit2 size={12} /> 编辑</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Invite User Modal */}
      <ModalWrapper open={inviteOpen} onClose={() => setInviteOpen(false)} title="邀请用户" footer={
        <>
          <button onClick={() => setInviteOpen(false)} className="h-9 px-4 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">取消</button>
          <button onClick={handleInvite} className="h-9 px-4 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors">确定</button>
        </>
      }>
        <div className="space-y-4">
          {invErrors.length > 0 && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-100">
              {invErrors.map((e, i) => <div key={i} className="text-xs text-red-600">{e}</div>)}
            </div>
          )}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">手机号 <span className="text-red-500">*</span></label>
            <input value={invForm.phone} onChange={e => setInvForm({ ...invForm, phone: e.target.value })} placeholder="请输入用户手机号" className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50 focus:border-blue-200" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">邮箱</label>
            <input value={invForm.email} onChange={e => setInvForm({ ...invForm, email: e.target.value })} placeholder="请输入用户邮箱" className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50 focus:border-blue-200" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">显示名 <span className="text-red-500">*</span></label>
            <input value={invForm.name} onChange={e => setInvForm({ ...invForm, name: e.target.value })} placeholder="请输入用户显示名称" className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50 focus:border-blue-200" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">部门</label>
            <select value={invForm.dept} onChange={e => setInvForm({ ...invForm, dept: e.target.value })} className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50">
              <option value="">不指定</option>
              {allDeptNames.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">角色 <span className="text-red-500">*</span></label>
            <select value={invForm.role} onChange={e => setInvForm({ ...invForm, role: e.target.value })} className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50">
              {allRoleNames.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">初始密码 <span className="text-red-500">*</span></label>
            <input type="password" value={invForm.password} onChange={e => setInvForm({ ...invForm, password: e.target.value })} placeholder="至少 8 位" className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50 focus:border-blue-200" />
          </div>
        </div>
      </ModalWrapper>

      {/* Edit Member Modal */}
      <ModalWrapper open={editMemberOpen} onClose={() => setEditMemberOpen(false)} title="编辑用户" footer={
        <>
          <button onClick={() => setEditMemberOpen(false)} className="h-9 px-4 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">取消</button>
          <button onClick={handleSaveMember} className="h-9 px-4 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors">保存</button>
        </>
      }>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">显示名</label>
            <input value={emForm.name} onChange={e => setEmForm({ ...emForm, name: e.target.value })} className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">邮箱</label>
            <input value={emForm.email} onChange={e => setEmForm({ ...emForm, email: e.target.value })} className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">手机号</label>
            <input value={emForm.phone} onChange={e => setEmForm({ ...emForm, phone: e.target.value })} className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">部门</label>
            <select value={emForm.dept} onChange={e => setEmForm({ ...emForm, dept: e.target.value })} className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50">
              <option value="">不指定</option>
              {allDeptNames.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">角色</label>
            <select value={emForm.role} onChange={e => setEmForm({ ...emForm, role: e.target.value })} className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50">
              {allRoleNames.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">状态</label>
            <div className="flex gap-4">
              {['启用', '禁用'].map(s => (
                <label key={s} className="flex items-center gap-1.5 text-xs text-gray-700 cursor-pointer">
                  <input type="radio" checked={emForm.status === s} onChange={() => setEmForm({ ...emForm, status: s })} className="accent-blue-600" /> {s}
                </label>
              ))}
            </div>
          </div>
        </div>
      </ModalWrapper>

      {/* Reset Password Modal */}
      <ModalWrapper open={resetPwdOpen} onClose={() => setResetPwdOpen(false)} title="重置密码" footer={
        <>
          <button onClick={() => setResetPwdOpen(false)} className="h-9 px-4 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">取消</button>
          <button onClick={handleResetPwd} className="h-9 px-4 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors">确认重置</button>
        </>
      }>
        <div className="space-y-4">
          <p className="text-sm text-gray-600">确定要为该用户重置登录密码吗？重置后需将新密码发送给用户。</p>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">新密码 <span className="text-red-500">*</span></label>
            <input type="password" value={newPwd} onChange={e => { setNewPwd(e.target.value); setPwdError(''); }} placeholder="至少 8 位" className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50 focus:border-blue-200" />
            {pwdError && <div className="text-xs text-red-500 mt-1">{pwdError}</div>}
          </div>
        </div>
      </ModalWrapper>

      {/* New Dept Modal */}
      <ModalWrapper open={deptModalOpen} onClose={() => setDeptModalOpen(false)} title="新建部门" footer={
        <>
          <button onClick={() => setDeptModalOpen(false)} className="h-9 px-4 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">取消</button>
          <button onClick={handleCreateDept} className="h-9 px-4 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors">确定</button>
        </>
      }>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">部门名称</label>
            <input value={deptForm.name} onChange={e => setDeptForm({ ...deptForm, name: e.target.value })} placeholder="输入部门名称" className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50 focus:border-blue-200" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">上级部门（可选）</label>
            <select value={deptForm.parent} onChange={e => setDeptForm({ ...deptForm, parent: e.target.value })} className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50">
              <option value="">无（顶级部门）</option>
              {allDeptNames.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>
      </ModalWrapper>

      {/* Edit Dept Modal */}
      <ModalWrapper open={editDeptOpen} onClose={() => setEditDeptOpen(false)} title="编辑部门" footer={
        <>
          <button onClick={() => setEditDeptOpen(false)} className="h-9 px-4 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">取消</button>
          <button onClick={handleSaveDept} className="h-9 px-4 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors">保存</button>
        </>
      }>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">部门名称</label>
            <input value={deptForm.name} onChange={e => setDeptForm({ ...deptForm, name: e.target.value })} className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50 focus:border-blue-200" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">上级部门（可选）</label>
            <select value={deptForm.parent} onChange={e => setDeptForm({ ...deptForm, parent: e.target.value })} className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50">
              <option value="">无（顶级部门）</option>
              {allDeptNames.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>
      </ModalWrapper>

      {/* Delete Dept Modal */}
      <ModalWrapper open={deleteDeptOpen} onClose={() => setDeleteDeptOpen(false)} title="删除部门" footer={
        <>
          <button onClick={() => setDeleteDeptOpen(false)} className="h-9 px-4 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">取消</button>
          <button onClick={handleDeleteDept} className="h-9 px-4 rounded-lg border border-red-200 bg-white text-red-600 text-xs font-semibold hover:bg-red-50 transition-colors">确认删除</button>
        </>
      }>
        <p className="text-sm text-gray-600">删除后该部门将不可恢复。若部门下存在子部门或成员，请先调整后再删除。</p>
      </ModalWrapper>

      {/* New Role Modal */}
      <ModalWrapper open={roleModalOpen} onClose={() => setRoleModalOpen(false)} title="新建角色" footer={
        <>
          <button onClick={() => setRoleModalOpen(false)} className="h-9 px-4 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">取消</button>
          <button onClick={handleCreateRole} className="h-9 px-4 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors">确定</button>
        </>
      }>
        <div className="space-y-4">
          {roleErrors.length > 0 && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-100">
              {roleErrors.map((e, i) => <div key={i} className="text-xs text-red-600">{e}</div>)}
            </div>
          )}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">编码 <span className="text-red-500">*</span></label>
            <input value={roleForm.code} onChange={e => setRoleForm({ ...roleForm, code: e.target.value })} placeholder="如 editor、viewer" className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50 focus:border-blue-200" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">名称 <span className="text-red-500">*</span></label>
            <input value={roleForm.name} onChange={e => setRoleForm({ ...roleForm, name: e.target.value })} placeholder="角色显示名称" className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50 focus:border-blue-200" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">描述</label>
            <input value={roleForm.desc} onChange={e => setRoleForm({ ...roleForm, desc: e.target.value })} placeholder="角色用途说明" className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50 focus:border-blue-200" />
          </div>
          <div>
            <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
              <input type="checkbox" checked={roleForm.isAdmin} onChange={e => setRoleForm({ ...roleForm, isAdmin: e.target.checked })} className="accent-blue-600" />
              允许进入管理后台
            </label>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">排序</label>
            <input type="number" value={roleForm.sort} onChange={e => setRoleForm({ ...roleForm, sort: Number(e.target.value) || 0 })} className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50" />
          </div>
        </div>
      </ModalWrapper>

      {/* Edit Role Modal */}
      <ModalWrapper open={editRoleOpen} onClose={() => setEditRoleOpen(false)} title="编辑角色" footer={
        <>
          <button onClick={() => setEditRoleOpen(false)} className="h-9 px-4 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">取消</button>
          <button onClick={handleSaveRole} className="h-9 px-4 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors">保存</button>
        </>
      }>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">编码</label>
            <input value={roleForm.code} disabled className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs bg-gray-50 text-gray-400 cursor-not-allowed" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">名称</label>
            <input value={roleForm.name} onChange={e => setRoleForm({ ...roleForm, name: e.target.value })} className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50 focus:border-blue-200" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">描述</label>
            <input value={roleForm.desc} onChange={e => setRoleForm({ ...roleForm, desc: e.target.value })} className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50 focus:border-blue-200" />
          </div>
          <div>
            {editingRole?.builtIn ? (
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <input type="checkbox" checked={roleForm.isAdmin} disabled className="accent-blue-600 opacity-50" />
                允许进入管理后台
                <span className="text-[11px] text-amber-600 bg-amber-50 px-2 py-0.5 rounded">系统内置角色权限不可修改</span>
              </div>
            ) : (
              <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                <input type="checkbox" checked={roleForm.isAdmin} onChange={e => setRoleForm({ ...roleForm, isAdmin: e.target.checked })} className="accent-blue-600" />
                允许进入管理后台
              </label>
            )}
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">排序</label>
            <input type="number" value={roleForm.sort} onChange={e => setRoleForm({ ...roleForm, sort: Number(e.target.value) || 0 })} className="w-full h-9 rounded-lg border border-gray-200 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50" />
          </div>
        </div>
      </ModalWrapper>
    </div>
  );
}
