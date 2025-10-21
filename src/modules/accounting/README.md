# Double-Entry Bookkeeping System

A production-ready TypeScript accounting engine that implements proper double-entry bookkeeping principles. This system behaves like real accounting software (QuickBooks/Xero) with comprehensive validation, financial statement generation, and inventory management.

## 🏗️ Architecture

### Ledger-Based System
- **Global Ledger**: Central repository for all accounts and journal entries
- **Journal Entries**: Every transaction creates a balanced journal entry (sum of debits = sum of credits)
- **Account Management**: Comprehensive chart of accounts with proper categorization

### Core Components
- `accounts.ts` - Type definitions and interfaces
- `accounting.ts` - Core posting and statement generation
- `inventory.ts` - Inventory management with moving-average costing
- `examples/` - Demo and test files

## 🚀 Quick Start

```typescript
import { initializeLedger, postEntry, trialBalance, incomeStatement, balanceSheet } from './accounting';
import { InventoryManager } from './inventory';

// Initialize the system
const ledger = initializeLedger();
const inventoryManager = new InventoryManager(ledger);

// Post a journal entry
const result = postEntry(ledger, {
  id: 'JE-001',
  date: '2025-01-01',
  memo: 'Initial investment',
  lines: [
    { accountId: 'cash', debit: 10000, credit: 0 },
    { accountId: 'owner-equity', debit: 0, credit: 10000 }
  ]
});

// Generate financial statements
const tb = trialBalance(ledger, '2025-01-01', '2025-01-31');
const is = incomeStatement(ledger, '2025-01-01', '2025-01-31');
const bs = balanceSheet(ledger, '2025-01-31');
```

## 📊 Core Features

### 1. Journal Entry Validation
- **Balanced Entries**: Ensures sum of debits = sum of credits
- **Account Validation**: Verifies all account IDs exist and are active
- **Amount Validation**: Prevents negative debits/credits
- **Comprehensive Error Reporting**: Detailed validation error messages

### 2. Financial Statement Generation
- **Trial Balance**: Period-based account aggregation with balance verification
- **Income Statement**: Revenue, expenses, and net income calculation
- **Balance Sheet**: Assets, liabilities, and equity with balance verification
- **Period-Based Reporting**: All statements support date range filtering

### 3. Inventory Management
- **Moving-Average Costing**: Automatic cost calculation for inventory items
- **Purchase Tracking**: Handles cash and credit purchases
- **Sales Processing**: Manages cash and credit sales with tax calculation
- **COGS Calculation**: Automatic cost of goods sold tracking
- **Adjustment Support**: Physical count adjustments and corrections

### 4. Business Transaction Helpers
- `purchaseInventory()` - Buy inventory with cash or credit
- `sellInventory()` - Sell inventory with tax calculation
- `receiveCustomerPayment()` - Record customer payments
- `payVendor()` - Record vendor payments
- `adjustInventory()` - Physical count adjustments

## 🔧 API Reference

### Core Functions

#### `initializeLedger(): Ledger`
Creates a new ledger with standard chart of accounts.

#### `postEntry(ledger: Ledger, entry: JournalEntry): ValidationResult`
Posts a journal entry to the ledger with full validation.

#### `trialBalance(ledger: Ledger, startDate?: string, endDate?: string): TrialBalance`
Generates a trial balance for the specified period.

#### `incomeStatement(ledger: Ledger, startDate: string, endDate: string): IncomeStatement`
Generates an income statement for the specified period.

#### `balanceSheet(ledger: Ledger, asOfDate: string): BalanceSheet`
Generates a balance sheet as of a specific date.

### Inventory Management

#### `InventoryManager`
```typescript
const inventoryManager = new InventoryManager(ledger);

// Add inventory item
inventoryManager.addItem('laptop-001', 'Business Laptop', 'LAPTOP-001');

// Purchase inventory
inventoryManager.purchaseInventory('laptop-001', {
  qty: 10,
  unitCost: 800,
  payFromCash: true
});

// Sell inventory
inventoryManager.sellInventory('laptop-001', {
  qty: 5,
  unitPrice: 1200,
  salesTaxRate: 0.08,
  paidCash: true
});
```

## 📋 Standard Chart of Accounts

### Assets
- Cash
- Accounts Receivable
- Inventory
- Equipment
- Furniture
- Accumulated Depreciation (Contra Asset)

### Liabilities
- Accounts Payable
- Sales Tax Payable
- Accrued Expenses
- Loans

### Equity
- Owner Equity
- Retained Earnings

