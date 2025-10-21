'use client';

import React from 'react';
import { AppProvider } from '@/context/AppContext';
import AccountingDemoContent from './AccountingDemoContent';

export default function AccountingDemoWrapper() {
  return (
    <AppProvider>
      <AccountingDemoContent />
    </AppProvider>
  );
}
