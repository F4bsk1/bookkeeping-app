'use client';

import { AppProvider } from '@/context/AppContext';
import Layout from '@/components/Layout';
import Employees from '@/components/Employees';
import AppInitializer from '@/components/AppInitializer';

export default function EmployeesPage() {
  return (
    <AppProvider>
      <AppInitializer>
        <Layout>
          <Employees />
        </Layout>
      </AppInitializer>
    </AppProvider>
  );
}
