import React, { useState, useRef, useEffect, useCallback } from 'react';
import { User, Lock, LogOut, ChevronDown, Camera, X, Upload, Eye, EyeOff, Check, AlertCircle, ZoomIn, ZoomOut, History, Search, Pin, Trash2, CreditCard as Edit3 } from 'lucide-react';
import { historyItems } from '../store/appState';

interface TopbarProps {
  view: string;
  showTabs: boolean;
  activeTab: 'home' | 'assets';
  onTabHome: () => void;
  onTabAssets: () => void;
  rightSlot?: React.ReactNode;
  onNavigateAdmin?: (page: string) => void;
  onSelectHistory?: (id: string) => void;
  onNewChat?: () => void;
  activeId?: string;
}

function MiniToast({ message, type, onDone }: { message: string; type: 'success' | 'error'; onDone: () => void }) {
  useEffect(() => { const t = setTimeout(onDone, 3000); return () => clearTimeout(t); }, [onDone]);
  return (
    <div className="fixed top-5 right-5 z-[200] animate-[fadeIn_200ms_ease-out]">
      <div className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-lg min-w-[260px] ${
        type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
      }`}>
        {type === 'success' ? <Check size={16} className="text-emerald-500" /> : <AlertCircle size={16} className="text-red-500" />}
        <span className="text-sm font-medium">{message}</span>
      </div>
    </div>
  );
}

export default function Topbar({ view, showTabs, activeTab, onTabHome, onTabAssets, rightSlot, onSelectHistory, onNewChat, activeId }: TopbarProps) {
  const hideMainTabs = view === 'adminHome' || view === 'pgAssets' || view === 'pgAssetDetail';
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [historySearch, setHistorySearch] = useState('');
  const [historyTab, setHistoryTab] = useState<'全部' | '图文' | '视频'>('全部');
  const [hoveredHistory, setHoveredHistory] = useState<string | null>(null);

  const filteredHistory = historyItems.filter(h => {
    if (historySearch && !h.text.includes(historySearch)) return false;
    if (historyTab === '图文' && h.type !== '图文') return false;
    if (historyTab === '视频' && h.type !== '视频') return false;
    return true;
  });

  // Avatar modal
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarZoom, setAvatarZoom] = useState(1);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Password modal
  const [pwdModalOpen, setPwdModalOpen] = useState(false);
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdErrors, setPwdErrors] = useState<string[]>([]);

  // Toast
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    return () => document.removeEventListener('mousedown', handleMouseDown);
  }, []);

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  // Avatar handlers
  const openAvatarModal = () => {
    setDropdownOpen(false);
    setAvatarFile(null);
    setAvatarPreview(null);
    setAvatarZoom(1);
    setAvatarUploading(false);
    setAvatarModalOpen(true);
  };

  const handleFileSelect = (file: File) => {
    if (!file.type.match(/^image\/(png|jpe?g|webp)$/)) {
      showToast('请上传 PNG、JPG 或 WebP 格式的图片', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('图片大小不能超过 5MB', 'error');
      return;
    }
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setAvatarPreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const handleAvatarSave = () => {
    if (!avatarFile) return;
    setAvatarUploading(true);
    setTimeout(() => {
      setAvatarUploading(false);
      setAvatarModalOpen(false);
      showToast('头像更新成功', 'success');
    }, 1500);
  };

  // Password handlers
  const openPwdModal = () => {
    setDropdownOpen(false);
    setCurrentPwd('');
    setNewPwd('');
    setConfirmPwd('');
    setPwdErrors([]);
    setPwdSaving(false);
    setPwdModalOpen(true);
  };

  const pwdRules = [
    { label: '至少 8 位', ok: newPwd.length >= 8 },
    { label: '包含数字', ok: /\d/.test(newPwd) },
    { label: '包含字母', ok: /[a-zA-Z]/.test(newPwd) },
    { label: '推荐特殊字符', ok: /[^a-zA-Z0-9]/.test(newPwd) },
  ];

  const passedRules = pwdRules.filter(r => r.ok).length;
  const pwdStrength = passedRules <= 1 ? 'weak' : passedRules <= 3 ? 'medium' : 'strong';
  const pwdStrengthLabel = { weak: '弱', medium: '中', strong: '强' }[pwdStrength];
  const pwdStrengthColor = { weak: 'bg-red-400', medium: 'bg-amber-400', strong: 'bg-emerald-400' }[pwdStrength];
  const pwdStrengthWidth = { weak: '33%', medium: '66%', strong: '100%' }[pwdStrength];

  const pwdMismatch = confirmPwd.length > 0 && confirmPwd !== newPwd;
  const canSubmitPwd = currentPwd.length > 0 && newPwd.length >= 8 && confirmPwd === newPwd && !pwdSaving;

  const handlePwdSave = () => {
    const errs: string[] = [];
    if (!currentPwd) errs.push('请输入当前密码');
    if (newPwd.length < 8) errs.push('新密码至少 8 位');
    if (confirmPwd !== newPwd) errs.push('两次密码不一致');
    if (errs.length) { setPwdErrors(errs); return; }
    setPwdErrors([]);
    setPwdSaving(true);
    setTimeout(() => {
      setPwdSaving(false);
      setPwdModalOpen(false);
      showToast('密码修改成功，建议重新登录以确保安全', 'success');
    }, 1200);
  };

  const handleKeyDetect = (e: React.KeyboardEvent) => {
    setCapsLock(e.getModifierState('CapsLock'));
  };

  return (
    <>
      <header className="h-14 border-b border-slate-100 flex items-center justify-between px-5 bg-white/90 backdrop-blur-sm sticky top-0 z-20">
        <div className="flex items-center gap-3 min-w-0">
        </div>

        <div className="flex items-center gap-3">
          {showTabs && !hideMainTabs && (
            <div className="flex items-center gap-1.5 mr-2">
              {(['home', 'assets'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={tab === 'home' ? onTabHome : onTabAssets}
                  className={`h-8 px-3.5 rounded-lg text-xs font-semibold transition-all duration-150 border ${
                    activeTab === tab
                      ? 'bg-blue-50 border-blue-100 text-blue-700'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {tab === 'home' ? '首页' : '成果中心'}
                </button>
              ))}
            </div>
          )}

          {rightSlot}

          {/* History button */}
          {showTabs && !hideMainTabs && (
            <button
              onClick={() => setHistoryOpen(true)}
              className="h-8 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center gap-1.5"
            >
              <History size={14} className="text-slate-400" />
              历史
            </button>
          )}

          {/* User dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200/80 bg-white text-xs text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all duration-150 cursor-pointer"
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center flex-shrink-0">
                <User size={13} className="text-white" />
              </div>
              <span className="font-medium">管理员</span>
              <ChevronDown size={13} className={`text-slate-400 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 top-full mt-2 w-[176px] bg-white rounded-[14px] shadow-[0_8px_30px_rgba(0,0,0,0.08),0_1px_3px_rgba(0,0,0,0.06)] border border-slate-200/60 z-50 overflow-hidden py-1.5 animate-[fadeIn_180ms_ease-out]">
                <button
                  onClick={openAvatarModal}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-slate-700 hover:bg-blue-50/70 transition-colors duration-150"
                >
                  <Camera size={15} className="text-slate-400" />
                  更换头像
                </button>
                <button
                  onClick={openPwdModal}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-slate-700 hover:bg-blue-50/70 transition-colors duration-150"
                >
                  <Lock size={15} className="text-slate-400" />
                  修改密码
                </button>
                <div className="border-t border-slate-100 my-1.5 mx-3" />
                <button className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-red-500 hover:bg-red-50/60 transition-colors duration-150">
                  <LogOut size={15} className="text-red-400" />
                  登出
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* History Drawer */}
      {historyOpen && (
        <div className="fixed inset-0 z-50" onClick={() => setHistoryOpen(false)}>
          <div className="absolute inset-0 bg-black/10" />
          <aside
            className="absolute right-0 top-0 bottom-0 w-[360px] max-w-[400px] bg-white border-l border-slate-200/80 shadow-[-8px_0_30px_rgba(0,0,0,0.06)] flex flex-col animate-[slideInRight_220ms_ease-out]"
            onClick={e => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
              <span className="text-sm font-bold text-slate-900">历史记录</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { onNewChat?.(); setHistoryOpen(false); }}
                  className="h-7 px-3 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  新对话
                </button>
                <button onClick={() => setHistoryOpen(false)} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
                  <X size={16} />
                </button>
              </div>
            </div>
            <div className="px-4 pt-3 pb-2 flex-shrink-0 space-y-2.5">
              <div className="relative">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={historySearch}
                  onChange={e => setHistorySearch(e.target.value)}
                  placeholder="搜索历史对话"
                  className="w-full h-8 pl-8 pr-3 rounded-lg border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-50 focus:border-blue-200"
                />
              </div>
              <div className="flex items-center gap-1">
                {(['全部', '图文', '视频'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setHistoryTab(t)}
                    className={`h-7 px-3 rounded-md text-[11px] font-medium transition-all ${
                      historyTab === t
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div className="p-3 space-y-1 flex-1 overflow-auto">
              {filteredHistory.map(h => (
                <div
                  key={h.id}
                  className={`relative w-full text-left p-3 rounded-xl border transition-all cursor-pointer group ${
                    activeId === h.id
                      ? 'bg-blue-50/60 border-blue-100'
                      : 'border-transparent hover:bg-blue-50/30 hover:border-slate-200'
                  }`}
                  onClick={() => { onSelectHistory?.(h.id); setHistoryOpen(false); }}
                  onMouseEnter={() => setHoveredHistory(h.id)}
                  onMouseLeave={() => setHoveredHistory(null)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="text-sm text-gray-700 truncate">{h.text}</div>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="inline-flex items-center h-4 px-1.5 rounded bg-slate-100 text-[10px] text-slate-500">{h.type || '图文'}</span>
                        <span className="text-[10px] text-slate-400">
                          {Math.round((Date.now() - h.ts) / 60000)}分钟前
                        </span>
                      </div>
                      {h.summary && <div className="text-[11px] text-slate-400 mt-1 truncate">{h.summary}</div>}
                    </div>
                    {hoveredHistory === h.id && (
                      <div className="flex items-center gap-0.5 flex-shrink-0">
                        <button className="w-6 h-6 rounded flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors" onClick={e => e.stopPropagation()}>
                          <Pin size={12} />
                        </button>
                        <button className="w-6 h-6 rounded flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors" onClick={e => e.stopPropagation()}>
                          <Edit3 size={12} />
                        </button>
                        <button className="w-6 h-6 rounded flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors" onClick={e => e.stopPropagation()}>
                          <Trash2 size={12} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {filteredHistory.length === 0 && (
                <div className="text-center text-xs text-slate-400 py-8">暂无历史记录</div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Avatar Modal */}
      {avatarModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={() => setAvatarModalOpen(false)}>
          <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]" />
          <div
            className="relative w-full max-w-[400px] bg-white rounded-[20px] shadow-[0_24px_60px_rgba(0,0,0,0.12),0_2px_8px_rgba(0,0,0,0.05)] border border-slate-200/50 animate-[fadeIn_200ms_ease-out]"
            onClick={e => e.stopPropagation()}
          >
            {/* Upload progress bar */}
            {avatarUploading && (
              <div className="absolute top-0 left-0 right-0 h-1 rounded-t-[20px] overflow-hidden">
                <div className="h-full bg-blue-500 animate-[progressBar_1.5s_ease-in-out]" />
              </div>
            )}

            <div className="flex items-center justify-between px-6 pt-5 pb-0">
              <h3 className="text-[15px] font-bold text-gray-900">更换头像</h3>
              <button onClick={() => setAvatarModalOpen(false)} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
                <X size={16} />
              </button>
            </div>

            <div className="px-6 py-5">
              {/* Current avatar preview */}
              {!avatarPreview && (
                <div className="flex flex-col items-center">
                  <div className="relative group cursor-pointer mb-4" onClick={() => fileInputRef.current?.click()}>
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center overflow-hidden">
                      <User size={36} className="text-white" />
                    </div>
                    <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <Camera size={20} className="text-white" />
                    </div>
                  </div>

                  {/* Drop zone */}
                  <div
                    onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`w-full border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 ${
                      dragOver ? 'border-blue-400 bg-blue-50/50' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                    }`}
                  >
                    <Upload size={20} className="mx-auto text-slate-400 mb-2" />
                    <div className="text-xs text-slate-600 font-medium">点击或拖拽图片到这里</div>
                    <div className="text-[11px] text-slate-400 mt-1">支持 PNG、JPG、WebP，最大 5MB</div>
                  </div>
                </div>
              )}

              {/* Crop preview */}
              {avatarPreview && (
                <div className="flex flex-col items-center">
                  <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-slate-100 mb-4">
                    <img
                      src={avatarPreview}
                      alt="预览"
                      className="w-full h-full object-cover"
                      style={{ transform: `scale(${avatarZoom})` }}
                    />
                  </div>

                  {/* Zoom controls */}
                  <div className="flex items-center gap-3 mb-3">
                    <button
                      onClick={() => setAvatarZoom(z => Math.max(1, z - 0.1))}
                      className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors"
                    >
                      <ZoomOut size={14} />
                    </button>
                    <div className="w-24 h-1.5 rounded-full bg-slate-100 relative">
                      <div className="absolute inset-y-0 left-0 rounded-full bg-blue-400" style={{ width: `${((avatarZoom - 1) / 1) * 100}%` }} />
                    </div>
                    <button
                      onClick={() => setAvatarZoom(z => Math.min(2, z + 0.1))}
                      className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors"
                    >
                      <ZoomIn size={14} />
                    </button>
                  </div>

                  <button
                    onClick={() => { setAvatarPreview(null); setAvatarFile(null); setAvatarZoom(1); }}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    重新选择
                  </button>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={e => { const f = e.target.files?.[0]; if (f) handleFileSelect(f); e.target.value = ''; }}
              />
            </div>

            <div className="flex items-center justify-end gap-3 px-6 pb-5">
              <button
                onClick={() => setAvatarModalOpen(false)}
                className="h-9 px-4 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleAvatarSave}
                disabled={!avatarFile || avatarUploading}
                className="h-9 px-5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
              >
                {avatarUploading && <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                {avatarUploading ? '上传中...' : '保存头像'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Password Modal */}
      {pwdModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={() => setPwdModalOpen(false)}>
          <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]" />
          <div
            className="relative w-full max-w-[440px] bg-white rounded-[20px] shadow-[0_24px_60px_rgba(0,0,0,0.12),0_2px_8px_rgba(0,0,0,0.05)] border border-slate-200/50 animate-[fadeIn_200ms_ease-out]"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 pt-5 pb-0">
              <div>
                <h3 className="text-[15px] font-bold text-gray-900">修改密码</h3>
                <p className="text-[11px] text-gray-400 mt-0.5">修改后建议重新登录以确保安全</p>
              </div>
              <button onClick={() => setPwdModalOpen(false)} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
                <X size={16} />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4" onKeyDown={handleKeyDetect}>
              {pwdErrors.length > 0 && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-100">
                  {pwdErrors.map((e, i) => <div key={i} className="text-xs text-red-600">{e}</div>)}
                </div>
              )}

              {capsLock && (
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-100">
                  <AlertCircle size={14} className="text-amber-500" />
                  <span className="text-xs text-amber-700">Caps Lock 已开启</span>
                </div>
              )}

              {/* Current password */}
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1.5 block">当前密码</label>
                <div className="relative">
                  <input
                    type={showCurrentPwd ? 'text' : 'password'}
                    value={currentPwd}
                    onChange={e => setCurrentPwd(e.target.value)}
                    onKeyDown={handleKeyDetect}
                    placeholder="输入当前登录密码"
                    className="w-full h-10 rounded-lg border border-gray-200 px-3 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPwd(!showCurrentPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showCurrentPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* New password */}
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1.5 block">新密码</label>
                <div className="relative">
                  <input
                    type={showNewPwd ? 'text' : 'password'}
                    value={newPwd}
                    onChange={e => setNewPwd(e.target.value)}
                    onKeyDown={handleKeyDetect}
                    placeholder="输入新密码"
                    className="w-full h-10 rounded-lg border border-gray-200 px-3 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPwd(!showNewPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showNewPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>

                {/* Strength meter */}
                {newPwd.length > 0 && (
                  <div className="mt-2.5">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] text-gray-400">密码强度</span>
                      <span className={`text-[11px] font-semibold ${
                        pwdStrength === 'weak' ? 'text-red-500' : pwdStrength === 'medium' ? 'text-amber-500' : 'text-emerald-500'
                      }`}>{pwdStrengthLabel}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden">
                      <div className={`h-full rounded-full ${pwdStrengthColor} transition-all duration-300`} style={{ width: pwdStrengthWidth }} />
                    </div>
                    <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5">
                      {pwdRules.map((rule, i) => (
                        <div key={i} className="flex items-center gap-1.5">
                          <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${rule.ok ? 'bg-emerald-100' : 'bg-gray-100'}`}>
                            <Check size={9} className={rule.ok ? 'text-emerald-600' : 'text-gray-300'} />
                          </div>
                          <span className={`text-[11px] ${rule.ok ? 'text-emerald-600' : 'text-gray-400'}`}>{rule.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm password */}
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1.5 block">确认新密码</label>
                <div className="relative">
                  <input
                    type={showConfirmPwd ? 'text' : 'password'}
                    value={confirmPwd}
                    onChange={e => setConfirmPwd(e.target.value)}
                    onKeyDown={handleKeyDetect}
                    placeholder="再次输入新密码"
                    className={`w-full h-10 rounded-lg border px-3 pr-10 text-sm focus:outline-none focus:ring-2 transition-all ${
                      pwdMismatch
                        ? 'border-red-300 focus:ring-red-100 focus:border-red-400'
                        : 'border-gray-200 focus:ring-blue-100 focus:border-blue-300'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPwd(!showConfirmPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showConfirmPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {pwdMismatch && (
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <AlertCircle size={12} className="text-red-400" />
                    <span className="text-[11px] text-red-500">两次密码输入不一致</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 pb-5">
              <button
                onClick={() => setPwdModalOpen(false)}
                className="h-9 px-4 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handlePwdSave}
                disabled={!canSubmitPwd}
                className="h-9 px-5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
              >
                {pwdSaving && <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                {pwdSaving ? '保存中...' : '保存修改'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && <MiniToast message={toast.message} type={toast.type} onDone={() => setToast(null)} />}
    </>
  );
}
