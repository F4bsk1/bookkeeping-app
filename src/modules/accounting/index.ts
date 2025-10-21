/**
 * Double-Entry Bookkeeping System
 * Production-ready TypeScript accounting engine
 * 
 * This module provides a complete double-entry bookkeeping system with:
 * - Ledger-based architecture
 * - Journal entry validation
 * - Financial statement generation
 * - Inventory management with moving-average costing
 * - Comprehensive error handling
 * - Strong TypeScript typing
 */

// Core types and enums
export * from './accounts';

// Core accounting functions
export {
  createLedger,
  createAccount,
  addAccount,
  validateJournalEntry,
  postEntry,
  trialBalance,
  incomeStatement,
  balanceSheet,
  createStandardChartOfAccounts,
  initializeLedger
} from './accounting';

// Inventory management
export {
  InventoryManager,
  InventoryItem,
  InventoryState,
  InventoryTransaction,
  PurchaseInventoryParams,
  SellInventoryParams,
  CustomerPaymentParams,
  VendorPaymentParams
} from './inventory';

// Demo and examples
export {
  runAccountingDemo,
  runValidationDemo
} from './examples/demo';

// Re-export commonly used constants
export { STANDARD_ACCOUNTS } from './accounts';
