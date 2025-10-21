export interface Employee {
  id: string;
  name: string;
  position: string;
  salary: number;
  hireDate: string;
  department: string;
  email: string;
  phone: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  creditLimit: number;
  balance: number;
}

export interface Vendor {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  paymentTerms: string;
  balance: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  description: string;
  sku: string;
  category: string;
  unitPrice: number;
  quantityOnHand: number;
  reorderLevel: number;
  cost: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  date: string;
  dueDate: string;
  subtotal: number;
  tax: number;
  total: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  items: InvoiceItem[];
}

export interface InvoiceItem {
  id: string;
  inventoryItemId: string;
  inventoryItemName: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  vendorId: string;
  vendorName: string;
  date: string;
  expectedDelivery: string;
  subtotal: number;
  tax: number;
  total: number;
  status: 'draft' | 'sent' | 'received' | 'paid' | 'cancelled';
  items: PurchaseOrderItem[];
}

export interface PurchaseOrderItem {
  id: string;
  inventoryItemId: string;
  inventoryItemName: string;
  quantity: number;
  unitCost: number;
  total: number;
}

export interface Transaction {
  id: string;
  type: 'sale' | 'purchase' | 'payment' | 'receipt' | 'adjustment';
  description: string;
  amount: number;
  date: string;
  account: string;
  reference?: string;
}

export interface IncomeStatement {
  revenue: {
    sales: number;
    otherIncome: number;
    totalRevenue: number;
  };
  expenses: {
    costOfGoodsSold: number;
    operatingExpenses: number;
    salaries: number;
    rent: number;
    utilities: number;
    otherExpenses: number;
    totalExpenses: number;
  };
  netIncome: number;
}

export interface BalanceSheet {
  assets: {
    currentAssets: {
      cash: number;
      accountsReceivable: number;
      inventory: number;
      totalCurrentAssets: number;
    };
    fixedAssets: {
      equipment: number;
      furniture: number;
      totalFixedAssets: number;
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
}

export interface AppState {
  employees: Employee[];
  customers: Customer[];
  vendors: Vendor[];
  inventory: InventoryItem[];
  invoices: Invoice[];
  purchaseOrders: PurchaseOrder[];
  transactions: Transaction[];
  incomeStatement: IncomeStatement;
  balanceSheet: BalanceSheet;
}

