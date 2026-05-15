import { useState, useEffect, useRef } from 'react';
import { CreditCard, FileText, Info, X } from 'lucide-react';
import { Invoice, ResourcePack, OrderRecord, money } from '../store/appState';
import OrderConfirmModal, { type OrderSubmitData } from '../components/PaymentFlow';

interface AdminPaymentProps {
  ppOrders: { id: string; t: string; amt: number; status: string }[];
  ppInvoices: Invoice[];
  resourcePacks: ResourcePack[];
  orderRecords: OrderRecord[];
  orderFilters: { time: string; type: string; status: string };
  planName: string;
  planExpiry: string;
  planPoints: string;
  seatTotal: number;
  seatUsed: number;
  highlightOrderId: string | null;
  autoOpenOrderId: string | null;
  onClearAutoOpen: () => void;
  onOrderFilterChange: (key: string, value: string) => void;
  onApplyInvoice: () => void;
  onViewInvoice: (inv: Invoice) => void;
  onSubmitOrder: (data: OrderSubmitData) => void;
  onContinuePay: (order: OrderRecord) => void;
  onCancelOrder: (orderId: string) => void;
  onViewOrder: (order: OrderRecord) => void;
}

function OrderStatusBadge({ status }: { status: string }) {
  if (status === '支付成功') return <span className="inline-flex items-center h-6 px-2.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60 whitespace-nowrap">支付成功</span>;
  if (status === '待支付') return <span className="inline-flex items-center h-6 px-2.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200/60 whitespace-nowrap">待支付</span>;
  if (status === '支付处理中') return <span className="inline-flex items-center h-6 px-2.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/60 whitespace-nowrap">支付处理中</span>;
  if (status === '支付失败') return <span className="inline-flex items-center h-6 px-2.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-600 border border-red-200/60 whitespace-nowrap">支付失败</span>;
  if (status === '已取消') return <span className="inline-flex items-center h-6 px-2.5 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-500 border border-gray-200 whitespace-nowrap">已取消</span>;
  if (status === '已开票') return <span className="inline-flex items-center h-6 px-2.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60 whitespace-nowrap">已开票</span>;
  return <span className="inline-flex items-center h-6 px-2.5 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-500 border border-gray-200 whitespace-nowrap">{status}</span>;
}

function InvoiceStatusBadge({ status }: { status: string }) {
  if (status === '已开票') return <span className="inline-flex items-center h-6 px-2.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60 whitespace-nowrap">已开票</span>;
  if (status === '待处理') return <span className="inline-flex items-center h-6 px-2.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200/60 whitespace-nowrap">待处理</span>;
  return <span className="inline-flex items-center h-6 px-2.5 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-500 border border-gray-200 whitespace-nowrap">{status}</span>;
}

