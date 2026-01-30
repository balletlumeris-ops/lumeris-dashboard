/**
 * Unified type exports
 * Import shared types from this single entry point.
 */

export type * from "../drizzle/schema";
export * from "./_core/errors";

// 月次財務データの型定義

export interface ClassData {
  id: number;
  day: string;
  name: string;
  studentCount: number;
  monthlyFee: number;
}

export interface TicketData {
  id: number;
  name: string;
  type: 'single' | 'set';
  quantity: number;
  usedCount: number;
}

export interface ExpenseData {
  id: number;
  name: string;
  amount: number;
}

export interface AssetsData {
  cash: number;
  equipment: number;
  deposit: number;
}

export interface LiabilitiesData {
  loans: number;
  accountsPayable: number;
}

export interface EquityData {
  capital: number;
}

export interface MonthlyFinanceData {
  classes: ClassData[];
  multiClassStudents: number;
  tickets: TicketData[];
  fixedExpenses: ExpenseData[];
  variableExpenses: ExpenseData[];
  assets: AssetsData;
  liabilities: LiabilitiesData;
  equity: EquityData;
}

export interface SavedMonthlyData {
  studioId: string;
  month: string;
  data: MonthlyFinanceData;
  updatedAt: number; // Unix timestamp (ms)
}
