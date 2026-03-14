import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ChatProvider } from './context/ChatContext';
import { SettingsProvider } from './context/SettingsContext';
import LoadingScreen from './components/LoadingScreen';
import ProtectedRoute from './components/ProtectedRoute';
import ConnectionBanner from './components/ConnectionBanner';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import ProfileSetupPage from './pages/ProfileSetupPage';
import AppPage from './pages/AppPage';

function AppContent() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/profile-setup"
        element={
          <ProtectedRoute>
            <ProfileSetupPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/app"
        element={
          <ProtectedRoute requireProfile>
            <ChatProvider>
              <AppPage />
            </ChatProvider>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  const [appLoading, setAppLoading] = useState(true);

  return (
    <SettingsProvider>
      <AuthProvider>
        <BrowserRouter>
          {appLoading && <LoadingScreen onComplete={() => setAppLoading(false)} />}
          <div style={{ opacity: appLoading ? 0 : 1, transition: 'opacity 0.3s ease' }}>
            <ConnectionBanner />
            <AppContent />
          </div>
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                background: '#14141f',
                color: '#ffffff',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '12px',
                fontFamily: '"DM Sans", sans-serif',
                fontSize: '13px',
              },
              success: {
                iconTheme: { primary: 'var(--glow-color, #ff6b2b)', secondary: '#fff' },
              },
            }}
          />
        </BrowserRouter>
      </AuthProvider>
    </SettingsProvider>
  );
}
