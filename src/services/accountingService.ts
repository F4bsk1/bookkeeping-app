/**
 * Accounting Service - Integrates the double-entry bookkeeping engine with the existing app
 * This service bridges the gap between the new accounting engine and the existing UI components
 */

import { 
  initializeLedger, 
  postEntry, 
  trialBalance, 
  incomeStatement, 
  balanceSheet,
  Ledger,
  JournalEntry,
  STANDARD_ACCOUNTS
} from '@/modules/accounting';
import { AppState, Transaction, IncomeStatement, BalanceSheet, Invoice, PurchaseOrder } from '@/types';

export class AccountingService {
  private ledger: Ledger;
  private appState: AppState;

  constructor(appState: AppState) {
    this.appState = appState;
    this.ledger = initializeLedger();
    this.syncFromAppState();
  }

  /**
   * Syncs the ledger with the current app state
   */
  private syncFromAppState(): void {
    // Clear existing entries
    this.ledger.entries = [];

    // Convert app state transactions to journal entries
    for (const transaction of this.appState.transactions) {
      const journalEntry = this.convertTransactionToJournalEntry(transaction);
      if (journalEntry) {
        postEntry(this.ledger, journalEntry);
      }
    }

    // Convert invoices to journal entries
    for (const invoice of this.appState.invoices) {
      if (invoice.status === 'paid') {
        const journalEntry = this.convertInvoiceToJournalEntry(invoice);
        if (journalEntry) {
          postEntry(this.ledger, journalEntry);
        }
      }
    }

    // Convert purchase orders to journal entries
    for (const po of this.appState.purchaseOrders) {
      if (po.status === 'received' || po.status === 'paid') {
        const journalEntry = this.convertPurchaseOrderToJournalEntry(po);
        if (journalEntry) {
          postEntry(this.ledger, journalEntry);
        }
      }
    }
  }

  /**
   * Converts a transaction to a journal entry
   */
  private convertTransactionToJournalEntry(transaction: Transaction): JournalEntry | null {
    const lines = [];

    switch (transaction.type) {
      case 'sale':
        // Sale transaction: Dr Cash/AR, Cr Revenue
        lines.push({
          accountId: transaction.account === 'Cash' ? STANDARD_ACCOUNTS.CASH : STANDARD_ACCOUNTS.ACCOUNTS_RECEIVABLE,
          debit: transaction.amount,
          credit: 0,
          memo: transaction.description
        });
        lines.push({
          accountId: STANDARD_ACCOUNTS.SALES_REVENUE,
          debit: 0,
          credit: transaction.amount,
          memo: transaction.description
        });
        break;

      case 'purchase':
        // Purchase transaction: Dr Inventory, Cr AP
        lines.push({
          accountId: STANDARD_ACCOUNTS.INVENTORY,
          debit: transaction.amount,
          credit: 0,
          memo: transaction.description
        });
        lines.push({
          accountId: STANDARD_ACCOUNTS.ACCOUNTS_PAYABLE,
          debit: 0,
          credit: transaction.amount,
          memo: transaction.description
        });
        break;

      case 'payment':
        // Payment transaction: Dr AP, Cr Cash
        lines.push({
          accountId: STANDARD_ACCOUNTS.ACCOUNTS_PAYABLE,
          debit: transaction.amount,
          credit: 0,
          memo: transaction.description
        });
        lines.push({
          accountId: STANDARD_ACCOUNTS.CASH,
          debit: 0,
          credit: transaction.amount,
          memo: transaction.description
        });
        break;

      case 'receipt':
        // Receipt transaction: Dr Cash, Cr AR
        lines.push({
          accountId: STANDARD_ACCOUNTS.CASH,
          debit: transaction.amount,
          credit: 0,
          memo: transaction.description
        });
        lines.push({
          accountId: STANDARD_ACCOUNTS.ACCOUNTS_RECEIVABLE,
          debit: 0,
          credit: transaction.amount,
          memo: transaction.description
        });
        break;

      case 'adjustment':
        // Adjustment transaction based on account
        const accountId = this.mapAccountNameToId(transaction.account);
        if (accountId) {
          const isDebitAccount = this.isDebitAccount(accountId);
          lines.push({
            accountId,
            debit: isDebitAccount ? transaction.amount : 0,
            credit: isDebitAccount ? 0 : transaction.amount,
            memo: transaction.description
          });
          
          // For expense adjustments, credit cash
          if (isDebitAccount && accountId !== STANDARD_ACCOUNTS.CASH) {
            lines.push({
              accountId: STANDARD_ACCOUNTS.CASH,
              debit: 0,
              credit: transaction.amount,
              memo: `Payment for ${transaction.description}`
            });
          }
        }
        break;

      default:
        return null;
    }

    if (lines.length === 0) return null;

    return {
      id: transaction.id,
      date: transaction.date,
      memo: transaction.description,
      lines,
      reference: transaction.reference
    };
  }

