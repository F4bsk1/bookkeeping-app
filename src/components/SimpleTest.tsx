'use client';

import Link from 'next/link';

export default function SimpleTest() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Simple Navigation Test</h1>
      <div className="space-y-2">
        <Link href="/" className="block text-blue-600 hover:text-blue-800">
          Go to Dashboard
        </Link>
        <Link href="/employees" className="block text-blue-600 hover:text-blue-800">
          Go to Employees
        </Link>
        <Link href="/customers" className="block text-blue-600 hover:text-blue-800">
          Go to Customers
        </Link>
        <Link href="/inventory" className="block text-blue-600 hover:text-blue-800">
          Go to Inventory
        </Link>
      </div>
    </div>
  );
}

