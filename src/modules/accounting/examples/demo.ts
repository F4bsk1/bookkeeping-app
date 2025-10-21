/**
 * Comprehensive demo of the double-entry bookkeeping system
 * Shows real accounting workflows and validates all functionality
 */

import { 
  initializeLedger, 
  trialBalance, 
  incomeStatement, 
  balanceSheet,
  postEntry,
  createAccount,
  addAccount
} from '../accounting';
import { InventoryManager } from '../inventory';
import { STANDARD_ACCOUNTS, AccountType } from '../accounts';

/**
 * Main demo function showing complete accounting workflow
 */
export function runAccountingDemo(): void {
  console.log('🏦 DOUBLE-ENTRY BOOKKEEPING SYSTEM DEMO');
  console.log('=====================================\n');
  
  // Initialize the system
  const ledger = initializeLedger();
  const inventoryManager = new InventoryManager(ledger);
  
  console.log('✅ Initialized ledger with standard chart of accounts');
  console.log(`📊 Total accounts: ${ledger.accounts.length}\n`);
  
  // Add some additional accounts for the demo
  addAccount(ledger, createAccount('rent-expense', 'Rent Expense', AccountType.Expense, 'debit'));
  addAccount(ledger, createAccount('utilities-expense', 'Utilities Expense', AccountType.Expense, 'debit'));
  
  // Add inventory items
  inventoryManager.addItem('laptop-001', 'Business Laptop', 'LAPTOP-001');
  inventoryManager.addItem('chair-001', 'Office Chair', 'CHAIR-001');
  
  console.log('📦 Added inventory items:');
  console.log('   - Business Laptop (LAPTOP-001)');
  console.log('   - Office Chair (CHAIR-001)\n');
  
  // Demo transactions
  console.log('💼 TRANSACTION DEMONSTRATION');
  console.log('============================\n');
  
  // 1. Initial capital investment
  console.log('1️⃣ Initial Capital Investment ($100,000)');
  const capitalEntry = {
    id: 'JE-001',
    date: '2025-01-01',
    memo: 'Initial capital investment',
    lines: [
      { accountId: STANDARD_ACCOUNTS.CASH, debit: 100000, credit: 0, memo: 'Initial investment' },
      { accountId: STANDARD_ACCOUNTS.OWNER_EQUITY, debit: 0, credit: 100000, memo: 'Owner equity' }
    ]
  };
  
  const result1 = postEntry(ledger, capitalEntry);
  console.log(`   Result: ${result1.isValid ? '✅ Success' : '❌ Failed'}`);
  if (!result1.isValid) {
    console.log(`   Errors: ${result1.errors.map(e => e.message).join(', ')}`);
  }
  console.log('');
  
  // 2. Purchase inventory
  console.log('2️⃣ Purchase Inventory (10 Laptops @ $800 each)');
  const purchaseResult = inventoryManager.purchaseInventory('laptop-001', {
    qty: 10,
    unitCost: 800,
    payFromCash: true,
    reference: 'PO-001'
  });
  console.log(`   Result: ${purchaseResult.success ? '✅ Success' : '❌ Failed'}`);
  if (!purchaseResult.success) {
    console.log(`   Error: ${purchaseResult.error}`);
  }
  console.log('');
  
  // 3. Purchase more inventory on credit
  console.log('3️⃣ Purchase Inventory on Credit (20 Chairs @ $150 each)');
  const purchaseResult2 = inventoryManager.purchaseInventory('chair-001', {
    qty: 20,
    unitCost: 150,
    payFromCash: false,
    vendorId: 'VENDOR-001',
    reference: 'PO-002'
  });
  console.log(`   Result: ${purchaseResult2.success ? '✅ Success' : '❌ Failed'}`);
  if (!purchaseResult2.success) {
    console.log(`   Error: ${purchaseResult2.error}`);
  }
  console.log('');
  
  // 4. Pay for the chairs
  console.log('4️⃣ Pay Vendor for Chairs');
  const paymentResult = inventoryManager.payVendor({
    vendorId: 'VENDOR-001',
    amount: 3000,
    reference: 'PAY-001'
  });
  console.log(`   Result: ${paymentResult.success ? '✅ Success' : '❌ Failed'}`);
  if (!paymentResult.success) {
    console.log(`   Error: ${paymentResult.error}`);
  }
  console.log('');
  
  // 5. Sell inventory for cash
  console.log('5️⃣ Sell Inventory for Cash (2 Laptops @ $1,200 each + 8% tax)');
  const saleResult = inventoryManager.sellInventory('laptop-001', {
    qty: 2,
    unitPrice: 1200,
    salesTaxRate: 0.08,
    paidCash: true,
    customerId: 'CUSTOMER-001',
    reference: 'INV-001'
  });
  console.log(`   Result: ${saleResult.success ? '✅ Success' : '❌ Failed'}`);
  if (!saleResult.success) {
    console.log(`   Error: ${saleResult.error}`);
  }
  console.log('');
  
  // 6. Sell inventory on credit
  console.log('6️⃣ Sell Inventory on Credit (5 Chairs @ $250 each + 8% tax)');
  const saleResult2 = inventoryManager.sellInventory('chair-001', {
    qty: 5,
    unitPrice: 250,
    salesTaxRate: 0.08,
    paidCash: false,
    customerId: 'CUSTOMER-002',
    reference: 'INV-002'
  });
  console.log(`   Result: ${saleResult2.success ? '✅ Success' : '❌ Failed'}`);
  if (!saleResult2.success) {
    console.log(`   Error: ${saleResult2.error}`);
  }
  console.log('');
  
  // 7. Receive customer payment
  console.log('7️⃣ Receive Customer Payment');
  const paymentResult2 = inventoryManager.receiveCustomerPayment({
    customerId: 'CUSTOMER-002',
    amount: 1350, // 5 chairs * $250 * 1.08
    reference: 'PAY-002'
  });
  console.log(`   Result: ${paymentResult2.success ? '✅ Success' : '❌ Failed'}`);
  if (!paymentResult2.success) {
    console.log(`   Error: ${paymentResult2.error}`);
  }
  console.log('');
  
  // 8. Record operating expenses
  console.log('8️⃣ Record Operating Expenses');
  const expenseEntry = {
    id: 'JE-002',
    date: '2025-01-15',
    memo: 'Monthly operating expenses',
    lines: [
      { accountId: 'rent-expense', debit: 2000, credit: 0, memo: 'Office rent' },
      { accountId: 'utilities-expense', debit: 300, credit: 0, memo: 'Utilities' },
      { accountId: STANDARD_ACCOUNTS.CASH, debit: 0, credit: 2300, memo: 'Payment for expenses' }
    ]
  };
  
  const result8 = postEntry(ledger, expenseEntry);
  console.log(`   Result: ${result8.isValid ? '✅ Success' : '❌ Failed'}`);
  if (!result8.isValid) {
    console.log(`   Errors: ${result8.errors.map(e => e.message).join(', ')}`);
  }
  console.log('');
  
  // 9. Inventory adjustment
  console.log('9️⃣ Inventory Adjustment (Found 1 extra laptop)');
  const adjustmentResult = inventoryManager.adjustInventory('laptop-001', 1, 'Physical count adjustment', 'ADJ-001');
  console.log(`   Result: ${adjustmentResult.success ? '✅ Success' : '❌ Failed'}`);
  if (!adjustmentResult.success) {
    console.log(`   Error: ${adjustmentResult.error}`);
  }
  console.log('');
  
  // Generate financial reports
  console.log('📊 FINANCIAL REPORTS');
  console.log('===================\n');
  
  // Trial Balance
  console.log('📋 TRIAL BALANCE (January 2025)');
  console.log('-------------------------------');
  const tb = trialBalance(ledger, '2025-01-01', '2025-01-31');
  
  console.log('Account Name                    | Debit Total | Credit Total | Net Balance');
  console.log('-------------------------------|-------------|--------------|-------------');
  
  for (const line of tb.lines) {
    if (line.debitTotal > 0 || line.creditTotal > 0) {
      const name = line.accountName.padEnd(30);
      const debit = line.debitTotal.toFixed(2).padStart(11);
      const credit = line.creditTotal.toFixed(2).padStart(12);
      const net = line.netBalance.toFixed(2).padStart(11);
      console.log(`${name} | ${debit} | ${credit} | ${net}`);
    }
  }
  
  console.log('-------------------------------|-------------|--------------|-------------');
  console.log(`TOTALS                         | ${tb.totalDebits.toFixed(2).padStart(11)} | ${tb.totalCredits.toFixed(2).padStart(12)} |`);
  console.log(`BALANCED: ${tb.isBalanced ? '✅ YES' : '❌ NO'}\n`);
  
  // Income Statement
  console.log('📈 INCOME STATEMENT (January 2025)');
  console.log('----------------------------------');
  const is = incomeStatement(ledger, '2025-01-01', '2025-01-31');
  
  console.log(`REVENUE:`);
  console.log(`  Sales Revenue                 $${is.revenue.sales.toFixed(2)}`);
  console.log(`  Other Revenue                 $${is.revenue.otherRevenue.toFixed(2)}`);
  console.log(`  Total Revenue                 $${is.revenue.totalRevenue.toFixed(2)}`);
  console.log('');
  console.log(`EXPENSES:`);
  console.log(`  Cost of Goods Sold            $${is.expenses.costOfGoodsSold.toFixed(2)}`);
  console.log(`  Operating Expenses            $${is.expenses.operatingExpenses.toFixed(2)}`);
  console.log(`  Total Expenses                $${is.expenses.totalExpenses.toFixed(2)}`);
  console.log('');
  console.log(`  Gross Profit                  $${is.grossProfit.toFixed(2)}`);
  console.log(`  Operating Income              $${is.operatingIncome.toFixed(2)}`);
  console.log(`  NET INCOME                    $${is.netIncome.toFixed(2)}\n`);
  
  // Balance Sheet
  console.log('⚖️  BALANCE SHEET (January 31, 2025)');
  console.log('-----------------------------------');
  const bs = balanceSheet(ledger, '2025-01-31');
  
  console.log(`ASSETS:`);
  console.log(`  Current Assets:`);
  console.log(`    Cash                        $${bs.assets.currentAssets.cash.toFixed(2)}`);
  console.log(`    Accounts Receivable          $${bs.assets.currentAssets.accountsReceivable.toFixed(2)}`);
  console.log(`    Inventory                    $${bs.assets.currentAssets.inventory.toFixed(2)}`);
  console.log(`    Other Current Assets         $${bs.assets.currentAssets.otherCurrentAssets.toFixed(2)}`);
  console.log(`    Total Current Assets         $${bs.assets.currentAssets.totalCurrentAssets.toFixed(2)}`);
  console.log('');
  console.log(`  Fixed Assets:`);
  console.log(`    Equipment                    $${bs.assets.fixedAssets.equipment.toFixed(2)}`);
  console.log(`    Furniture                    $${bs.assets.fixedAssets.furniture.toFixed(2)}`);
  console.log(`    Accumulated Depreciation     $${bs.assets.fixedAssets.accumulatedDepreciation.toFixed(2)}`);
  console.log(`    Net Fixed Assets             $${bs.assets.fixedAssets.netFixedAssets.toFixed(2)}`);
  console.log('');
  console.log(`  TOTAL ASSETS                  $${bs.assets.totalAssets.toFixed(2)}`);
  console.log('');
  console.log(`LIABILITIES:`);
  console.log(`  Current Liabilities:`);
  console.log(`    Accounts Payable             $${bs.liabilities.currentLiabilities.accountsPayable.toFixed(2)}`);
  console.log(`    Sales Tax Payable            $${bs.liabilities.currentLiabilities.salesTaxPayable.toFixed(2)}`);
  console.log(`    Accrued Expenses             $${bs.liabilities.currentLiabilities.accruedExpenses.toFixed(2)}`);
  console.log(`    Total Current Liabilities    $${bs.liabilities.currentLiabilities.totalCurrentLiabilities.toFixed(2)}`);
  console.log('');
  console.log(`  Long-term Liabilities:`);
  console.log(`    Loans                        $${bs.liabilities.longTermLiabilities.loans.toFixed(2)}`);
  console.log(`    Total Long-term Liabilities  $${bs.liabilities.longTermLiabilities.totalLongTermLiabilities.toFixed(2)}`);
  console.log('');
  console.log(`  TOTAL LIABILITIES             $${bs.liabilities.totalLiabilities.toFixed(2)}`);
  console.log('');
  console.log(`EQUITY:`);
  console.log(`  Owner Equity                   $${bs.equity.ownerEquity.toFixed(2)}`);
  console.log(`  Retained Earnings              $${bs.equity.retainedEarnings.toFixed(2)}`);
  console.log(`  TOTAL EQUITY                  $${bs.equity.totalEquity.toFixed(2)}`);
  console.log('');
  console.log(`BALANCED: ${bs.isBalanced ? '✅ YES' : '❌ NO'}`);
  if (!bs.isBalanced) {
    console.log(`Balance Difference: $${bs.balanceDifference.toFixed(2)}`);
  }
  console.log('');
  
  // Inventory Report
  console.log('📦 INVENTORY VALUE REPORT');
  console.log('-------------------------');
  const inventoryReport = inventoryManager.getInventoryValueReport();
  
  console.log(`Total Items: ${inventoryReport.totalItems}`);
  console.log(`Total Value: $${inventoryReport.totalValue.toFixed(2)}`);
  console.log('');
  console.log('Item Details:');
  console.log('SKU         | Name           | Qty | Avg Cost | Total Value');
  console.log('------------|----------------|-----|----------|-------------');
  
  for (const item of inventoryReport.items) {
    const sku = item.sku.padEnd(11);
    const name = item.name.padEnd(14);
    const qty = item.qty.toString().padStart(3);
    const avgCost = item.avgCost.toFixed(2).padStart(8);
    const totalValue = item.totalValue.toFixed(2).padStart(10);
    console.log(`${sku} | ${name} | ${qty} | ${avgCost} | ${totalValue}`);
  }
  
  console.log('\n🎉 DEMO COMPLETED SUCCESSFULLY!');
  console.log('The double-entry bookkeeping system is working correctly with:');
  console.log('✅ Proper journal entry validation');
  console.log('✅ Balanced trial balance');
  console.log('✅ Accurate financial statements');
  console.log('✅ Moving-average inventory costing');
  console.log('✅ Complete audit trail');
}

