/**
 * Inventory management system with moving-average cost method
 * Implements proper COGS calculation and inventory tracking
 */

import { 
  Ledger, 
  JournalEntry, 
  InventoryState, 
  InventoryTransaction,
  STANDARD_ACCOUNTS,
  AccountType
} from './accounts';
import { postEntry, createAccount, addAccount } from './accounting';

/**
 * Inventory item with moving-average cost tracking
 */
export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  state: InventoryState;
  transactions: InventoryTransaction[];
}

/**
 * Purchase inventory parameters
 */
export interface PurchaseInventoryParams {
  qty: number;
  unitCost: number;
  payFromCash: boolean; // true = pay with cash, false = create accounts payable
  vendorId?: string;
  reference?: string;
}

/**
 * Sell inventory parameters
 */
export interface SellInventoryParams {
  qty: number;
  unitPrice: number;
  salesTaxRate: number; // as decimal (0.08 for 8%)
  paidCash: boolean; // true = cash sale, false = accounts receivable
  customerId?: string;
  reference?: string;
}

/**
 * Customer payment parameters
 */
export interface CustomerPaymentParams {
  customerId: string;
  amount: number;
  reference?: string;
}

/**
 * Vendor payment parameters
 */
export interface VendorPaymentParams {
  vendorId: string;
  amount: number;
  reference?: string;
}

/**
 * Inventory management system
 */
export class InventoryManager {
  private ledger: Ledger;
  private items: Map<string, InventoryItem> = new Map();
  
  constructor(ledger: Ledger) {
    this.ledger = ledger;
  }
  
  /**
   * Adds a new inventory item
   */
  addItem(id: string, name: string, sku: string): InventoryItem {
    const item: InventoryItem = {
      id,
      name,
      sku,
      state: {
        qty: 0,
        avgCost: 0,
        totalValue: 0
      },
      transactions: []
    };
    
    this.items.set(id, item);
    return item;
  }
  
  /**
   * Gets an inventory item
   */
  getItem(id: string): InventoryItem | undefined {
    return this.items.get(id);
  }
  
  /**
   * Gets all inventory items
   */
  getAllItems(): InventoryItem[] {
    return Array.from(this.items.values());
  }
  
  /**
   * Purchases inventory using moving-average cost method
   */
  purchaseInventory(
    itemId: string, 
    params: PurchaseInventoryParams
  ): { success: boolean; entry?: JournalEntry; error?: string } {
    const item = this.items.get(itemId);
    if (!item) {
      return { success: false, error: `Inventory item '${itemId}' not found` };
    }
    
    const { qty, unitCost, payFromCash, vendorId, reference } = params;
    const totalCost = qty * unitCost;
    
    // Update inventory state using moving-average method
    const newTotalQty = item.state.qty + qty;
    const newTotalValue = item.state.totalValue + totalCost;
    const newAvgCost = newTotalQty > 0 ? newTotalValue / newTotalQty : 0;
    
    item.state.qty = newTotalQty;
    item.state.avgCost = newAvgCost;
    item.state.totalValue = newTotalValue;
    
    // Add transaction record
    const transaction: InventoryTransaction = {
      id: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      date: new Date().toISOString(),
      type: 'purchase',
      quantity: qty,
      unitCost,
      totalValue: totalCost,
      reference
    };
    item.transactions.push(transaction);
    
    // Create journal entry
    const lines = [
      {
        accountId: STANDARD_ACCOUNTS.INVENTORY,
        debit: totalCost,
        credit: 0,
        memo: `Purchase ${qty} units of ${item.name} @ $${unitCost}`
      }
    ];
    
    if (payFromCash) {
      lines.push({
        accountId: STANDARD_ACCOUNTS.CASH,
        debit: 0,
        credit: totalCost,
        memo: `Payment for ${item.name} purchase`
      });
    } else {
      lines.push({
        accountId: STANDARD_ACCOUNTS.ACCOUNTS_PAYABLE,
        debit: 0,
        credit: totalCost,
        memo: `Purchase ${item.name} from vendor ${vendorId || 'Unknown'}`
      });
    }
    
    const entry: JournalEntry = {
      id: `JE-${Date.now()}`,
      date: new Date().toISOString(),
      memo: `Purchase inventory: ${item.name}`,
      lines,
      reference: reference || `PO-${itemId}-${Date.now()}`
    };
    
    const result = postEntry(this.ledger, entry);
    if (!result.isValid) {
      return { success: false, error: result.errors.map(e => e.message).join(', ') };
    }
    
    return { success: true, entry };
  }
  
