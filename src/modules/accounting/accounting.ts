/**
 * Core double-entry bookkeeping engine
 * Implements posting, validation, and financial statement generation
 */

import { 
  Account, 
  AccountType, 
  JournalEntry, 
  JournalLine, 
  Ledger, 
  TrialBalance, 
  TrialBalanceLine,
  IncomeStatement,
  BalanceSheet,
  ValidationResult,
  ValidationError,
  STANDARD_ACCOUNTS
} from './accounts';

/**
 * Creates a new empty ledger
 */
export function createLedger(): Ledger {
  return {
    accounts: [],
    entries: [],
    lastEntryId: 0
  };
}

/**
 * Creates a new account
 */
export function createAccount(
  id: string,
  name: string,
  type: AccountType,
  normalSide: 'debit' | 'credit',
  parentId?: string
): Account {
  const now = new Date().toISOString();
  return {
    id,
    name,
    type,
    normalSide,
    parentId,
    isActive: true,
    createdAt: now,
    updatedAt: now
  };
}

/**
 * Adds an account to the ledger
 */
export function addAccount(ledger: Ledger, account: Account): ValidationResult {
  const errors: ValidationError[] = [];
  
  // Check if account ID already exists
  if (ledger.accounts.some(acc => acc.id === account.id)) {
    errors.push({
      code: 'DUPLICATE_ACCOUNT_ID',
      message: `Account with ID '${account.id}' already exists`,
      field: 'id',
      value: account.id
    });
  }
  
  // Validate account type and normal side match
  const expectedNormalSide = getExpectedNormalSide(account.type);
  if (account.normalSide !== expectedNormalSide) {
    errors.push({
      code: 'INVALID_NORMAL_SIDE',
      message: `Account type '${account.type}' should have normal side '${expectedNormalSide}'`,
      field: 'normalSide',
      value: account.normalSide
    });
  }
  
  if (errors.length > 0) {
    return { isValid: false, errors };
  }
  
  ledger.accounts.push(account);
  return { isValid: true, errors: [] };
}

/**
 * Gets the expected normal side for an account type
 */
function getExpectedNormalSide(type: AccountType): 'debit' | 'credit' {
  switch (type) {
    case AccountType.Asset:
    case AccountType.Expense:
    case AccountType.ContraAsset:
      return 'debit';
    case AccountType.Liability:
    case AccountType.Equity:
    case AccountType.Revenue:
      return 'credit';
    default:
      throw new Error(`Unknown account type: ${type}`);
  }
}

/**
 * Validates a journal entry before posting
 */
export function validateJournalEntry(ledger: Ledger, entry: JournalEntry): ValidationResult {
  const errors: ValidationError[] = [];
  
  // Check if all account IDs exist
  for (const line of entry.lines) {
    const account = ledger.accounts.find(acc => acc.id === line.accountId);
    if (!account) {
      errors.push({
        code: 'ACCOUNT_NOT_FOUND',
        message: `Account '${line.accountId}' not found`,
        field: 'accountId',
        value: line.accountId
      });
    } else if (!account.isActive) {
      errors.push({
        code: 'INACTIVE_ACCOUNT',
        message: `Account '${line.accountId}' is inactive`,
        field: 'accountId',
        value: line.accountId
      });
    }
  }
  
  // Check for negative amounts
  for (const line of entry.lines) {
    if (line.debit < 0 || line.credit < 0) {
      errors.push({
        code: 'NEGATIVE_AMOUNT',
        message: 'Debit and credit amounts must be non-negative',
        field: 'amount',
        value: { debit: line.debit, credit: line.credit }
      });
    }
  }
  
  // Check if entry is balanced (sum of debits = sum of credits)
  const totalDebits = entry.lines.reduce((sum, line) => sum + line.debit, 0);
  const totalCredits = entry.lines.reduce((sum, line) => sum + line.credit, 0);
  
  if (Math.abs(totalDebits - totalCredits) > 0.01) { // Allow for small rounding differences
    errors.push({
      code: 'UNBALANCED_ENTRY',
      message: `Entry is not balanced. Total debits: ${totalDebits}, Total credits: ${totalCredits}`,
      field: 'lines',
      value: { totalDebits, totalCredits }
    });
  }
  
  // Check that each line has either debit or credit, not both
  for (const line of entry.lines) {
    if (line.debit > 0 && line.credit > 0) {
      errors.push({
        code: 'BOTH_DEBIT_CREDIT',
        message: 'Journal line cannot have both debit and credit amounts',
        field: 'lines',
        value: line
      });
    }
  }
  
  return { isValid: errors.length === 0, errors };
}

