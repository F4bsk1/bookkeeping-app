/**
 * Comprehensive test suite for the double-entry bookkeeping system
 * Validates all core functionality and edge cases
 */

import { 
  initializeLedger, 
  trialBalance, 
  incomeStatement, 
  balanceSheet,
  postEntry,
  createAccount,
  addAccount,
  validateJournalEntry,
  STANDARD_ACCOUNTS,
  AccountType
} from '../accounting';
import { InventoryManager } from '../inventory';

/**
 * Test suite runner
 */
export function runAllTests(): { passed: number; failed: number; results: TestResult[] } {
  const results: TestResult[] = [];
  let passed = 0;
  let failed = 0;
  
  // Core functionality tests
  results.push(testLedgerInitialization());
  results.push(testJournalEntryValidation());
  results.push(testTrialBalance());
  results.push(testIncomeStatement());
  results.push(testBalanceSheet());
  results.push(testInventorySystem());
  results.push(testErrorHandling());
  results.push(testComplexWorkflow());
  
  // Count results
  for (const result of results) {
    if (result.passed) {
      passed++;
    } else {
      failed++;
    }
  }
  
  return { passed, failed, results };
}

interface TestResult {
  name: string;
  passed: boolean;
  message: string;
  details?: any;
}

/**
 * Test ledger initialization
 */
function testLedgerInitialization(): TestResult {
  try {
    const ledger = initializeLedger();
    
    if (ledger.accounts.length === 0) {
      return {
        name: 'Ledger Initialization',
        passed: false,
        message: 'Ledger should have accounts after initialization'
      };
    }
    
    if (ledger.entries.length !== 0) {
      return {
        name: 'Ledger Initialization',
        passed: false,
        message: 'Ledger should start with no entries'
      };
    }
    
    // Check for required accounts
    const requiredAccounts = [
      STANDARD_ACCOUNTS.CASH,
      STANDARD_ACCOUNTS.ACCOUNTS_RECEIVABLE,
      STANDARD_ACCOUNTS.INVENTORY,
      STANDARD_ACCOUNTS.ACCOUNTS_PAYABLE,
      STANDARD_ACCOUNTS.SALES_REVENUE,
      STANDARD_ACCOUNTS.COST_OF_GOODS_SOLD
    ];
    
    for (const accountId of requiredAccounts) {
      if (!ledger.accounts.some(acc => acc.id === accountId)) {
        return {
          name: 'Ledger Initialization',
          passed: false,
          message: `Required account ${accountId} not found`
        };
      }
    }
    
    return {
      name: 'Ledger Initialization',
      passed: true,
      message: 'Ledger initialized successfully with all required accounts'
    };
  } catch (error) {
    return {
      name: 'Ledger Initialization',
      passed: false,
      message: `Error during initialization: ${error}`
    };
  }
}

/**
 * Test journal entry validation
 */
function testJournalEntryValidation(): TestResult {
  try {
    const ledger = initializeLedger();
    
    // Test balanced entry
    const balancedEntry = {
      id: 'JE-001',
      date: '2025-01-01',
      memo: 'Test entry',
      lines: [
        { accountId: STANDARD_ACCOUNTS.CASH, debit: 1000, credit: 0 },
        { accountId: STANDARD_ACCOUNTS.SALES_REVENUE, debit: 0, credit: 1000 }
      ]
    };
    
    const balancedResult = validateJournalEntry(ledger, balancedEntry);
    if (!balancedResult.isValid) {
      return {
        name: 'Journal Entry Validation',
        passed: false,
        message: 'Balanced entry should be valid',
        details: balancedResult.errors
      };
    }
    
    // Test unbalanced entry
    const unbalancedEntry = {
      id: 'JE-002',
      date: '2025-01-01',
      memo: 'Unbalanced test',
      lines: [
        { accountId: STANDARD_ACCOUNTS.CASH, debit: 1000, credit: 0 },
        { accountId: STANDARD_ACCOUNTS.SALES_REVENUE, debit: 0, credit: 500 }
      ]
    };
    
    const unbalancedResult = validateJournalEntry(ledger, unbalancedEntry);
    if (unbalancedResult.isValid) {
      return {
        name: 'Journal Entry Validation',
        passed: false,
        message: 'Unbalanced entry should be invalid'
      };
    }
    
    // Test non-existent account
    const invalidAccountEntry = {
      id: 'JE-003',
      date: '2025-01-01',
      memo: 'Invalid account test',
      lines: [
        { accountId: 'NON-EXISTENT', debit: 1000, credit: 0 },
        { accountId: STANDARD_ACCOUNTS.CASH, debit: 0, credit: 1000 }
      ]
    };
    
    const invalidAccountResult = validateJournalEntry(ledger, invalidAccountEntry);
    if (invalidAccountResult.isValid) {
      return {
        name: 'Journal Entry Validation',
        passed: false,
        message: 'Entry with non-existent account should be invalid'
      };
    }
    
    return {
      name: 'Journal Entry Validation',
      passed: true,
      message: 'All validation tests passed'
    };
  } catch (error) {
    return {
      name: 'Journal Entry Validation',
      passed: false,
      message: `Error during validation testing: ${error}`
    };
  }
}

