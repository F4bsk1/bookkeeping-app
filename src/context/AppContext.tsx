'use client';

import React, { createContext, useContext, useEffect, useReducer, useState, ReactNode } from 'react';
import { AppState, Transaction, IncomeStatement, BalanceSheet, Employee, Customer, Vendor, InventoryItem, Invoice, PurchaseOrder } from '@/types';
import { calculateIncomeStatement, calculateBalanceSheet } from '@/utils/financialCalculations';
import { mockData } from '@/data/mockData';
import { AccountingService } from '@/services/accountingService';

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  accountingService: AccountingService;
}

type AppAction =
  | { type: 'ADD_EMPLOYEE'; payload: Employee }
  | { type: 'UPDATE_EMPLOYEE'; payload: { id: string; data: Partial<Employee> } }
  | { type: 'DELETE_EMPLOYEE'; payload: string }
  | { type: 'ADD_CUSTOMER'; payload: Customer }
  | { type: 'UPDATE_CUSTOMER'; payload: { id: string; data: Partial<Customer> } }
  | { type: 'DELETE_CUSTOMER'; payload: string }
  | { type: 'ADD_VENDOR'; payload: Vendor }
  | { type: 'UPDATE_VENDOR'; payload: { id: string; data: Partial<Vendor> } }
  | { type: 'DELETE_VENDOR'; payload: string }
  | { type: 'ADD_INVENTORY_ITEM'; payload: InventoryItem }
  | { type: 'UPDATE_INVENTORY_ITEM'; payload: { id: string; data: Partial<InventoryItem> } }
  | { type: 'DELETE_INVENTORY_ITEM'; payload: string }
  | { type: 'ADD_INVOICE'; payload: Invoice }
  | { type: 'UPDATE_INVOICE'; payload: { id: string; data: Partial<Invoice> } }
  | { type: 'DELETE_INVOICE'; payload: string }
  | { type: 'ADD_PURCHASE_ORDER'; payload: PurchaseOrder }
  | { type: 'UPDATE_PURCHASE_ORDER'; payload: { id: string; data: Partial<PurchaseOrder> } }
  | { type: 'DELETE_PURCHASE_ORDER'; payload: string }
  | { type: 'ADD_TRANSACTION'; payload: Transaction }
  | { type: 'UPDATE_FINANCIAL_STATEMENTS'; payload: { incomeStatement: IncomeStatement; balanceSheet: BalanceSheet } }
  | { type: 'INITIALIZE_DATA'; payload: AppState }
  | { type: 'RESET_DATA' };