export default function AdminPayment({
  ppInvoices, resourcePacks, orderRecords, orderFilters,
  planName, planExpiry, planPoints, seatTotal, seatUsed,
  highlightOrderId, autoOpenOrderId, onClearAutoOpen,
  onOrderFilterChange, onApplyInvoice, onViewInvoice,
  onSubmitOrder, onContinuePay, onCancelOrder,
}: AdminPaymentProps) {
  const [detailOpen, setDetailOpen] = useState(false);
  const [confirmModal, setConfirmModal] = useState<'renew' | 'upgrade' | 'purchase' | null>(null);
  const [cancelConfirm, setCancelConfirm] = useState<string | null>(null);
  const [drawerOrder, setDrawerOrder] = useState<OrderRecord | null>(null);

  const orderTableRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Record<string, HTMLTableRowElement | null>>({});

  useEffect(() => {
    if (autoOpenOrderId) {
      const order = orderRecords.find(o => o.id === autoOpenOrderId);
      if (order) {
        setDrawerOrder(order);
        setTimeout(() => {
          const row = rowRefs.current[autoOpenOrderId];
          if (row) {
            row.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 100);
      }
      onClearAutoOpen();
    }
  }, [autoOpenOrderId, orderRecords, onClearAutoOpen]);

  const filteredOrders = orderRecords.filter(x => {
    if (orderFilters.type !== '全部' && x.type !== orderFilters.type) return false;
    if (orderFilters.status !== '全部' && x.status !== orderFilters.status) return false;
    return true;
  });

  const renderDrawerActions = (order: OrderRecord) => {
    const actions: React.ReactNode[] = [];
    if (order.status === '支付成功') {
      actions.push(
        <button key="invoice" onClick={() => { setDrawerOrder(null); onApplyInvoice(); }} className="h-9 px-4 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20">申请开票</button>
      );
    }
    if (order.status === '支付失败' || order.status === '待支付') {
      actions.push(
        <button key="retry" onClick={() => { setDrawerOrder(null); onContinuePay(order); }} className="h-9 px-4 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20">{order.status === '支付失败' ? '重新支付' : '继续支付'}</button>
      );
    }
    if (order.status === '支付处理中') {
      actions.push(
        <button key="continue" onClick={() => { setDrawerOrder(null); onContinuePay(order); }} className="h-9 px-4 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20">继续支付</button>
      );
    }
    if (order.status === '待支付') {
      actions.push(
        <button key="cancel" onClick={() => { setDrawerOrder(null); setCancelConfirm(order.id); }} className="h-9 px-4 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">取消订单</button>
      );
    }
    return actions;
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[28px] font-bold text-[#0F172A] leading-9 tracking-tight">套餐与支付</h2>
        <p className="mt-1 text-sm text-[#64748B] leading-[22px]">管理当前套餐、资源包、席位增购、续费、发票与订单记录</p>
      </div>

      {/* Current Plan */}
      <div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-md p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <CreditCard size={20} className="text-blue-600" />
            </div>
            <div className="flex items-center gap-2.5">
              <h3 className="text-lg font-extrabold text-gray-900">{planName}</h3>
              <span className="inline-flex items-center h-5 px-2.5 rounded-md bg-blue-600 text-white text-[11px] font-bold tracking-wide">PRO</span>
            </div>
          </div>

          <div className="space-y-4 flex-1">
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-gray-400">
              <span>周期 <span className="text-gray-500 font-medium">2026-01-01 ~ {planExpiry}</span></span>
              <span>到期 <span className="text-gray-500 font-medium">{planExpiry}</span></span>
              <span>席位 <span className="text-gray-500 font-medium">{seatUsed} / {seatTotal}</span></span>
              <span className="flex items-center gap-1.5">
                自动续费
                <span className="inline-flex items-center h-5 px-2 rounded-full bg-emerald-50 border border-emerald-100 text-[10px] font-semibold text-emerald-600">已开启</span>
              </span>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-gray-400">套餐资源额度</span>
                <span className="tabular-nums"><strong className="text-gray-900">80万点</strong><span className="text-gray-400"> / {planPoints}</span></span>
              </div>
              <div className="h-2.5 rounded-full bg-gray-100 overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all" style={{ width: '40%' }} />
              </div>
              <div className="mt-1.5 text-[11px] text-amber-600 font-medium">已消耗 120万点（60%）</div>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button onClick={() => setConfirmModal('renew')} className="h-9 px-4 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-colors">续费</button>
              <button onClick={() => setConfirmModal('upgrade')} className="h-9 px-4 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-colors">升级</button>
              <button onClick={() => setConfirmModal('purchase')} className="h-9 px-4 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20">增购</button>
              <button onClick={() => setDetailOpen(true)} className="h-9 px-4 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-colors flex items-center gap-1.5">
                <Info size={13} />
                查看详情
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Plan Detail Overlay */}
      {detailOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setDetailOpen(false)}>
          <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" />
          <div className="relative max-w-lg w-full max-h-[80vh] flex flex-col bg-white rounded-2xl shadow-2xl border border-gray-200/60" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-[15px] font-bold text-gray-900">套餐详情</h3>
              <button onClick={() => setDetailOpen(false)} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors text-lg">&times;</button>
            </div>
            <div className="px-6 py-5 flex-1 overflow-auto space-y-5">
              <div>
                <div className="text-xs font-semibold text-gray-500 mb-2">套餐额度使用</div>
                <div className="p-3.5 rounded-xl border border-gray-100 bg-gray-50/50">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-gray-600">{planName}</span>
                    <span className="font-bold text-gray-900 tabular-nums">80万点 / {planPoints}</span>
                  </div>
                  <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" style={{ width: '40%' }} />
                  </div>
                  <div className="mt-1.5 text-[11px] text-gray-400">有效期至 {planExpiry}</div>
                </div>
              </div>
              <div className="border-t border-gray-100 pt-5">
                <div className="text-xs font-semibold text-gray-500 mb-2">席位</div>
                <div className="p-3.5 rounded-xl border border-gray-100 bg-gray-50/50">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">当前总席位</span>
                    <span className="text-xs font-semibold text-blue-600 tabular-nums">{seatTotal} 席（已使用 {seatUsed} 席）</span>
                  </div>
                </div>
              </div>
              <div className="border-t border-gray-100 pt-5">
                <div className="text-xs font-semibold text-gray-500 mb-2">资源包使用</div>
                <div className="space-y-2.5">
                  {resourcePacks.map(rp => {
                    const pct = rp.total > 0 ? Math.round((rp.used / rp.total) * 100) : 0;
                    return (
                      <div key={rp.id} className="p-3.5 rounded-xl border border-gray-100 bg-gray-50/50">
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="font-semibold text-gray-800">{rp.name}</span>
                          <span className="text-gray-500 tabular-nums">{rp.used.toLocaleString()} / {rp.total.toLocaleString()} 点</span>
                        </div>
                        <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
                          <div className="h-full rounded-full bg-gradient-to-r from-sky-500 to-blue-400 transition-all" style={{ width: `${pct}%` }} />
                        </div>
                        <div className="mt-1.5 text-[11px] text-gray-400">到期：{rp.expiry}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Invoice Module */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 flex items-center justify-between gap-3 border-b border-gray-100">
          <div>
            <h3 className="text-sm font-bold text-gray-900">发票</h3>
            <p className="text-[11px] text-gray-400 mt-0.5">发票申请提交后进入待处理，处理完成后可下载</p>
          </div>
          <button onClick={onApplyInvoice}
            className="h-9 px-4 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20 flex-shrink-0 flex items-center gap-1.5">
            <FileText size={13} />
            申请开票
          </button>
        </div>
        <table className="w-full table-fixed">
          <colgroup>
            <col style={{ width: '30%' }} />
            <col style={{ width: '25%' }} />
            <col style={{ width: '20%' }} />
            <col style={{ width: '15%' }} />
            <col style={{ width: '10%' }} />
          </colgroup>
          <thead>
            <tr className="bg-gray-50">
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">发票编号</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">申请时间</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">金额</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500">状态</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">操作</th>
            </tr>
          </thead>
          <tbody>
            {ppInvoices.map(x => (
              <tr key={x.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors h-14">
                <td className="px-4 py-3 text-xs font-medium text-gray-800 tabular-nums whitespace-nowrap truncate align-middle">{x.invNo}</td>
                <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap align-middle">{x.t}</td>
                <td className="px-4 py-3 text-xs text-right tabular-nums font-medium text-gray-900 whitespace-nowrap align-middle">{money(x.amt)}</td>
                <td className="px-4 py-3 text-center align-middle"><InvoiceStatusBadge status={x.status} /></td>
                <td className="px-4 py-3 text-right align-middle">
                  <span className="inline-flex items-center justify-end gap-2">
                    <button onClick={() => onViewInvoice(x)} className="text-xs text-blue-600 font-medium hover:underline hover:text-blue-700 transition-colors whitespace-nowrap">查看</button>
                    {x.status === '已开票' && <button className="text-xs text-blue-600 font-medium hover:underline hover:text-blue-700 transition-colors whitespace-nowrap">下载</button>}
                  </span>
                </td>
              </tr>
            ))}
            {ppInvoices.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-12 text-center text-xs text-gray-400">暂无发票记录</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Order Records */}
      <div ref={orderTableRef} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 flex items-center justify-between gap-3 border-b border-gray-100">
          <div>
            <h3 className="text-sm font-bold text-gray-900">订单记录</h3>
            <p className="text-[11px] text-gray-400 mt-0.5">查看套餐续费、升级、增购及发票相关订单，支持待支付订单继续处理</p>
          </div>
          <div className="flex items-center gap-2">
            <select value={orderFilters.time} onChange={e => onOrderFilterChange('time', e.target.value)}
              className="h-8 rounded-lg border border-gray-200 bg-white px-2.5 text-xs text-gray-600 focus:outline-none">
              <option value="30d">近30天</option>
              <option value="90d">近90天</option>
              <option value="all">全部</option>
            </select>
            <select value={orderFilters.type} onChange={e => onOrderFilterChange('type', e.target.value)}
              className="h-8 rounded-lg border border-gray-200 bg-white px-2.5 text-xs text-gray-600 focus:outline-none">
              <option value="全部">类型：全部</option>
              <option value="套餐续费">套餐续费</option>
              <option value="套餐升级">套餐升级</option>
              <option value="资源包增购">资源包增购</option>
              <option value="席位增购">席位增购</option>
              <option value="发票申请">发票申请</option>
            </select>
            <select value={orderFilters.status} onChange={e => onOrderFilterChange('status', e.target.value)}
              className="h-8 rounded-lg border border-gray-200 bg-white px-2.5 text-xs text-gray-600 focus:outline-none">
              <option value="全部">状态：全部</option>
              <option value="待支付">待支付</option>
              <option value="支付成功">支付成功</option>
              <option value="支付处理中">支付处理中</option>
              <option value="支付失败">支付失败</option>
              <option value="已取消">已取消</option>
              <option value="已开票">已开票</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 whitespace-nowrap">订单编号</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 whitespace-nowrap">订单类型</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 whitespace-nowrap">订单内容</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 whitespace-nowrap">金额</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 whitespace-nowrap">支付方式</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 whitespace-nowrap">状态</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 whitespace-nowrap">创建时间</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 whitespace-nowrap">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map(x => (
                <tr
                  key={x.id}
                  ref={el => { rowRefs.current[x.id] = el; }}
                  className={`border-b border-gray-100 hover:bg-gray-50 transition-all h-14 ${
                    highlightOrderId === x.id ? 'bg-blue-50/70 ring-1 ring-blue-200/60' : ''
                  }`}
                >
                  <td className="px-4 py-3 text-xs font-medium text-gray-800 tabular-nums whitespace-nowrap align-middle">{x.orderId}</td>
                  <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap align-middle">{x.type}</td>
                  <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap align-middle max-w-[180px] truncate">{x.content}</td>
                  <td className="px-4 py-3 text-xs text-right font-semibold text-gray-900 tabular-nums whitespace-nowrap align-middle">¥{x.amount.toLocaleString()}</td>
                  <td className="px-4 py-3 text-xs text-center text-gray-600 whitespace-nowrap align-middle">{x.payMethod}</td>
                  <td className="px-4 py-3 text-center align-middle"><OrderStatusBadge status={x.status} /></td>
                  <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap align-middle">{x.createdAt}</td>
                  <td className="px-4 py-3 text-right align-middle">
                    <span className="inline-flex items-center justify-end gap-2">
                      {(x.status === '待支付' || x.status === '支付处理中' || x.status === '支付失败') && (
                        <button onClick={() => onContinuePay(x)} className="text-xs text-blue-600 font-medium hover:underline hover:text-blue-700 transition-colors whitespace-nowrap">
                          {x.status === '支付失败' ? '重新支付' : '继续支付'}
                        </button>
                      )}
                      {x.status === '待支付' && (
                        <button onClick={() => setCancelConfirm(x.id)} className="text-xs text-gray-500 font-medium hover:underline hover:text-gray-700 transition-colors whitespace-nowrap">取消</button>
                      )}
                      <button onClick={() => setDrawerOrder(x)} className="text-xs text-blue-600 font-medium hover:underline hover:text-blue-700 transition-colors whitespace-nowrap">详情</button>
                    </span>
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-12 text-center text-xs text-gray-400">暂无订单记录</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Drawer */}
      {drawerOrder && (
        <div className="fixed inset-0 z-50 flex justify-end" onClick={() => setDrawerOrder(null)}>
          <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-[2px]" />
          <div
            className="relative w-full max-w-md h-full bg-white shadow-2xl flex flex-col animate-[slideIn_0.2s_ease-out]"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-[15px] font-bold text-gray-900">订单详情</h3>
              <button onClick={() => setDrawerOrder(null)} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-auto px-6 py-5 space-y-5">
              <div className="flex items-center justify-between">
                <OrderStatusBadge status={drawerOrder.status} />
                <span className="text-xs text-gray-400">{drawerOrder.createdAt}</span>
              </div>

              <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 space-y-3">
                {([
                  ['订单编号', drawerOrder.orderId],
                  ['订单类型', drawerOrder.type],
                  ['订单内容', drawerOrder.content],
                  ['支付金额', `¥${drawerOrder.amount.toLocaleString()}`],
                  ['支付方式', drawerOrder.payMethod],
                  ['创建时间', drawerOrder.createdAt],
                ] as const).map(([k, v]) => (
                  <div key={k} className="flex justify-between text-xs">
                    <span className="text-gray-500">{k}</span>
                    <span className="font-semibold text-gray-800">{v}</span>
                  </div>
                ))}
              </div>

              {drawerOrder.status === '支付成功' && (
                <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/30">
                  <div className="text-xs font-semibold text-emerald-700 mb-2">支付已完成</div>
                  <p className="text-[11px] text-emerald-600/80 leading-relaxed">权益已更新生效。如需发票，请点击下方「申请开票」按钮。</p>
                </div>
              )}

              {drawerOrder.status === '支付失败' && (
                <div className="p-4 rounded-xl border border-red-100 bg-red-50/30">
                  <div className="text-xs font-semibold text-red-700 mb-2">支付未完成</div>
                  <p className="text-[11px] text-red-600/80 leading-relaxed">支付过程中出现异常，请更换支付方式或稍后重试。</p>
                </div>
              )}

              {drawerOrder.status === '支付处理中' && (
                <div className="p-4 rounded-xl border border-blue-100 bg-blue-50/30">
                  <div className="text-xs font-semibold text-blue-700 mb-2">正在确认支付结果</div>
                  <p className="text-[11px] text-blue-600/80 leading-relaxed">支付渠道正在处理中，通常几分钟内会确认结果。如长时间无响应，可点击「继续支付」重新发起。</p>
                </div>
              )}

              {drawerOrder.status === '待支付' && (
                <div className="p-4 rounded-xl border border-amber-100 bg-amber-50/30">
                  <div className="text-xs font-semibold text-amber-700 mb-2">等待支付</div>
                  <p className="text-[11px] text-amber-600/80 leading-relaxed">订单尚未完成支付，请在有效期内完成付款。超时后订单将自动取消。</p>
                </div>
              )}

              {drawerOrder.status === '已取消' && (
                <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/50">
                  <div className="text-xs font-semibold text-gray-600 mb-2">订单已取消</div>
                  <p className="text-[11px] text-gray-500 leading-relaxed">该订单已取消，不会产生任何扣费。如需重新下单，请返回套餐页面操作。</p>
                </div>
              )}

              {drawerOrder.status === '已开票' && (
                <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/30">
                  <div className="text-xs font-semibold text-emerald-700 mb-2">已开票</div>
                  <p className="text-[11px] text-emerald-600/80 leading-relaxed">该订单已完成开票，您可以在发票列表中查看或下载。</p>
                </div>
              )}
            </div>

            {renderDrawerActions(drawerOrder).length > 0 && (
              <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50 flex justify-end gap-2.5">
                {renderDrawerActions(drawerOrder)}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Order Confirm Modal */}
      {confirmModal && (
        <OrderConfirmModal
          type={confirmModal}
          open={true}
          onClose={() => setConfirmModal(null)}
          onSubmit={(data) => {
            setConfirmModal(null);
            onSubmitOrder(data);
          }}
        />
      )}

      {/* Cancel Order Confirm */}
      {cancelConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setCancelConfirm(null)}>
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
          <div className="relative max-w-sm w-full bg-white rounded-2xl shadow-2xl border border-slate-200/60 p-6" onClick={e => e.stopPropagation()}>
            <h3 className="text-[15px] font-bold text-gray-900 mb-3">取消订单</h3>
            <p className="text-xs text-gray-600 leading-relaxed">取消后该订单将无法继续支付，是否确认取消？</p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button onClick={() => setCancelConfirm(null)} className="h-9 px-4 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">取消</button>
              <button onClick={() => { onCancelOrder(cancelConfirm); setCancelConfirm(null); }} className="h-9 px-4 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition-colors">确认取消</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