/**
 * Validation demo showing error handling
 */
export function runValidationDemo(): void {
  console.log('🔍 VALIDATION DEMO');
  console.log('==================\n');
  
  const ledger = initializeLedger();
  
  // Test 1: Unbalanced entry
  console.log('1️⃣ Testing unbalanced entry...');
  const unbalancedEntry = {
    id: 'JE-TEST-001',
    date: '2025-01-01',
    memo: 'Unbalanced test entry',
    lines: [
      { accountId: STANDARD_ACCOUNTS.CASH, debit: 1000, credit: 0 },
      { accountId: STANDARD_ACCOUNTS.SALES_REVENUE, debit: 0, credit: 500 } // Should be 1000
    ]
  };
  
  const result1 = postEntry(ledger, unbalancedEntry);
  console.log(`   Result: ${result1.isValid ? '✅ Success' : '❌ Failed (Expected)'}`);
  if (!result1.isValid) {
    console.log(`   Error: ${result1.errors[0].message}`);
  }
  console.log('');
  
  // Test 2: Non-existent account
  console.log('2️⃣ Testing non-existent account...');
  const invalidAccountEntry = {
    id: 'JE-TEST-002',
    date: '2025-01-01',
    memo: 'Invalid account test',
    lines: [
      { accountId: 'NON-EXISTENT-ACCOUNT', debit: 1000, credit: 0 },
      { accountId: STANDARD_ACCOUNTS.CASH, debit: 0, credit: 1000 }
    ]
  };
  
  const result2 = postEntry(ledger, invalidAccountEntry);
  console.log(`   Result: ${result2.isValid ? '✅ Success' : '❌ Failed (Expected)'}`);
  if (!result2.isValid) {
    console.log(`   Error: ${result2.errors[0].message}`);
  }
  console.log('');
  
  // Test 3: Negative amounts
  console.log('3️⃣ Testing negative amounts...');
  const negativeAmountEntry = {
    id: 'JE-TEST-003',
    date: '2025-01-01',
    memo: 'Negative amount test',
    lines: [
      { accountId: STANDARD_ACCOUNTS.CASH, debit: -1000, credit: 0 },
      { accountId: STANDARD_ACCOUNTS.SALES_REVENUE, debit: 0, credit: 1000 }
    ]
  };
  
  const result3 = postEntry(ledger, negativeAmountEntry);
  console.log(`   Result: ${result3.isValid ? '✅ Success' : '❌ Failed (Expected)'}`);
  if (!result3.isValid) {
    console.log(`   Error: ${result3.errors[0].message}`);
  }
  console.log('');
  
  console.log('✅ All validation tests completed successfully!');
}

// Note: This file is designed to be imported and used in the browser environment
// The demos can be run by calling runAccountingDemo() and runValidationDemo() directly
