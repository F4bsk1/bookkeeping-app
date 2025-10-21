'use client';

import { AppProvider } from '@/context/AppContext';
import Layout from '@/components/Layout';
import Reports from '@/components/Reports';
import AppInitializer from '@/components/AppInitializer';

export default function ReportsPage() {
  return (
    <AppProvider>
      <AppInitializer>
        <Layout>
          <Reports />
        </Layout>
      </AppInitializer>
    </AppProvider>
  );
}
