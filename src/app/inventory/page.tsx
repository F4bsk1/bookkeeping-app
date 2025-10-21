'use client';

import { AppProvider } from '@/context/AppContext';
import Layout from '@/components/Layout';
import Inventory from '@/components/Inventory';
import AppInitializer from '@/components/AppInitializer';

export default function InventoryPage() {
  return (
    <AppProvider>
      <AppInitializer>
        <Layout>
          <Inventory />
        </Layout>
      </AppInitializer>
    </AppProvider>
  );
}
