import { useState, useMemo, useEffect } from 'react';
import { trpc } from '@/lib/trpc';
import { SmartNumberInput } from '@/components/SmartNumberInput';
import { SummaryCard } from '@/components/SummaryCard';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import {
  Activity,
  Save,
  Calendar,
  Ticket,
  MinusCircle,
  LogOut,
  Layers,
  Download,
} from 'lucide-react';
import type { MonthlyFinanceData } from '@shared/types';
import { exportToCSV } from '@/lib/csvExport';

export default function Dashboard() {
  const [currentMonth, setCurrentMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );
  const [data, setData] = useState<MonthlyFinanceData | null>(null);
  const [saveStatus, setSaveStatus] = useState('');

  // 認証チェック
  const { data: authData } = trpc.passphraseAuth.checkAuth.useQuery();

  // 月次データ取得
  const { data: monthlyData, isLoading } = trpc.finance.getMonthlyData.useQuery(
    { month: currentMonth },
    { enabled: authData?.authenticated === true }
  );

  // ログアウト
  const logoutMutation = trpc.passphraseAuth.logout.useMutation({
    onSuccess: () => {
      // localStorageからトークンを削除
      localStorage.removeItem('lumeris_auth_token');
      toast.success('ログアウトしました');
      window.location.href = '/';
    },
  });

  // データ保存
  const saveMutation = trpc.finance.saveMonthlyData.useMutation({
    onSuccess: (saved) => {
      setSaveStatus('保存完了');
      toast.success('データを保存しました');
      setTimeout(() => setSaveStatus(''), 2000);
    },
    onError: () => {
      toast.error('保存に失敗しました');
    },
  });

  // 月次データをローカルstateに反映
  useEffect(() => {
    if (monthlyData?.data) {
      setData(monthlyData.data);
    }
  }, [monthlyData]);

  // 財務計算
  const financials = useMemo(() => {
    if (!data) {
      return {
        revenue: 0,
        classRevenue: 0,
        ticketRevenue: 0,
        multiClassDiscount: 0,
        fixedCostTotal: 0,
        variableCostTotal: 0,
        totalCost: 0,
        netProfit: 0,
        totalStudents: 0,
        totalAssets: 0,
        totalLiabilities: 0,
        currentEquity: 0,
        dayRevenue: {} as Record<string, number>,
        bepStudents: 0,
        marginalProfitRatio: 0,
        avgFeePerStudent: 0,
        variableCostPerStudent: 0,
      };
    }

    const grossClassRevenue = data.classes.reduce(
      (sum, cls) => sum + cls.studentCount * cls.monthlyFee,
      0
    );
    const multiClassDiscount = data.multiClassStudents * 1000;
    const classRevenue = grossClassRevenue - multiClassDiscount;
    const ticketRevenue = data.tickets.reduce((sum, t) => {
      const price = t.type === 'set' ? 10000 : 2000;
      return sum + t.quantity * price;
    }, 0);
    const totalStudents = data.classes.reduce((sum, cls) => sum + cls.studentCount, 0);
    const revenue = classRevenue + ticketRevenue;

    const fixedCostTotal = data.fixedExpenses.reduce((sum, item) => sum + item.amount, 0);
    const variableCostTotal = data.variableExpenses.reduce(
      (sum, item) => sum + item.amount,
      0
    );
    const totalCost = fixedCostTotal + variableCostTotal;
    const netProfit = revenue - totalCost;

    const totalAssets = data.assets.cash + data.assets.equipment + data.assets.deposit;
    const totalLiabilities = data.liabilities.loans + data.liabilities.accountsPayable;
    const currentEquity = data.equity.capital + netProfit;

    const dayRevenue = data.classes.reduce((acc, cls) => {
      acc[cls.day] = (acc[cls.day] || 0) + cls.studentCount * cls.monthlyFee;
      return acc;
    }, {} as Record<string, number>);

    const avgFeePerStudent = totalStudents > 0 ? classRevenue / totalStudents : 6000;
    const variableCostPerStudent = totalStudents > 0 ? variableCostTotal / totalStudents : 0;
    const contributionMarginPerStudent = avgFeePerStudent - variableCostPerStudent;
    const bepStudents =
      contributionMarginPerStudent > 0
        ? Math.ceil(fixedCostTotal / contributionMarginPerStudent)
        : 0;
    const marginalProfitRatio =
      revenue > 0 ? ((revenue - variableCostTotal) / revenue) * 100 : 0;

    return {
      revenue,
      classRevenue,
      ticketRevenue,
      multiClassDiscount,
      fixedCostTotal,
      variableCostTotal,
      totalCost,
      netProfit,
      totalStudents,
      totalAssets,
      totalLiabilities,
      currentEquity,
      dayRevenue,
      bepStudents,
      marginalProfitRatio,
      avgFeePerStudent,
      variableCostPerStudent,
    };
  }, [data]);

  const updateData = (
    category: keyof MonthlyFinanceData,
    field: number | string | null,
    value: any
  ) => {
    if (!data) return;
    setData((prev) => {
      if (!prev) return prev;
      const newData = { ...prev };
      if (typeof field === 'string') {
        (newData[category] as any) = value;
      } else if (field !== null) {
        (newData[category] as any[]) = (prev[category] as any[]).map((item) =>
          item.id === field ? { ...item, [value.key]: value.val } : item
        );
      }
      return newData;
    });
  };

  const handleSave = () => {
    if (!data) return;
    saveMutation.mutate({ month: currentMonth, data });
  };

  if (!authData?.authenticated) {
    return null;
  }

  if (isLoading || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-slate-400">読み込み中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-800">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* ヘッダー＋サマリー（sticky固定） */}
        <div className="sticky top-0 z-50 bg-white/90 backdrop-blur rounded-3xl shadow-sm border border-slate-200">
          {/* ヘッダー */}
          <div className="p-5 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-200">
                <Activity size={24} />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">
                  バレエ教室 財務経営ダッシュボード
                </h1>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">
                    スマホ最適化・CVP分析 v5.1 Pro
                  </span>
                  {saveStatus && (
                    <span className="text-[10px] bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded-full font-bold">
                      {saveStatus}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <input
                type="month"
                value={currentMonth}
                onChange={(e) => setCurrentMonth(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 font-bold text-slate-600 outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <Button
                onClick={handleSave}
                disabled={saveMutation.isPending}
                className="flex items-center gap-2"
              >
                <Save size={18} /> 月次保存
              </Button>
              <Button
                onClick={() => data && exportToCSV(data, currentMonth)}
                disabled={!data}
                variant="outline"
                className="flex items-center gap-2"
              >
                <Download size={18} /> CSV
              </Button>
              <Button
                onClick={() => logoutMutation.mutate()}
                variant="outline"
                size="icon"
              >
                <LogOut size={18} />
              </Button>
            </div>
          </div>

          {/* 財務サマリー（スマホ：横スクロール） */}
          <div className="-mx-5 px-5 pb-5 overflow-x-auto">
            <div className="flex gap-4 md:grid md:grid-cols-4">
              <div className="min-w-[160px] md:min-w-0">
                <SummaryCard title="月間総売上" value={financials.revenue} color="text-indigo-600" />
              </div>
              <div className="min-w-[160px] md:min-w-0">
                <SummaryCard
                  title="損益分岐点"
                  value={financials.bepStudents}
                  isNumeric={false}
                  unit="名"
                  color="text-amber-600"
                />
              </div>
              <div className="min-w-[160px] md:min-w-0">
                <SummaryCard
                  title="当期純利益"
                  value={financials.netProfit}
                  color={financials.netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}
                />
              </div>
              <div className="min-w-[160px] md:min-w-0">
                <SummaryCard
                  title="限界利益率"
                  value={financials.marginalProfitRatio.toFixed(1) + '%'}
                  isNumeric={false}
                  color="text-blue-600"
                />
              </div>
            </div>
          </div>

          {/* 更新日時表示 */}
          {monthlyData?.updatedAt && (
            <div className="px-5 pb-3 text-[10px] text-slate-400 text-right">
              最終更新: {new Date(monthlyData.updatedAt).toLocaleString('ja-JP')}
            </div>
          )}
        </div>

        {/* グラフ分析エリア */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* P/L 縦積みグラフ */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 border-b pb-2 flex justify-between">
              <span>収益・費用構造 (P/L)</span>
              <span className="text-indigo-500 font-bold text-[10px]">
                利益率 {((financials.netProfit / (financials.revenue || 1)) * 100).toFixed(1)}%
              </span>
            </h3>
            <div className="flex justify-around items-end h-64 mb-4">
              <div className="flex flex-col items-center gap-2 h-full justify-end">
                <div className="text-[10px] font-bold text-indigo-600 mb-1">
                  ¥{financials.revenue.toLocaleString()}
                </div>
                <div className="w-20 bg-indigo-500 rounded-t-xl h-full flex items-center justify-center relative shadow-lg">
                  <div className="text-white text-[9px] font-black vertical-text uppercase">
                    Revenue
                  </div>
                </div>
                <div className="text-[10px] font-black text-slate-400">総売上</div>
              </div>

              <div className="flex flex-col items-center gap-2 h-full justify-end">
                <div className="text-[10px] font-bold text-slate-600 mb-1">
                  ¥{financials.revenue.toLocaleString()}
                </div>
                <div className="w-20 flex flex-col-reverse h-full rounded-t-xl overflow-hidden border border-slate-100 shadow-lg">
                  <div
                    style={{
                      height: `${(financials.fixedCostTotal / (financials.revenue || 1)) * 100}%`,
                    }}
                    className="bg-rose-400 flex flex-col items-center justify-center text-[8px] text-white font-black p-1 text-center"
                  >
                    <span>固定費</span>
                    <span>¥{Math.round(financials.fixedCostTotal / 1000)}k</span>
                  </div>
                  <div
                    style={{
                      height: `${(financials.variableCostTotal / (financials.revenue || 1)) * 100}%`,
                    }}
                    className="bg-amber-400 flex flex-col items-center justify-center text-[8px] text-white font-black p-1 border-t border-white/20 text-center"
                  >
                    <span>変動費</span>
                    <span>¥{Math.round(financials.variableCostTotal / 1000)}k</span>
                  </div>
                  {financials.netProfit > 0 && (
                    <div
                      style={{
                        height: `${(financials.netProfit / (financials.revenue || 1)) * 100}%`,
                      }}
                      className="bg-emerald-500 flex flex-col items-center justify-center text-[8px] text-white font-black p-1 border-t border-white/20 text-center"
                    >
                      <span>利益</span>
                      <span>¥{Math.round(financials.netProfit / 1000)}k</span>
                    </div>
                  )}
                </div>
                <div className="text-[10px] font-black text-slate-400">費用内訳</div>
              </div>
            </div>
          </div>

          {/* 損益分岐点グラフ */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 border-b pb-2 flex justify-between items-center">
              <span>損益分岐点分析 (CVPグラフ)</span>
              <span className="text-amber-600 font-bold">BEP: {financials.bepStudents}名</span>
            </h3>
            <div className="relative h-64 w-full">
              <svg viewBox="0 0 400 200" className="w-full h-full overflow-visible">
                <line x1="0" y1="180" x2="380" y2="180" stroke="#94a3b8" strokeWidth="1" />
                <line x1="0" y1="180" x2="0" y2="10" stroke="#94a3b8" strokeWidth="1" />
                {(() => {
                  const maxStudents =
                    Math.max(financials.totalStudents, financials.bepStudents) * 1.5 || 50;
                  const maxAmount =
                    Math.max(financials.revenue, financials.totalCost) * 1.5 || 200000;
                  const getX = (val: number) => (val / maxStudents) * 380;
                  const getY = (val: number) => 180 - (val / maxAmount) * 170;
                  const fixY = getY(financials.fixedCostTotal);
                  const revXEnd = getX(maxStudents);
                  const revYEnd = getY(financials.avgFeePerStudent * maxStudents);
                  const costYEnd = getY(
                    financials.fixedCostTotal +
                      financials.variableCostPerStudent * maxStudents
                  );
                  const bepX = getX(financials.bepStudents);
                  const currentX = getX(financials.totalStudents);
                  const currentY = getY(financials.revenue);
                  return (
                    <>
                      <line
                        x1="0"
                        y1={fixY}
                        x2="380"
                        y2={fixY}
                        stroke="#f87171"
                        strokeWidth="1"
                        strokeDasharray="4"
                      />
                      <line
                        x1="0"
                        y1={fixY}
                        x2={revXEnd}
                        y2={costYEnd}
                        stroke="#fbbf24"
                        strokeWidth="2"
                      />
                      <line
                        x1="0"
                        y1="180"
                        x2={revXEnd}
                        y2={revYEnd}
                        stroke="#6366f1"
                        strokeWidth="2"
                      />
                      {financials.bepStudents > 0 && (
                        <>
                          <line
                            x1={bepX}
                            y1="180"
                            x2={bepX}
                            y2={getY(financials.avgFeePerStudent * financials.bepStudents)}
                            stroke="#94a3b8"
                            strokeWidth="1"
                            strokeDasharray="2"
                          />
                          <circle
                            cx={bepX}
                            cy={getY(financials.avgFeePerStudent * financials.bepStudents)}
                            r="4"
                            fill="#fbbf24"
                          />
                          <text
                            x={bepX}
                            y="195"
                            textAnchor="middle"
                            className="text-[8px] font-bold fill-amber-600"
                          >
                            BEP:{financials.bepStudents}名
                          </text>
                        </>
                      )}
                      <circle
                        cx={currentX}
                        cy={currentY}
                        r="5"
                        fill="#4f46e5"
                        stroke="white"
                        strokeWidth="2"
                      />
                      <text
                        x={currentX}
                        y={currentY - 10}
                        textAnchor="middle"
                        className="text-[9px] font-black fill-indigo-600"
                      >
                        現在:{financials.totalStudents}名
                      </text>
                    </>
                  );
                })()}
              </svg>
            </div>
            <div className="mt-6 flex justify-center gap-6 text-[9px] font-bold text-slate-400">
              <div className="flex items-center gap-1">
                <div className="w-3 h-0.5 bg-indigo-500"></div> 売上
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-0.5 bg-amber-400"></div> 総費用
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-0.5 border-t border-dashed border-rose-400"></div> 固定費
              </div>
            </div>
          </div>
        </div>

        {/* 管理メイン */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            {/* 曜日別クラス実績 */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2 border-b pb-4 text-slate-700">
                <Calendar size={20} className="text-indigo-500" />
                クラス運営実績（定員8名制限）
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
                {['月', '火', '水', '木'].map((dayName) => (
                  <div key={dayName} className="space-y-4">
                    <div className="flex justify-between items-center bg-slate-50 p-2 rounded-xl border-l-4 border-indigo-500 shadow-sm">
                      <h3 className="text-xs font-black text-slate-700">{dayName}曜日</h3>
                      <span className="text-[10px] font-bold text-indigo-600">
                        ¥{(financials.dayRevenue[dayName] || 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="space-y-3">
                      {data.classes
                        .filter((c) => c.day === dayName)
                        .map((cls) => (
                          <div
                            key={cls.id}
                            className={`p-3 rounded-2xl border transition-all ${
                              cls.studentCount > 8
                                ? 'bg-rose-50 border-rose-200 shadow-rose-100'
                                : 'bg-white border-slate-100 shadow-sm'
                            }`}
                          >
                            <div className="flex justify-between items-center mb-2">
                              <div className="text-[11px] font-bold text-slate-700 leading-tight">
                                {cls.name}
                              </div>
                              <div className="text-slate-400 text-[9px] font-mono tracking-tighter">
                                ¥{cls.monthlyFee.toLocaleString()}
                              </div>
                            </div>
                            <SmartNumberInput
                              value={cls.studentCount}
                              onChange={(v) =>
                                updateData('classes', cls.id, { key: 'studentCount', val: v })
                              }
                              max={8}
                              suffix="/ 8名"
                            />
                          </div>
                        ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* 割引入力 */}
              <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col md:flex-row gap-6 items-center bg-indigo-50/50 p-4 rounded-2xl border border-dashed border-indigo-200 shadow-inner">
                <div className="flex-1 flex items-center gap-3">
                  <MinusCircle size={32} className="text-indigo-400" />
                  <div>
                    <h4 className="text-sm font-bold text-slate-700">週2回受講 割引適用</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      ¥1,000 Off per student
                    </p>
                  </div>
                </div>
                <div className="w-full md:w-48">
                  <SmartNumberInput
                    value={data.multiClassStudents}
                    onChange={(v) => updateData('multiClassStudents', null, v)}
                    label="割引対象人数"
                    suffix="名"
                  />
                </div>
                <div className="text-center md:text-right min-w-[120px]">
                  <span className="text-[10px] font-black text-slate-400 block uppercase">
                    合計割引額
                  </span>
                  <span className="text-xl font-black text-rose-500">
                    -¥{financials.multiClassDiscount.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* チケット販売カウンター */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2 border-b pb-4 text-slate-700">
                <Ticket size={22} className="text-amber-500" />
                チケット管理カウンター & 枚数管理
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.tickets.map((t) => {
                  const totalPurchased = t.type === 'set' ? t.quantity * 6 : t.quantity;
                  const remaining = Math.max(0, totalPurchased - t.usedCount);
                  return (
                    <div
                      key={t.id}
                      className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-4 shadow-sm hover:shadow-md transition-shadow group"
                    >
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                          購入者氏名
                        </label>
                        <input
                          type="text"
                          value={t.name}
                          placeholder="名前を入力"
                          onChange={(e) =>
                            updateData('tickets', t.id, { key: 'name', val: e.target.value })
                          }
                          className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-xs font-bold outline-none group-hover:border-amber-200 transition-all"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">
                            チケット種別
                          </label>
                          <select
                            value={t.type}
                            onChange={(e) =>
                              updateData('tickets', t.id, {
                                key: 'type',
                                val: e.target.value,
                              })
                            }
                            className="bg-white border border-slate-200 rounded-xl p-2 text-[10px] font-bold outline-none cursor-pointer"
                          >
                            <option value="single">単発 (¥2,000)</option>
                            <option value="set">6枚セット (¥10,000)</option>
                          </select>
                        </div>
                        <SmartNumberInput
                          value={t.quantity}
                          onChange={(v) =>
                            updateData('tickets', t.id, { key: 'quantity', val: v })
                          }
                          label="購入数"
                        />
                      </div>
                      <div className="flex items-center gap-4 bg-white/50 p-3 rounded-xl border border-white">
                        <div className="flex-1">
                          <SmartNumberInput
                            value={t.usedCount}
                            onChange={(v) =>
                              updateData('tickets', t.id, { key: 'usedCount', val: v })
                            }
                            label="使用済"
                          />
                        </div>
                        <div className="text-center px-4 bg-white rounded-xl shadow-inner border border-slate-100 py-1">
                          <span className="text-[8px] font-black text-slate-400 block uppercase">
                            残り
                          </span>
                          <span
                            className={`text-sm font-black ${
                              remaining > 0 ? 'text-indigo-600' : 'text-slate-300'
                            }`}
                          >
                            {remaining} 枚
                          </span>
                        </div>
                      </div>
                      <div className="text-right text-[11px] font-black text-amber-600 bg-amber-50 p-2 rounded-lg border border-amber-100">
                        小計: ¥{((t.type === 'set' ? 10000 : 2000) * t.quantity).toLocaleString()}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 財務・B/S 管理 */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
              <h3 className="text-xs font-black text-rose-500 uppercase tracking-widest mb-6 border-b pb-2">
                経費・家賃管理 (¥)
              </h3>
              <div className="space-y-6">
                <div className="space-y-4">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">
                    固定費
                  </p>
                  {data.fixedExpenses.map((exp) => (
                    <SmartNumberInput
                      key={exp.id}
                      value={exp.amount}
                      onChange={(v) =>
                        updateData('fixedExpenses', exp.id, { key: 'amount', val: v })
                      }
                      label={exp.name}
                      step={1000}
                      suffix="¥"
                    />
                  ))}
                </div>
                <div className="space-y-4 border-t pt-4">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">
                    変動費
                  </p>
                  {data.variableExpenses.map((exp) => (
                    <SmartNumberInput
                      key={exp.id}
                      value={exp.amount}
                      onChange={(v) =>
                        updateData('variableExpenses', exp.id, { key: 'amount', val: v })
                      }
                      label={exp.name}
                      step={500}
                      suffix="¥"
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-slate-900 text-white p-6 rounded-[2.5rem] shadow-xl space-y-6">
              <h3 className="text-xs font-black text-indigo-400 uppercase tracking-widest border-b border-white/10 pb-2 flex items-center gap-2">
                <Layers size={16} /> B/S 資産・負債入力
              </h3>
              <div className="space-y-4">
                <SmartNumberInput
                  value={data.assets.cash}
                  onChange={(v) => updateData('assets', 'cash', v)}
                  label="現預金"
                  step={10000}
                  suffix="¥"
                />
                <SmartNumberInput
                  value={data.liabilities.loans}
                  onChange={(v) => updateData('liabilities', 'loans', v)}
                  label="借入金"
                  step={10000}
                  suffix="¥"
                />
                <SmartNumberInput
                  value={data.equity.capital}
                  onChange={(v) => updateData('equity', 'capital', v)}
                  label="元入金"
                  step={10000}
                  suffix="¥"
                />
                <div className="p-3 bg-white/5 rounded-2xl border border-white/10 flex justify-between items-center shadow-inner mt-2">
                  <span className="text-[10px] font-bold text-white/30 uppercase">
                    当期利益反映
                  </span>
                  <span
                    className={`text-xs font-black ${
                      financials.netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    ¥{financials.netProfit.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                const csv =
                  '月,項目,値\n' +
                  data.classes
                    .map((c) => `${currentMonth},${c.name},${c.studentCount * c.monthlyFee}`)
                    .join('\n');
                const blob = new Blob(['\ufeff' + csv], { type: 'text/csv' });
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = `Ballet_Finance_Report_${currentMonth}.csv`;
                link.click();
              }}
              className="w-full bg-white border border-slate-200 p-4 rounded-3xl text-slate-400 font-black hover:bg-slate-50 hover:text-indigo-500 transition-all text-[10px] uppercase tracking-[0.2em] flex items-center justify-center gap-2 shadow-sm"
              type="button"
            >
              <Download size={14} /> CSVレポートを出力
            </button>
          </div>
        </div>

        <footer className="text-center text-slate-400 text-[10px] font-black uppercase tracking-[0.5em] py-12 border-t border-slate-200">
          Ballet Business Management v5.1 Pro
        </footer>
      </div>
    </div>
  );
}