/**
 * Test trial balance generation
 */
function testTrialBalance(): TestResult {
  try {
    const ledger = initializeLedger();
    
    // Add some test transactions
    postEntry(ledger, {
      id: 'JE-001',
      date: '2025-01-01',
      memo: 'Initial investment',
      lines: [
        { accountId: STANDARD_ACCOUNTS.CASH, debit: 10000, credit: 0 },
        { accountId: STANDARD_ACCOUNTS.OWNER_EQUITY, debit: 0, credit: 10000 }
      ]
    });
    
    postEntry(ledger, {
      id: 'JE-002',
      date: '2025-01-02',
      memo: 'Purchase inventory',
      lines: [
        { accountId: STANDARD_ACCOUNTS.INVENTORY, debit: 2000, credit: 0 },
        { accountId: STANDARD_ACCOUNTS.CASH, debit: 0, credit: 2000 }
      ]
    });
    
    const tb = trialBalance(ledger, '2025-01-01', '2025-01-31');
    
    if (!tb.isBalanced) {
      return {
        name: 'Trial Balance',
        passed: false,
        message: 'Trial balance should be balanced',
        details: { totalDebits: tb.totalDebits, totalCredits: tb.totalCredits }
      };
    }
    
    if (tb.totalDebits !== tb.totalCredits) {
      return {
        name: 'Trial Balance',
        passed: false,
        message: 'Total debits should equal total credits'
      };
    }
    
    return {
      name: 'Trial Balance',
      passed: true,
      message: 'Trial balance generated correctly'
    };
  } catch (error) {
    return {
      name: 'Trial Balance',
      passed: false,
      message: `Error during trial balance testing: ${error}`
    };
  }
}

/**
 * Test income statement generation
 */
function testIncomeStatement(): TestResult {
  try {
    const ledger = initializeLedger();
    
    // Add revenue and expense transactions
    postEntry(ledger, {
      id: 'JE-001',
      date: '2025-01-01',
      memo: 'Initial investment',
      lines: [
        { accountId: STANDARD_ACCOUNTS.CASH, debit: 10000, credit: 0 },
        { accountId: STANDARD_ACCOUNTS.OWNER_EQUITY, debit: 0, credit: 10000 }
      ]
    });
    
    postEntry(ledger, {
      id: 'JE-002',
      date: '2025-01-15',
      memo: 'Sales revenue',
      lines: [
        { accountId: STANDARD_ACCOUNTS.CASH, debit: 5000, credit: 0 },
        { accountId: STANDARD_ACCOUNTS.SALES_REVENUE, debit: 0, credit: 5000 }
      ]
    });
    
    postEntry(ledger, {
      id: 'JE-003',
      date: '2025-01-20',
      memo: 'COGS',
      lines: [
        { accountId: STANDARD_ACCOUNTS.COST_OF_GOODS_SOLD, debit: 2000, credit: 0 },
        { accountId: STANDARD_ACCOUNTS.INVENTORY, debit: 0, credit: 2000 }
      ]
    });
    
    const is = incomeStatement(ledger, '2025-01-01', '2025-01-31');
    
    if (is.revenue.sales !== 5000) {
      return {
        name: 'Income Statement',
        passed: false,
        message: 'Sales revenue should be 5000',
        details: { actual: is.revenue.sales, expected: 5000 }
      };
    }
    
    if (is.expenses.costOfGoodsSold !== 2000) {
      return {
        name: 'Income Statement',
        passed: false,
        message: 'COGS should be 2000',
        details: { actual: is.expenses.costOfGoodsSold, expected: 2000 }
      };
    }
    
    if (is.netIncome !== 3000) {
      return {
        name: 'Income Statement',
        passed: false,
        message: 'Net income should be 3000',
        details: { actual: is.netIncome, expected: 3000 }
      };
    }
    
    return {
      name: 'Income Statement',
      passed: true,
      message: 'Income statement generated correctly'
    };
  } catch (error) {
    return {
      name: 'Income Statement',
      passed: false,
      message: `Error during income statement testing: ${error}`
    };
  }
}

/**
 * Test balance sheet generation
 */
