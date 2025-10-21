'use client';

import React from 'react';
import { AppProvider } from '@/context/AppContext';
import Layout from '@/components/Layout';
import AppInitializer from '@/components/AppInitializer';
import AccountingDemoContent from './AccountingDemoContent';

export default function AccountingDemo() {
  return (
    <AppProvider>
      <AppInitializer>
        <Layout>
          <AccountingDemoContent />
        </Layout>
      </AppInitializer>
    </AppProvider>
  );
}