import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { SiteLayout } from './components/layout/SiteLayout';

const HomePage = lazy(() =>
  import('./features/home/HomePage').then((mod) => ({ default: mod.HomePage })),
);
const TeamsPage = lazy(() =>
  import('./features/teams/TeamsPage').then((mod) => ({ default: mod.TeamsPage })),
);
const OgPage = lazy(() => import('./features/og/OgPage').then((mod) => ({ default: mod.OgPage })));
const SecurityPage = lazy(() =>
  import('./features/security/SecurityPage').then((mod) => ({ default: mod.SecurityPage })),
);
const MemoryPage = lazy(() =>
  import('./features/memory/MemoryPage').then((mod) => ({ default: mod.MemoryPage })),
);

function PageLoadingFallback() {
  return (
    <div className="container" style={{ paddingBlock: '4rem', color: 'var(--color-muted)' }}>
      Loading page...
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoadingFallback />}>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route index element={<HomePage />} />
            <Route path="/for-teams" element={<TeamsPage />} />
            <Route path="/og" element={<OgPage />} />
            <Route path="/security" element={<SecurityPage />} />
            <Route path="/memory" element={<MemoryPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