  /**
   * Converts an invoice to a journal entry
   */
  private convertInvoiceToJournalEntry(invoice: Invoice): JournalEntry | null {
    const lines = [];

    // Cash receipt
    lines.push({
      accountId: STANDARD_ACCOUNTS.CASH,
      debit: invoice.total,
      credit: 0,
      memo: `Payment for ${invoice.invoiceNumber}`
    });

    // Sales revenue
    lines.push({
      accountId: STANDARD_ACCOUNTS.SALES_REVENUE,
      debit: 0,
      credit: invoice.subtotal,
      memo: `Revenue from ${invoice.invoiceNumber}`
    });

    // Sales tax payable
    if (invoice.tax > 0) {
      lines.push({
        accountId: STANDARD_ACCOUNTS.SALES_TAX_PAYABLE,
        debit: 0,
        credit: invoice.tax,
        memo: `Sales tax for ${invoice.invoiceNumber}`
      });
    }

    // COGS and inventory reduction
    const cogsAmount = invoice.items.reduce((sum, item) => {
      const inventoryItem = this.appState.inventory.find(inv => inv.id === item.inventoryItemId);
      return sum + (item.quantity * (inventoryItem?.cost || 0));
    }, 0);

    if (cogsAmount > 0) {
      lines.push({
        accountId: STANDARD_ACCOUNTS.COST_OF_GOODS_SOLD,
        debit: cogsAmount,
        credit: 0,
        memo: `COGS for ${invoice.invoiceNumber}`
      });

      lines.push({
        accountId: STANDARD_ACCOUNTS.INVENTORY,
        debit: 0,
        credit: cogsAmount,
        memo: `Inventory reduction for ${invoice.invoiceNumber}`
      });
    }

    return {
      id: `INV-${invoice.id}`,
      date: invoice.date,
      memo: `Invoice payment: ${invoice.invoiceNumber}`,
      lines,
      reference: invoice.invoiceNumber
    };
  }

  /**
   * Converts a purchase order to a journal entry
   */
  private convertPurchaseOrderToJournalEntry(po: PurchaseOrder): JournalEntry | null {
    const lines = [];

    if (po.status === 'received') {
      // Inventory increase
      lines.push({
        accountId: STANDARD_ACCOUNTS.INVENTORY,
        debit: po.total,
        credit: 0,
        memo: `Inventory received ${po.poNumber}`
      });

      // Accounts payable increase
      lines.push({
        accountId: STANDARD_ACCOUNTS.ACCOUNTS_PAYABLE,
        debit: 0,
        credit: po.total,
        memo: `Purchase ${po.poNumber}`
      });
    }

    if (po.status === 'paid') {
      // Payment: Dr AP, Cr Cash
      lines.push({
        accountId: STANDARD_ACCOUNTS.ACCOUNTS_PAYABLE,
        debit: po.total,
        credit: 0,
        memo: `Payment for ${po.poNumber}`
      });

      lines.push({
        accountId: STANDARD_ACCOUNTS.CASH,
        debit: 0,
        credit: po.total,
        memo: `Payment for ${po.poNumber}`
      });
    }

    if (lines.length === 0) return null;

    return {
      id: `PO-${po.id}`,
      date: po.date,
      memo: `Purchase order: ${po.poNumber}`,
      lines,
      reference: po.poNumber
    };
  }

  /**
   * Maps account names to standard account IDs
   */
  private mapAccountNameToId(accountName: string): string | null {
    const mapping: { [key: string]: string } = {
      'Cash': STANDARD_ACCOUNTS.CASH,
      'Accounts Receivable': STANDARD_ACCOUNTS.ACCOUNTS_RECEIVABLE,
      'Inventory': STANDARD_ACCOUNTS.INVENTORY,
      'Equipment': STANDARD_ACCOUNTS.EQUIPMENT,
      'Furniture': STANDARD_ACCOUNTS.FURNITURE,
      'Accounts Payable': STANDARD_ACCOUNTS.ACCOUNTS_PAYABLE,
      'Sales Tax Payable': STANDARD_ACCOUNTS.SALES_TAX_PAYABLE,
      'Accrued Expenses': STANDARD_ACCOUNTS.ACCRUED_EXPENSES,
      'Loans': STANDARD_ACCOUNTS.LOANS,
      'Owner Equity': STANDARD_ACCOUNTS.OWNER_EQUITY,
      'Retained Earnings': STANDARD_ACCOUNTS.RETAINED_EARNINGS,
      'Sales Revenue': STANDARD_ACCOUNTS.SALES_REVENUE,
      'Other Revenue': STANDARD_ACCOUNTS.OTHER_REVENUE,
      'Cost of Goods Sold': STANDARD_ACCOUNTS.COST_OF_GOODS_SOLD,
      'Operating Expenses': STANDARD_ACCOUNTS.OPERATING_EXPENSES,
      'Salaries': STANDARD_ACCOUNTS.SALARIES,
      'Rent': STANDARD_ACCOUNTS.RENT,
      'Utilities': STANDARD_ACCOUNTS.UTILITIES
    };

    return mapping[accountName] || null;
  }

