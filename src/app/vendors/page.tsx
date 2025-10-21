'use client';

import { AppProvider } from '@/context/AppContext';
import Layout from '@/components/Layout';
import Vendors from '@/components/Vendors';
import AppInitializer from '@/components/AppInitializer';

export default function VendorsPage() {
  return (
    <AppProvider>
      <AppInitializer>
        <Layout>
          <Vendors />
        </Layout>
      </AppInitializer>
    </AppProvider>
  );
}