function testBalanceSheet(): TestResult {
  try {
    const ledger = initializeLedger();
    
    // Add transactions to create a balanced balance sheet
    postEntry(ledger, {
      id: 'JE-001',
      date: '2025-01-01',
      memo: 'Initial investment',
      lines: [
        { accountId: STANDARD_ACCOUNTS.CASH, debit: 10000, credit: 0 },
        { accountId: STANDARD_ACCOUNTS.OWNER_EQUITY, debit: 0, credit: 10000 }
      ]
    });
    
    postEntry(ledger, {
      id: 'JE-002',
      date: '2025-01-15',
      memo: 'Sales revenue',
      lines: [
        { accountId: STANDARD_ACCOUNTS.CASH, debit: 5000, credit: 0 },
        { accountId: STANDARD_ACCOUNTS.SALES_REVENUE, debit: 0, credit: 5000 }
      ]
    });
    
    const bs = balanceSheet(ledger, '2025-01-31');
    
    if (!bs.isBalanced) {
      return {
        name: 'Balance Sheet',
        passed: false,
        message: 'Balance sheet should be balanced',
        details: { 
          assets: bs.assets.totalAssets, 
          liabilities: bs.liabilities.totalLiabilities,
          equity: bs.equity.totalEquity,
          difference: bs.balanceDifference
        }
      };
    }
    
    if (bs.assets.totalAssets !== 15000) {
      return {
        name: 'Balance Sheet',
        passed: false,
        message: 'Total assets should be 15000',
        details: { actual: bs.assets.totalAssets, expected: 15000 }
      };
    }
    
    return {
      name: 'Balance Sheet',
      passed: true,
      message: 'Balance sheet generated correctly'
    };
  } catch (error) {
    return {
      name: 'Balance Sheet',
      passed: false,
      message: `Error during balance sheet testing: ${error}`
    };
  }
}

/**
 * Test inventory system
 */
function testInventorySystem(): TestResult {
  try {
    const ledger = initializeLedger();
    const inventoryManager = new InventoryManager(ledger);
    
    // Add inventory item
    inventoryManager.addItem('test-item', 'Test Item', 'TEST-001');
    
    // Purchase inventory
    const purchaseResult = inventoryManager.purchaseInventory('test-item', {
      qty: 10,
      unitCost: 100,
      payFromCash: true
    });
    
    if (!purchaseResult.success) {
      return {
        name: 'Inventory System',
        passed: false,
        message: 'Inventory purchase should succeed',
        details: purchaseResult.error
      };
    }
    
    // Check inventory state
    const item = inventoryManager.getItem('test-item');
    if (!item) {
      return {
        name: 'Inventory System',
        passed: false,
        message: 'Inventory item should exist after creation'
      };
    }
    
    if (item.state.qty !== 10) {
      return {
        name: 'Inventory System',
        passed: false,
        message: 'Inventory quantity should be 10',
        details: { actual: item.state.qty, expected: 10 }
      };
    }
    
    if (item.state.avgCost !== 100) {
      return {
        name: 'Inventory System',
        passed: false,
        message: 'Average cost should be 100',
        details: { actual: item.state.avgCost, expected: 100 }
      };
    }
    
    // Sell inventory
    const saleResult = inventoryManager.sellInventory('test-item', {
      qty: 5,
      unitPrice: 150,
      salesTaxRate: 0.08,
      paidCash: true
    });
    
    if (!saleResult.success) {
      return {
        name: 'Inventory System',
        passed: false,
        message: 'Inventory sale should succeed',
        details: saleResult.error
      };
    }
    
    // Check updated inventory state
    if (item.state.qty !== 5) {
      return {
        name: 'Inventory System',
        passed: false,
        message: 'Inventory quantity should be 5 after sale',
        details: { actual: item.state.qty, expected: 5 }
      };
    }
    
    return {
      name: 'Inventory System',
      passed: true,
      message: 'Inventory system working correctly'
    };
  } catch (error) {
    return {
      name: 'Inventory System',
      passed: false,
      message: `Error during inventory testing: ${error}`
    };
  }
}

/**
 * Test error handling
 */