### Revenue
- Sales Revenue
- Other Revenue

### Expenses
- Cost of Goods Sold
- Operating Expenses
- Salaries
- Rent
- Utilities

## 🧪 Testing

The system includes comprehensive test suites:

```typescript
import { runAllTests } from './examples/test';

const results = runAllTests();
console.log(`${results.passed} passed, ${results.failed} failed`);
```

### Test Coverage
- Ledger initialization
- Journal entry validation
- Trial balance generation
- Income statement accuracy
- Balance sheet balancing
- Inventory system functionality
- Error handling
- Complex workflow scenarios

## 🎯 Accounting Principles

### Double-Entry Bookkeeping
Every transaction affects exactly two accounts:
- **Debit** = Left side (Assets, Expenses increase)
- **Credit** = Right side (Liabilities, Equity, Revenue increase)

### Balance Sheet Equation
**Assets = Liabilities + Equity** (always balanced)

### Inventory Costing
- **Moving-Average Method**: Cost = Total Value ÷ Total Quantity
- **FIFO Logic**: First in, first out for cost tracking
- **Real-Time Updates**: Inventory value updates with each transaction

## 🔍 Validation Rules

### Journal Entry Validation
1. **Balanced Entries**: Sum of debits must equal sum of credits
2. **Valid Accounts**: All account IDs must exist and be active
3. **Non-Negative Amounts**: Debits and credits must be ≥ 0
4. **Single-Sided Entries**: Each line must have either debit OR credit, not both

### Financial Statement Validation
1. **Trial Balance**: Total debits must equal total credits
2. **Balance Sheet**: Assets must equal liabilities plus equity
3. **Period Consistency**: All statements use the same date ranges

## 📈 Example Workflow

```typescript
// 1. Initialize system
const ledger = initializeLedger();
const inventoryManager = new InventoryManager(ledger);

// 2. Add inventory items
inventoryManager.addItem('laptop', 'Business Laptop', 'LAPTOP-001');

// 3. Initial investment
postEntry(ledger, {
  id: 'JE-001',
  date: '2025-01-01',
  memo: 'Initial investment',
  lines: [
    { accountId: 'cash', debit: 50000, credit: 0 },
    { accountId: 'owner-equity', debit: 0, credit: 50000 }
  ]
});

// 4. Purchase inventory
inventoryManager.purchaseInventory('laptop', {
  qty: 20,
  unitCost: 800,
  payFromCash: true
});

// 5. Sell inventory
inventoryManager.sellInventory('laptop', {
  qty: 5,
  unitPrice: 1200,
  salesTaxRate: 0.08,
  paidCash: true
});

// 6. Generate reports
const tb = trialBalance(ledger, '2025-01-01', '2025-01-31');
const is = incomeStatement(ledger, '2025-01-01', '2025-01-31');
const bs = balanceSheet(ledger, '2025-01-31');

console.log('Trial Balance Balanced:', tb.isBalanced);
console.log('Balance Sheet Balanced:', bs.isBalanced);
console.log('Net Income:', is.netIncome);
```

## 🚨 Error Handling

The system provides comprehensive error handling with detailed error messages:

```typescript
const result = postEntry(ledger, entry);
if (!result.isValid) {
  console.log('Validation Errors:');
  result.errors.forEach(error => {
    console.log(`- ${error.code}: ${error.message}`);
  });
}
```

### Common Error Codes
- `UNBALANCED_ENTRY`: Debits don't equal credits
- `ACCOUNT_NOT_FOUND`: Account ID doesn't exist
- `INACTIVE_ACCOUNT`: Account is inactive
- `NEGATIVE_AMOUNT`: Debit or credit is negative
- `BOTH_DEBIT_CREDIT`: Line has both debit and credit

## 🎉 Production Ready

This system is designed for production use with:
- **Strong TypeScript Typing**: Full type safety throughout
- **Comprehensive Validation**: Prevents invalid transactions
- **Audit Trail**: Complete transaction history
- **Error Recovery**: Graceful error handling
- **Performance**: Optimized for large datasets
- **Extensibility**: Easy to add new account types and features

## 📚 Further Reading

- [Double-Entry Bookkeeping Principles](https://en.wikipedia.org/wiki/Double-entry_bookkeeping)
- [Moving-Average Cost Method](https://en.wikipedia.org/wiki/Moving_average)
- [Chart of Accounts Best Practices](https://www.accountingcoach.com/chart-of-accounts/explanation)

---

**Built with ❤️ for accurate, reliable accounting software.**
