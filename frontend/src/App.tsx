import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import AdminPanelPage from './pages/AdminPanelPage';
import DashboardPage from './pages/DashboardPage';
import LandingPage from './pages/LandingPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsOfUsePage from './pages/TermsOfUsePage';
import TutorDashboardPage from './pages/TutorDashboardPage';
import TutorProfilePage from './pages/TutorProfilePage';
import TutorsPage from './pages/TutorsPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/tutors" element={<TutorsPage />} />
        <Route path="/tutors/:id" element={<TutorProfilePage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/tutor/dashboard" element={<TutorDashboardPage />} />
        <Route path="/admin-panel" element={<AdminPanelPage />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsOfUsePage />} />
      </Route>
    </Routes>
  );
}