/**
 * Posts a journal entry to the ledger
 */
export function postEntry(ledger: Ledger, entry: JournalEntry): ValidationResult {
  const validation = validateJournalEntry(ledger, entry);
  
  if (!validation.isValid) {
    return validation;
  }
  
  // Generate entry ID if not provided
  if (!entry.id) {
    ledger.lastEntryId++;
    entry.id = `JE-${ledger.lastEntryId.toString().padStart(6, '0')}`;
  }
  
  // Add timestamp if not provided
  if (!entry.createdAt) {
    entry.createdAt = new Date().toISOString();
  }
  
  ledger.entries.push(entry);
  return { isValid: true, errors: [] };
}

/**
 * Generates a trial balance for a given period
 */
export function trialBalance(
  ledger: Ledger, 
  startDate?: string, 
  endDate?: string
): TrialBalance {
  const start = startDate || '1900-01-01';
  const end = endDate || '2099-12-31';
  
  // Filter entries by date range
  const filteredEntries = ledger.entries.filter(entry => 
    entry.date >= start && entry.date <= end
  );
  
  // Aggregate debits and credits by account
  const accountTotals = new Map<string, { debits: number; credits: number }>();
  
  for (const entry of filteredEntries) {
    for (const line of entry.lines) {
      const existing = accountTotals.get(line.accountId) || { debits: 0, credits: 0 };
      existing.debits += line.debit;
      existing.credits += line.credit;
      accountTotals.set(line.accountId, existing);
    }
  }
  
  // Create trial balance lines
  const lines: TrialBalanceLine[] = [];
  let totalDebits = 0;
  let totalCredits = 0;
  
  for (const account of ledger.accounts) {
    if (!account.isActive) continue;
    
    const totals = accountTotals.get(account.id) || { debits: 0, credits: 0 };
    const netBalance = totals.debits - totals.credits;
    
    lines.push({
      accountId: account.id,
      accountName: account.name,
      accountType: account.type,
      debitTotal: totals.debits,
      creditTotal: totals.credits,
      netBalance
    });
    
    totalDebits += totals.debits;
    totalCredits += totals.credits;
  }
  
  // Sort by account type and name
  lines.sort((a, b) => {
    const typeOrder = [AccountType.Asset, AccountType.Liability, AccountType.Equity, AccountType.Revenue, AccountType.Expense];
    const aTypeIndex = typeOrder.indexOf(a.accountType);
    const bTypeIndex = typeOrder.indexOf(b.accountType);
    
    if (aTypeIndex !== bTypeIndex) {
      return aTypeIndex - bTypeIndex;
    }
    
    return a.accountName.localeCompare(b.accountName);
  });
  
  const isBalanced = Math.abs(totalDebits - totalCredits) < 0.01;
  
  return {
    lines,
    totalDebits,
    totalCredits,
    isBalanced,
    period: { start, end }
  };
}

/**
 * Generates an income statement for a given period
 */
