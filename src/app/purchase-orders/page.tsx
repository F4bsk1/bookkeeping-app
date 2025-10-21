'use client';

import { AppProvider } from '@/context/AppContext';
import Layout from '@/components/Layout';
import PurchaseOrders from '@/components/PurchaseOrders';
import AppInitializer from '@/components/AppInitializer';

export default function PurchaseOrdersPage() {
  return (
    <AppProvider>
      <AppInitializer>
        <Layout>
          <PurchaseOrders />
        </Layout>
      </AppInitializer>
    </AppProvider>
  );
}
