'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { runAccountingDemo, runValidationDemo } from '@/modules/accounting/examples/demo';

export default function AccountingDemoContent() {
  const { accountingService } = useApp();
  const [demoOutput, setDemoOutput] = useState<string>('');
  const [isRunning, setIsRunning] = useState(false);

  const runDemo = async () => {
    setIsRunning(true);
    setDemoOutput('');
    
    try {
      // Capture console output
      const originalLog = console.log;
      const logs: string[] = [];
      
      console.log = (...args) => {
        logs.push(args.join(' '));
        originalLog(...args);
      };

      // Run the accounting demo
      runAccountingDemo();
      
      // Wait a bit for all output
      await new Promise(resolve => setTimeout(resolve, 200));
      
      setDemoOutput(logs.join('\n'));
      
      // Restore console
      console.log = originalLog;
    } catch (error) {
      setDemoOutput(`Error running demo: ${error}`);
    } finally {
      setIsRunning(false);
    }
  };

  const runValidation = async () => {
    setIsRunning(true);
    setDemoOutput('');
    
    try {
      const originalLog = console.log;
      const logs: string[] = [];
      
      console.log = (...args) => {
        logs.push(args.join(' '));
        originalLog(...args);
      };

      runValidationDemo();
      await new Promise(resolve => setTimeout(resolve, 200));
      setDemoOutput(logs.join('\n'));
      
      // Restore console
      console.log = originalLog;
    } catch (error) {
      setDemoOutput(`Error running validation: ${error}`);
    } finally {
      setIsRunning(false);
    }
  };

  const clearOutput = () => {
    setDemoOutput('');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">
              Double-Entry Bookkeeping System Demo
            </h1>
            
            <div className="mb-6">
              <p className="text-gray-600 mb-4">
                This demo shows the complete double-entry bookkeeping system in action. 
                The system uses proper accounting principles with balanced journal entries, 
                trial balance validation, and accurate financial statements.
              </p>
              
              <div className="flex space-x-4">
                <button
                  onClick={runDemo}
                  disabled={isRunning}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {isRunning ? 'Running...' : 'Run Full Demo'}
                </button>
                
                <button
                  onClick={runValidation}
                  disabled={isRunning}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {isRunning ? 'Running...' : 'Run Validation Tests'}
                </button>
                
                <button
                  onClick={clearOutput}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Clear Output
                </button>
              </div>
            </div>

            {demoOutput && (
              <div className="mt-6">
                <h3 className="text-lg font-medium text-gray-900 mb-3">Demo Output</h3>
                <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm overflow-auto max-h-96">
                  <pre className="whitespace-pre-wrap">{demoOutput}</pre>
                </div>
              </div>
            )}

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="text-lg font-medium text-blue-900 mb-2">System Status</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-blue-700">Journal Entries:</span>
                    <span className="font-medium">{accountingService.getLedger().entries.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700">Accounts:</span>
                    <span className="font-medium">{accountingService.getLedger().accounts.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700">Status:</span>
                    <span className="font-medium text-green-600">Active</span>
                  </div>
                </div>
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="text-lg font-medium text-green-900 mb-2">Features</h3>
                <ul className="text-sm text-green-700 space-y-1">
                  <li>✅ Double-entry bookkeeping</li>
                  <li>✅ Balanced journal entries</li>
                  <li>✅ Trial balance validation</li>
                  <li>✅ Financial statement generation</li>
                  <li>✅ Inventory management</li>
                  <li>✅ Tax calculations</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