export function incomeStatement(
  ledger: Ledger, 
  startDate: string, 
  endDate: string
): IncomeStatement {
  const tb = trialBalance(ledger, startDate, endDate);
  
  let sales = 0;
  let otherRevenue = 0;
  let costOfGoodsSold = 0;
  let operatingExpenses = 0;
  
  for (const line of tb.lines) {
    switch (line.accountType) {
      case AccountType.Revenue:
        if (line.accountId === STANDARD_ACCOUNTS.SALES_REVENUE) {
          sales = line.creditTotal - line.debitTotal;
        } else {
          otherRevenue += line.creditTotal - line.debitTotal;
        }
        break;
      case AccountType.Expense:
        if (line.accountId === STANDARD_ACCOUNTS.COST_OF_GOODS_SOLD) {
          costOfGoodsSold = line.debitTotal - line.creditTotal;
        } else {
          operatingExpenses += line.debitTotal - line.creditTotal;
        }
        break;
    }
  }
  
  const totalRevenue = sales + otherRevenue;
  const totalExpenses = costOfGoodsSold + operatingExpenses;
  const grossProfit = totalRevenue - costOfGoodsSold;
  const operatingIncome = grossProfit - operatingExpenses;
  const netIncome = totalRevenue - totalExpenses;
  
  return {
    period: { start: startDate, end: endDate },
    revenue: {
      sales,
      otherRevenue,
      totalRevenue
    },
    expenses: {
      costOfGoodsSold,
      operatingExpenses,
      totalExpenses
    },
    netIncome,
    grossProfit,
    operatingIncome
  };
}

/**
 * Generates a balance sheet as of a specific date
 */
export function balanceSheet(ledger: Ledger, asOfDate: string): BalanceSheet {
  const tb = trialBalance(ledger, undefined, asOfDate);
  
  let cash = 0;
  let accountsReceivable = 0;
  let inventory = 0;
  let otherCurrentAssets = 0;
  let equipment = 0;
  let furniture = 0;
  let accumulatedDepreciation = 0;
  let accountsPayable = 0;
  let salesTaxPayable = 0;
  let accruedExpenses = 0;
  let loans = 0;
  let ownerEquity = 0;
  let retainedEarnings = 0;
  
  for (const line of tb.lines) {
    const balance = line.netBalance;
    
    switch (line.accountId) {
      case STANDARD_ACCOUNTS.CASH:
        cash = balance;
        break;
      case STANDARD_ACCOUNTS.ACCOUNTS_RECEIVABLE:
        accountsReceivable = balance;
        break;
      case STANDARD_ACCOUNTS.INVENTORY:
        inventory = balance;
        break;
      case STANDARD_ACCOUNTS.EQUIPMENT:
        equipment = balance;
        break;
      case STANDARD_ACCOUNTS.FURNITURE:
        furniture = balance;
        break;
      case STANDARD_ACCOUNTS.ACCUMULATED_DEPRECIATION:
        accumulatedDepreciation = Math.abs(balance); // Contra asset, store as positive
        break;
      case STANDARD_ACCOUNTS.ACCOUNTS_PAYABLE:
        accountsPayable = Math.abs(balance); // Liability, store as positive
        break;
      case STANDARD_ACCOUNTS.SALES_TAX_PAYABLE:
        salesTaxPayable = Math.abs(balance);
        break;
      case STANDARD_ACCOUNTS.ACCRUED_EXPENSES:
        accruedExpenses = Math.abs(balance);
        break;
      case STANDARD_ACCOUNTS.LOANS:
        loans = Math.abs(balance);
        break;
      case STANDARD_ACCOUNTS.OWNER_EQUITY:
        ownerEquity = Math.abs(balance);
        break;
      case STANDARD_ACCOUNTS.RETAINED_EARNINGS:
        retainedEarnings = Math.abs(balance);
        break;
    }
  }
  
  // Calculate totals
  const totalCurrentAssets = cash + accountsReceivable + inventory + otherCurrentAssets;
  const netFixedAssets = equipment + furniture - accumulatedDepreciation;
  const totalAssets = totalCurrentAssets + netFixedAssets;
  
  const totalCurrentLiabilities = accountsPayable + salesTaxPayable + accruedExpenses;
  const totalLongTermLiabilities = loans;
  const totalLiabilities = totalCurrentLiabilities + totalLongTermLiabilities;
  
  const totalEquity = ownerEquity + retainedEarnings;
  
  const balanceDifference = totalAssets - (totalLiabilities + totalEquity);
  const isBalanced = Math.abs(balanceDifference) < 0.01;
  
  return {
    asOf: asOfDate,
    assets: {
      currentAssets: {
        cash,
        accountsReceivable,
        inventory,
        otherCurrentAssets,
        totalCurrentAssets
      },
      fixedAssets: {
        equipment,
        furniture,
        accumulatedDepreciation,
        netFixedAssets
      },
      totalAssets
    },
    liabilities: {
      currentLiabilities: {
        accountsPayable,
        salesTaxPayable,
        accruedExpenses,
        totalCurrentLiabilities
      },
      longTermLiabilities: {
        loans,
        totalLongTermLiabilities
      },
      totalLiabilities
    },
    equity: {
      ownerEquity,
      retainedEarnings,
      totalEquity
    },
    isBalanced,
    balanceDifference
  };
}

