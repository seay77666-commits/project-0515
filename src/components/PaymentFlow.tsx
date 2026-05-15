import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';

type FlowType = 'renew' | 'upgrade' | 'purchase';
type PurchaseTab = 'resource' | 'seat';

export interface OrderSubmitData {
  type: FlowType;
  subType?: 'resource' | 'seat';
  content: string;
  amount: number;
  upgradePlan?: string;
  packId?: string;
  packName?: string;
  seatCount?: number;
}

interface OrderConfirmModalProps {
  type: FlowType;
  open: boolean;
  onClose: () => void;
  onSubmit: (data: OrderSubmitData) => void;
}

const UPGRADE_PLANS = [
  { id: 'flagship', name: '旗舰版（年度）', points: '800万资源点 / 年', seats: '100席', desc: '适合大型团队与高频生成场景', price: 49800 },
  { id: 'custom', name: '企业定制版', points: '按合同配置', seats: '按合同配置', desc: '适合集团客户与私有化需求', price: 0 },
];

const RESOURCE_PACKS = [
  { id: 'pack-s', name: 'S包', points: '12,000资源点', desc: '适合轻量使用', period: '有效期12个月', price: 199 },
  { id: 'pack-m', name: 'M包', points: '62,500资源点', desc: '适合日常团队', period: '有效期12个月', price: 899 },
  { id: 'pack-l', name: 'L包', points: '26.5万资源点', desc: '适合高频场景', period: '有效期12个月', price: 3599 },
  { id: 'pack-xl', name: 'XL包', points: '137.5万资源点', desc: '适合大型团队', period: '有效期12个月', price: 15999 },
];

function formatCurrency(n: number) {
  return n.toLocaleString('zh-CN');
}

