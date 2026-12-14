import React from 'react';
import { NavLink } from 'react-router-dom';
import { Tv } from 'lucide-react';
import useIsMobile from '../hooks/useIsMobile';

const PIXABAY_AVATAR = 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png';

function IconHome({ filled }) {
  return filled ? (
    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M9.005 16.545a2.997 2.997 0 0 1 2.997-2.997A2.997 2.997 0 0 1 15 16.545V22h7V11.543L12 2 2 11.543V22h7.005z" /></svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 22V12h6v10M3 12l9-9 9 9" /><path d="M2 22h20" /></svg>
  );
}

function IconMessages() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M22 2 11 13" /><path d="m22 2-7 20-4-9-9-4 20-7z" />
    </svg>
  );
}

function IconCreate() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  );
}

function IconLogout() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="M16 17l5-5-5-5M21 12H9" />
    </svg>
  );
}

function IconTV() {
  return <Tv size={24} />;
}

export default function Sidebar({ user, onLogout }) {
  return (
    <aside className="sidebar">
      <NavLink to="/feed" className="sidebar-logo" end>
        <img src="/Noctura-png.png" alt="Noctura" style={{ width: '32px', height: '32px' }} />
        <span>Noctura</span>
      </NavLink>

      <nav className="sidebar-nav">
        <NavLink to="/feed" title="Home" className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}>
          {({ isActive }) => (
            <>
              <IconHome filled={isActive} />
              <span className="label">Home</span>
            </>
          )}
        </NavLink>

        <NavLink to="/messages" title="Messages" className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}>
          <IconMessages />
          <span className="label">Messages</span>
        </NavLink>

        <NavLink to="/createpost" title="Create" className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}>
          <IconCreate />
          <span className="label">Create</span>
        </NavLink>

        <NavLink to="/watchparty" title="WatchParty" className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}>
          <IconTV />
          <span className="label">WatchParty</span>
        </NavLink>
      </nav>

      <div className="sidebar-bottom">
        <NavLink
          to={`/profile/${user.username}`}
          title="Profile"
          className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}
        >
          <img
            className="sidebar-avatar"
            src={user.profilePic || PIXABAY_AVATAR}
            alt=""
            onError={(e) => { e.target.onerror = null; e.target.src = PIXABAY_AVATAR; }}
          />
          <span className="label">Profile</span>
        </NavLink>
        <button type="button" className="sidebar-item" title="Logout" onClick={onLogout}>
          <IconLogout />
          <span className="label">Logout</span>
        </button>
      </div>
    </aside>
  );
}

export function AppShell({ user, onLogout, children }) {
  const isMobile = useIsMobile();

  return (
    <div
      className="app-shell"
      style={isMobile ? { display: 'block', paddingLeft: 0 } : undefined}
    >
      {!isMobile && <Sidebar user={user} onLogout={onLogout} />}
      <div
        className="app-main"
        style={isMobile
          ? { marginLeft: 0, paddingLeft: 0, width: '100%', maxWidth: '100%' }
          : undefined}
      >
        {children}
      </div>
    </div>
  );
}
