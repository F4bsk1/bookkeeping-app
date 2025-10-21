'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { 
  DollarSign, 
  Users, 
  Building2, 
  Package, 
  FileText, 
  ShoppingCart,
  TrendingUp,
  TrendingDown
} from 'lucide-react';

export default function Dashboard() {
  const { state } = useApp();

  const stats = [
    {
      name: 'Total Revenue',
      value: `$${state.incomeStatement.revenue.totalRevenue.toLocaleString()}`,
      change: '+12%',
      changeType: 'positive',
      icon: DollarSign,
    },
    {
      name: 'Total Expenses',
      value: `$${state.incomeStatement.expenses.totalExpenses.toLocaleString()}`,
      change: '+8%',
      changeType: 'negative',
      icon: TrendingDown,
    },
    {
      name: 'Net Income',
      value: `$${state.incomeStatement.netIncome.toLocaleString()}`,
      change: state.incomeStatement.netIncome >= 0 ? '+15%' : '-5%',
      changeType: state.incomeStatement.netIncome >= 0 ? 'positive' : 'negative',
      icon: TrendingUp,
    },
    {
      name: 'Total Assets',
      value: `$${state.balanceSheet.assets.totalAssets.toLocaleString()}`,
      change: '+3%',
      changeType: 'positive',
      icon: Building2,
    },
  ];

  const quickStats = [
    {
      name: 'Employees',
      value: state.employees.length,
      icon: Users,
      color: 'bg-blue-500',
    },
    {
      name: 'Customers',
      value: state.customers.length,
      icon: Building2,
      color: 'bg-green-500',
    },
    {
      name: 'Inventory Items',
      value: state.inventory.length,
      icon: Package,
      color: 'bg-yellow-500',
    },
    {
      name: 'Invoices',
      value: state.invoices.length,
      icon: FileText,
      color: 'bg-purple-500',
    },
    {
      name: 'Purchase Orders',
      value: state.purchaseOrders.length,
      icon: ShoppingCart,
      color: 'bg-red-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Overview of your bookkeeping system
        </p>
      </div>

      {/* Financial Overview */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <stat.icon className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {stat.name}
                    </dt>
                    <dd className="flex items-baseline">
                      <div className="text-2xl font-semibold text-gray-900">
                        {stat.value}
                      </div>
                      <div className={`ml-2 flex items-baseline text-sm font-semibold ${
                        stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {stat.change}
                      </div>
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {quickStats.map((stat) => (
          <div key={stat.name} className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`p-3 rounded-md ${stat.color}`}>
                    <stat.icon className="h-6 w-6 text-white" />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {stat.name}
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stat.value}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Financial Statements Preview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Income Statement Preview */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Income Statement</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Revenue</span>
                <span className="text-sm font-medium text-gray-900">
                  ${state.incomeStatement.revenue.totalRevenue.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Expenses</span>
                <span className="text-sm font-medium text-gray-900">
                  ${state.incomeStatement.expenses.totalExpenses.toLocaleString()}
                </span>
              </div>
              <div className="border-t pt-3">
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-900">Net Income</span>
                  <span className={`text-sm font-medium ${
                    state.incomeStatement.netIncome >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    ${state.incomeStatement.netIncome.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Balance Sheet Preview */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Balance Sheet</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Total Assets</span>
                <span className="text-sm font-medium text-gray-900">
                  ${state.balanceSheet.assets.totalAssets.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Total Liabilities</span>
                <span className="text-sm font-medium text-gray-900">
                  ${state.balanceSheet.liabilities.totalLiabilities.toLocaleString()}
                </span>
              </div>
              <div className="border-t pt-3">
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-900">Total Equity</span>
                  <span className="text-sm font-medium text-gray-900">
                    ${state.balanceSheet.equity.totalEquity.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
