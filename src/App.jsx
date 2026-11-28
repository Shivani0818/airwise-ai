import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AirQualityProvider } from './context/AirQualityContext';
import { AppLayout } from './components/layout/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { FamilyPlannerPage } from './pages/FamilyPlannerPage';
import { IndoorAdvisorPage } from './pages/IndoorAdvisorPage';
import { SustainableSwapsPage } from './pages/SustainableSwapsPage';
import { ImpactSimulatorPage } from './pages/ImpactSimulatorPage';
import { CommunityModePage } from './pages/CommunityModePage';

export default function App() {
  return (
    <AirQualityProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/family-planner" element={<FamilyPlannerPage />} />
            <Route path="/indoor-advisor" element={<IndoorAdvisorPage />} />
            <Route path="/sustainable-swaps" element={<SustainableSwapsPage />} />
            <Route path="/impact-simulator" element={<ImpactSimulatorPage />} />
            <Route path="/community-mode" element={<CommunityModePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AirQualityProvider>
  );
}