export default function OrderConfirmModal({ type, open, onClose, onSubmit }: OrderConfirmModalProps) {
  const [upgradePlan, setUpgradePlan] = useState('flagship');
  const [selectedPack, setSelectedPack] = useState('pack-m');
  const [purchaseTab, setPurchaseTab] = useState<PurchaseTab>('resource');
  const [seatCount, setSeatCount] = useState(5);

  if (!open) return null;

  const handleClose = () => {
    onClose();
  };

  const handleSubmit = () => {
    if (type === 'renew') {
      onSubmit({ type: 'renew', content: '企业版（年度）续费 1 年', amount: 19800 });
    } else if (type === 'upgrade') {
      const plan = UPGRADE_PLANS.find(p => p.id === upgradePlan);
      if (!plan || plan.price === 0) return;
      onSubmit({ type: 'upgrade', content: `企业版升级至${plan.name}`, amount: 41600, upgradePlan: plan.name });
    } else if (type === 'purchase') {
      if (purchaseTab === 'resource') {
        const pack = RESOURCE_PACKS.find(p => p.id === selectedPack);
        if (!pack) return;
        onSubmit({ type: 'purchase', subType: 'resource', content: `${pack.name}，${pack.points}`, amount: pack.price, packId: selectedPack, packName: pack.name });
      } else {
        onSubmit({ type: 'purchase', subType: 'seat', content: `新增${seatCount}个成员席位`, amount: seatCount * 600, seatCount });
      }
    }
  };

  const getTitle = () => {
    if (type === 'renew') return '确认续费';
    if (type === 'upgrade') return '套餐升级';
    return '增购资源与席位';
  };

  const renderRenewForm = () => (
    <div className="space-y-5">
      <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 space-y-3">
        {([
          ['当前套餐', '企业版（年度）'],
          ['续费周期', '1 年'],
          ['当前到期时间', '2026-12-31'],
          ['续费后到期时间', '2027-12-31'],
          ['套餐资源额度', '200万资源点 / 年'],
          ['席位数量', '30席'],
        ] as const).map(([k, v]) => (
          <div key={k} className="flex justify-between text-xs">
            <span className="text-gray-500">{k}</span>
            <span className="font-semibold text-gray-800">{v}</span>
          </div>
        ))}
      </div>
      <div className="p-4 rounded-xl border border-blue-100 bg-blue-50/30">
        <div className="flex justify-between items-center">
          <span className="text-xs font-medium text-gray-600">应付金额</span>
          <span className="text-xl font-bold text-blue-600">¥ 19,800</span>
        </div>
      </div>
    </div>
  );

  const renderUpgradeForm = () => (
    <div className="space-y-5">
      <div>
        <div className="text-xs font-semibold text-gray-500 mb-3">当前套餐</div>
        <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 space-y-2.5">
          {([
            ['当前套餐', '企业版（年度）'],
            ['当前资源额度', '200万资源点 / 年'],
            ['当前席位', '30席'],
            ['当前到期时间', '2026-12-31'],
          ] as const).map(([k, v]) => (
            <div key={k} className="flex justify-between text-xs">
              <span className="text-gray-500">{k}</span>
              <span className="font-semibold text-gray-800">{v}</span>
            </div>
          ))}
        </div>
      </div>
      <div>
        <div className="text-xs font-semibold text-gray-500 mb-3">可升级套餐</div>
        <div className="space-y-3">
          {UPGRADE_PLANS.map(plan => (
            <button
              key={plan.id}
              onClick={() => setUpgradePlan(plan.id)}
              className={`w-full p-4 rounded-xl border text-left transition-all ${
                upgradePlan === plan.id
                  ? 'border-blue-400 bg-blue-50/70 shadow-sm'
                  : 'border-gray-100 bg-white hover:border-gray-200 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="text-sm font-bold text-gray-900">{plan.name}</div>
                {upgradePlan === plan.id && (
                  <span className="h-5 px-2 rounded-md bg-blue-600 text-white text-[10px] font-bold flex items-center">已选</span>
                )}
              </div>
              <div className="mt-1.5 text-xs text-gray-500 space-y-0.5">
                <div>资源额度：{plan.points}</div>
                <div>席位数量：{plan.seats}</div>
                <div className="text-gray-400">{plan.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
      {upgradePlan === 'flagship' && (
        <div>
          <div className="text-xs font-semibold text-gray-500 mb-3">差价确认</div>
          <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 space-y-2.5">
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">当前套餐剩余价值</span>
              <span className="font-semibold text-gray-800">¥ 8,200</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">目标套餐价格</span>
              <span className="font-semibold text-gray-800">¥ 49,800</span>
            </div>
            <div className="border-t border-gray-100 pt-3 flex justify-between items-center">
              <span className="text-xs font-medium text-gray-600">本次应付差价</span>
              <span className="text-xl font-bold text-blue-600">¥ 41,600</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">升级后到期时间</span>
              <span className="font-semibold text-gray-800">2026-12-31</span>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-gray-400 leading-relaxed">升级费用已按当前套餐剩余周期折算，支付成功后立即生效。</p>
        </div>
      )}
      {upgradePlan === 'custom' && (
        <div className="p-4 rounded-xl border border-amber-100 bg-amber-50/50">
          <p className="text-xs text-amber-700">企业定制版需联系客户经理进行方案沟通与合同签署，请联系 sales@framefly.com</p>
        </div>
      )}
    </div>
  );

  const renderPurchaseForm = () => (
    <div className="space-y-5">
      <div className="flex border-b border-gray-100">
        <button
          onClick={() => setPurchaseTab('resource')}
          className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors ${
            purchaseTab === 'resource'
              ? 'text-blue-600 border-blue-600'
              : 'text-gray-500 border-transparent hover:text-gray-700'
          }`}
        >资源包增购</button>
        <button
          onClick={() => setPurchaseTab('seat')}
          className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors ${
            purchaseTab === 'seat'
              ? 'text-blue-600 border-blue-600'
              : 'text-gray-500 border-transparent hover:text-gray-700'
          }`}
        >席位增购</button>
      </div>

      {purchaseTab === 'resource' ? (
        <div>
          <div className="grid grid-cols-2 gap-3">
            {RESOURCE_PACKS.map(pack => (
              <button
                key={pack.id}
                onClick={() => setSelectedPack(pack.id)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  selectedPack === pack.id
                    ? 'border-blue-400 bg-blue-50/70 shadow-sm'
                    : 'border-gray-100 bg-white hover:border-gray-200 hover:bg-gray-50'
                }`}
              >
                <div className="text-sm font-bold text-gray-900">{pack.name}</div>
                <div className="text-base font-bold text-blue-600 mt-1.5">{pack.points}</div>
                <div className="text-xs text-gray-500 mt-1">{pack.desc}</div>
                <div className="text-[11px] text-gray-400 mt-0.5">{pack.period}</div>
                <div className="text-sm font-bold text-gray-900 mt-2">¥ {formatCurrency(pack.price)}</div>
              </button>
            ))}
          </div>
          <div className="mt-4 p-3 rounded-xl bg-blue-50/30 border border-blue-100 flex justify-between items-center">
            <span className="text-xs text-gray-600">应付金额</span>
            <span className="text-xl font-bold text-blue-600">¥ {formatCurrency(RESOURCE_PACKS.find(p => p.id === selectedPack)?.price || 0)}</span>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 space-y-3">
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">当前席位</span>
              <span className="font-semibold text-gray-800">30席</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">已使用席位</span>
              <span className="font-semibold text-gray-800">25席</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-2">新增席位数量</div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSeatCount(Math.max(1, seatCount - 1))}
                className="w-8 h-8 rounded-lg border border-gray-200 bg-white flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors"
              ><Minus size={14} /></button>
              <input
                type="number"
                min={1}
                value={seatCount}
                onChange={e => setSeatCount(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-20 h-8 rounded-lg border border-gray-200 text-center text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              <button
                onClick={() => setSeatCount(seatCount + 1)}
                className="w-8 h-8 rounded-lg border border-gray-200 bg-white flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors"
              ><Plus size={14} /></button>
            </div>
          </div>
          <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 space-y-2.5">
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">单席价格</span>
              <span className="font-semibold text-gray-800">¥ 600 / 席 / 年</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">剩余周期</span>
              <span className="font-semibold text-gray-800">按当前套餐到期时间折算</span>
            </div>
            <div className="border-t border-gray-100 pt-3 flex justify-between items-center">
              <span className="text-xs font-medium text-gray-600">本次应付</span>
              <span className="text-xl font-bold text-blue-600">¥ {formatCurrency(seatCount * 600)}</span>
            </div>
          </div>
          <p className="text-[11px] text-gray-400 leading-relaxed">新增席位将与当前套餐保持相同到期时间，费用按剩余周期折算。</p>
        </div>
      )}
    </div>
  );

  const renderContent = () => {
    if (type === 'renew') return renderRenewForm();
    if (type === 'upgrade') return renderUpgradeForm();
    return renderPurchaseForm();
  };

  const disableSubmit = type === 'upgrade' && upgradePlan === 'custom';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={handleClose}>
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
      <div
        className="relative max-w-[680px] w-full max-h-[84vh] flex flex-col bg-white rounded-2xl shadow-2xl shadow-slate-900/20 border border-slate-200/60"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="text-[15px] font-bold text-gray-900 tracking-tight">{getTitle()}</h3>
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors text-lg"
          >&times;</button>
        </div>
        <div className="px-6 py-5 flex-1 overflow-auto">
          {renderContent()}
        </div>
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50 rounded-b-2xl flex justify-end gap-2.5">
          <button onClick={handleClose} className="h-9 px-4 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">取消</button>
          <button
            onClick={handleSubmit}
            disabled={disableSubmit}
            className="h-9 px-5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >提交订单</button>
        </div>
      </div>
    </div>
  );
}
