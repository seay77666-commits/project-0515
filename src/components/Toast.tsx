import { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

export interface ToastItem {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  desc?: string;
  duration?: number;
}

interface ToastProps {
  items: ToastItem[];
  onDismiss: (id: string) => void;
}

const iconMap = {
  success: CheckCircle2,
  warning: AlertTriangle,
  error: XCircle,
  info: Info,
};

const colorMap = {
  success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
  warning: 'bg-amber-50 border-amber-200 text-amber-800',
  error: 'bg-red-50 border-red-200 text-red-800',
  info: 'bg-blue-50 border-blue-200 text-blue-800',
};

const iconColorMap = {
  success: 'text-emerald-500',
  warning: 'text-amber-500',
  error: 'text-red-500',
  info: 'text-blue-500',
};

function ToastEntry({ item, onDismiss }: { item: ToastItem; onDismiss: (id: string) => void }) {
  const [exiting, setExiting] = useState(false);
  const Icon = iconMap[item.type];
  const dur = item.duration ?? 3000;

  useEffect(() => {
    if (dur <= 0) return;
    const t1 = setTimeout(() => setExiting(true), dur - 300);
    const t2 = setTimeout(() => onDismiss(item.id), dur);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [dur, item.id, onDismiss]);

  return (
    <div className={`flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg shadow-slate-900/5 min-w-[320px] max-w-[420px] ${colorMap[item.type]} ${exiting ? 'toast-exit' : 'toast-enter'}`}>
      <Icon size={18} className={`flex-shrink-0 mt-0.5 ${iconColorMap[item.type]}`} />
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold">{item.title}</div>
        {item.desc && <div className="text-xs mt-0.5 opacity-80">{item.desc}</div>}
      </div>
      <button onClick={() => onDismiss(item.id)} className="flex-shrink-0 mt-0.5 opacity-50 hover:opacity-100 transition-opacity">
        <X size={14} />
      </button>
    </div>
  );
}

export default function Toast({ items, onDismiss }: ToastProps) {
  if (!items.length) return null;

  return (
    <div className="fixed top-5 right-5 z-[100] flex flex-col gap-2.5">
      {items.map(item => (
        <ToastEntry key={item.id} item={item} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
