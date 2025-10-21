import { AppState, IncomeStatement, BalanceSheet } from '@/types';

export function calculateIncomeStatement(state: AppState): IncomeStatement {
  // Sales revenue from transactions (simple approach)
  const sales = state.transactions
    .filter(t => t.type === 'sale' && t.account === 'Cash')
    .reduce((sum, t) => sum + t.amount, 0);

  // Cost of Goods Sold from transactions
  const costOfGoodsSold = state.transactions
    .filter(t => t.type === 'sale' && t.account === 'Inventory')
    .reduce((sum, t) => sum + t.amount, 0);

  // Operating expenses from transactions
  const salaries = state.transactions
    .filter(t => t.type === 'payment' && t.account === 'Salaries')
    .reduce((sum, t) => sum + t.amount, 0);

  const operatingExpenses = state.transactions
    .filter(t => t.type === 'adjustment' && t.account === 'Operating Expenses')
    .reduce((sum, t) => sum + t.amount, 0);

  const rent = state.transactions
    .filter(t => t.type === 'adjustment' && t.account === 'Rent')
    .reduce((sum, t) => sum + t.amount, 0);

  const utilities = state.transactions
    .filter(t => t.type === 'adjustment' && t.account === 'Utilities')
    .reduce((sum, t) => sum + t.amount, 0);

  const otherExpenses = state.transactions
    .filter(t => t.type === 'adjustment' && t.account === 'Other Expenses')
    .reduce((sum, t) => sum + t.amount, 0);

  const otherIncome = state.transactions
    .filter(t => t.type === 'adjustment' && t.account === 'Other Income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalRevenue = sales + otherIncome;
  const totalExpenses = costOfGoodsSold + operatingExpenses + salaries + rent + utilities + otherExpenses;
  const netIncome = totalRevenue - totalExpenses;

  return {
    revenue: {
      sales,
      otherIncome,
      totalRevenue,
    },
    expenses: {
      costOfGoodsSold,
      operatingExpenses,
      salaries,
      rent,
      utilities,
      otherExpenses,
      totalExpenses,
    },
    netIncome,
  };
}

export function calculateBalanceSheet(state: AppState): BalanceSheet {
  // Start with base values
  const baseCash = 100000;
  const baseOwnerEquity = 100000;
  
  // Calculate cash from base + transactions
  const cashIncrease = state.transactions
    .filter(t => t.account === 'Cash' && (t.type === 'receipt' || t.type === 'sale'))
    .reduce((sum, t) => sum + t.amount, 0);
  
  const cashDecrease = state.transactions
    .filter(t => t.account === 'Cash' && t.type === 'payment')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const cash = baseCash + cashIncrease - cashDecrease;

  // Calculate accounts receivable from unpaid invoices
  const accountsReceivable = state.invoices
    .filter(inv => inv.status !== 'paid')
    .reduce((sum, inv) => sum + inv.total, 0);

  // Calculate inventory value from transactions
  const inventoryIncrease = state.transactions
    .filter(t => t.account === 'Inventory' && t.type === 'purchase')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const inventoryDecrease = state.transactions
    .filter(t => t.account === 'Inventory' && t.type === 'sale')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const inventoryValue = inventoryIncrease - inventoryDecrease;

  // Calculate accounts payable from transactions
  const accountsPayableIncrease = state.transactions
    .filter(t => t.account === 'Accounts Payable' && t.type === 'purchase')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const accountsPayableDecrease = state.transactions
    .filter(t => t.account === 'Accounts Payable' && t.type === 'payment')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const accountsPayable = accountsPayableIncrease - accountsPayableDecrease;

  // Calculate sales tax payable from paid invoices
  const salesTaxPayable = state.invoices
    .filter(inv => inv.status === 'paid')
    .reduce((sum, inv) => sum + inv.tax, 0);

  // Calculate accrued expenses
  const accruedExpenses = state.transactions
    .filter(t => t.type === 'adjustment' && t.account === 'Accrued Expenses')
    .reduce((sum, t) => sum + t.amount, 0);

  // Calculate loans
  const loans = state.transactions
    .filter(t => t.type === 'adjustment' && t.account === 'Loans')
    .reduce((sum, t) => sum + t.amount, 0);

  // Calculate equipment
  const equipment = state.transactions
    .filter(t => t.type === 'adjustment' && t.account === 'Equipment')
    .reduce((sum, t) => sum + t.amount, 0);

  // Calculate furniture
  const furniture = state.transactions
    .filter(t => t.type === 'adjustment' && t.account === 'Furniture')
    .reduce((sum, t) => sum + t.amount, 0);

  // Calculate owner equity from base + transactions
  const ownerEquityTransactions = state.transactions
    .filter(t => t.type === 'adjustment' && t.account === 'Owner Equity')
    .reduce((sum, t) => sum + t.amount, 0);
  const ownerEquity = baseOwnerEquity + ownerEquityTransactions;

  // Calculate retained earnings from net income
  const incomeStatement = calculateIncomeStatement(state);
  const retainedEarnings = incomeStatement.netIncome;

  // Calculate totals
  const totalCurrentAssets = cash + accountsReceivable + inventoryValue;
  const totalFixedAssets = equipment + furniture;
  const totalAssets = totalCurrentAssets + totalFixedAssets;

  const totalCurrentLiabilities = accountsPayable + salesTaxPayable + accruedExpenses;
  const totalLongTermLiabilities = loans;
  const totalLiabilities = totalCurrentLiabilities + totalLongTermLiabilities;

  const totalEquity = ownerEquity + retainedEarnings;

  return {
    assets: {
      currentAssets: {
        cash,
        accountsReceivable,
        inventory: inventoryValue,
        totalCurrentAssets,
      },
      fixedAssets: {
        equipment,
        furniture,
        totalFixedAssets,
      },
      totalAssets,
    },
    liabilities: {
      currentLiabilities: {
        accountsPayable,
        salesTaxPayable,
        accruedExpenses,
        totalCurrentLiabilities,
      },
      longTermLiabilities: {
        loans,
        totalLongTermLiabilities,
      },
      totalLiabilities,
    },
    equity: {
      ownerEquity,
      retainedEarnings,
      totalEquity,
    },
  };
}

export function updateFinancialStatements(state: AppState) {
  const incomeStatement = calculateIncomeStatement(state);
  const balanceSheet = calculateBalanceSheet(state);
  
  return { incomeStatement, balanceSheet };
}
