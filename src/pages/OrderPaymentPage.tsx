import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Loader2, QrCode, ArrowLeft } from 'lucide-react';
import { type OrderRecord } from '../store/appState';

type PageStep = 'payment' | 'scanning' | 'processing' | 'success' | 'fail';

interface OrderPaymentPageProps {
  order: OrderRecord;
  onBack: () => void;
  onPaymentSuccess: (orderId: string, method: string) => void;
  onPaymentFail: (orderId: string, method: string) => void;
  onPaymentProcessing: (orderId: string, method: string) => void;
  onViewOrderAfterPay: (orderId: string, method: string) => void;
}

function formatCurrency(n: number) {
  return n.toLocaleString('zh-CN');
}

function getOrderMeta(order: OrderRecord) {
  const t = order.type;
  if (t === '套餐续费') return { effectMode: '支付成功后自动续期', effectTime: '当前套餐到期后生效' };
  if (t === '套餐升级') return { effectMode: '支付成功后立即生效', effectTime: '立即生效' };
  if (t === '资源包增购') return { effectMode: '支付成功后立即到账', effectTime: '立即生效' };
  if (t === '席位增购') return { effectMode: '支付成功后立即增加席位', effectTime: '立即生效' };
  return { effectMode: '支付成功后生效', effectTime: '-' };
}

function getBenefitChanges(order: OrderRecord): { label: string; current: string; after: string }[] {
  if (order.type === '套餐续费') {
    return [
      { label: '套餐', current: '企业版（年度）', after: '企业版（年度）' },
      { label: '到期时间', current: '2026-12-31', after: '2027-12-31' },
      { label: '资源额度', current: '200万资源点 / 年', after: '200万资源点 / 年' },
      { label: '席位数量', current: '30席', after: '30席' },
    ];
  }
  if (order.type === '套餐升级') {
    return [
      { label: '套餐', current: '企业版（年度）', after: '旗舰版（年度）' },
      { label: '资源额度', current: '200万资源点 / 年', after: '800万资源点 / 年' },
      { label: '席位数量', current: '30席', after: '100席' },
      { label: '到期时间', current: '2026-12-31', after: '2026-12-31' },
    ];
  }
  if (order.type === '资源包增购') {
    return [
      { label: '资源余量', current: '80万资源点', after: '862,500资源点' },
      { label: '增购资源', current: '-', after: order.content.split('，')[1] || '62,500资源点' },
      { label: '有效期', current: '-', after: '12个月' },
    ];
  }
  if (order.type === '席位增购') {
    const seatMatch = order.content.match(/(\d+)/);
    const seats = seatMatch ? parseInt(seatMatch[1]) : 5;
    return [
      { label: '总席位', current: '30席', after: `${30 + seats}席` },
      { label: '已使用席位', current: '25席', after: '25席' },
      { label: '新增席位', current: '-', after: `${seats}席` },
      { label: '到期时间', current: '2026-12-31', after: '2026-12-31' },
    ];
  }
  return [];
}

function getAmountBreakdown(order: OrderRecord) {
  if (order.type === '套餐升级') {
    return { product: 49800, deduction: -8200, total: 41600 };
  }
  return { product: order.amount, deduction: 0, total: order.amount };
}

const FAIL_REASONS = ['支付超时', '银行卡验证失败', '用户取消支付', '网络异常'];

