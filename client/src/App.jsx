import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import MainLayout from './components/layout/MainLayout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import AdminLayout from './components/admin/AdminLayout';
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import PortfolioPage from './pages/public/PortfolioPage';
import ContactPage from './pages/public/ContactPage';
import LoginPage from './pages/auth/LoginPage';
import SignupPage from './pages/auth/SignupPage';
import ClientDashboardPage from './pages/portal/ClientDashboardPage';
import ClientProjectDetailPage from './pages/portal/ClientProjectDetailPage';
import AdminOverviewPage from './pages/admin/AdminOverviewPage';
import AdminProjectsPage from './pages/admin/AdminProjectsPage';
import AdminWorksPage from './pages/admin/AdminWorksPage';
import AdminInquiriesPage from './pages/admin/AdminInquiriesPage';
import AdminPortfolioPage from './pages/admin/AdminPortfolioPage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<MainLayout />}>
              {/* Public Agency Website */}
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/portfolio" element={<PortfolioPage />} />
              <Route path="/contact" element={<ContactPage />} />

              {/* Authentication */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />

              {/* Strictly Isolated Client Portal */}
              <Route
                path="/portal"
                element={
                  <ProtectedRoute allowedRoles={['client']}>
                    <ClientDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/portal/projects/:id"
                element={
                  <ProtectedRoute allowedRoles={['client']}>
                    <ClientProjectDetailPage />
                  </ProtectedRoute>
                }
              />

              {/* Team Admin Dashboard (3 Members Only) */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminOverviewPage />} />
                <Route path="projects" element={<AdminProjectsPage />} />
                <Route path="works" element={<AdminWorksPage />} />
                <Route path="inquiries" element={<AdminInquiriesPage />} />
                <Route path="portfolio" element={<AdminPortfolioPage />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
