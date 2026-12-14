import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Auth from './components/Auth.jsx';
import Feed from './components/Feed.jsx';
import CreatePost from './components/CreatePost.jsx';
import Profile from './components/Profile.jsx';
import Messages from './components/Messages.jsx';
import WatchParty from './components/WatchParty.jsx';
import { AppShell } from './components/Sidebar.jsx';
import BottomNav from './components/BottomNav.jsx';

function AppContent() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const API_BASE = `${import.meta.env.VITE_API_BASE}${import.meta.env.VITE_API_PATH}`;

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch(`${API_BASE}/auth/me`, {
          credentials: 'include',
        });
        if (res.ok) {
          setUser(await res.json());
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch(`${API_BASE}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // ignore
    } finally {
      setUser(null);
    }
  };

  const handleUserUpdate = (updatedFields) => {
    setUser((prev) => ({ ...prev, ...updatedFields }));
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        minHeight: '100vh', gap: '16px', background: '#000',
      }}>
        <div className="spinner" style={{ width: '36px', height: '36px', borderWidth: '3px' }} />
        <p style={{ color: 'var(--text-muted)', fontWeight: '600' }}>Loading...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Auth onAuthSuccess={setUser} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <>
      <AppShell user={user} onLogout={handleLogout}>
        <Routes>
          <Route path="/feed" element={<Feed user={user} onUserUpdate={handleUserUpdate} />} />
          <Route path="/messages" element={<Messages user={user} />} />
          <Route path="/createpost" element={<CreatePost user={user} />} />
          <Route path="/watchparty" element={<WatchParty />} />
          <Route path="/profile/:username" element={<Profile loggedInUser={user} onUserUpdate={handleUserUpdate} onLogout={handleLogout} />} />
          <Route path="/login" element={<Navigate to="/feed" replace />} />
          <Route path="/" element={<Navigate to="/feed" replace />} />
          <Route path="*" element={<Navigate to="/feed" replace />} />
        </Routes>
      </AppShell>
      <BottomNav user={user} />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
