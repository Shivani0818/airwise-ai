import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AirQualityProvider } from './context/AirQualityContext';
import { AppLayout } from './components/layout/AppLayout';
const DashboardPage = lazy(() => import('./pages/DashboardPage').then(module => ({ default: module.DashboardPage })));
const FamilyPlannerPage = lazy(() => import('./pages/FamilyPlannerPage').then(module => ({ default: module.FamilyPlannerPage })));
const IndoorAdvisorPage = lazy(() => import('./pages/IndoorAdvisorPage').then(module => ({ default: module.IndoorAdvisorPage })));
const SustainableSwapsPage = lazy(() => import('./pages/SustainableSwapsPage').then(module => ({ default: module.SustainableSwapsPage })));
const ImpactSimulatorPage = lazy(() => import('./pages/ImpactSimulatorPage').then(module => ({ default: module.ImpactSimulatorPage })));
const CommunityModePage = lazy(() => import('./pages/CommunityModePage').then(module => ({ default: module.CommunityModePage })));

export default function App() {
  return (
    <AirQualityProvider>
      <BrowserRouter>
        <Suspense fallback={<div role='status' style={{ padding: 24, textAlign: 'center' }}>Loading AirWise AI...</div>}><Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/family-planner" element={<FamilyPlannerPage />} />
            <Route path="/indoor-advisor" element={<IndoorAdvisorPage />} />
            <Route path="/sustainable-swaps" element={<SustainableSwapsPage />} />
            <Route path="/impact-simulator" element={<ImpactSimulatorPage />} />
            <Route path="/community-mode" element={<CommunityModePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes></Suspense>
      </BrowserRouter>
    </AirQualityProvider>
  );
}
