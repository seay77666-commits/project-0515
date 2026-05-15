import React from 'react';
import { Share2, Monitor, LayoutGrid, BarChart3, Folder, Shield, Gauge, CreditCard, LayoutDashboard, Image, MessageSquare, GitBranch, Key, FileText, Users } from 'lucide-react';


const iconMap: Record<string, React.ReactNode> = {
  'monitor': <Monitor size={18} />,
  'layout-grid': <LayoutGrid size={18} />,
  'bar-chart-3': <BarChart3 size={18} />,
  'folder': <Folder size={18} />,
  'shield': <Shield size={18} />,
  'gauge': <Gauge size={18} />,
  'credit-card': <CreditCard size={18} />,
  'layout-dashboard': <LayoutDashboard size={18} />,
  'image': <Image size={18} />,
  'message-square': <MessageSquare size={18} />,
  'git-branch': <GitBranch size={18} />,
  'key': <Key size={18} />,
  'file-text': <FileText size={18} />,
  'users': <Users size={18} />,
};

interface MenuItem {
  type: 'item' | 'admin' | 'group';
  key?: string;
  icon?: string;
  action?: string;
  admin?: string;
  title?: string;
  items?: MenuItem[];
}

interface SidebarProps {
  menu: MenuItem[];
  activePage: string;
  consoleView: string;
  onViewChange: (v: string) => void;
  onNavClick: (key: string, action: string, admin?: string) => void;
  onDocsClick: () => void;
}

export default function Sidebar({ menu, activePage, consoleView, onViewChange, onNavClick, onDocsClick }: SidebarProps) {
  const renderItem = (item: MenuItem) => {
    const isActive = activePage === item.key;
    const action = item.type === 'admin' ? 'admin' : (item.action || 'noop');

    return (
      <button
        key={item.key}
        onClick={() => onNavClick(item.key!, action, item.admin)}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 border ${
          isActive
            ? 'bg-blue-50/80 border-blue-100 text-blue-700 shadow-sm shadow-blue-100/50'
            : 'border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900'
        }`}
      >
        <span className={`flex-shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`}>
          {iconMap[item.icon || ''] || <Monitor size={18} />}
        </span>
        <span className="truncate sidebar-text">{item.key}</span>
      </button>
    );
  };

  return (
    <aside className="h-full bg-white/80 backdrop-blur-sm border-r border-slate-100 flex flex-col w-[260px] min-w-[260px]">
      <div className="pl-6 pt-6 pb-6">
        <img
          src="/framefly_logo_transparent_cropped.png"
          alt="Framefly"
          className="block object-contain"
          style={{ width: 120, height: 'auto' }}
        />
      </div>

      <div className="px-4 pb-2 pt-1">
        <select
          value={consoleView}
          onChange={e => onViewChange(e.target.value)}
          className="w-full h-9 rounded-xl border border-slate-200 bg-slate-50/80 text-slate-700 px-3 text-[13px] font-medium focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-200 transition-all cursor-pointer appearance-none"
          style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center' }}
        >
          <option value="workspace">AI Workspace</option>
          <option value="api">Model API</option>
        </select>
      </div>

      <nav className="flex-1 overflow-auto px-3 py-2 space-y-1">
        {menu.map((item, i) => {
          if (item.type === 'group') {
            return (
              <div key={item.title || i} className="mt-5 first:mt-0">
                <div className="px-3 pb-2 pt-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  {item.title}
                </div>
                <div className="ml-0 space-y-0.5">
                  {item.items?.map(sub => renderItem(sub))}
                </div>
              </div>
            );
          }
          return renderItem(item);
        })}
      </nav>

      <div className="p-3 mt-auto">
        <button
          onClick={onDocsClick}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 text-[13px] font-medium hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 transition-all"
        >
          <Share2 size={18} className="text-blue-500" />
          <span className="sidebar-text">分销计划</span>
        </button>
      </div>
    </aside>
  );
}
