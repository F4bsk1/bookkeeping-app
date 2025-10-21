'use client';

import { AppProvider } from '@/context/AppContext';
import Layout from '@/components/Layout';
import Customers from '@/components/Customers';
import AppInitializer from '@/components/AppInitializer';

export default function CustomersPage() {
  return (
    <AppProvider>
      <AppInitializer>
        <Layout>
          <Customers />
        </Layout>
      </AppInitializer>
    </AppProvider>
  );
}
