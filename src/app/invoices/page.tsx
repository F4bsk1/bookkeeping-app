'use client';

import { AppProvider } from '@/context/AppContext';
import Layout from '@/components/Layout';
import Invoices from '@/components/Invoices';
import AppInitializer from '@/components/AppInitializer';

export default function InvoicesPage() {
  return (
    <AppProvider>
      <AppInitializer>
        <Layout>
          <Invoices />
        </Layout>
      </AppInitializer>
    </AppProvider>
  );
}
