import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import MainLayout from './components/layout/MainLayout';
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import PortfolioPage from './pages/public/PortfolioPage';
import ContactPage from './pages/public/ContactPage';
import PlaceholderRoute from './pages/PlaceholderRoute';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/portfolio" element={<PortfolioPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route
              path="/login"
              element={
                <PlaceholderRoute
                  title="Portal & Admin Login"
                  stage="Stage 3"
                  description="Secure JWT login routing clients to /portal and the 3 team admins to /admin."
                />
              }
            />
            <Route
              path="/signup"
              element={
                <PlaceholderRoute
                  title="Client Account Registration"
                  stage="Stage 3"
                  description="Client signup that automatically links projects matching the client's email."
                />
              }
            />
            <Route
              path="/portal/*"
              element={
                <PlaceholderRoute
                  title="Isolated Client Portal"
                  stage="Stage 5"
                  description="Strictly isolated project progress tracker, milestones, updates, and payment card."
                />
              }
            />
            <Route
              path="/admin/*"
              element={
                <PlaceholderRoute
                  title="Team Admin Dashboard & Private Works Board"
                  stage="Stage 4"
                  description="Admin-only management for all client projects, inquiries, portfolio, and private Available & Upcoming Works."
                />
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
