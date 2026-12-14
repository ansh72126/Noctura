
import React from 'react';
import { NavLink } from 'react-router-dom';
import { Tv } from 'lucide-react';
import useIsMobile from '../hooks/useIsMobile';

const PIXABAY_AVATAR =
  'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png';

function IconHome({ filled }) {
  return filled ? (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M9.005 16.545a2.997 2.997 0 0 1 2.997-2.997A2.997 2.997 0 0 1 15 16.545V22h7V11.543L12 2 2 11.543V22h7.005z" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 22V12h6v10M3 12l9-9 9 9" />
      <path d="M2 22h20" />
    </svg>
  );
}

function IconMessages() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M22 2 11 13" />
      <path d="m22 2-7 20-4-9-9-4 20-7z" />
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

function IconTV() {
  return <Tv size={24} strokeWidth={2} />;
}

export default function BottomNav({ user }) {
  const isMobile = useIsMobile();

  if (!isMobile || !user) return null;

  const items = [
    { to: '/feed', label: 'Home', icon: 'home' },
    { to: '/messages', label: 'Messages', icon: 'messages' },
    { to: '/createpost', label: 'Create', icon: 'create' },
    { to: '/watchparty', label: 'WatchParty', icon: 'tv' },
    { to: `/profile/${user.username}`, label: 'Profile', icon: 'profile' },
  ];

  return (
    <nav
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1100,
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        height: 'calc(54px + env(safe-area-inset-bottom))',
        paddingBottom: 'env(safe-area-inset-bottom)',
        background: '#000',
        borderTop: '1px solid #262626',
      }}
    >
      {items.map(({ to, label, icon }) => (
        <NavLink
          key={label}
          to={to}
          aria-label={label}
          style={({ isActive }) => ({
            flex: 1,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: 54,
            color: '#fff',
            opacity: isActive ? 1 : 0.6,
          })}
        >
          {({ isActive }) => {
            const iconStyle = {
              width: 26,
              height: 26,
              flexShrink: 0,
            };

            switch (icon) {
              case 'home':
                return (
                  <span style={iconStyle}>
                    <IconHome filled={isActive} />
                  </span>
                );

              case 'messages':
                return (
                  <span style={iconStyle}>
                    <IconMessages />
                  </span>
                );

              case 'create':
                return (
                  <span style={iconStyle}>
                    <IconCreate />
                  </span>
                );

              case 'tv':
                return <IconTV />;

              case 'profile':
                return (
                  <img
                    src={user.profilePic || PIXABAY_AVATAR}
                    alt="Profile"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = PIXABAY_AVATAR;
                    }}
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: isActive ? '2px solid white' : 'none',
                    }}
                  />
                );

              default:
                return null;
            }
          }}
        </NavLink>
      ))}
    </nav>
  );
}
