'use client';

import { AppProvider } from '@/context/AppContext';
import Layout from '@/components/Layout';
import Dashboard from '@/components/Dashboard';
import AppInitializer from '@/components/AppInitializer';

export default function Home() {
  return (
    <AppProvider>
      <AppInitializer>
        <Layout>
          <Dashboard />
        </Layout>
      </AppInitializer>
    </AppProvider>
  );
}