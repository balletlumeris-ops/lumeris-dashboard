import type { MonthlyFinanceData } from '@shared/types';

/**
 * 財務データをCSV形式に変換してダウンロード
 */
export function exportToCSV(data: MonthlyFinanceData, month: string) {
  const lines: string[] = [];

  // ヘッダー
  lines.push(`Lumeris Ballet Dashboard - 月次レポート`);
  lines.push(`対象月,${month}`);
  lines.push(`出力日時,${new Date().toLocaleString('ja-JP')}`);
  lines.push('');

  // クラス運営
  lines.push('■ クラス運営');
  lines.push('曜日,クラス名,生徒数,月謝');
  data.classes.forEach((cls) => {
    lines.push(`${cls.day},${cls.name},${cls.studentCount},${cls.monthlyFee}`);
  });
  const totalTuition = data.classes.reduce(
    (sum, cls) => sum + cls.studentCount * cls.monthlyFee,
    0
  );
  lines.push(`合計,-,-,${totalTuition}`);
  lines.push(`複数クラス受講生徒数,${data.multiClassStudents}`);
  lines.push('');

  // チケット販売
  lines.push('■ チケット販売');
  lines.push('購入者名,種類,枚数,使用済');
  data.tickets.forEach((ticket) => {
    const type = ticket.type === 'single' ? '単発' : '6枚セット';
    lines.push(`${ticket.name},${type},${ticket.quantity},${ticket.usedCount}`);
  });
  lines.push('');

  // 固定費
  lines.push('■ 固定費');
  lines.push('項目,金額');
  data.fixedExpenses.forEach((expense) => {
    lines.push(`${expense.name},${expense.amount}`);
  });
  const totalFixed = data.fixedExpenses.reduce((sum, e) => sum + e.amount, 0);
  lines.push(`合計,${totalFixed}`);
  lines.push('');

  // 変動費
  lines.push('■ 変動費');
  lines.push('項目,金額');
  data.variableExpenses.forEach((expense) => {
    lines.push(`${expense.name},${expense.amount}`);
  });
  const totalVariable = data.variableExpenses.reduce((sum, e) => sum + e.amount, 0);
  lines.push(`合計,${totalVariable}`);
  lines.push('');

  // 資産
  lines.push('■ 資産');
  lines.push('項目,金額');
  lines.push(`現預金,${data.assets.cash}`);
  lines.push(`設備,${data.assets.equipment}`);
  lines.push(`敷金,${data.assets.deposit}`);
  const totalAssets = data.assets.cash + data.assets.equipment + data.assets.deposit;
  lines.push(`合計,${totalAssets}`);
  lines.push('');

  // 負債
  lines.push('■ 負債');
  lines.push('項目,金額');
  lines.push(`借入金,${data.liabilities.loans}`);
  lines.push(`買掛金,${data.liabilities.accountsPayable}`);
  const totalLiabilities = data.liabilities.loans + data.liabilities.accountsPayable;
  lines.push(`合計,${totalLiabilities}`);
  lines.push('');

  // 資本
  lines.push('■ 資本');
  lines.push('項目,金額');
  lines.push(`元入金,${data.equity.capital}`);
  lines.push('');

  // 財務サマリー計算
  const totalRevenue = totalTuition; // チケットは別途計算が必要な場合は追加
  const totalExpense = totalFixed + totalVariable;
  const netProfit = totalRevenue - totalExpense;
  const contributionMargin = totalRevenue - totalVariable;
  const contributionMarginRate =
    totalRevenue > 0 ? (contributionMargin / totalRevenue) * 100 : 0;
  const breakEvenPoint = contributionMarginRate > 0 ? totalFixed / (contributionMarginRate / 100) : 0;

  lines.push('■ 財務サマリー');
  lines.push('指標,金額');
  lines.push(`月間総売上,${totalRevenue}`);
  lines.push(`固定費,${totalFixed}`);
  lines.push(`変動費,${totalVariable}`);
  lines.push(`総費用,${totalExpense}`);
  lines.push(`純利益,${netProfit}`);
  lines.push(`限界利益,${contributionMargin}`);
  lines.push(`限界利益率,${contributionMarginRate.toFixed(1)}%`);
  lines.push(`損益分岐点売上,${Math.round(breakEvenPoint)}`);

  // CSV文字列を生成
  const csvContent = lines.join('\n');

  // BOM付きUTF-8でダウンロード
  const bom = '\uFEFF';
  const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `lumeris_${month}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
