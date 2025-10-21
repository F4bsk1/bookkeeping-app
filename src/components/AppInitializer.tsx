// No longer needed: initialization handled in AppContext via localStorage/mockData
export default function AppInitializer({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