  /**
   * Sells inventory and calculates COGS using moving-average cost
   */
  sellInventory(
    itemId: string, 
    params: SellInventoryParams
  ): { success: boolean; entry?: JournalEntry; error?: string } {
    const item = this.items.get(itemId);
    if (!item) {
      return { success: false, error: `Inventory item '${itemId}' not found` };
    }
    
    const { qty, unitPrice, salesTaxRate, paidCash, customerId, reference } = params;
    
    // Check if we have enough inventory
    if (item.state.qty < qty) {
      return { 
        success: false, 
        error: `Insufficient inventory. Available: ${item.state.qty}, Requested: ${qty}` 
      };
    }
    
    const salesAmount = qty * unitPrice;
    const salesTax = salesAmount * salesTaxRate;
    const totalAmount = salesAmount + salesTax;
    const cogsAmount = qty * item.state.avgCost;
    
    // Update inventory state
    item.state.qty -= qty;
    item.state.totalValue = item.state.qty * item.state.avgCost;
    
    // Add transaction record
    const transaction: InventoryTransaction = {
      id: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      date: new Date().toISOString(),
      type: 'sale',
      quantity: -qty, // Negative for sales
      unitCost: item.state.avgCost,
      unitPrice,
      totalValue: -cogsAmount, // Negative for sales
      reference
    };
    item.transactions.push(transaction);
    
    // Create journal entry
    const lines = [];
    
    // Revenue and tax
    if (paidCash) {
      lines.push({
        accountId: STANDARD_ACCOUNTS.CASH,
        debit: totalAmount,
        credit: 0,
        memo: `Cash sale of ${qty} units of ${item.name}`
      });
    } else {
      lines.push({
        accountId: STANDARD_ACCOUNTS.ACCOUNTS_RECEIVABLE,
        debit: totalAmount,
        credit: 0,
        memo: `Credit sale of ${qty} units of ${item.name}`
      });
    }
    
    lines.push({
      accountId: STANDARD_ACCOUNTS.SALES_REVENUE,
      debit: 0,
      credit: salesAmount,
      memo: `Revenue from ${item.name} sale`
    });
    
    if (salesTax > 0) {
      lines.push({
        accountId: STANDARD_ACCOUNTS.SALES_TAX_PAYABLE,
        debit: 0,
        credit: salesTax,
        memo: `Sales tax on ${item.name} sale`
      });
    }
    
    // COGS
    lines.push({
      accountId: STANDARD_ACCOUNTS.COST_OF_GOODS_SOLD,
      debit: cogsAmount,
      credit: 0,
      memo: `COGS for ${qty} units of ${item.name} @ $${item.state.avgCost}`
    });
    
    lines.push({
      accountId: STANDARD_ACCOUNTS.INVENTORY,
      debit: 0,
      credit: cogsAmount,
      memo: `Inventory reduction for ${item.name} sale`
    });
    
    const entry: JournalEntry = {
      id: `JE-${Date.now()}`,
      date: new Date().toISOString(),
      memo: `Sale of inventory: ${item.name}`,
      lines,
      reference: reference || `INV-${itemId}-${Date.now()}`
    };
    
    const result = postEntry(this.ledger, entry);
    if (!result.isValid) {
      return { success: false, error: result.errors.map(e => e.message).join(', ') };
    }
    
    return { success: true, entry };
  }
  
  /**
   * Records customer payment
   */
  receiveCustomerPayment(params: CustomerPaymentParams): { success: boolean; entry?: JournalEntry; error?: string } {
    const { customerId, amount, reference } = params;
    
    const lines = [
      {
        accountId: STANDARD_ACCOUNTS.CASH,
        debit: amount,
        credit: 0,
        memo: `Payment received from customer ${customerId}`
      },
      {
        accountId: STANDARD_ACCOUNTS.ACCOUNTS_RECEIVABLE,
        debit: 0,
        credit: amount,
        memo: `Payment received from customer ${customerId}`
      }
    ];
    
    const entry: JournalEntry = {
      id: `JE-${Date.now()}`,
      date: new Date().toISOString(),
      memo: `Customer payment received`,
      lines,
      reference: reference || `PAY-${customerId}-${Date.now()}`
    };
    
    const result = postEntry(this.ledger, entry);
    if (!result.isValid) {
      return { success: false, error: result.errors.map(e => e.message).join(', ') };
    }
    
    return { success: true, entry };
  }
  