function testErrorHandling(): TestResult {
  try {
    const ledger = initializeLedger();
    
    // Test various error conditions
    const errorTests = [
      {
        name: 'Unbalanced entry',
        entry: {
          id: 'JE-001',
          date: '2025-01-01',
          memo: 'Unbalanced',
          lines: [
            { accountId: STANDARD_ACCOUNTS.CASH, debit: 1000, credit: 0 },
            { accountId: STANDARD_ACCOUNTS.SALES_REVENUE, debit: 0, credit: 500 }
          ]
        },
        shouldFail: true
      },
      {
        name: 'Non-existent account',
        entry: {
          id: 'JE-002',
          date: '2025-01-01',
          memo: 'Invalid account',
          lines: [
            { accountId: 'INVALID', debit: 1000, credit: 0 },
            { accountId: STANDARD_ACCOUNTS.CASH, debit: 0, credit: 1000 }
          ]
        },
        shouldFail: true
      },
      {
        name: 'Negative amounts',
        entry: {
          id: 'JE-003',
          date: '2025-01-01',
          memo: 'Negative amounts',
          lines: [
            { accountId: STANDARD_ACCOUNTS.CASH, debit: -1000, credit: 0 },
            { accountId: STANDARD_ACCOUNTS.SALES_REVENUE, debit: 0, credit: 1000 }
          ]
        },
        shouldFail: true
      }
    ];
    
    for (const test of errorTests) {
      const result = postEntry(ledger, test.entry);
      if (test.shouldFail && result.isValid) {
        return {
          name: 'Error Handling',
          passed: false,
          message: `${test.name} should have failed but didn't`
        };
      }
      if (!test.shouldFail && !result.isValid) {
        return {
          name: 'Error Handling',
          passed: false,
          message: `${test.name} should have succeeded but failed`
        };
      }
    }
    
    return {
      name: 'Error Handling',
      passed: true,
      message: 'All error handling tests passed'
    };
  } catch (error) {
    return {
      name: 'Error Handling',
      passed: false,
      message: `Error during error handling testing: ${error}`
    };
  }
}

/**
 * Test complex workflow
 */
function testComplexWorkflow(): TestResult {
  try {
    const ledger = initializeLedger();
    const inventoryManager = new InventoryManager(ledger);
    
    // Add inventory items
    inventoryManager.addItem('laptop', 'Laptop', 'LAPTOP-001');
    inventoryManager.addItem('chair', 'Chair', 'CHAIR-001');
    
    // Complex workflow
    const steps = [
      () => postEntry(ledger, {
        id: 'JE-001',
        date: '2025-01-01',
        memo: 'Initial investment',
        lines: [
          { accountId: STANDARD_ACCOUNTS.CASH, debit: 50000, credit: 0 },
          { accountId: STANDARD_ACCOUNTS.OWNER_EQUITY, debit: 0, credit: 50000 }
        ]
      }),
      
      () => inventoryManager.purchaseInventory('laptop', {
        qty: 20,
        unitCost: 800,
        payFromCash: true
      }),
      
      () => inventoryManager.purchaseInventory('chair', {
        qty: 50,
        unitCost: 150,
        payFromCash: false
      }),
      
      () => inventoryManager.sellInventory('laptop', {
        qty: 5,
        unitPrice: 1200,
        salesTaxRate: 0.08,
        paidCash: true
      }),
      
      () => inventoryManager.sellInventory('chair', {
        qty: 10,
        unitPrice: 250,
        salesTaxRate: 0.08,
        paidCash: false
      }),
      
      () => inventoryManager.receiveCustomerPayment({
        customerId: 'CUST-001',
        amount: 2700 // 10 chairs * $250 * 1.08
      }),
      
      () => inventoryManager.payVendor({
        vendorId: 'VENDOR-001',
        amount: 7500 // 50 chairs * $150
      })
    ];
    
    // Execute all steps
    for (let i = 0; i < steps.length; i++) {
      const result = steps[i]();
      if (!result.success && !result.isValid) {
        return {
          name: 'Complex Workflow',
          passed: false,
          message: `Step ${i + 1} failed: ${result.error || result.errors?.map(e => e.message).join(', ')}`
        };
      }
    }
    
    // Verify final state
    const tb = trialBalance(ledger, '2025-01-01', '2025-01-31');
    if (!tb.isBalanced) {
      return {
        name: 'Complex Workflow',
        passed: false,
        message: 'Final trial balance should be balanced',
        details: { totalDebits: tb.totalDebits, totalCredits: tb.totalCredits }
      };
    }
    
    const bs = balanceSheet(ledger, '2025-01-31');
    if (!bs.isBalanced) {
      return {
        name: 'Complex Workflow',
        passed: false,
        message: 'Final balance sheet should be balanced',
        details: { 
          assets: bs.assets.totalAssets,
          liabilities: bs.liabilities.totalLiabilities,
          equity: bs.equity.totalEquity,
          difference: bs.balanceDifference
        }
      };
    }
    
    return {
      name: 'Complex Workflow',
      passed: true,
      message: 'Complex workflow completed successfully'
    };
  } catch (error) {
    return {
      name: 'Complex Workflow',
      passed: false,
      message: `Error during complex workflow testing: ${error}`
    };
  }
}

// Note: This file is designed to be imported and used in the browser environment
// The tests can be run by calling runAllTests() directly
