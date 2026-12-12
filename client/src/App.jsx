import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import MainLayout from './components/layout/MainLayout';
import HomeShell from './pages/HomeShell';
import PlaceholderRoute from './pages/PlaceholderRoute';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomeShell />} />
            <Route
              path="/about"
              element={
                <PlaceholderRoute
                  title="About Our 3-Member Studio"
                  stage="Stage 2"
                  description="Studio story, tech stack, and profile cards for all 3 team members."
                />
              }
            />
            <Route
              path="/portfolio"
              element={
                <PlaceholderRoute
                  title="Completed Portfolio"
                  stage="Stage 2"
                  description="Showcase of completed builds powered by MongoDB."
                />
              }
            />
            <Route
              path="/contact"
              element={
                <PlaceholderRoute
                  title="Start a Project / Contact"
                  stage="Stage 2"
                  description="Project inquiry form that saves requests directly into your Team Admin Inbox."
                />
              }
            />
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
