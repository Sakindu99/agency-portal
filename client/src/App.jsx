import { BrowserRouter, Route, Routes } from 'react-router-dom';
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
import AdminOverviewPage from './pages/admin/AdminOverviewPage';
import AdminProjectsPage from './pages/admin/AdminProjectsPage';
import AdminWorksPage from './pages/admin/AdminWorksPage';
import AdminInquiriesPage from './pages/admin/AdminInquiriesPage';
import AdminPortfolioPage from './pages/admin/AdminPortfolioPage';
import PlaceholderRoute from './pages/PlaceholderRoute';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/portfolio" element={<PortfolioPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />

              {/* Client Portal (Stage 5) */}
              <Route
                path="/portal/*"
                element={
                  <ProtectedRoute allowedRoles={['client']}>
                    <PlaceholderRoute
                      title="Isolated Client Portal"
                      stage="Stage 5"
                      description="You are signed in as a Client! Stage 5 will display your strictly isolated project tracker, milestones, updates, and payment card here."
                    />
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
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