  /**
   * Records vendor payment
   */
  payVendor(params: VendorPaymentParams): { success: boolean; entry?: JournalEntry; error?: string } {
    const { vendorId, amount, reference } = params;
    
    const lines = [
      {
        accountId: STANDARD_ACCOUNTS.ACCOUNTS_PAYABLE,
        debit: amount,
        credit: 0,
        memo: `Payment to vendor ${vendorId}`
      },
      {
        accountId: STANDARD_ACCOUNTS.CASH,
        debit: 0,
        credit: amount,
        memo: `Payment to vendor ${vendorId}`
      }
    ];
    
    const entry: JournalEntry = {
      id: `JE-${Date.now()}`,
      date: new Date().toISOString(),
      memo: `Vendor payment made`,
      lines,
      reference: reference || `PAY-${vendorId}-${Date.now()}`
    };
    
    const result = postEntry(this.ledger, entry);
    if (!result.isValid) {
      return { success: false, error: result.errors.map(e => e.message).join(', ') };
    }
    
    return { success: true, entry };
  }
  
  /**
   * Adjusts inventory quantity (for corrections, theft, etc.)
   */
  adjustInventory(
    itemId: string, 
    adjustmentQty: number, 
    reason: string,
    reference?: string
  ): { success: boolean; entry?: JournalEntry; error?: string } {
    const item = this.items.get(itemId);
    if (!item) {
      return { success: false, error: `Inventory item '${itemId}' not found` };
    }
    
    const adjustmentValue = adjustmentQty * item.state.avgCost;
    const newQty = item.state.qty + adjustmentQty;
    
    if (newQty < 0) {
      return { 
        success: false, 
        error: `Adjustment would result in negative inventory. Current: ${item.state.qty}, Adjustment: ${adjustmentQty}` 
      };
    }
    
    // Update inventory state
    item.state.qty = newQty;
    item.state.totalValue = newQty * item.state.avgCost;
    
    // Add transaction record
    const transaction: InventoryTransaction = {
      id: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      date: new Date().toISOString(),
      type: 'adjustment',
      quantity: adjustmentQty,
      unitCost: item.state.avgCost,
      totalValue: adjustmentValue,
      reference
    };
    item.transactions.push(transaction);
    
    // Create journal entry
    const lines = [
      {
        accountId: STANDARD_ACCOUNTS.INVENTORY,
        debit: adjustmentValue > 0 ? adjustmentValue : 0,
        credit: adjustmentValue < 0 ? Math.abs(adjustmentValue) : 0,
        memo: `Inventory adjustment: ${reason}`
      },
      {
        accountId: STANDARD_ACCOUNTS.OPERATING_EXPENSES,
        debit: adjustmentValue < 0 ? Math.abs(adjustmentValue) : 0,
        credit: adjustmentValue > 0 ? adjustmentValue : 0,
        memo: `Inventory adjustment: ${reason}`
      }
    ];
    
    const entry: JournalEntry = {
      id: `JE-${Date.now()}`,
      date: new Date().toISOString(),
      memo: `Inventory adjustment: ${item.name} - ${reason}`,
      lines,
      reference: reference || `ADJ-${itemId}-${Date.now()}`
    };
    
    const result = postEntry(this.ledger, entry);
    if (!result.isValid) {
      return { success: false, error: result.errors.map(e => e.message).join(', ') };
    }
    
    return { success: true, entry };
  }
  
  /**
   * Gets inventory value report
   */
  getInventoryValueReport(): {
    totalItems: number;
    totalValue: number;
    items: Array<{
      id: string;
      name: string;
      sku: string;
      qty: number;
      avgCost: number;
      totalValue: number;
    }>;
  } {
    const items = Array.from(this.items.values());
    const totalValue = items.reduce((sum, item) => sum + item.state.totalValue, 0);
    
    return {
      totalItems: items.length,
      totalValue,
      items: items.map(item => ({
        id: item.id,
        name: item.name,
        sku: item.sku,
        qty: item.state.qty,
        avgCost: item.state.avgCost,
        totalValue: item.state.totalValue
      }))
    };
  }
}
