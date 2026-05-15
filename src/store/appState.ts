export interface HistoryItem {
  id: string;
  ts: number;
  text: string;
  page: string;
  model: string;
  ability: string | null;
}

export interface PermUser {
  id: string;
  name: string;
  email: string;
  dept: string;
  role: string;
  status: string;
  tier: string;
  abilities: string[];
  quota: string;
  last: string;
  currentPlan: string;
  backendTier: string;
  resourcePoints: number;
  stableMode: boolean;
}

export interface WalletInfo {
  balance: number;
  frozen: number;
  lastRecharge: string;
}

export interface ResourcePack {
  id: string;
  name: string;
  total: number;
  used: number;
  expiry: string;
}

export interface SettledResult {
  id: string;
  title: string;
  type: string;
  tags: string[];
  visibility: string;
  notes: string;
  settledAt: string;
  sourceId: string;
  settledPrompt?: string;
}

export interface RiskEvent {
  id: string;
  user: string;
  kind: string;
  desc: string;
  time: string;
  action: string;
  help: string;
  enabled: boolean;
  done: boolean;
}

export interface AssetItem {
  id: string;
  title: string;
  type: string;
  model: string;
  time: string;
  source: string;
  desc: string;
  content: string;
}

export interface AmItem {
  id: string;
  title: string;
  type: string;
  dept: string;
  owner: string;
  source: string;
  model: string;
  status: string;
  tags: string[];
  updated: string;
  keywords: string;
}

export interface PgItem {
  id: string;
  title: string;
  type: string;
  model: string;
  ts: number;
  from: string;
  desc: string;
  content: string;
}

export interface BillRecord {
  date: string;
  model: string;
  dept: string;
  req: number;
  inTok: number;
  outTok: number;
  actual: number;
  std: number;
}

export interface FundRecord {
  id: string;
  t: string;
  type: string;
  amt: number;
  pay: string;
  status: string;
}

export interface Invoice {
  id: string;
  invNo: string;
  t: string;
  invType: string;
  titleType: string;
  title: string;
  taxNo: string;
  amt: number;
  status: string;
  email: string;
  phone: string;
  orderIds: string[];
}

export interface Order {
  id: string;
  t: string;
  amt: number;
  status: string;
}

export type OrderRecordType = '套餐续费' | '套餐升级' | '资源包增购' | '席位增购' | '发票申请';
export type OrderRecordStatus = '待支付' | '支付成功' | '支付处理中' | '支付失败' | '已取消' | '已开票';

export interface OrderRecord {
  id: string;
  orderId: string;
  type: OrderRecordType;
  content: string;
  amount: number;
  payMethod: string;
  status: OrderRecordStatus;
  createdAt: string;
}

export type ViewMode = 'home' | 'detail' | 'assets' | 'assetDetail' | 'pgAssets' | 'pgAssetDetail' | 'adminHome' | 'orderPayment';
export type ConsoleView = 'workspace' | 'api';
export type AdminPage = '数据总览' | '成果管理' | '用户管理' | '权限与审计' | '用量与计费' | '套餐与支付' | '';

export interface AppState {
  page: string;
  workspace: 'video' | 'text';
  model: string;
  activeId: string;
  view: ViewMode;
  consoleView: ConsoleView;
  adminPage: AdminPage;
  assetCat: string;
  assetModel: string;
  assetTime: string;
  assetQuery: string;
  assetId: string;
  pgType: string;
  pgModel: string;
  pgId: string;
  history: HistoryItem[];
  permUsers: PermUser[];
  permFilters: { dept: string; role: string; status: string };
  permRisks: RiskEvent[];
  amTags: string[];
  amPage: number;
  amFilters: Record<string, string>;
  amItems: AmItem[];
  billFilters: Record<string, string>;
  billRecords: BillRecord[];
  ppFunds: FundRecord[];
  ppOrders: Order[];
  ppInvoices: Invoice[];
  ppFundFilters: Record<string, string>;
  wallet: WalletInfo;
  resourcePacks: ResourcePack[];
  settledResults: SettledResult[];
  seatLimit: number;
  orderRecords: OrderRecord[];
  currentPayingOrder: OrderRecord | null;
  orderFilters: { time: string; type: string; status: string };
}

