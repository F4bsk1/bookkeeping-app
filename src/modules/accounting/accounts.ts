/**
 * Core accounting types and enums for double-entry bookkeeping system
 * Implements proper accounting principles with strong TypeScript typing
 */

export enum AccountType {
  Asset = 'Asset',
  Liability = 'Liability', 
  Equity = 'Equity',
  Revenue = 'Revenue',
  Expense = 'Expense',
  ContraAsset = 'ContraAsset'
}

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  normalSide: 'debit' | 'credit';
  parentId?: string; // For chart of accounts hierarchy
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface JournalLine {
  accountId: string;
  debit: number;
  credit: number;
  memo?: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  memo?: string;
  lines: JournalLine[];
  reference?: string; // For linking to source documents
  createdAt: string;
  createdBy?: string;
}

export interface Ledger {
  accounts: Account[];
  entries: JournalEntry[];
  lastEntryId: number;
}

export interface TrialBalanceLine {
  accountId: string;
  accountName: string;
  accountType: AccountType;
  debitTotal: number;
  creditTotal: number;
  netBalance: number; // debit - credit
}

export interface TrialBalance {
  lines: TrialBalanceLine[];
  totalDebits: number;
  totalCredits: number;
  isBalanced: boolean;
  period: {
    start: string;
    end: string;
  };
}

export interface IncomeStatement {
  period: {
    start: string;
    end: string;
  };
  revenue: {
    sales: number;
    otherRevenue: number;
    totalRevenue: number;
  };
  expenses: {
    costOfGoodsSold: number;
    operatingExpenses: number;
    totalExpenses: number;
  };
  netIncome: number;
  grossProfit: number;
  operatingIncome: number;
}

export interface BalanceSheet {
  asOf: string;
  assets: {
    currentAssets: {
      cash: number;
      accountsReceivable: number;
      inventory: number;
      otherCurrentAssets: number;
      totalCurrentAssets: number;
    };
    fixedAssets: {
      equipment: number;
      furniture: number;
      accumulatedDepreciation: number;
      netFixedAssets: number;
    };
    totalAssets: number;
  };
  liabilities: {
    currentLiabilities: {
      accountsPayable: number;
      salesTaxPayable: number;
      accruedExpenses: number;
      totalCurrentLiabilities: number;
    };
    longTermLiabilities: {
      loans: number;
      totalLongTermLiabilities: number;
    };
    totalLiabilities: number;
  };
  equity: {
    ownerEquity: number;
    retainedEarnings: number;
    totalEquity: number;
  };
  isBalanced: boolean;
  balanceDifference: number; // Should be 0 if balanced
}

export interface InventoryState {
  qty: number;
  avgCost: number;
  totalValue: number;
}

export interface InventoryTransaction {
  id: string;
  date: string;
  type: 'purchase' | 'sale' | 'adjustment';
  quantity: number;
  unitCost?: number;
  unitPrice?: number;
  totalValue: number;
  reference?: string;
}

export interface ChartOfAccounts {
  assets: Account[];
  liabilities: Account[];
  equity: Account[];
  revenue: Account[];
  expenses: Account[];
}

// Validation error types
export interface ValidationError {
  code: string;
  message: string;
  field?: string;
  value?: any;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

// Common account IDs for standard chart of accounts
export const STANDARD_ACCOUNTS = {
  // Assets
  CASH: 'cash',
  ACCOUNTS_RECEIVABLE: 'accounts-receivable',
  INVENTORY: 'inventory',
  EQUIPMENT: 'equipment',
  FURNITURE: 'furniture',
  ACCUMULATED_DEPRECIATION: 'accumulated-depreciation',
  
  // Liabilities
  ACCOUNTS_PAYABLE: 'accounts-payable',
  SALES_TAX_PAYABLE: 'sales-tax-payable',
  ACCRUED_EXPENSES: 'accrued-expenses',
  LOANS: 'loans',
  
  // Equity
  OWNER_EQUITY: 'owner-equity',
  RETAINED_EARNINGS: 'retained-earnings',
  
  // Revenue
  SALES_REVENUE: 'sales-revenue',
  OTHER_REVENUE: 'other-revenue',
  
  // Expenses
  COST_OF_GOODS_SOLD: 'cost-of-goods-sold',
  OPERATING_EXPENSES: 'operating-expenses',
  SALARIES: 'salaries',
  RENT: 'rent',
  UTILITIES: 'utilities'
} as const;
