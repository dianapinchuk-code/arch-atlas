import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { InspectorProvider } from './context/InspectorContext';
import { AddMaterialPage } from './pages/AddMaterialPage';
import { ComparePage } from './pages/ComparePage';
import { HomePage } from './pages/HomePage';
import { InfoPage } from './pages/InfoPage';
import { MaterialDetailPage } from './pages/MaterialDetailPage';
import { MaterialsPage } from './pages/MaterialsPage';
import { NotFoundPage } from './pages/NotFoundPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <InspectorProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/materials" element={<MaterialsPage />} />
              <Route path="/materials/:id" element={<MaterialDetailPage />} />
              <Route path="/companies" element={<ComparePage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/info" element={<InfoPage />} />
              <Route path="/add" element={<AddMaterialPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </InspectorProvider>
    </QueryClientProvider>
  );
}

export default App;