const STORAGE_KEY = 'console_ai_workspace_history_v1';
const MAX_HISTORY = 50;

export function loadHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function saveHistory(history: HistoryItem[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, MAX_HISTORY)));
}

export function createInitialState(): AppState {
  return {
    page: '工作台',
    workspace: 'video',
    model: 'Gemini 3',
    activeId: '',
    view: 'home',
    consoleView: 'workspace',
    adminPage: '',
    assetCat: '全部',
    assetModel: '全部',
    assetTime: '全部',
    assetQuery: '',
    assetId: '',
    pgType: '全部',
    pgModel: '全部',
    pgId: '',
    history: loadHistory(),
    permUsers: [
      { id: 'u1', name: '张三', email: 'zhangsan@framefly.com', dept: '市场', role: '部门管理员', status: '已启用', tier: '高级', abilities: ['生成', '分析', '导出'], quota: '3000点/天', last: '04-20 15:40', currentPlan: '企业版', backendTier: '高级', resourcePoints: 2400, stableMode: true },
      { id: 'u2', name: '李四', email: 'lisi@framefly.com', dept: '研发', role: '高权限用户', status: '已启用', tier: '高级', abilities: ['生成', '分析', '批量'], quota: '5000点/天', last: '04-20 11:12', currentPlan: '企业版', backendTier: '旗舰', resourcePoints: 5000, stableMode: true },
      { id: 'u3', name: '王五', email: 'wangwu@framefly.com', dept: '财务', role: '普通员工', status: '已启用', tier: '基础', abilities: ['分析'], quota: '1200点/天', last: '04-19 10:06', currentPlan: '标准版', backendTier: '基础', resourcePoints: 800, stableMode: false },
      { id: 'u4', name: '赵六', email: 'zhaoliu@framefly.com', dept: '产品', role: '普通员工', status: '已启用', tier: '基础', abilities: ['生成', '分析'], quota: '2000点/天', last: '04-18 14:30', currentPlan: '标准版', backendTier: '基础', resourcePoints: 1000, stableMode: false },
      { id: 'u5', name: '孙七', email: 'sunqi@framefly.com', dept: '销售', role: '部门管理员', status: '已停用', tier: '高级', abilities: ['生成', '分析', '导出'], quota: '3000点/天', last: '04-10 09:20', currentPlan: '企业版', backendTier: '高级', resourcePoints: 0, stableMode: false },
    ],
    permFilters: { dept: '全部', role: '全部', status: '全部' },
    permRisks: [
      { id: 'risk_sensitive1', user: '赵六', kind: '敏感词检测', desc: '输入内容命中敏感词规则「竞品机密」，已拦截并记录', time: '04-21 10:18', action: '查看详情', help: '该用户输入包含敏感关键词，已自动拦截请求并留存审计日志。可选择警告用户或临时冻结能力。', enabled: false, done: false },
      { id: 'risk_sensitive2', user: '张三', kind: '敏感词检测', desc: '输出内容触发敏感词过滤「内部薪资」，已脱敏处理', time: '04-21 09:52', action: '查看详情', help: '模型输出包含敏感信息类关键词，已自动脱敏后返回用户。建议复核输出内容并确认脱敏完整性。', enabled: false, done: false },
      { id: 'risk_login', user: '李四', kind: '异地登录', desc: '检测到新设备登录 IP 203.0.113.6', time: '04-19 22:31', action: '要求二次验证', help: '将对该账号启用二次验证要求，重要操作需完成验证。', enabled: false, done: false },
      { id: 'risk_export', user: '张三', kind: '短时间大量导出', desc: '市场部近 1 小时导出 3 次，建议开启导出限制', time: '04-20 09:40', action: '开启导出限制', help: '将开启导出限制策略，降低短时高频导出风险。', enabled: false, done: false },
      { id: 'risk_fail', user: '王五', kind: '高频失败', desc: '调用连续失败并触发重试，建议检查策略配额', time: '04-20 08:15', action: '检查策略配额', help: '将对相关策略配额与限额配置进行检查与提示。', enabled: false, done: false },
      { id: 'risk_night', user: '李四', kind: '夜间异常访问', desc: '夜间调用与导出增多，建议启用夜间限额', time: '04-19 23:58', action: '启用夜间限额', help: '将在夜间时段启用更严格限额，降低异常消耗风险。', enabled: false, done: false },
    ],
    amTags: ['爆款', '品牌', '复盘', '招聘'],
    amPage: 1,
    amFilters: { q: '', type: '全部', model: '全部', dept: '全部', source: '全部', owner: '全部', tag: '全部', time: '7d' },
    amItems: [],
    billFilters: { time: 'month', dept: '全部', model: '全部', from: '', to: '' },
    billRecords: [],
    ppFunds: [
      { id: 'pf1', t: '04-21 10:12', type: '消耗', amt: -12834, pay: '资源池', status: '成功' },
      { id: 'pf2', t: '04-20 09:02', type: '消耗', amt: -9610, pay: '资源池', status: '成功' },
      { id: 'pf3', t: '04-15 14:20', type: '增购', amt: 50000, pay: '企业转账', status: '成功' },
      { id: 'pf4', t: '04-03 11:05', type: '消耗', amt: -7288, pay: '资源池', status: '成功' },
      { id: 'pf5', t: '03-29 18:40', type: '增购', amt: 100000, pay: '企业转账', status: '成功' },
    ],
    ppOrders: [
      { id: 'B20260420', t: '04-20', amt: 50000, status: '可开票' },
      { id: 'B20260401', t: '04-01', amt: 50000, status: '已开票' },
      { id: 'B20260301', t: '03-01', amt: 50000, status: '已申请' },
    ],
    ppInvoices: [
      { id: 'pi2', invNo: 'INV-20260420-0002', t: '04-20 16:10', invType: '增值税专用发票', titleType: '企业', title: 'Framefly 科技有限公司', taxNo: '9133XXXXXXXXXXXXXX', amt: 50000, status: '待处理', email: 'finance@framefly.com', phone: '', orderIds: ['B20260420'] },
      { id: 'pi1', invNo: 'INV-20260401-0001', t: '04-01 09:20', invType: '增值税普通发票', titleType: '企业', title: 'Framefly 科技有限公司', taxNo: '9133XXXXXXXXXXXXXX', amt: 50000, status: '已开票', email: 'finance@framefly.com', phone: '', orderIds: ['B20260401'] },
    ],
    ppFundFilters: { time: '30d', type: '全部', status: '全部' },
    wallet: { balance: 142678, frozen: 12834, lastRecharge: '04-15 14:20' },
    resourcePacks: [
      { id: 'rp1', name: '通用资源包', total: 10000, used: 3200, expiry: '2026-12-31' },
      { id: 'rp2', name: '视频专用包', total: 500, used: 128, expiry: '2026-06-30' },
    ],
    settledResults: [],
    seatLimit: 30,
    orderRecords: [
      { id: 'or1', orderId: 'ORD-20260421-0001', type: '套餐续费', content: '企业版（年度）续费 1 年', amount: 19800, payMethod: '-', status: '待支付', createdAt: '2026-04-21 10:32' },
      { id: 'or2', orderId: 'ORD-20260420-0002', type: '资源包增购', content: 'M包，62,500资源点', amount: 899, payMethod: '支付宝', status: '支付成功', createdAt: '2026-04-20 16:10' },
      { id: 'or3', orderId: 'ORD-20260415-0003', type: '席位增购', content: '新增5个成员席位', amount: 3000, payMethod: '信用卡', status: '支付成功', createdAt: '2026-04-15 14:20' },
      { id: 'or4', orderId: 'ORD-20260410-0004', type: '套餐升级', content: '企业版升级至旗舰版（年度）', amount: 41600, payMethod: '微信支付', status: '支付处理中', createdAt: '2026-04-10 09:30' },
      { id: 'or5', orderId: 'ORD-20260401-0005', type: '发票申请', content: '增值税普通发票，关联订单 ORD-20260420-0002', amount: 899, payMethod: '-', status: '已开票', createdAt: '2026-04-01 09:20' },
    ],
    currentPayingOrder: null,
    orderFilters: { time: '30d', type: '全部', status: '全部' },
  };
}

