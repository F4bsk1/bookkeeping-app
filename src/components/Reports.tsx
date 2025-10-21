'use client';

import React, { useMemo, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Download, Calendar } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { calculateIncomeStatement, calculateBalanceSheet } from '@/utils/financialCalculations';
import { Invoice, PurchaseOrder } from '@/types';
import AccountingDetails from './AccountingDetails';

export default function Reports() {
  const { state, dispatch, accountingService } = useApp();
  const [activeTab, setActiveTab] = useState('income');
  const [beforeIncome, setBeforeIncome] = useState(state.incomeStatement);
  const [beforeBalance, setBeforeBalance] = useState(state.balanceSheet);

  const snapshot = () => {
    setBeforeIncome(state.incomeStatement);
    setBeforeBalance(state.balanceSheet);
  };

  const recompute = () => {
    // Use the new accounting service for accurate double-entry calculations
    const financials = accountingService.generateFinancialStatements();
    dispatch({ type: 'UPDATE_FINANCIAL_STATEMENTS', payload: { 
      incomeStatement: financials.incomeStatement, 
      balanceSheet: financials.balanceSheet 
    } });
  };

  const addTransaction = (type: 'sale' | 'purchase' | 'payment' | 'receipt' | 'adjustment', amount: number, account: string, description: string, reference?: string) => {
    dispatch({
      type: 'ADD_TRANSACTION',
      payload: {
        id: uuidv4(),
        type,
        description,
        amount,
        date: new Date().toISOString(),
        account,
        reference,
      },
    });
    recompute();
  };

  const simulateSale = () => {
    snapshot();
    // Create a paid invoice for $50,000 so revenue is recognized
    const invoiceId = uuidv4();
    const invoiceNumber = `INV-${Math.floor(Math.random() * 9000 + 1000)}`;
    const invoice: Invoice = {
      id: invoiceId,
      invoiceNumber,
      customerId: state.customers[0]?.id || '1',
      customerName: state.customers[0]?.name || 'Customer',
      date: new Date().toISOString(),
      dueDate: new Date().toISOString(),
      subtotal: 50000,
      tax: 0,
      total: 50000,
      status: 'paid',
      items: [
        {
          id: uuidv4(),
          inventoryItemId: state.inventory[0]?.id || 'item-1',
          inventoryItemName: state.inventory[0]?.name || 'Item',
          quantity: 1,
          unitPrice: 50000,
          total: 50000,
        },
      ],
    };
    dispatch({ type: 'ADD_INVOICE', payload: invoice });
    // Cash receipt for the paid invoice
    addTransaction('receipt', 50000, 'Cash', `Sale receipt ${invoiceNumber}`, invoiceNumber);
  };

  const simulateInventoryPurchase = () => {
    snapshot();
    // Create a PO marked as sent (unreceived) to increase Accounts Payable
    const poId = uuidv4();
    const poNumber = `PO-${Math.floor(Math.random() * 9000 + 1000)}`;
    const po: PurchaseOrder = {
      id: poId,
      poNumber,
      vendorId: state.vendors[0]?.id || '1',
      vendorName: state.vendors[0]?.name || 'Vendor',
      date: new Date().toISOString(),
      expectedDelivery: new Date().toISOString(),
      subtotal: 20000,
      tax: 0,
      total: 20000,
      status: 'sent',
      items: [
        {
          id: uuidv4(),
          inventoryItemId: state.inventory[0]?.id || 'item-1',
          inventoryItemName: state.inventory[0]?.name || 'Item',
          quantity: 1,
          unitCost: 20000,
          total: 20000,
        },
      ],
    };
    dispatch({ type: 'ADD_PURCHASE_ORDER', payload: po });
    // Optional: record the purchase as an AP transaction (for transaction history)
    addTransaction('purchase', 20000, 'Accounts Payable', `Inventory purchase ${poNumber}`, poNumber);
  };

  const simulatePayroll = () => {
    snapshot();
    // Record payroll expense; reduce cash and increase expense via Salaries account
    addTransaction('payment', 5000, 'Salaries', 'Payroll payment');
    addTransaction('payment', 5000, 'Cash', 'Cash out for payroll');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const IncomeStatement = () => (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-6">Income Statement</h3>
        <div className="space-y-4">
          {beforeIncome !== state.incomeStatement && (
            <div className="mb-4 p-3 rounded bg-gray-50">
              <div className="text-sm text-gray-600">Before Net Income: <span className={beforeIncome.netIncome >= 0 ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>{formatCurrency(beforeIncome.netIncome)}</span></div>
            </div>
          )}
          {/* Revenue Section */}
          <div>
            <h4 className="text-md font-medium text-gray-900 mb-2">Revenue</h4>
            <div className="ml-4 space-y-1">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Sales</span>
                <span className="text-sm font-medium text-gray-900">
                  {formatCurrency(state.incomeStatement.revenue.sales)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Other Income</span>
                <span className="text-sm font-medium text-gray-900">
                  {formatCurrency(state.incomeStatement.revenue.otherIncome)}
                </span>
              </div>
              <div className="border-t pt-1">
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-900">Total Revenue</span>
                  <span className="text-sm font-medium text-gray-900">
                    {formatCurrency(state.incomeStatement.revenue.totalRevenue)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Expenses Section */}
          <div>
            <h4 className="text-md font-medium text-gray-900 mb-2">Expenses</h4>
            <div className="ml-4 space-y-1">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Cost of Goods Sold</span>
                <span className="text-sm font-medium text-gray-900">
                  {formatCurrency(state.incomeStatement.expenses.costOfGoodsSold)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Operating Expenses</span>
                <span className="text-sm font-medium text-gray-900">
                  {formatCurrency(state.incomeStatement.expenses.operatingExpenses)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Salaries</span>
                <span className="text-sm font-medium text-gray-900">
                  {formatCurrency(state.incomeStatement.expenses.salaries)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Rent</span>
                <span className="text-sm font-medium text-gray-900">
                  {formatCurrency(state.incomeStatement.expenses.rent)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Utilities</span>
                <span className="text-sm font-medium text-gray-900">
                  {formatCurrency(state.incomeStatement.expenses.utilities)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Other Expenses</span>
                <span className="text-sm font-medium text-gray-900">
                  {formatCurrency(state.incomeStatement.expenses.otherExpenses)}
                </span>
              </div>
              <div className="border-t pt-1">
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-900">Total Expenses</span>
                  <span className="text-sm font-medium text-gray-900">
                    {formatCurrency(state.incomeStatement.expenses.totalExpenses)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Net Income */}
          <div className="border-t pt-4">
            <div className="flex justify-between">
              <span className="text-lg font-medium text-gray-900">Net Income</span>
              <span className={`text-lg font-medium ${
                state.incomeStatement.netIncome >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {formatCurrency(state.incomeStatement.netIncome)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const BalanceSheet = () => (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-6">Balance Sheet</h3>
        <div className="space-y-6">
          {/* Assets Section */}
          <div>
            <h4 className="text-md font-medium text-gray-900 mb-2">Assets</h4>
            <div className="ml-4 space-y-3">
              <div>
                <h5 className="text-sm font-medium text-gray-700 mb-1">Current Assets</h5>
                <div className="ml-4 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Cash</span>
                    <span className="text-sm font-medium text-gray-900">
                      {formatCurrency(state.balanceSheet.assets.currentAssets.cash)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Accounts Receivable</span>
                    <span className="text-sm font-medium text-gray-900">
                      {formatCurrency(state.balanceSheet.assets.currentAssets.accountsReceivable)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Inventory</span>
                    <span className="text-sm font-medium text-gray-900">
                      {formatCurrency(state.balanceSheet.assets.currentAssets.inventory)}
                    </span>
                  </div>
                  <div className="border-t pt-1">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium text-gray-900">Total Current Assets</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(state.balanceSheet.assets.currentAssets.totalCurrentAssets)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <h5 className="text-sm font-medium text-gray-700 mb-1">Fixed Assets</h5>
                <div className="ml-4 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Equipment</span>
                    <span className="text-sm font-medium text-gray-900">
                      {formatCurrency(state.balanceSheet.assets.fixedAssets.equipment)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Furniture</span>
                    <span className="text-sm font-medium text-gray-900">
                      {formatCurrency(state.balanceSheet.assets.fixedAssets.furniture)}
                    </span>
                  </div>
                  <div className="border-t pt-1">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium text-gray-900">Total Fixed Assets</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(state.balanceSheet.assets.fixedAssets.totalFixedAssets)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="border-t pt-2">
                <div className="flex justify-between">
                  <span className="text-md font-medium text-gray-900">Total Assets</span>
                  <span className="text-md font-medium text-gray-900">
                    {formatCurrency(state.balanceSheet.assets.totalAssets)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Liabilities Section */}
          <div>
            <h4 className="text-md font-medium text-gray-900 mb-2">Liabilities</h4>
            <div className="ml-4 space-y-3">
              <div>
                <h5 className="text-sm font-medium text-gray-700 mb-1">Current Liabilities</h5>
                <div className="ml-4 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Accounts Payable</span>
                    <span className="text-sm font-medium text-gray-900">
                      {formatCurrency(state.balanceSheet.liabilities.currentLiabilities.accountsPayable)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Accrued Expenses</span>
                    <span className="text-sm font-medium text-gray-900">
                      {formatCurrency(state.balanceSheet.liabilities.currentLiabilities.accruedExpenses)}
                    </span>
                  </div>
                  <div className="border-t pt-1">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium text-gray-900">Total Current Liabilities</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(state.balanceSheet.liabilities.currentLiabilities.totalCurrentLiabilities)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <h5 className="text-sm font-medium text-gray-700 mb-1">Long-term Liabilities</h5>
                <div className="ml-4 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Loans</span>
                    <span className="text-sm font-medium text-gray-900">
                      {formatCurrency(state.balanceSheet.liabilities.longTermLiabilities.loans)}
                    </span>
                  </div>
                  <div className="border-t pt-1">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium text-gray-900">Total Long-term Liabilities</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(state.balanceSheet.liabilities.longTermLiabilities.totalLongTermLiabilities)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="border-t pt-2">
                <div className="flex justify-between">
                  <span className="text-md font-medium text-gray-900">Total Liabilities</span>
                  <span className="text-md font-medium text-gray-900">
                    {formatCurrency(state.balanceSheet.liabilities.totalLiabilities)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Equity Section */}
          <div>
            <h4 className="text-md font-medium text-gray-900 mb-2">Equity</h4>
            <div className="ml-4 space-y-1">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Owner Equity</span>
                <span className="text-sm font-medium text-gray-900">
                  {formatCurrency(state.balanceSheet.equity.ownerEquity)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Retained Earnings</span>
                <span className="text-sm font-medium text-gray-900">
                  {formatCurrency(state.balanceSheet.equity.retainedEarnings)}
                </span>
              </div>
              <div className="border-t pt-1">
                <div className="flex justify-between">
                  <span className="text-md font-medium text-gray-900">Total Equity</span>
                  <span className="text-md font-medium text-gray-900">
                    {formatCurrency(state.balanceSheet.equity.totalEquity)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const TransactionHistory = () => (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-6">Transaction History</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Account
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {state.transactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(transaction.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">
                    {transaction.type}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {transaction.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {transaction.account}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {formatCurrency(transaction.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
          <p className="mt-1 text-sm text-gray-500">
            Financial statements and transaction history
          </p>
        </div>
        <div className="flex space-x-2">
          <button className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
            <Calendar className="h-4 w-4 mr-2" />
            Date Range
          </button>
          <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('income')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'income'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Income Statement
          </button>
          <button
            onClick={() => setActiveTab('balance')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'balance'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Balance Sheet
          </button>
          <button
            onClick={() => setActiveTab('transactions')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'transactions'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Transaction History
          </button>
          <button
            onClick={() => setActiveTab('accounting')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'accounting'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Accounting Details
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'income' && <IncomeStatement />}
        {activeTab === 'balance' && <BalanceSheet />}
        {activeTab === 'transactions' && <TransactionHistory />}
        {activeTab === 'accounting' && <AccountingDetails />}
      </div>
    </div>
  );
}