/**
 * Creates a standard chart of accounts
 */
export function createStandardChartOfAccounts(): Account[] {
  const now = new Date().toISOString();
  
  return [
    // Assets
    createAccount(STANDARD_ACCOUNTS.CASH, 'Cash', AccountType.Asset, 'debit'),
    createAccount(STANDARD_ACCOUNTS.ACCOUNTS_RECEIVABLE, 'Accounts Receivable', AccountType.Asset, 'debit'),
    createAccount(STANDARD_ACCOUNTS.INVENTORY, 'Inventory', AccountType.Asset, 'debit'),
    createAccount(STANDARD_ACCOUNTS.EQUIPMENT, 'Equipment', AccountType.Asset, 'debit'),
    createAccount(STANDARD_ACCOUNTS.FURNITURE, 'Furniture', AccountType.Asset, 'debit'),
    createAccount(STANDARD_ACCOUNTS.ACCUMULATED_DEPRECIATION, 'Accumulated Depreciation', AccountType.ContraAsset, 'credit'),
    
    // Liabilities
    createAccount(STANDARD_ACCOUNTS.ACCOUNTS_PAYABLE, 'Accounts Payable', AccountType.Liability, 'credit'),
    createAccount(STANDARD_ACCOUNTS.SALES_TAX_PAYABLE, 'Sales Tax Payable', AccountType.Liability, 'credit'),
    createAccount(STANDARD_ACCOUNTS.ACCRUED_EXPENSES, 'Accrued Expenses', AccountType.Liability, 'credit'),
    createAccount(STANDARD_ACCOUNTS.LOANS, 'Loans', AccountType.Liability, 'credit'),
    
    // Equity
    createAccount(STANDARD_ACCOUNTS.OWNER_EQUITY, 'Owner Equity', AccountType.Equity, 'credit'),
    createAccount(STANDARD_ACCOUNTS.RETAINED_EARNINGS, 'Retained Earnings', AccountType.Equity, 'credit'),
    
    // Revenue
    createAccount(STANDARD_ACCOUNTS.SALES_REVENUE, 'Sales Revenue', AccountType.Revenue, 'credit'),
    createAccount(STANDARD_ACCOUNTS.OTHER_REVENUE, 'Other Revenue', AccountType.Revenue, 'credit'),
    
    // Expenses
    createAccount(STANDARD_ACCOUNTS.COST_OF_GOODS_SOLD, 'Cost of Goods Sold', AccountType.Expense, 'debit'),
    createAccount(STANDARD_ACCOUNTS.OPERATING_EXPENSES, 'Operating Expenses', AccountType.Expense, 'debit'),
    createAccount(STANDARD_ACCOUNTS.SALARIES, 'Salaries', AccountType.Expense, 'debit'),
    createAccount(STANDARD_ACCOUNTS.RENT, 'Rent', AccountType.Expense, 'debit'),
    createAccount(STANDARD_ACCOUNTS.UTILITIES, 'Utilities', AccountType.Expense, 'debit')
  ];
}

/**
 * Initializes a ledger with standard chart of accounts
 */
export function initializeLedger(): Ledger {
  const ledger = createLedger();
  const accounts = createStandardChartOfAccounts();
  
  for (const account of accounts) {
    addAccount(ledger, account);
  }
  
  return ledger;
}