  /**
   * Checks if an account is a debit account
   */
  private isDebitAccount(accountId: string): boolean {
    const debitAccounts = [
      STANDARD_ACCOUNTS.CASH,
      STANDARD_ACCOUNTS.ACCOUNTS_RECEIVABLE,
      STANDARD_ACCOUNTS.INVENTORY,
      STANDARD_ACCOUNTS.EQUIPMENT,
      STANDARD_ACCOUNTS.FURNITURE,
      STANDARD_ACCOUNTS.COST_OF_GOODS_SOLD,
      STANDARD_ACCOUNTS.OPERATING_EXPENSES,
      STANDARD_ACCOUNTS.SALARIES,
      STANDARD_ACCOUNTS.RENT,
      STANDARD_ACCOUNTS.UTILITIES
    ];

    return debitAccounts.includes(accountId);
  }

  /**
   * Updates the app state and syncs with ledger
   */
  updateAppState(newState: AppState): void {
    this.appState = newState;
    this.syncFromAppState();
  }

  /**
   * Gets the current ledger
   */
  getLedger(): Ledger {
    return this.ledger;
  }

  /**
   * Generates financial statements using the double-entry engine
   */
  generateFinancialStatements(startDate?: string, endDate?: string): {
    incomeStatement: IncomeStatement;
    balanceSheet: BalanceSheet;
    trialBalance: any;
  } {
    const start = startDate || '1900-01-01';
    const end = endDate || '2099-12-31';

    const is = incomeStatement(this.ledger, start, end);
    const bs = balanceSheet(this.ledger, end);
    const tb = trialBalance(this.ledger, start, end);

    // Convert to app state format
    const incomeStatementApp: IncomeStatement = {
      revenue: {
        sales: is.revenue.sales,
        otherIncome: is.revenue.otherRevenue,
        totalRevenue: is.revenue.totalRevenue
      },
      expenses: {
        costOfGoodsSold: is.expenses.costOfGoodsSold,
        operatingExpenses: is.expenses.operatingExpenses,
        salaries: 0, // Will be calculated from transactions
        rent: 0,
        utilities: 0,
        otherExpenses: 0,
        totalExpenses: is.expenses.totalExpenses
      },
      netIncome: is.netIncome
    };

    const balanceSheetApp: BalanceSheet = {
      assets: {
        currentAssets: {
          cash: bs.assets.currentAssets.cash,
          accountsReceivable: bs.assets.currentAssets.accountsReceivable,
          inventory: bs.assets.currentAssets.inventory,
          totalCurrentAssets: bs.assets.currentAssets.totalCurrentAssets
        },
        fixedAssets: {
          equipment: bs.assets.fixedAssets.equipment,
          furniture: bs.assets.fixedAssets.furniture,
          totalFixedAssets: bs.assets.fixedAssets.netFixedAssets
        },
        totalAssets: bs.assets.totalAssets
      },
      liabilities: {
        currentLiabilities: {
          accountsPayable: bs.liabilities.currentLiabilities.accountsPayable,
          salesTaxPayable: bs.liabilities.currentLiabilities.salesTaxPayable,
          accruedExpenses: bs.liabilities.currentLiabilities.accruedExpenses,
          totalCurrentLiabilities: bs.liabilities.currentLiabilities.totalCurrentLiabilities
        },
        longTermLiabilities: {
          loans: bs.liabilities.longTermLiabilities.loans,
          totalLongTermLiabilities: bs.liabilities.longTermLiabilities.totalLongTermLiabilities
        },
        totalLiabilities: bs.liabilities.totalLiabilities
      },
      equity: {
        ownerEquity: bs.equity.ownerEquity,
        retainedEarnings: bs.equity.retainedEarnings,
        totalEquity: bs.equity.totalEquity
      }
    };

    return {
      incomeStatement: incomeStatementApp,
      balanceSheet: balanceSheetApp,
      trialBalance: tb
    };
  }

  /**
   * Posts a new journal entry to the ledger
   */
  postJournalEntry(entry: JournalEntry): { success: boolean; error?: string } {
    const result = postEntry(this.ledger, entry);
    return {
      success: result.isValid,
      error: result.isValid ? undefined : result.errors.map(e => e.message).join(', ')
    };
  }
}