// Initialize with empty state to prevent hydration mismatches
const initialState: AppState = {
  employees: [],
  customers: [],
  vendors: [],
  inventory: [],
  invoices: [],
  purchaseOrders: [],
  transactions: [],
  incomeStatement: {
    revenue: {
      sales: 0,
      otherIncome: 0,
      totalRevenue: 0,
    },
    expenses: {
      costOfGoodsSold: 0,
      operatingExpenses: 0,
      salaries: 0,
      rent: 0,
      utilities: 0,
      otherExpenses: 0,
      totalExpenses: 0,
    },
    netIncome: 0,
  },
  balanceSheet: {
    assets: {
      currentAssets: {
        cash: 100000,
        accountsReceivable: 0,
        inventory: 0,
        totalCurrentAssets: 100000,
      },
      fixedAssets: {
        equipment: 0,
        furniture: 0,
        totalFixedAssets: 0,
      },
      totalAssets: 100000,
    },
    liabilities: {
      currentLiabilities: {
        accountsPayable: 0,
        salesTaxPayable: 0,
        accruedExpenses: 0,
        totalCurrentLiabilities: 0,
      },
      longTermLiabilities: {
        loans: 0,
        totalLongTermLiabilities: 0,
      },
      totalLiabilities: 0,
    },
    equity: {
      ownerEquity: 100000,
      retainedEarnings: 0,
      totalEquity: 100000,
    },
  },
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'ADD_EMPLOYEE':
      return {
        ...state,
        employees: [...state.employees, action.payload],
      };
    case 'UPDATE_EMPLOYEE':
      return {
        ...state,
        employees: state.employees.map(emp =>
          emp.id === action.payload.id ? { ...emp, ...action.payload.data } : emp
        ),
      };
    case 'DELETE_EMPLOYEE':
      return {
        ...state,
        employees: state.employees.filter(emp => emp.id !== action.payload),
      };
    case 'ADD_CUSTOMER':
      return {
        ...state,
        customers: [...state.customers, action.payload],
      };
    case 'UPDATE_CUSTOMER':
      return {
        ...state,
        customers: state.customers.map(cust =>
          cust.id === action.payload.id ? { ...cust, ...action.payload.data } : cust
        ),
      };
    case 'DELETE_CUSTOMER':
      return {
        ...state,
        customers: state.customers.filter(cust => cust.id !== action.payload),
      };
    case 'ADD_VENDOR':
      return {
        ...state,
        vendors: [...state.vendors, action.payload],
      };
    case 'UPDATE_VENDOR':
      return {
        ...state,
        vendors: state.vendors.map(vend =>
          vend.id === action.payload.id ? { ...vend, ...action.payload.data } : vend
        ),
      };
    case 'DELETE_VENDOR':
      return {
        ...state,
        vendors: state.vendors.filter(vend => vend.id !== action.payload),
      };
    case 'ADD_INVENTORY_ITEM':
      return {
        ...state,
        inventory: [...state.inventory, action.payload],
      };
    case 'UPDATE_INVENTORY_ITEM':
      const updatedInventoryState = {
        ...state,
        inventory: state.inventory.map(item =>
          item.id === action.payload.id ? { ...item, ...action.payload.data } : item
        ),
      };
      // Automatically recalculate financial statements when inventory is updated
      const { calculateIncomeStatement: calcIS, calculateBalanceSheet: calcBS } = require('@/utils/financialCalculations');
      const updatedIncomeStatement = calcIS(updatedInventoryState);
      const updatedBalanceSheet = calcBS(updatedInventoryState);
      return {
        ...updatedInventoryState,
        incomeStatement: updatedIncomeStatement,
        balanceSheet: updatedBalanceSheet,
      };
    case 'DELETE_INVENTORY_ITEM':
      return {
        ...state,
        inventory: state.inventory.filter(item => item.id !== action.payload),
      };
    case 'ADD_INVOICE':
      return {
        ...state,
        invoices: [...state.invoices, action.payload],
      };
    case 'UPDATE_INVOICE':
      return {
        ...state,
        invoices: state.invoices.map(inv =>
          inv.id === action.payload.id ? { ...inv, ...action.payload.data } : inv
        ),
      };
    case 'DELETE_INVOICE':
      return {
        ...state,
        invoices: state.invoices.filter(inv => inv.id !== action.payload),
      };
    case 'ADD_PURCHASE_ORDER':
      return {
        ...state,
        purchaseOrders: [...state.purchaseOrders, action.payload],
      };
    case 'UPDATE_PURCHASE_ORDER':
      return {
        ...state,
        purchaseOrders: state.purchaseOrders.map(po =>
          po.id === action.payload.id ? { ...po, ...action.payload.data } : po
        ),
      };
    case 'DELETE_PURCHASE_ORDER':
      return {
        ...state,
        purchaseOrders: state.purchaseOrders.filter(po => po.id !== action.payload),
      };
    case 'ADD_TRANSACTION':
      const newState = {
        ...state,
        transactions: [...state.transactions, action.payload],
      };
      // Automatically recalculate financial statements when transactions are added
      const { calculateIncomeStatement, calculateBalanceSheet } = require('@/utils/financialCalculations');
      const incomeStatement = calculateIncomeStatement(newState);
      const balanceSheet = calculateBalanceSheet(newState);
      return {
        ...newState,
        incomeStatement,
        balanceSheet,
      };
    case 'UPDATE_FINANCIAL_STATEMENTS':
      return {
        ...state,
        incomeStatement: action.payload.incomeStatement,
        balanceSheet: action.payload.balanceSheet,
      };
    case 'INITIALIZE_DATA':
      return action.payload;
    case 'RESET_DATA':
      return initialState;
    default:
      return state;
  }
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [isInitialized, setIsInitialized] = useState(false);
  const [accountingService] = useState(() => new AccountingService(initialState));

  // One-time initialization from localStorage or mock data
  useEffect(() => {
    try {
      const raw = typeof window !== 'undefined' ? window.localStorage.getItem('bookkeepingAppState') : null;
      if (raw) {
        const parsed: AppState = JSON.parse(raw);
        dispatch({ type: 'INITIALIZE_DATA', payload: parsed });
      } else {
        dispatch({ type: 'INITIALIZE_DATA', payload: mockData });
      }
    } catch {
      dispatch({ type: 'INITIALIZE_DATA', payload: mockData });
    }
    setIsInitialized(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-recompute financial statements when underlying data changes
  useEffect(() => {
    if (!isInitialized) return;
    
    const incomeStatement = calculateIncomeStatement(state);
    const balanceSheet = calculateBalanceSheet(state);
    const hasChanged =
      JSON.stringify(incomeStatement) !== JSON.stringify(state.incomeStatement) ||
      JSON.stringify(balanceSheet) !== JSON.stringify(state.balanceSheet);
    if (hasChanged) {
      dispatch({ type: 'UPDATE_FINANCIAL_STATEMENTS', payload: { incomeStatement, balanceSheet } });
    }
    // Only recompute when source data changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.invoices, state.purchaseOrders, state.transactions, state.inventory, isInitialized]);

  // Persist state to localStorage (only after initialization)
  useEffect(() => {
    if (!isInitialized) return;
    
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('bookkeepingAppState', JSON.stringify(state));
      }
    } catch {
      // ignore storage errors
    }
  }, [state, isInitialized]);

  // Update accounting service when state changes
  useEffect(() => {
    accountingService.updateAppState(state);
  }, [state, accountingService]);

  return (
    <AppContext.Provider value={{ state, dispatch, accountingService }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
