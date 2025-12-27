
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Notes from './pages/Notes';
import Exam from './pages/Exam';
import YouTube from './pages/YouTube';
import Auth from './pages/Auth';
import Pomodoro from './components/Pomodoro';
import LevelUpModal from './components/LevelUpModal';
import { LanguageProvider } from './lib/LanguageContext';
import { GamificationProvider } from './lib/GamificationContext';
import { supabase } from './lib/supabaseClient';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-[var(--bg-main)] text-[var(--text-paragraph)]">
      <Sidebar />
      <main className="flex-1 md:ml-[60px] mb-[70px] md:mb-0 h-screen overflow-hidden">
        {children}
      </main>
      <Pomodoro />
      <LevelUpModal />
    </div>
  );
};

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      // 1. Misafir Modu Kontrolü
      const isGuest = localStorage.getItem('is-guest') === 'true';
      if (isGuest) {
        setIsAuthenticated(true);
        return;
      }

      // 2. Manuel Token Kontrolü (Auth.tsx'ten gelen)
      const localToken = localStorage.getItem('sb-access-token');
      if (localToken) {
        setIsAuthenticated(true);
        return;
      }

      // 3. Gerçek Supabase Oturumu Kontrolü (En Garantisi)
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        // Eğer session varsa ama token localde yoksa, ekleyelim ki tutarlı olsun
        localStorage.setItem('sb-access-token', session.access_token);
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
      }
    };

    checkAuth();

    // Auth durum değişikliklerini dinle (Anlık yakalamak için)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const isGuest = localStorage.getItem('is-guest') === 'true';
      setIsAuthenticated(!!session || isGuest);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  if (isAuthenticated === null) {
    // Yükleniyor ekranı (Siyah)
    return <div className="min-h-screen bg-[#09090b] flex items-center justify-center"><div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div></div>;
  }

  return isAuthenticated ? <Layout>{children}</Layout> : <Navigate to="/auth" replace />;
};

const App: React.FC = () => {
  return (
    <LanguageProvider>
      <GamificationProvider>
        <Router>
          <Routes>
            <Route path="/auth" element={<Auth />} />
            <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/notes" element={<PrivateRoute><Notes /></PrivateRoute>} />
            <Route path="/exam" element={<PrivateRoute><Exam /></PrivateRoute>} />
            <Route path="/youtube" element={<PrivateRoute><YouTube /></PrivateRoute>} />
            <Route path="/share/:id" element={<PrivateRoute><Notes /></PrivateRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </GamificationProvider>
    </LanguageProvider>
  );
};

export default App;
