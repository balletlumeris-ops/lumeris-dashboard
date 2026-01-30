import { kv } from '@vercel/kv';
import type { MonthlyFinanceData, SavedMonthlyData } from '@shared/types';

const STUDIO_ID = 'lumeris';

/**
 * デフォルトの月次データを生成
 */
export function getDefaultMonthlyData(): MonthlyFinanceData {
  return {
    classes: [
      { id: 1, day: '月', name: 'アネモネ (3歳〜小1)', studentCount: 8, monthlyFee: 6000 },
      { id: 2, day: '月', name: 'フリージア (小2〜中1)', studentCount: 8, monthlyFee: 6000 },
      { id: 3, day: '月', name: 'ローズ (中2〜大人)', studentCount: 5, monthlyFee: 6000 },
      { id: 4, day: '火', name: 'リフレッシュ (大人)', studentCount: 6, monthlyFee: 6000 },
      { id: 5, day: '火', name: 'アネモネ (3歳〜小1)', studentCount: 8, monthlyFee: 6000 },
      { id: 6, day: '火', name: 'フリージア (小2〜中1)', studentCount: 6, monthlyFee: 6000 },
      { id: 7, day: '火', name: '経験者 (中学生〜大人)', studentCount: 3, monthlyFee: 7000 },
      { id: 8, day: '水', name: '親子バレエ (子供)', studentCount: 5, monthlyFee: 6000 },
      { id: 9, day: '水', name: '親子バレエ (保護者)', studentCount: 5, monthlyFee: 3000 },
      { id: 10, day: '水', name: '経験者 (小学生)', studentCount: 5, monthlyFee: 6000 },
      { id: 11, day: '木', name: 'アネモネ (3歳〜小1)', studentCount: 8, monthlyFee: 6000 },
      { id: 12, day: '木', name: 'フリージア (小2〜中1)', studentCount: 6, monthlyFee: 6000 },
      { id: 13, day: '木', name: 'ローズ (中2〜大人)', studentCount: 4, monthlyFee: 6000 },
    ],
    multiClassStudents: 0,
    tickets: Array.from({ length: 7 }, (_, i) => ({
      id: i + 1,
      name: '',
      type: 'single' as const,
      quantity: 0,
      usedCount: 0
    })),
    fixedExpenses: [
      { id: 1, name: 'スタジオ家賃', amount: 80000 },
      { id: 2, name: '役員報酬/基本給', amount: 50000 },
      { id: 3, name: 'システム・保険料', amount: 5000 },
    ],
    variableExpenses: [
      { id: 1, name: '講師謝礼 (レッスン連動)', amount: 40000 },
      { id: 2, name: '光熱費 (変動分)', amount: 5000 },
      { id: 3, name: '消耗品・雑費', amount: 2000 },
    ],
    assets: { cash: 500000, equipment: 300000, deposit: 240000 },
    liabilities: { loans: 200000, accountsPayable: 0 },
    equity: { capital: 840000 }
  };
}

/**
 * 月次データをVercel KVから取得
 */
export async function getMonthlyData(month: string): Promise<SavedMonthlyData | null> {
  try {
    const key = `finance:${STUDIO_ID}:${month}`;
    const data = await kv.get<SavedMonthlyData>(key);
    return data;
  } catch (error) {
    console.error('[KV] Failed to get monthly data:', error);
    return null;
  }
}

/**
 * 月次データをVercel KVに保存
 */
export async function saveMonthlyData(
  month: string,
  data: MonthlyFinanceData
): Promise<SavedMonthlyData> {
  try {
    const key = `finance:${STUDIO_ID}:${month}`;
    const savedData: SavedMonthlyData = {
      studioId: STUDIO_ID,
      month,
      data,
      updatedAt: Date.now()
    };
    await kv.set(key, savedData);
    return savedData;
  } catch (error) {
    console.error('[KV] Failed to save monthly data:', error);
    throw new Error('データの保存に失敗しました');
  }
}
