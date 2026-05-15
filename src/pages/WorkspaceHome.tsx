import React, { useState, useRef, useEffect } from 'react';
import { Paperclip, Image, FileText, Send, Play, Film, Zap, Pen, Palette, ListOrdered, BookmarkPlus, SlidersHorizontal, ChevronDown, CreditCard as Edit3, X } from 'lucide-react';
import { chatPreviewMap } from '../store/appState';

function ResourceBadge({ points, type }: { points: number; type: string }) {
  const formatted = points >= 1000 ? points.toLocaleString() : String(points);
  const tooltip = `本次${type}消耗 ${formatted} 资源点`;
  return (
    <span className="group/rb relative inline-flex items-center gap-1 h-6 px-2 rounded-full bg-slate-100 border border-slate-200 text-xs font-medium text-slate-500">
      <Zap size={12} className="text-blue-600" />
      {formatted} 点
      <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 bg-gray-800 text-white text-[11px] px-2.5 py-1 rounded whitespace-nowrap z-50 opacity-0 group-hover/rb:opacity-100 transition-opacity duration-150 pointer-events-none">
        {tooltip}
      </span>
    </span>
  );
}

interface WorkspaceHomeProps {
  view: string;
  workspace: 'video' | 'text';
  model: string;
  activeId: string;
  onWorkspaceChange: (ws: 'video' | 'text') => void;
  onModelChange: (m: string) => void;
  onSend: (text: string) => void;
  promptRef: React.RefObject<HTMLTextAreaElement | null>;
  onSettleResult?: (msgText: string) => void;
}

const videoCards = [
  { k: '视频文案分析', d: '拆解受众、卖点与节奏', p: '请分析视频文案：\n- 受众：\n- 卖点：\n- 节奏：\n\n', icon: Play },
  { k: '视频分镜拆解', d: '分镜/字幕/配音/时长', p: '请拆解为视频分镜：\n- 总时长：\n- 分镜：镜头/字幕/配音/时长\n\n', icon: Film },
  { k: '爆款视频脚本生成', d: '钩子、节奏点、转化收口', p: '请生成爆款视频脚本：\n- 主题：\n- 受众：\n- 时长：\n\n', icon: Zap },
  { k: '镜头脚本扩写', d: '补齐镜头运动与细节', p: '请扩写镜头脚本：\n- 原脚本：\n- 需要补齐：镜头运动/细节\n\n', icon: Pen },
];

const textCards = [
  { k: '海报 / 小红书封面', d: '文案+版式+风格方向', p: '请生成海报/小红书封面：\n- 主题：\n- 风格：\n- 关键信息：\n\n', icon: Image },
  { k: '图片优化 / 风格统一', d: '色彩与一致性建议', p: '请给出图片优化建议：\n- 目标风格：\n- 色彩：\n- 一致性：\n\n', icon: Palette },
  { k: '资料整理成报告', d: '结构化要点与结论', p: '请把资料整理成报告：\n- 资料：\n- 目标读者：\n\n', icon: FileText },
  { k: '周报 / 总结生成', d: '目标/进展/风险/计划', p: '请生成周报/总结：\n- 目标：\n- 进展：\n- 风险：\n- 计划：\n\n', icon: ListOrdered },
];

