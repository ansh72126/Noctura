import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const PIXABAY_AVATAR = 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png';

export default function UserListModal({
  title,
  users,
  loading,
  loggedInUser,
  onClose,
  onFollowToggle,
}) {
  const navigate = useNavigate();
  const [togglingId, setTogglingId] = useState(null);

  const isFollowing = (userId) =>
    loggedInUser.following?.some((id) => id.toString() === userId.toString());

  const handleFollowToggle = async (userId) => {
    setTogglingId(userId);
    try {
      await onFollowToggle(userId, isFollowing(userId));
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.6)',
        backdropFilter: 'blur(4px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
      onClick={onClose}
    >
      <div
        className="glass-card"
        style={{
          width: '100%',
          maxWidth: '420px',
          maxHeight: '70vh',
          display: 'flex',
          flexDirection: 'column',
          padding: '0',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '18px 22px',
          borderBottom: '1px solid var(--card-border)',
        }}>
          <h3 style={{ fontWeight: '800', fontSize: '1.05rem', margin: 0 }}>{title}</h3>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: 'none',
              borderRadius: '8px',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              width: '32px',
              height: '32px',
              fontSize: '1rem',
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ overflowY: 'auto', padding: '8px 0' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '32px' }}>
              <div className="spinner" style={{ margin: '0 auto 10px' }} />
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Loading...</p>
            </div>
          ) : users.length === 0 ? (
            <p style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              No users to show
            </p>
          ) : (
            users.map((u) => {
              const isSelf = u._id.toString() === loggedInUser._id.toString();
              const following = isFollowing(u._id);

              return (
                <div
                  key={u._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 22px',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                >
                  <div
                    onClick={() => { onClose(); navigate(`/profile/${u.username}`); }}
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '12px',
                      background: 'rgba(255,255,255,0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: '700',
                      fontSize: '15px',
                      flexShrink: 0,
                      cursor: 'pointer',
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src={u.profilePic || PIXABAY_AVATAR}
                      alt=""
                      onError={(e) => { e.target.onerror = null; e.target.src = PIXABAY_AVATAR; }}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>

                  <div
                    onClick={() => { onClose(); navigate(`/profile/${u.username}`); }}
                    style={{ flex: 1, minWidth: 0, cursor: 'pointer' }}
                  >
                    <p style={{ fontWeight: '700', fontSize: '0.9rem', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {u.fullName}
                    </p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', margin: 0 }}>@{u.username}</p>
                  </div>

                  {!isSelf && (
                    <button
                      type="button"
                      disabled={togglingId === u._id}
                      onClick={() => handleFollowToggle(u._id)}
                      style={{
                        background: following ? 'transparent' : 'var(--accent)',
                        border: following ? '1px solid var(--card-border)' : 'none',
                        color: 'white',
                        padding: '6px 14px',
                        borderRadius: '8px',
                        fontSize: '0.78rem',
                        fontWeight: '700',
                        cursor: togglingId === u._id ? 'wait' : 'pointer',
                        fontFamily: 'inherit',
                        flexShrink: 0,
                        opacity: togglingId === u._id ? 0.6 : 1,
                      }}
                    >
                      {following ? 'Following' : 'Follow'}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