export default function OrderPaymentPage({ order, onBack, onPaymentSuccess, onPaymentFail, onPaymentProcessing, onViewOrderAfterPay }: OrderPaymentPageProps) {
  const [step, setStep] = useState<PageStep>('payment');
  const [countdown, setCountdown] = useState(899);
  const [failReason] = useState(() => FAIL_REASONS[Math.floor(Math.random() * FAIL_REASONS.length)]);

  useEffect(() => {
    if (step !== 'scanning') return;
    const timer = setInterval(() => {
      setCountdown(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step]);

  const meta = getOrderMeta(order);
  const benefits = getBenefitChanges(order);
  const breakdown = getAmountBreakdown(order);
  const methodLabel = '微信/支付宝';

  const handleSimulateSuccess = () => {
    setStep('success');
  };

  const handleSimulateProcessing = () => {
    setStep('processing');
  };

  const handleSimulateFail = () => {
    setStep('fail');
  };

  const handleConfirmPay = () => {
    setStep('scanning');
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const minimalHeader = (
    <div className="h-14 border-b border-gray-100 bg-white flex items-center justify-between px-6 flex-shrink-0">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
          <span className="text-white text-xs font-bold">F</span>
        </div>
        <span className="text-sm font-bold text-gray-900 tracking-tight">Framefly</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center">
          <span className="text-[10px] font-bold text-gray-600">A</span>
        </div>
        <span className="text-xs text-gray-600 font-medium">管理员</span>
      </div>
    </div>
  );

  if (step === 'success') {
    return (
      <div className="h-screen flex flex-col bg-slate-50/50">
        {minimalHeader}
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto">
              <CheckCircle size={36} className="text-emerald-500" />
            </div>
            <h2 className="mt-5 text-xl font-bold text-gray-900">支付成功</h2>
            <p className="mt-2 text-sm text-gray-500">支付已完成，权益已更新</p>
            <div className="mt-6 p-4 rounded-xl border border-gray-100 bg-gray-50/50 text-left space-y-2.5">
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">订单编号</span>
                <span className="font-semibold text-gray-800">{order.orderId}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">支付金额</span>
                <span className="font-semibold text-gray-800">¥ {formatCurrency(breakdown.total)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">支付方式</span>
                <span className="font-semibold text-gray-800">{methodLabel}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">生效时间</span>
                <span className="font-semibold text-gray-800">{meta.effectTime}</span>
              </div>
            </div>
            <div className="mt-8 flex items-center justify-center gap-3">
              <button onClick={() => onViewOrderAfterPay(order.id, methodLabel)} className="h-9 px-4 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">查看订单</button>
              <button onClick={() => onPaymentSuccess(order.id, methodLabel)} className="h-9 px-5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20">返回套餐与支付</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'processing') {
    return (
      <div className="h-screen flex flex-col bg-slate-50/50">
        {minimalHeader}
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
            <Loader2 size={48} className="text-blue-500 animate-spin mx-auto" />
            <h2 className="mt-5 text-xl font-bold text-gray-900">支付处理中</h2>
            <p className="mt-2 text-sm text-gray-500">正在确认支付结果，请稍候</p>
            <div className="mt-6 p-4 rounded-xl border border-gray-100 bg-gray-50/50 text-left space-y-2.5">
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">订单编号</span>
                <span className="font-semibold text-gray-800">{order.orderId}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">应付金额</span>
                <span className="font-semibold text-gray-800">¥ {formatCurrency(breakdown.total)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">支付方式</span>
                <span className="font-semibold text-gray-800">{methodLabel}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">创建时间</span>
                <span className="font-semibold text-gray-800">{order.createdAt}</span>
              </div>
            </div>
            <div className="mt-8 flex items-center justify-center gap-3">
              <button onClick={() => setStep('payment')} className="h-9 px-4 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">继续等待</button>
              <button onClick={() => onPaymentProcessing(order.id, methodLabel)} className="h-9 px-5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20">稍后查看订单</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'fail') {
    return (
      <div className="h-screen flex flex-col bg-slate-50/50">
        {minimalHeader}
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
            <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto">
              <XCircle size={36} className="text-red-500" />
            </div>
            <h2 className="mt-5 text-xl font-bold text-gray-900">支付失败</h2>
            <p className="mt-2 text-sm text-gray-500">支付未完成，请更换支付方式或稍后重试</p>
            <div className="mt-6 p-4 rounded-xl border border-gray-100 bg-gray-50/50 text-left space-y-2.5">
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">订单编号</span>
                <span className="font-semibold text-gray-800">{order.orderId}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">支付金额</span>
                <span className="font-semibold text-gray-800">¥ {formatCurrency(breakdown.total)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">支付方式</span>
                <span className="font-semibold text-gray-800">{methodLabel}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">失败原因</span>
                <span className="font-semibold text-red-600">{failReason}</span>
              </div>
            </div>
            <div className="mt-8 flex items-center justify-center gap-3">
              <button onClick={() => { onPaymentFail(order.id, methodLabel); }} className="h-9 px-4 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">返回套餐与支付</button>
              <button onClick={() => setStep('payment')} className="h-9 px-5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20">重新支付</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Scanning step (after confirm pay)
  if (step === 'scanning') {
    return (
      <div className="h-screen flex flex-col bg-slate-50/50">
        {minimalHeader}
        <div className="flex-1 overflow-auto">
          <div className="max-w-[1120px] mx-auto px-6 py-8">
            <div className="flex items-center gap-3 mb-6">
              <button onClick={() => setStep('payment')} className="w-8 h-8 rounded-lg border border-gray-200 bg-white flex items-center justify-center text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors">
                <ArrowLeft size={16} />
              </button>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 leading-tight">扫码支付</h2>
                <p className="mt-0.5 text-sm text-gray-500">请使用微信或支付宝扫码完成支付</p>
              </div>
            </div>

            <div className="max-w-lg mx-auto">
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8">
                <div className="flex flex-col items-center">
                  <div className="w-[200px] h-[200px] rounded-xl border-2 border-dashed border-gray-200 bg-white flex items-center justify-center">
                    <div className="text-center">
                      <QrCode size={56} className="text-gray-300 mx-auto" />
                      <div className="text-[10px] text-gray-400 mt-2">二维码占位</div>
                    </div>
                  </div>
                  <p className="mt-5 text-sm text-gray-700 font-medium">请使用微信或支付宝扫码完成支付</p>
                  <p className="mt-2 text-[11px] text-gray-400 leading-relaxed text-center">如需使用信用卡付款，可在微信/支付宝收银台中选择信用卡完成支付</p>
                  <div className="mt-3 text-xs font-semibold text-blue-600 tabular-nums">{formatTime(countdown)}</div>
                  <p className="mt-1 text-[11px] text-gray-400">二维码有效期 15 分钟，请勿重复支付</p>
                </div>

                <div className="mt-6 p-4 rounded-xl border border-gray-100 bg-gray-50/50 space-y-2.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">订单编号</span>
                    <span className="font-semibold text-gray-800">{order.orderId}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">应付金额</span>
                    <span className="font-bold text-blue-600">¥ {formatCurrency(breakdown.total)}</span>
                  </div>
                </div>

                {/* Demo buttons */}
                <div className="mt-6 pt-5 border-t border-dashed border-gray-200">
                  <div className="text-[10px] text-gray-400 font-medium mb-2 uppercase tracking-wider">原型演示</div>
                  <div className="flex gap-2">
                    <button onClick={handleSimulateSuccess} className="flex-1 h-8 rounded-lg border border-gray-200 bg-gray-50 text-[11px] font-medium text-gray-600 hover:bg-gray-100 transition-colors">模拟支付成功</button>
                    <button onClick={handleSimulateProcessing} className="flex-1 h-8 rounded-lg border border-gray-200 bg-gray-50 text-[11px] font-medium text-gray-600 hover:bg-gray-100 transition-colors">模拟处理中</button>
                    <button onClick={handleSimulateFail} className="flex-1 h-8 rounded-lg border border-gray-200 bg-gray-50 text-[11px] font-medium text-gray-600 hover:bg-gray-100 transition-colors">模拟支付失败</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Payment form step
  return (
    <div className="h-screen flex flex-col bg-slate-50/50">
      {minimalHeader}
      <div className="flex-1 overflow-auto">
        <div className="max-w-[1120px] mx-auto px-6 py-8">
          <div className="flex items-center gap-3 mb-6">
            <button onClick={onBack} className="w-8 h-8 rounded-lg border border-gray-200 bg-white flex items-center justify-center text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors">
              <ArrowLeft size={16} />
            </button>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 leading-tight">订单支付</h2>
              <p className="mt-0.5 text-sm text-gray-500">请确认订单信息并选择支付方式</p>
            </div>
          </div>

          <div className="grid grid-cols-[1fr_360px] gap-6 items-start max-lg:grid-cols-1">
            {/* Left column */}
            <div className="space-y-5">
              {/* Order info card */}
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                <h3 className="text-sm font-bold text-gray-900 mb-4">订单信息</h3>
                <div className="space-y-3">
                  {([
                    ['订单类型', order.type],
                    ['订单内容', order.content],
                    ['生效方式', meta.effectMode],
                    ['生效时间', meta.effectTime],
                    ['订单编号', order.orderId],
                    ['创建时间', order.createdAt],
                  ] as const).map(([k, v]) => (
                    <div key={k} className="flex justify-between text-xs">
                      <span className="text-gray-500">{k}</span>
                      <span className="font-medium text-gray-800">{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Benefit changes card */}
              {benefits.length > 0 && (
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                  <h3 className="text-sm font-bold text-gray-900 mb-4">权益变化</h3>
                  <div className="overflow-hidden rounded-lg border border-gray-100">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="px-4 py-2.5 text-left font-medium text-gray-500">项目</th>
                          <th className="px-4 py-2.5 text-center font-medium text-gray-500">当前</th>
                          <th className="px-4 py-2.5 text-center font-medium text-gray-500">支付后</th>
                        </tr>
                      </thead>
                      <tbody>
                        {benefits.map((b, i) => (
                          <tr key={i} className="border-t border-gray-50">
                            <td className="px-4 py-2.5 text-gray-600">{b.label}</td>
                            <td className="px-4 py-2.5 text-center text-gray-600">{b.current}</td>
                            <td className="px-4 py-2.5 text-center font-semibold text-blue-600">{b.after}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {order.type === '套餐升级' && (
                    <p className="mt-3 text-[11px] text-gray-400">升级费用已按当前套餐剩余周期折算，支付成功后立即生效。</p>
                  )}
                  {order.type === '席位增购' && (
                    <p className="mt-3 text-[11px] text-gray-400">新增席位将与当前套餐保持相同到期时间，费用按剩余周期折算。</p>
                  )}
                </div>
              )}

              {/* Payment method card */}
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                <h3 className="text-sm font-bold text-gray-900 mb-4">支付方式</h3>
                <div className="p-4 rounded-xl border border-blue-400 bg-blue-50/70 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                      <QrCode size={20} className="text-blue-600" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-gray-900">微信/支付宝支付</div>
                      <div className="text-[11px] text-gray-500 mt-0.5">扫码支付，支持信用卡付款</div>
                    </div>
                  </div>
                </div>
                <p className="mt-4 text-xs text-gray-500 leading-relaxed">请使用微信或支付宝扫码完成支付，同时支持通过微信/支付宝跳转完成信用卡付款</p>
              </div>
            </div>

            {/* Right column - Amount summary */}
            <div className="sticky top-6 space-y-4">
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                <h3 className="text-sm font-bold text-gray-900 mb-4">金额摘要</h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">商品金额</span>
                    <span className="font-medium text-gray-800">¥ {formatCurrency(breakdown.product)}</span>
                  </div>
                  {breakdown.deduction !== 0 && (
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">折算抵扣</span>
                      <span className="font-medium text-green-600">-¥ {formatCurrency(Math.abs(breakdown.deduction))}</span>
                    </div>
                  )}
                  <div className="border-t border-gray-100 pt-3 flex justify-between items-center">
                    <span className="text-sm font-semibold text-gray-700">应付金额</span>
                    <span className="text-2xl font-bold text-blue-600">¥ {formatCurrency(breakdown.total)}</span>
                  </div>
                </div>

                <div className="mt-5 space-y-2 text-[11px] text-gray-400 leading-relaxed">
                  <div className="flex items-start gap-1.5">
                    <span className="mt-0.5 w-1 h-1 rounded-full bg-gray-300 flex-shrink-0" />
                    支付成功后自动更新权益
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="mt-0.5 w-1 h-1 rounded-full bg-gray-300 flex-shrink-0" />
                    支付完成后可申请发票
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="mt-0.5 w-1 h-1 rounded-full bg-gray-300 flex-shrink-0" />
                    如支付异常，可稍后在订单记录中继续支付
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-2.5">
                  <button onClick={handleConfirmPay} className="w-full h-10 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20">确认支付</button>
                  <button onClick={onBack} className="w-full h-10 rounded-lg border border-gray-200 bg-white text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">返回修改</button>
                </div>
              </div>

              {/* Demo buttons */}
              <div className="bg-white rounded-xl border border-dashed border-gray-200 p-4">
                <div className="text-[10px] text-gray-400 font-medium mb-2 uppercase tracking-wider">原型演示</div>
                <div className="flex flex-col gap-2">
                  <button onClick={handleSimulateSuccess} className="w-full h-8 rounded-lg border border-gray-200 bg-gray-50 text-[11px] font-medium text-gray-600 hover:bg-gray-100 transition-colors">模拟支付成功</button>
                  <button onClick={handleSimulateProcessing} className="w-full h-8 rounded-lg border border-gray-200 bg-gray-50 text-[11px] font-medium text-gray-600 hover:bg-gray-100 transition-colors">模拟支付处理中</button>
                  <button onClick={handleSimulateFail} className="w-full h-8 rounded-lg border border-gray-200 bg-gray-50 text-[11px] font-medium text-gray-600 hover:bg-gray-100 transition-colors">模拟支付失败</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
