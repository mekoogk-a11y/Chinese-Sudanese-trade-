import React, { useState, useEffect } from 'react';
import PublicWebsite from './components/PublicWebsite';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  const [view, setView] = useState<'public' | 'admin-login' | 'admin-dashboard'>('public');
  const [token, setToken] = useState<string | null>(localStorage.getItem('sudan_admin_token'));

  useEffect(() => {
    if (token) {
      // Verify token
      fetch('/api/admin/check-session', {
        headers: { 'x-session-token': token }
      })
        .then(res => {
          if (!res.ok) {
            setToken(null);
            localStorage.removeItem('sudan_admin_token');
          }
        })
        .catch(() => {
          setToken(null);
          localStorage.removeItem('sudan_admin_token');
        });
    }
  }, [token]);

  const handleLoginSuccess = (newToken: string) => {
    setToken(newToken);
    localStorage.setItem('sudan_admin_token', newToken);
    setView('admin-dashboard');
  };

  const handleLogout = () => {
    if (token) {
      fetch('/api/admin/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-session-token': token }
      }).catch(() => {});
    }
    setToken(null);
    localStorage.removeItem('sudan_admin_token');
    setView('public');
  };

  if (view === 'admin-dashboard' && token) {
    return (
      <AdminDashboard
        token={token}
        onLogout={handleLogout}
        onGoPublic={() => setView('public')}
      />
    );
  }

  if (view === 'admin-login' || (!token && view === 'admin-dashboard')) {
    return (
      <AdminLogin
        onLoginSuccess={handleLoginSuccess}
        onBackToPublic={() => setView('public')}
      />
    );
  }

  return (
    <PublicWebsite
      onOpenAdminLogin={() => {
        if (token) {
          setView('admin-dashboard');
        } else {
          setView('admin-login');
        }
      }}
    />
  );
}