export const assetsData: AssetItem[] = [
  { id: 'a1', title: '爆款视频脚本', type: '视频', model: 'Gemini', time: '2026-04-16', source: '爆款视频脚本生成', desc: '围绕痛点-对比-解决方案的节奏结构，含开场钩子与转化收口。', content: '## 脚本结构\n- 0-3s：钩子\n- 3-20s：问题放大\n- 20-45s：解决方案\n- 45-60s：转化收口\n\n### 口播文案\n（略）' },
  { id: 'a2', title: '招聘海报文案', type: '文本', model: 'GPT-4o', time: '2026-04-15', source: '海报 / 小红书封面', desc: '两套主副标题+岗位亮点+福利+CTA，科技感简洁风。', content: '### 主标题\n一起把产品做到极致\n\n### 副标题\n加入我们｜用工程能力推动业务增长\n\n### 亮点\n- 技术栈\n- 成长空间\n- 影响力\n\n### CTA\n投递简历：xxxx' },
  { id: 'a3', title: '产品海报提示词', type: '图片', model: 'Claude Sonnet', time: '2026-04-14', source: '图片优化 / 风格统一', desc: '极简风构图与配色建议，含可直接用的提示词。', content: '提示词：极简风、白底、柔光、产品居中、浅蓝点缀、干净留白、企业感。\n构图：主视觉居中+右侧信息块。\n配色：#2563EB + #F8FAFC。' },
  { id: 'a4', title: '季度复盘框架', type: '文件', model: 'Gemini', time: '2026-04-10', source: '资料整理成报告', desc: '复盘目录+关键指标口径+问题根因与行动计划模板。', content: '文件：Q1复盘框架.docx\n包含：目标与结果、增长拆解、策略复盘、问题根因、下季度计划。' },
  { id: 'a5', title: '视频节奏与卖点拆解', type: '视频', model: 'Kling', time: '2026-04-09', source: '视频文案分析', desc: '按钩子/信息密度/卖点呈现/转化收口拆解并给优化建议。', content: '拆解要点：\n1) 钩子更具体\n2) 卖点前置\n3) 加强对比镜头\n4) 收口给明确动作\n\n替换句示例：（略）' },
  { id: 'a6', title: '周报整理模板', type: '文本', model: 'GPT-4o', time: '2026-04-08', source: '周报 / 总结生成', desc: '目标/进展/风险/计划四段式，可直接填空。', content: '## 目标\n- \n\n## 进展\n- \n\n## 风险\n- \n\n## 下周计划\n- ' },
];

