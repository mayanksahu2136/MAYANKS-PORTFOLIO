import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { PortfolioProvider, usePortfolio } from './contexts/PortfolioContext';
import RequireAdmin from './pages/admin/RequireAdmin';

// Public components
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Experience from './components/Experience';
import Education from './components/Education';
import Achievements from './components/Achievements';
import Contact from './components/Contact';
import Footer from './components/Footer';

// Admin components (lazy-loaded)
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminProfile = lazy(() => import('./pages/admin/AdminProfile'));
const AdminProjects = lazy(() => import('./pages/admin/AdminProjects'));
const AdminSkills = lazy(() => import('./pages/admin/AdminSkills'));
const AdminExperience = lazy(() => import('./pages/admin/AdminExperience'));
const AdminEducation = lazy(() => import('./pages/admin/AdminEducation'));
const AdminCertifications = lazy(() => import('./pages/admin/AdminCertifications'));
const AdminAchievements = lazy(() => import('./pages/admin/AdminAchievements'));
const AdminResume = lazy(() => import('./pages/admin/AdminResume'));
const AdminMessages = lazy(() => import('./pages/admin/AdminMessages'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));

function PortfolioView() {
  const { error, loading, profile, projects, refresh, settings } = usePortfolio();
  const showContact = settings?.contactVisible !== false;

  return (
    <div className="portfolio-app">
      <Navbar />

      {/* Graceful degradation banner if API is unreachable */}
      {!loading && error && !profile && projects.length === 0 && (
        <div
          role="alert"
          style={{
            backgroundColor: 'rgba(248, 113, 113, 0.08)',
            borderBottom: '1px solid rgba(248, 113, 113, 0.25)',
            padding: '0.85rem 1.25rem',
          }}
        >
          <div
            className="container-custom"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              flexWrap: 'wrap',
              fontSize: 'var(--text-sm)',
              color: 'var(--text-primary)',
            }}
          >
            <span>{error}</span>
            <button type="button" onClick={refresh} className="btn-outline">
              Retry Connection
            </button>
          </div>
        </div>
      )}

      <main id="main-content" style={{ flex: 1 }}>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Education />
        <Achievements />
        {showContact && <Contact />}
      </main>

      <Footer />
    </div>
  );
}

function PublicPortfolio() {
  return (
    <PortfolioProvider>
      <PortfolioView />
    </PortfolioProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<div className="admin-loading"><div className="spinner" /></div>}>
          <Routes>
            <Route path="/" element={<PublicPortfolio />} />
            <Route path="/admin/login" element={<AdminLogin />} />

            <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
              <Route index element={<AdminDashboard />} />
              <Route path="profile" element={<AdminProfile />} />
              <Route path="projects" element={<AdminProjects />} />
              <Route path="skills" element={<AdminSkills />} />
              <Route path="experience" element={<AdminExperience />} />
              <Route path="education" element={<AdminEducation />} />
              <Route path="certifications" element={<AdminCertifications />} />
              <Route path="achievements" element={<AdminAchievements />} />
              <Route path="resume" element={<AdminResume />} />
              <Route path="messages" element={<AdminMessages />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}
