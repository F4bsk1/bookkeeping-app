'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Download, Calculator, CheckCircle, XCircle } from 'lucide-react';

export default function AccountingDetails() {
  const { state, accountingService } = useApp();
  const [showTrialBalance, setShowTrialBalance] = useState(false);
  const [trialBalance, setTrialBalance] = useState<any>(null);

  const generateTrialBalance = () => {
    const tb = accountingService.generateFinancialStatements().trialBalance;
    setTrialBalance(tb);
    setShowTrialBalance(true);
  };

  const downloadTrialBalance = () => {
    if (!trialBalance) return;
    
    const csvContent = [
      'Account Name,Account Type,Debit Total,Credit Total,Net Balance',
      ...trialBalance.lines.map((line: any) => 
        `"${line.accountName}","${line.accountType}",${line.debitTotal.toFixed(2)},${line.creditTotal.toFixed(2)},${line.netBalance.toFixed(2)}`
      ),
      `"TOTALS","",${trialBalance.totalDebits.toFixed(2)},${trialBalance.totalCredits.toFixed(2)},""`
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trial-balance-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const downloadJournalEntries = () => {
    const ledger = accountingService.getLedger();
    
    const csvContent = [
      'Entry ID,Date,Memo,Account,Debit,Credit,Reference',
      ...ledger.entries.flatMap(entry => 
        entry.lines.map(line => 
          `"${entry.id}","${entry.date}","${entry.memo || ''}","${line.accountId}",${line.debit.toFixed(2)},${line.credit.toFixed(2)},"${entry.reference || ''}"`
        )
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `journal-entries-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Accounting Details</h2>
          <div className="flex space-x-2">
            <button
              onClick={generateTrialBalance}
              className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <Calculator className="h-4 w-4 mr-2" />
              Generate Trial Balance
            </button>
            <button
              onClick={downloadJournalEntries}
              className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <Download className="h-4 w-4 mr-2" />
              Export Journal Entries
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-blue-900">Total Journal Entries</h3>
            <p className="text-2xl font-bold text-blue-600">
              {accountingService.getLedger().entries.length}
            </p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-green-900">Total Accounts</h3>
            <p className="text-2xl font-bold text-green-600">
              {accountingService.getLedger().accounts.length}
            </p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-purple-900">System Status</h3>
            <p className="text-2xl font-bold text-purple-600">
              {accountingService.getLedger().entries.length > 0 ? 'Active' : 'Ready'}
            </p>
          </div>
        </div>

        {showTrialBalance && trialBalance && (
          <div className="mt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Trial Balance</h3>
              <div className="flex items-center space-x-2">
                {trialBalance.isBalanced ? (
                  <div className="flex items-center text-green-600">
                    <CheckCircle className="h-4 w-4 mr-1" />
                    <span className="text-sm font-medium">Balanced</span>
                  </div>
                ) : (
                  <div className="flex items-center text-red-600">
                    <XCircle className="h-4 w-4 mr-1" />
                    <span className="text-sm font-medium">Not Balanced</span>
                  </div>
                )}
                <button
                  onClick={downloadTrialBalance}
                  className="inline-flex items-center px-2 py-1 border border-gray-300 shadow-sm text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50"
                >
                  <Download className="h-3 w-3 mr-1" />
                  Export
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Account Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Debit Total
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Credit Total
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Net Balance
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {trialBalance.lines
                    .filter((line: any) => line.debitTotal > 0 || line.creditTotal > 0)
                    .map((line: any, index: number) => (
                    <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {line.accountName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {line.accountType}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                        ${line.debitTotal.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                        ${line.creditTotal.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                        ${line.netBalance.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-100">
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900" colSpan={2}>
                      TOTALS
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 text-right">
                      ${trialBalance.totalDebits.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 text-right">
                      ${trialBalance.totalCredits.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 text-right">
                      ${(trialBalance.totalDebits - trialBalance.totalCredits).toFixed(2)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <h4 className="text-sm font-medium text-gray-900 mb-2">Accounting Summary</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Total Debits:</span>
                  <span className="ml-2 font-medium">${trialBalance.totalDebits.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-gray-600">Total Credits:</span>
                  <span className="ml-2 font-medium">${trialBalance.totalCredits.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-gray-600">Difference:</span>
                  <span className={`ml-2 font-medium ${Math.abs(trialBalance.totalDebits - trialBalance.totalCredits) < 0.01 ? 'text-green-600' : 'text-red-600'}`}>
                    ${(trialBalance.totalDebits - trialBalance.totalCredits).toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Status:</span>
                  <span className={`ml-2 font-medium ${trialBalance.isBalanced ? 'text-green-600' : 'text-red-600'}`}>
                    {trialBalance.isBalanced ? 'Balanced' : 'Not Balanced'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