function tsDaysAgo(days: number) {
  return Date.now() - days * 24 * 60 * 60 * 1000;
}

export function fmtMMDDHHmm(ts: number) {
  const d = new Date(ts);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${mm}-${dd} ${hh}:${mi}`;
}

export const pgDataAll: PgItem[] = [
  { id: 'p1', title: '爆款视频脚本', type: '视频', model: 'Gemini', ts: tsDaysAgo(1), from: 'LLM Chat', desc: '包含强钩子开场、节奏点与转化收口的60秒短视频脚本结构。', content: '开头3秒钩子：...\n节奏点：...\n结尾转化：...' },
  { id: 'p2', title: '会议纪要周报整理', type: '文本', model: 'GPT-4o', ts: tsDaysAgo(2), from: 'LLM Chat', desc: '按目标/进展/风险/计划结构提炼要点，并补齐行动项。', content: '目标：...\n进展：...\n风险：...\n计划：...' },
  { id: 'p3', title: '招聘海报文案草稿', type: '文本', model: 'Gemini', ts: tsDaysAgo(3), from: 'Pipeline', desc: '两套标题+亮点+福利+CTA，适配科技感简洁海报版式。', content: '主标题：...\n副标题：...\n亮点：...' },
  { id: 'p4', title: '图片风格统一建议', type: '图片', model: 'GPT-4o', ts: tsDaysAgo(4), from: 'Visual Model', desc: '给出色彩与构图一致性建议，并输出可复用提示词。', content: '风格：...\n配色：...\n提示词：...' },
  { id: 'p5', title: '短视频节奏拆解', type: '视频', model: 'Gemini', ts: tsDaysAgo(5), from: 'LLM Chat', desc: '拆解钩子/信息密度/卖点呈现与收口动作，给替换句建议。', content: '钩子：...\n卖点：...\n收口：...' },
  { id: 'p6', title: 'PPT大纲临时版', type: '文本', model: 'GPT-4o', ts: tsDaysAgo(6), from: 'Pipeline', desc: '输出目录与每页要点，适配企业汇报节奏。', content: '1. 背景\n2. 目标\n3. 方案\n4. 计划' },
];

export function getPgData7d() {
  const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
  return pgDataAll.filter(x => x.ts >= cutoff);
}

export const DEMO_IMG_URL = 'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=600';

export const chatPreviewMap: Record<string, { role: string; text: string; img?: string }[]> = {
  h_img_demo: [
    { role: 'user', text: '生成一张黑色鳄鱼纹托特包的电商主图，白色极简背景，模特手持包袋，画面干净高级，突出包身纹理和质感，适合女包品牌官网展示。' },
    { role: 'ai', text: '', img: DEMO_IMG_URL },
  ],
  h1: [
    { role: 'user', text: '写一版新品发布会传播方案，包含节奏与渠道。' },
    { role: 'ai', text: '我先确认目标与预算，然后给出：传播主题、核心信息、分阶段节奏（预热/引爆/长尾）、渠道组合（媒体/社媒/私域/线下）、内容清单与分工。' },
    { role: 'user', text: '预算 30 万，目标是提升线索与品牌声量。' },
    { role: 'ai', text: '收到。我会按预算给出渠道占比、内容排期与可落地的素材清单，并补充 KPI 与复盘指标。' },
  ],
  h2: [
    { role: 'user', text: '把这份会议纪要整理成周报，按目标/进展/风险/计划。' },
    { role: 'ai', text: '好的。我会抽取行动项并补齐负责人+截止时间，按你给的结构输出一版可直接发群的周报。' },
  ],
  h3: [
    { role: 'user', text: '生成一张招聘海报文案，偏科技感、简洁。' },
    { role: 'ai', text: '我给两套文案：主标题/副标题/亮点/福利/CTA，并给版式建议（字号层级、留白、强调色）。岗位方向是？' },
  ],
  h4: [
    { role: 'user', text: '拆解这条短视频的节奏与卖点，给优化建议。' },
    { role: 'ai', text: '我会按 0-3s 钩子、信息密度、卖点呈现、反转/对比、转化收口拆解，并给可直接替换的句子与镜头建议。' },
  ],
  h5: [
    { role: 'user', text: '根据附件整理季度复盘框架，重点是增长与问题。' },
    { role: 'ai', text: '我会输出目录：目标与结果、增长拆解、关键策略、问题根因、改进计划与指标。上传附件后我开始整理。' },
  ],
  h6: [
    { role: 'user', text: '优化这段口播文案的表达，更自然、更有节奏。' },
    { role: 'ai', text: '我会做三件事：口语化改写、节奏点标注、不同风格三版。把原文贴上来。' },
  ],
};

export const historyItems = [
  { id: 'h_img_demo', ts: Date.now() - 1000 * 60 * 2, text: '黑色鳄鱼纹托特包电商主图生成', type: '图文', summary: '生成黑色鳄鱼纹托特包主图，并支持基于图片继续修改' },
  { id: 'h1', ts: Date.now() - 1000 * 60 * 18, text: '写一版新品发布会传播方案', type: '图文', summary: '包含节奏与渠道的新品发布会传播方案' },
  { id: 'h2', ts: Date.now() - 1000 * 60 * 42, text: '把这份会议纪要整理成周报', type: '图文', summary: '按目标/进展/风险/计划结构整理' },
  { id: 'h3', ts: Date.now() - 1000 * 60 * 85, text: '生成一张招聘海报文案', type: '图文', summary: '科技感简洁风格海报文案' },
  { id: 'h4', ts: Date.now() - 1000 * 60 * 130, text: '拆解这条短视频的节奏与卖点', type: '视频', summary: '按钩子/卖点/收口拆解并优化' },
  { id: 'h5', ts: Date.now() - 1000 * 60 * 210, text: '根据附件整理季度复盘框架', type: '图文', summary: '复盘目录与行动计划模板' },
  { id: 'h6', ts: Date.now() - 1000 * 60 * 260, text: '优化这段口播文案的表达', type: '图文', summary: '口语化改写与节奏标注' },
];

export function money(n: number) {
  const v = Number(n);
  if (!Number.isFinite(v)) return '0 点';
  if (Math.abs(v) >= 10000) return `${(v / 10000).toFixed(1)}万点`;
  return `${Math.round(v)} 点`;
}

export function money2(n: number) {
  const v = Number(n);
  if (!Number.isFinite(v)) return '0 点';
  if (Math.abs(v) >= 10000) return `${(v / 10000).toFixed(1)}万点`;
  return `${Math.round(v)} 点`;
}

export function fmtTok(n: number) {
  const v = Number(n);
  if (!Number.isFinite(v)) return '-';
  if (v >= 1e9) return `${(v / 1e9).toFixed(1)}B`;
  if (v >= 1e6) return `${(v / 1e6).toFixed(1)}M`;
  if (v >= 1e3) return `${(v / 1e3).toFixed(1)}K`;
  return String(Math.round(v));
}

export function fmtInt(n: number) {
  const v = Number(n);
  if (!Number.isFinite(v)) return '-';
  return Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function generateAmItems(tags: string[]): AmItem[] {
  const now = new Date(2026, 3, 21, 12, 0, 0).getTime();
  const pick = <T>(arr: T[], i: number) => arr[i % arr.length];
  const types = ['文本', '图片', '视频', '文件', '对话结果'];
  const models = ['claude-sonnet-4-6', 'claude-opus-4-7', 'gpt-5.4'];
  const depts = ['市场', '销售', '产品', '研发', '财务'];
  const owners = ['张三', '李四', '王五'];
  const sources = ['工作台', '成果中心'];
  const st = ['草稿', '完成', '可归档'];
  const kw = ['复盘', '海报', 'Q1', '活动', '发布会', '脚本', '招聘', '周报', '方案', '数据'];

  return Array.from({ length: 28 }).map((_, i) => {
    const t = pick(types, i);
    const dept = pick(depts, i + 2);
    const owner = pick(owners, i + 1);
    const model = pick(models, i + 3);
    const source = pick(sources, i);
    const status = pick(st, i + 1);
    const tag = pick(tags, i);
    const kind = t === '视频' ? '视频脚本' : (t === '图片' ? '海报素材' : (t === '文件' ? '资料包' : (t === '对话结果' ? '对话结论' : '文案')));
    const title = `${pick(kw, i)}${kind}（${pick(kw, i + 4)}）`;
    const updatedAt = new Date(now - (i % 16) * 24 * 3600 * 1000 - (i % 5) * 3600 * 1000);
    const dateStr = `${String(updatedAt.getMonth() + 1).padStart(2, '0')}-${String(updatedAt.getDate()).padStart(2, '0')} ${String(updatedAt.getHours()).padStart(2, '0')}:${String(updatedAt.getMinutes()).padStart(2, '0')}`;
    return {
      id: `am_${i + 1}`,
      title,
      type: t,
      dept,
      owner,
      source,
      model,
      status,
      tags: [tag],
      updated: dateStr,
      keywords: `${title} ${tag} ${dept} ${owner} ${source} ${pick(kw, i + 7)}`,
    };
  });
}

export function generateBillRecords(): BillRecord[] {
  const now = new Date(2026, 3, 21, 12, 0, 0);
  const models = ['claude-sonnet-4-6', 'claude-opus-4-7', 'gpt-5.4'];
  const depts = ['市场', '研发', '财务', '产品', '销售'];
  const rnd = (a: number, b: number) => a + Math.random() * (b - a);
  const toDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  return Array.from({ length: 140 }).map((_, i) => {
    const d = new Date(now.getTime() - (i % 40) * 24 * 3600 * 1000);
    const model = models[i % models.length];
    const dept = depts[(i * 3) % depts.length];
    const req = Math.round(rnd(120, 1680));
    const inTok = Math.round(rnd(12000, 620000));
    const outTok = Math.round(rnd(18000, 980000));
    const rate = model.includes('opus') ? 1.9 : (model.includes('gpt') ? 1.15 : 1.0);
    const std = ((inTok + outTok) / 100000) * 4.2 * rate;
    const actual = std * rnd(0.86, 0.98);
    return { date: toDate(d), model, dept, req, inTok, outTok, actual, std };
  });
}

export const workspaceAdminMenu = [
  { type: 'item' as const, key: '工作台', icon: 'monitor', action: 'home' },
  { type: 'item' as const, key: '成果中心', icon: 'layout-grid', action: 'assets' },
  {
    type: 'group' as const,
    title: 'Management',
    items: [
      { type: 'admin' as const, key: '数据总览', icon: 'bar-chart-3', admin: '数据总览' },
      { type: 'admin' as const, key: '成果管理', icon: 'folder', admin: '成果管理' },
      { type: 'admin' as const, key: '用户管理', icon: 'users', admin: '用户管理' },
      { type: 'admin' as const, key: '权限与审计', icon: 'shield', admin: '权限与审计' },
      { type: 'admin' as const, key: '用量与计费', icon: 'gauge', admin: '用量与计费' },
      { type: 'admin' as const, key: '套餐与支付', icon: 'credit-card', admin: '套餐与支付' },
    ],
  },
];

export const apiUserMenu = [
  { type: 'item' as const, key: '数据看板', icon: 'layout-dashboard', action: 'noop' },
  {
    type: 'group' as const,
    title: 'Playground',
    items: [
      { type: 'item' as const, key: '视觉模型', icon: 'image', action: 'noop' },
      { type: 'item' as const, key: 'LLM Chat', icon: 'message-square', action: 'noop' },
      { type: 'item' as const, key: 'Pipeline', icon: 'git-branch', action: 'noop' },
    ],
  },
  {
    type: 'group' as const,
    title: 'Management',
    items: [
      { type: 'item' as const, key: 'API Keys', icon: 'key', action: 'noop' },
      { type: 'item' as const, key: '调用日志', icon: 'file-text', action: 'noop' },
    ],
  },
];