export default function WorkspaceHome({
  view, workspace, model, activeId,
  onWorkspaceChange, onModelChange, onSend, promptRef,
  onSettleResult,
}: WorkspaceHomeProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [chatMsgs, setChatMsgs] = useState<{ role: string; text: string; img?: string }[]>([]);
  const menuRef = useRef<HTMLDivElement>(null);

  const isDetail = view === 'detail';
  const showWelcome = !isDetail && !chatMsgs.length;
  const showCards = !isDetail && !chatMsgs.length;
  const cards = workspace === 'video' ? videoCards : textCards;

  const [debugMode, setDebugMode] = useState(false);
  const [debugRatio, setDebugRatio] = useState('16:9');
  const [debugDuration, setDebugDuration] = useState('15');
  const [debugStyle, setDebugStyle] = useState('自然写实');
  const [debugQuality, setDebugQuality] = useState('高清');
  const [debugStrength, setDebugStrength] = useState('75');

  const [refImg, setRefImg] = useState<string | null>(null);

  useEffect(() => {
    if (activeId && chatPreviewMap[activeId]) {
      setChatMsgs(chatPreviewMap[activeId]);
    } else {
      setChatMsgs([]);
    }
  }, [activeId]);

  useEffect(() => {
    const close = () => setMenuOpen(false);
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);

  const handleSend = () => {
    const text = promptRef.current?.value?.trim();
    if (!text) return;
    onSend(text);
    if (promptRef.current) promptRef.current.value = '';
  };

  const handleCardClick = (card: typeof videoCards[0]) => {
    if (promptRef.current) {
      promptRef.current.value = card.p;
      promptRef.current.focus();
    }
    onSend(card.p.trim());
  };

  const handleSettle = (_idx: number, text: string) => {
    onSettleResult?.(text);
  };

  const handleEditFromImg = (imgUrl: string) => {
    setRefImg(imgUrl);
    if (promptRef.current) {
      promptRef.current.placeholder = '请描述你想基于参考图修改的内容，例如：更换背景、调整颜色、增强质感、改成广告海报风格';
      promptRef.current.focus();
    }
  };

  return (
    <div className="relative min-w-0">
      <div className="mb-4">
        <h2 className="text-[28px] font-bold text-[#0F172A] leading-9 tracking-tight">工作台</h2>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm shadow-slate-100/50 overflow-hidden">
        <div className="p-6">
          <div className={`flex flex-col ${isDetail ? 'h-[calc(100vh-7.5rem)] justify-between' : ''}`}>
            {/* Workspace toggle */}
            {!isDetail && (
              <div className="flex items-center">
                <div className="inline-flex rounded-full bg-slate-100 p-1">
                  {(['video', 'text'] as const).map(ws => (
                    <button
                      key={ws}
                      onClick={() => onWorkspaceChange(ws)}
                      className={`h-9 px-[18px] rounded-full text-sm font-medium transition-all ${
                        workspace === ws
                          ? 'bg-white text-blue-600 shadow-sm'
                          : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      {ws === 'video' ? '视频工作台' : '图文工作台'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Welcome */}
            {showWelcome && (
              <div className="mt-5 bg-gradient-to-br from-slate-50 to-blue-50/30 rounded-2xl border border-slate-100 px-5 py-4">
                <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">今天想完成什么任务？</h2>
                <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">
                  直接输入需求，或上传图片与文件，我会帮你整理、生成和优化内容
                </p>
              </div>
            )}

            {/* Chat messages (shown when viewing history detail) */}
            {chatMsgs.length > 0 && (
              <div className={isDetail ? 'flex-1 overflow-auto mt-5' : 'mt-5'}>
                {!isDetail && (
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-400">会话预览</span>
                  </div>
                )}
                <div className="flex flex-col gap-3">
                  {chatMsgs.map((m, i) => (
                    m.role === 'ai' ? (
                      <div key={i} className="flex items-start gap-2">
                        <div className="max-w-[85%]">
                          {m.img ? (
                            <div>
                              <div className="rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                                <img src={m.img} alt="生成结果" className="w-full max-w-[360px] aspect-square object-cover" />
                              </div>
                              {workspace === 'text' && (
                                <div className="flex items-center gap-2 mt-3">
                                  <button
                                    onClick={() => handleEditFromImg(m.img!)}
                                    className="h-8 px-3.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center gap-1.5"
                                  >
                                    <Edit3 size={13} className="text-slate-400" />
                                    基于此图修改
                                  </button>
                                  <button
                                    onClick={() => onSettleResult?.('生图结果：黑色鳄鱼纹托特包电商主图')}
                                    className="h-8 px-3.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center gap-1.5"
                                  >
                                    <BookmarkPlus size={13} className="text-slate-400" />
                                    沉淀到成果中心
                                  </button>
                                  <span className="ml-auto"><ResourceBadge points={128} type="图片生成" /></span>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div>
                              <div className="px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap bg-slate-50 text-slate-700 border border-slate-100">
                                {m.text}
                              </div>
                              <div className="flex justify-end mt-1.5">
                                <ResourceBadge points={24} type="文本生成" />
                              </div>
                            </div>
                          )}
                        </div>
                        {onSettleResult && !m.img && (
                          <div className="group/bm relative flex-shrink-0">
                            <button
                              onClick={() => handleSettle(i, m.text)}
                              className="mt-1 p-1.5 rounded text-gray-300 hover:text-blue-500 hover:bg-blue-50 transition-colors cursor-pointer"
                            >
                              <BookmarkPlus size={16} />
                            </button>
                            <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 bg-gray-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap z-50 opacity-0 group-hover/bm:opacity-100 transition-opacity duration-150 pointer-events-none">
                              沉淀至成果中心
                            </span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div key={i}>
                        <div className="max-w-[70%] ml-auto px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap bg-blue-50 text-blue-900 border border-blue-100">
                          {m.text}
                        </div>
                      </div>
                    )
                  ))}
                </div>
              </div>
            )}

            {/* Input area */}
            <div className="mt-5">
              {/* Reference image thumbnail */}
              {refImg && workspace === 'text' && (
                <div className="mb-3 flex items-center gap-3">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-lg overflow-hidden border border-slate-200 shadow-sm">
                      <img src={refImg} alt="参考图" className="w-full h-full object-cover" />
                    </div>
                    <span className="absolute -top-1.5 -left-1 bg-blue-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">参考图</span>
                    <button
                      onClick={() => setRefImg(null)}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-50 shadow-sm"
                    >
                      <X size={10} />
                    </button>
                  </div>
                </div>
              )}

              <div className="group rounded-2xl border border-slate-200 bg-white shadow-sm transition-all focus-within:border-blue-200 focus-within:ring-4 focus-within:ring-blue-50">
                <textarea
                  ref={promptRef as React.RefObject<HTMLTextAreaElement>}
                  placeholder={
                    refImg && workspace === 'text'
                      ? '请描述你想基于参考图修改的内容，例如：更换背景、调整颜色、增强质感、改成广告海报风格'
                      : workspace === 'video'
                        ? '请输入需求，例如：写视频脚本、拆分镜头、生成口播文案'
                        : '请输入需求，例如：写方案、做PPT、生成图片、分析文件'
                  }
                  className={`w-full resize-vertical border-0 outline-none text-sm leading-relaxed bg-transparent ${
                    isDetail ? 'min-h-[88px] resize-none p-4 pb-10' : 'min-h-[200px] p-4 pb-12'
                  }`}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                />
              </div>

              <div className="flex items-center justify-end gap-3 mt-3">
                <div className="relative" ref={menuRef}>
                  <button
                    onClick={e => { e.stopPropagation(); setMenuOpen(!menuOpen); }}
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                  >
                    <Paperclip size={18} />
                  </button>
                  {menuOpen && (
                    <div className="absolute bottom-full mb-2 left-0 w-40 bg-white border border-slate-200 rounded-xl shadow-xl shadow-slate-200/50 py-1.5 z-20">
                      <button className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 rounded-lg mx-0">
                        <Image size={14} className="text-slate-400" />
                        上传图片
                      </button>
                      <button className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 rounded-lg mx-0">
                        <FileText size={14} className="text-slate-400" />
                        上传文件
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="text-slate-400">模型：</span>
                  <select
                    value={model}
                    onChange={e => onModelChange(e.target.value)}
                    className="h-8 rounded-lg border border-slate-200 bg-slate-50/50 px-2.5 text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-50"
                  >
                    <option>Gemini 3</option>
                    <option>GPT-4o</option>
                    <option>Claude Sonnet</option>
                    <option>DeepSeek</option>
                  </select>
                </div>

                <button
                  onClick={() => setDebugMode(!debugMode)}
                  className={`h-8 px-3 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-all ${
                    debugMode
                      ? 'border-blue-200 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-white text-slate-500 hover:text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <SlidersHorizontal size={13} />
                  高级调试
                  <ChevronDown size={12} className={`transition-transform duration-200 ${debugMode ? 'rotate-180' : ''}`} />
                </button>

                <button
                  onClick={handleSend}
                  className="h-9 px-5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 active:bg-blue-800 transition-colors shadow-sm shadow-blue-600/20 flex items-center gap-1.5"
                >
                  <Send size={14} />
                  发送
                </button>
              </div>

              {/* Debug / Advanced Settings Panel */}
              {debugMode && (
                <div className="mt-3 rounded-xl border border-slate-200/80 bg-gradient-to-b from-slate-50/80 to-white p-4 animate-[fadeIn_150ms_ease-out]">
                  <div className="flex items-center gap-2 mb-3">
                    <SlidersHorizontal size={13} className="text-slate-400" />
                    <span className="text-xs font-bold text-slate-700">生成参数</span>
                    <span className="text-[10px] text-slate-400 ml-1">可精细控制生成效果</span>
                  </div>

                  {workspace === 'video' ? (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                      <div>
                        <label className="text-[11px] font-medium text-slate-500 mb-1.5 block">画面比例</label>
                        <div className="flex gap-1">
                          {['16:9', '9:16', '1:1', '4:3'].map(r => (
                            <button
                              key={r}
                              onClick={() => setDebugRatio(r)}
                              className={`flex-1 h-7 rounded-md text-[11px] font-medium transition-all ${
                                debugRatio === r
                                  ? 'bg-blue-600 text-white shadow-sm'
                                  : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-200'
                              }`}
                            >
                              {r}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="text-[11px] font-medium text-slate-500 mb-1.5 block">视频时长（秒）</label>
                        <select
                          value={debugDuration}
                          onChange={e => setDebugDuration(e.target.value)}
                          className="w-full h-7 rounded-md border border-slate-200 bg-white px-2 text-[11px] text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-50"
                        >
                          <option value="5">5s</option>
                          <option value="10">10s</option>
                          <option value="15">15s</option>
                          <option value="30">30s</option>
                          <option value="60">60s</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] font-medium text-slate-500 mb-1.5 block">风格</label>
                        <select
                          value={debugStyle}
                          onChange={e => setDebugStyle(e.target.value)}
                          className="w-full h-7 rounded-md border border-slate-200 bg-white px-2 text-[11px] text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-50"
                        >
                          <option>自然写实</option>
                          <option>电影质感</option>
                          <option>动画卡通</option>
                          <option>扁平插画</option>
                          <option>赛博朋克</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] font-medium text-slate-500 mb-1.5 block">镜头运动</label>
                        <select
                          className="w-full h-7 rounded-md border border-slate-200 bg-white px-2 text-[11px] text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-50"
                          defaultValue="auto"
                        >
                          <option value="auto">自动</option>
                          <option value="static">静止</option>
                          <option value="pan">平移</option>
                          <option value="zoom-in">推进</option>
                          <option value="zoom-out">拉远</option>
                          <option value="orbit">环绕</option>
                        </select>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                      <div>
                        <label className="text-[11px] font-medium text-slate-500 mb-1.5 block">画面比例</label>
                        <div className="flex gap-1">
                          {['1:1', '4:3', '3:4', '16:9'].map(r => (
                            <button
                              key={r}
                              onClick={() => setDebugRatio(r)}
                              className={`flex-1 h-7 rounded-md text-[11px] font-medium transition-all ${
                                debugRatio === r
                                  ? 'bg-blue-600 text-white shadow-sm'
                                  : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-200'
                              }`}
                            >
                              {r}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="text-[11px] font-medium text-slate-500 mb-1.5 block">画质</label>
                        <div className="flex gap-1">
                          {['标清', '高清', '超清'].map(q => (
                            <button
                              key={q}
                              onClick={() => setDebugQuality(q)}
                              className={`flex-1 h-7 rounded-md text-[11px] font-medium transition-all ${
                                debugQuality === q
                                  ? 'bg-blue-600 text-white shadow-sm'
                                  : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-200'
                              }`}
                            >
                              {q}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="text-[11px] font-medium text-slate-500 mb-1.5 block">风格</label>
                        <select
                          value={debugStyle}
                          onChange={e => setDebugStyle(e.target.value)}
                          className="w-full h-7 rounded-md border border-slate-200 bg-white px-2 text-[11px] text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-50"
                        >
                          <option>自然写实</option>
                          <option>插画风</option>
                          <option>水彩</option>
                          <option>油画</option>
                          <option>像素风</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] font-medium text-slate-500 mb-1.5 block">风格强度</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={debugStrength}
                            onChange={e => setDebugStrength(e.target.value)}
                            className="flex-1 h-1.5 rounded-full appearance-none bg-slate-200 accent-blue-600"
                          />
                          <span className="text-[11px] text-slate-600 font-medium w-8 text-right">{debugStrength}%</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
                      <span className="text-[10px] text-slate-500">当前模型：{model}</span>
                    </div>
                    <span className="text-[10px] text-slate-400">参数调整后在下次生成时生效</span>
                  </div>
                </div>
              )}
            </div>

            {/* Cards */}
            {showCards && (
              <div className="grid grid-cols-2 gap-3 mt-6">
                {cards.map(card => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.k}
                      onClick={() => handleCardClick(card)}
                      className="flex gap-3.5 items-center p-4 rounded-xl border border-slate-200/60 bg-white hover:border-blue-200 hover:shadow-sm transition-all text-left group"
                    >
                      <div className="w-9 h-9 rounded-xl bg-slate-100 group-hover:bg-blue-50 flex items-center justify-center text-slate-500 group-hover:text-blue-600 flex-shrink-0 transition-colors">
                        <Icon size={18} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900">{card.k}</div>
                        <div className="text-xs text-slate-500 mt-0.5 leading-relaxed">{card.d}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
