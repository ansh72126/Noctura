import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Camera, MoreVertical, Trash2, Pencil, Plus, KeyRound, LogOut, AlertCircle, Check, Heart, MessageCircle } from 'lucide-react';
import UserListModal from './UserListModal.jsx';
import PostDialog from './PostDialog.jsx';
import useIsMobile from '../hooks/useIsMobile';
import.meta.env;

export default function Profile({ loggedInUser, onUserUpdate, onLogout }) {
  const { username } = useParams();
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const [profileUser, setProfileUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [toast, setToast] = useState(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  const [editingBio, setEditingBio] = useState(false);
  const [bioText, setBioText] = useState('');
  const [bioSaving, setBioSaving] = useState(false);

  const [listModal, setListModal] = useState(null);
  const [listUsers, setListUsers] = useState([]);
  const [loadingList, setLoadingList] = useState(false);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [dialog, setDialog] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const settingsRef = useRef(null);
  const picInputRef = useRef(null);
  const [picUploading, setPicUploading] = useState(false);
  const [avatarDragging, setAvatarDragging] = useState(false);
  const [avatarHovered, setAvatarHovered] = useState(false);

  const [selectedPost, setSelectedPost] = useState(null);

  const isOwner = loggedInUser && profileUser && loggedInUser._id === profileUser._id.toString();

  const showToast = (text, icon = null) => {
    setToast({ text, icon });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchProfile = async () => {
    setLoadingProfile(true);
    try {
      const API_BASE = `${import.meta.env.VITE_API_BASE}${import.meta.env.VITE_API_PATH}`;
      const res = await fetch(`${API_BASE}/users/profile/${username}`, {
        credentials: 'include',
      });
      if (res.ok) {
        const data = await res.json();
        setProfileUser(data);
        setIsFollowing(data.isFollowing || false);
        setBioText(data.bio || '');
      } else {
        setProfileUser(null);
      }
    } catch {
      setProfileUser(null);
    } finally {
      setLoadingProfile(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [username]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target)) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!profileUser?._id) return;
    const fetchPosts = async () => {
      setLoadingPosts(true);
      try {
        const API_BASE = `${import.meta.env.VITE_API_BASE}${import.meta.env.VITE_API_PATH}`;
        const res = await fetch(`${API_BASE}/posts/user/${profileUser._id}`, {
          credentials: 'include',
        });
        if (res.ok) setPosts(await res.json());
      } catch {
        // ignore
      } finally {
        setLoadingPosts(false);
      }
    };
    fetchPosts();
  }, [profileUser]);

  const handleFollowToggle = async (targetUserId, currentlyFollowing) => {
    const endpoint = currentlyFollowing ? 'unfollow' : 'follow';
    const method = currentlyFollowing ? 'DELETE' : 'POST';

    try {
      const API_BASE = `${import.meta.env.VITE_API_BASE}${import.meta.env.VITE_API_PATH}`;
      const res = await fetch(`${API_BASE}/users/${endpoint}/${targetUserId}`, {
        method,
        credentials: 'include',
      });
      const data = await res.json();

      if (res.ok) {
        onUserUpdate(data.currentUser);
        if (data.targetUser._id.toString() === profileUser._id.toString()) {
          setProfileUser((prev) => ({
            ...prev,
            followers: data.targetUser.followers,
            following: data.targetUser.following,
          }));
          setIsFollowing(data.isFollowing);
        }
        showToast(currentlyFollowing ? 'Unfollowed' : 'Followed!');
      } else {
        showToast(`Error: ${data.error}`);
      }
    } catch {
      showToast('Error updating follow status');
    }
  };

  const handleProfileFollowToggle = async () => {
    if (!profileUser || isOwner) return;
    setFollowLoading(true);
    try {
      await handleFollowToggle(profileUser._id, isFollowing);
    } finally {
      setFollowLoading(false);
    }
  };

  const handleSaveBio = async () => {
    setBioSaving(true);
    try {
      const API_BASE = `${import.meta.env.VITE_API_BASE}${import.meta.env.VITE_API_PATH}`;
      const res = await fetch(`${API_BASE}/users/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ bio: bioText }),
      });
      const data = await res.json();
      if (res.ok) {
        setProfileUser((prev) => ({ ...prev, bio: data.bio }));
        onUserUpdate(data);
        setEditingBio(false);
        showToast('Bio updated!');
      } else {
        showToast(`Error: ${data.error}`);
      }
    } catch {
      showToast('Error saving bio');
    } finally {
      setBioSaving(false);
    }
  };

  const closeDialog = () => {
    setDialog(null);
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordSaving(true);
    try {
      const API_BASE = `${import.meta.env.VITE_API_BASE}${import.meta.env.VITE_API_PATH}`;
      const res = await fetch(`${API_BASE}/users/change-password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ newPassword, confirmPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast('Password updated!');
        closeDialog();
      } else {
        showToast(`Error: ${data.error}`);
      }
    } catch {
      showToast('Error updating password');
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleProfilePicUpload = async (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setPicUploading(true);
    try {
      const API_BASE = `${import.meta.env.VITE_API_BASE}${import.meta.env.VITE_API_PATH}`;
      const formData = new FormData();
      formData.append('image', file);
      const res = await fetch(`${API_BASE}/users/profile-pic`, {
        method: 'PUT',
        credentials: 'include',
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        setProfileUser((prev) => ({ ...prev, profilePic: data.profilePic }));
        onUserUpdate(data);
        showToast('Profile photo updated!');
      } else {
        showToast(`Error: ${data.error}`);
      }
    } catch {
      showToast('Error uploading photo');
    } finally {
      setPicUploading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteLoading(true);
    try {
      const API_BASE = `${import.meta.env.VITE_API_BASE}${import.meta.env.VITE_API_PATH}`;
      const res = await fetch(`${API_BASE}/users/account`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        closeDialog();
        await onLogout();
        navigate('/login');
      } else {
        const data = await res.json();
        showToast(`Error: ${data.error}`);
      }
    } catch {
      showToast('Error deleting account');
    } finally {
      setDeleteLoading(false);
    }
  };

  const openListModal = async (type) => {
    if (!profileUser) return;
    setListModal(type);
    setLoadingList(true);
    setListUsers([]);
    try {
      const API_BASE = `${import.meta.env.VITE_API_BASE}${import.meta.env.VITE_API_PATH}`;
      const res = await fetch(
        `${API_BASE}/users/${profileUser._id}/${type}`,
        { credentials: 'include' }
      );
      if (res.ok) {
        setListUsers(await res.json());
      }
    } catch {
      showToast('Failed to load list');
    } finally {
      setLoadingList(false);
    }
  };

  const handleDelete = async (postId) => {
    try {
      const API_BASE = `${import.meta.env.VITE_API_BASE}${import.meta.env.VITE_API_PATH}`;
      const res = await fetch(`${API_BASE}/posts/${postId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        setPosts((prev) => prev.filter((p) => p._id !== postId));
        showToast('Post deleted', 'trash');
        return true;
      }
      const data = await res.json();
      showToast(data.error || 'Error deleting post', 'error');
      return false;
    } catch {
      showToast('Error deleting post', 'error');
      return false;
    }
  };

  if (loadingProfile) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', gap: '12px' }}>
        <div className="spinner" style={{ width: '36px', height: '36px', borderWidth: '4px' }} />
        <p style={{ color: 'var(--text-muted)', fontWeight: '600' }}>Loading profile...</p>
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', gap: '16px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>User not found</h2>
        <Link to="/feed" className="btn-primary" style={{ padding: '10px 24px' }}>Back to Feed</Link>
      </div>
    );
  }

  const tileRadius = isMobile ? '10px' : '18px';

  return (
    <div style={{ minHeight: '100vh', width: '100%', display: 'flex', flexDirection: 'column' }}>
      {toast && (
        <div style={{
          position: 'fixed', top: '20px', zIndex: 2000,
          ...(isMobile ? { left: '50%', transform: 'translateX(-50%)' } : { right: '20px' }),
          background: '#121212', border: '1px solid var(--card-border)',
          color: 'white', padding: '12px 20px', borderRadius: '8px',
          fontWeight: '600', fontSize: '0.9rem',
          display: 'flex', alignItems: 'center', gap: '8px',
        }}>
          {toast.icon === 'trash' && <Trash2 size={15} />}
          {toast.icon === 'error' && <AlertCircle size={15} color="var(--error-text)" />}
          {toast.icon === 'success' && <Check size={15} color="var(--success-text)" />}
          <span>{toast.text}</span>
        </div>
      )}

      {listModal && (
        <UserListModal
          title={listModal === 'followers' ? 'Followers' : 'Following'}
          users={listUsers}
          loading={loadingList}
          loggedInUser={loggedInUser}
          onClose={() => setListModal(null)}
          onFollowToggle={handleFollowToggle}
        />
      )}

      {selectedPost && (
        <PostDialog
          postId={selectedPost._id}
          initialPost={{
            ...selectedPost,
            user: selectedPost.user && typeof selectedPost.user === 'object' ? selectedPost.user : profileUser,
          }}
          user={loggedInUser}
          onClose={() => setSelectedPost(null)}
          onLikesChange={(id, likes) =>
            setPosts((prev) => prev.map((p) => (p._id === id ? { ...p, likes } : p)))
          }
          onCommentsChange={(id, count) =>
            setPosts((prev) => prev.map((p) => (p._id === id ? { ...p, commentsCount: count } : p)))
          }
          onEdit={(p) => navigate('/createpost', { state: { post: p } })}
          onDelete={async (p) => {
            const ok = await handleDelete(p._id);
            if (ok) setSelectedPost(null);
          }}
        />
      )}

      {dialog && (
        <div className="modal-overlay" onClick={closeDialog}>
          <div
            className="glass-card"
            style={{ width: '100%', maxWidth: '420px', padding: isMobile ? '18px' : '28px', margin: isMobile ? '0 8px' : undefined }}
            onClick={(e) => e.stopPropagation()}
          >
            {dialog === 'password' ? (
              <>
                <h3 style={{ fontWeight: '800', fontSize: '1.15rem', marginBottom: '6px' }}>Change Password</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '20px' }}>
                  Enter your new password below.
                </p>
                <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <input
                    type="password"
                    placeholder="New password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                    style={{
                      background: 'var(--input-bg)', border: '1px solid var(--input-border)',
                      borderRadius: '12px', padding: '12px 14px', color: 'var(--text-main)',
                      fontSize: isMobile ? '16px' : '0.9rem', fontFamily: 'inherit',
                    }}
                  />
                  <input
                    type="password"
                    placeholder="Confirm password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                    style={{
                      background: 'var(--input-bg)', border: '1px solid var(--input-border)',
                      borderRadius: '12px', padding: '12px 14px', color: 'var(--text-main)',
                      fontSize: isMobile ? '16px' : '0.9rem', fontFamily: 'inherit',
                    }}
                  />
                  <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                    <button type="submit" className="btn-primary" disabled={passwordSaving} style={{ flex: 1, padding: '12px', fontSize: '0.88rem' }}>
                      {passwordSaving ? 'Saving...' : 'Update Password'}
                    </button>
                    <button
                      type="button"
                      onClick={closeDialog}
                      style={{
                        flex: 1, padding: '12px', fontSize: '0.88rem',
                        background: 'rgba(255,255,255,0.08)', border: '1px solid var(--card-border)',
                        borderRadius: '12px', color: 'var(--text-muted)', cursor: 'pointer', fontWeight: '600',
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <>
                <h3 style={{ fontWeight: '800', fontSize: '1.15rem', marginBottom: '6px', color: 'var(--error-text)' }}>
                  Delete Account
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '20px', lineHeight: 1.5 }}>
                  This will permanently delete your account, all your posts, likes, followers, and following. This action cannot be undone.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={handleDeleteAccount}
                    disabled={deleteLoading}
                    style={{
                      width: '100%', padding: '12px', fontSize: '0.88rem', fontWeight: '700',
                      background: 'rgba(239,68,68,0.85)', border: 'none', borderRadius: '12px',
                      color: 'white', cursor: deleteLoading ? 'wait' : 'pointer',
                      opacity: deleteLoading ? 0.7 : 1,
                    }}
                  >
                    {deleteLoading ? 'Deleting...' : 'Delete Account'}
                  </button>
                  <button
                    type="button"
                    onClick={closeDialog}
                    style={{
                      width: '100%', padding: '12px', fontSize: '0.88rem',
                      background: 'rgba(255,255,255,0.08)', border: '1px solid var(--card-border)',
                      borderRadius: '12px', color: 'var(--text-muted)', cursor: 'pointer', fontWeight: '600',
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <main
        className="page-wide"
        style={isMobile ? {
          // phone: same minimal spacing as the feed cards (8px outside, 10px inside)
          width: '100%',
          maxWidth: '100%',
          margin: 0,
          padding: '8px 8px calc(70px + env(safe-area-inset-bottom))',
          boxSizing: 'border-box',
        } : undefined}
      >

        <div
          className="glass-card"
          style={{
            padding: isMobile ? '10px' : '32px',
            marginBottom: isMobile ? '8px' : '36px',
            position: 'relative',
          }}
        >
          {isOwner && (
            <div ref={settingsRef} style={{ position: 'absolute', top: isMobile ? '8px' : '20px', right: isMobile ? '8px' : '20px', zIndex: 10 }}>
              <button
                type="button"
                onClick={() => setSettingsOpen(!settingsOpen)}
                title="Options"
                aria-label="Profile options"
                style={{
                  width: '38px', height: '38px', borderRadius: '12px',
                  background: settingsOpen ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.06)',
                  border: '1px solid var(--card-border)', cursor: 'pointer',
                  color: 'var(--text-main)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.2s ease',
                }}
              >
                <MoreVertical size={18} />
              </button>
              {settingsOpen && (
                <div className="user-dropdown-menu" style={{ width: '220px', padding: '8px', left: 'auto', right: 0 }}>
                  <button
                    type="button"
                    className="dropdown-item"
                    onClick={() => { setSettingsOpen(false); setDialog('password'); }}
                  >
                    <KeyRound size={15} />
                    <span>Change Password</span>
                  </button>
                  <div style={{ height: '1px', background: 'var(--card-border)', margin: '4px 0' }} />
                  <button
                    type="button"
                    className="dropdown-item danger"
                    onClick={() => { setSettingsOpen(false); setDialog('delete'); }}
                  >
                    <Trash2 size={15} />
                    <span>Delete Account</span>
                  </button>
                  <div style={{ height: '1px', background: 'var(--card-border)', margin: '4px 0' }} />
                  <button
                    type="button"
                    className="dropdown-item danger"
                    onClick={async () => {
                      setSettingsOpen(false);
                      await onLogout();
                      navigate('/login');
                    }}
                  >
                    <LogOut size={15} />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          )}

          <div style={{ display: 'flex', gap: isMobile ? '12px' : '28px', alignItems: 'flex-start', flexWrap: 'wrap' }}>

            <div style={{ flexShrink: 0 }}>
              <div
                style={{
                  width: isMobile ? '76px' : '100px',
                  height: isMobile ? '76px' : '100px',
                  borderRadius: isMobile ? '20px' : '24px',
                  overflow: 'hidden', position: 'relative',
                  border: avatarDragging ? '2px solid var(--accent)' : '2px solid var(--card-border)',
                  cursor: isOwner ? 'pointer' : 'default',
                  boxShadow: 'none',
                }}
                onClick={() => isOwner && picInputRef.current?.click()}
                onMouseEnter={() => isOwner && setAvatarHovered(true)}
                onMouseLeave={() => { setAvatarHovered(false); setAvatarDragging(false); }}
                onDragOver={(e) => { if (isOwner) { e.preventDefault(); setAvatarDragging(true); } }}
                onDragLeave={() => setAvatarDragging(false)}
                onDrop={(e) => {
                  if (!isOwner) return;
                  e.preventDefault();
                  setAvatarDragging(false);
                  handleProfilePicUpload(e.dataTransfer.files[0]);
                }}
              >
                <img
                  src={profileUser.profilePic || 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png'}
                  alt=""
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png';
                  }}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
                {isOwner && (avatarHovered || avatarDragging || picUploading) && (
                    <div style={{
                      position: 'absolute', inset: 0,
                      background: 'rgba(15,23,42,0.65)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'background 0.2s ease', pointerEvents: 'none',
                    }}>
                      <span style={{
                        color: 'white', fontSize: '0.78rem', fontWeight: '700',
                        textAlign: 'center', display: 'inline-flex', alignItems: 'center', gap: '5px',
                      }}>
                        {picUploading ? (
                          'Uploading...'
                        ) : avatarDragging ? (
                          'Drop here'
                        ) : (
                          <>
                            <Camera size={15} />
                            <span>Change</span>
                          </>
                        )}
                      </span>
                    </div>
                )}
                {isOwner && (
                  <input
                    ref={picInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => handleProfilePicUpload(e.target.files[0])}
                  />
                )}
              </div>
              {isOwner && !isMobile && (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.72rem', textAlign: 'center', marginTop: '6px' }}>
                  Drag & drop or click
                </p>
              )}
            </div>

            <div style={{ flex: 1, minWidth: isMobile ? 0 : '200px' }}>
              <div
                style={{
                  display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '4px',
                  // keep the name clear of the options button on phones
                  paddingRight: isMobile && isOwner ? '44px' : 0,
                }}
              >
                <h1 style={{ fontSize: isMobile ? '1.25rem' : '1.6rem', fontWeight: '800', margin: 0 }}>{profileUser.fullName}</h1>
                {isOwner && (
                  <span style={{
                    background: 'var(--success-bg)', color: 'var(--success-text)',
                    fontSize: '0.72rem', fontWeight: '700', padding: '3px 10px',
                    borderRadius: '20px', border: '1px solid rgba(34,197,94,0.3)'
                  }}>You</span>
                )}
              </div>

              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '4px' }}>
                @{profileUser.username}
              </p>

              {isOwner && profileUser.email && (
                <p style={{ color: 'var(--accent)', fontSize: '0.88rem', marginBottom: '10px', wordBreak: 'break-all' }}>
                  {profileUser.email}
                </p>
              )}

              {/* Bio section */}
              <div style={{ marginBottom: isMobile ? '10px' : '14px' }}>
                {isOwner && editingBio ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <textarea
                      value={bioText}
                      onChange={(e) => setBioText(e.target.value)}
                      placeholder="Write a short bio..."
                      maxLength={160}
                      rows={3}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        background: 'var(--input-bg)',
                        border: '1px solid var(--input-border)',
                        borderRadius: '12px',
                        color: 'var(--text-main)',
                        padding: '10px 14px',
                        fontSize: isMobile ? '16px' : '0.9rem',
                        resize: 'vertical',
                        fontFamily: 'inherit',
                      }}
                    />
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={handleSaveBio}
                        disabled={bioSaving}
                        style={{ padding: '8px 16px', fontSize: '0.82rem' }}
                      >
                        {bioSaving ? 'Saving...' : 'Save Bio'}
                      </button>
                      <button
                        type="button"
                        onClick={() => { setEditingBio(false); setBioText(profileUser.bio || ''); }}
                        style={{
                          padding: '8px 16px', fontSize: '0.82rem',
                          background: 'rgba(255,255,255,0.08)', border: '1px solid var(--card-border)',
                          borderRadius: '12px', color: 'var(--text-muted)', cursor: 'pointer', fontWeight: '600',
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                    <p style={{ color: '#cbd5e1', fontSize: '0.95rem', lineHeight: '1.4', margin: 0, flex: 1, wordBreak: 'break-word' }}>
                      {profileUser.bio || (isOwner ? 'No bio yet.' : '')}
                    </p>
                    {isOwner && (
                      <button
                        type="button"
                        onClick={() => setEditingBio(true)}
                        style={{
                          background: 'rgba(255,255,255,0.08)', border: '1px solid var(--card-border)',
                          borderRadius: '10px', color: 'var(--accent)', cursor: 'pointer',
                          padding: '4px 10px', fontSize: '0.78rem', fontWeight: '700', flexShrink: 0,
                          display: 'inline-flex', alignItems: 'center', gap: '5px',
                        }}
                      >
                        <Pencil size={12} />
                        <span>{profileUser.bio ? 'Edit' : 'Add Bio'}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Follow button for other users */}
              {!isOwner && (
                <button
                  type="button"
                  onClick={handleProfileFollowToggle}
                  disabled={followLoading}
                  style={{
                    background: isFollowing ? 'transparent' : 'var(--accent)',
                    border: isFollowing ? '1px solid var(--card-border)' : 'none',
                    color: 'white',
                    padding: '8px 22px',
                    borderRadius: '20px',
                    fontSize: '0.88rem',
                    fontWeight: '700',
                    cursor: followLoading ? 'wait' : 'pointer',
                    marginBottom: isMobile ? '10px' : '14px',
                    opacity: followLoading ? 0.7 : 1,
                  }}
                >
                  {followLoading ? '...' : isFollowing ? 'Following' : 'Follow'}
                </button>
              )}

              {/* Stats: clickable followers/following */}
              <div style={{ display: 'flex', gap: isMobile ? '16px' : '20px', flexWrap: 'wrap', fontSize: '0.9rem' }}>
                <button
                  type="button"
                  onClick={() => openListModal('followers')}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'inherit', padding: 0, font: 'inherit',
                  }}
                >
                  <strong style={{ color: 'white', fontSize: '1.05rem' }}>{profileUser.followers?.length || 0}</strong>
                  <span style={{ color: 'var(--text-muted)', marginLeft: '4px' }}>Followers</span>
                </button>
                <button
                  type="button"
                  onClick={() => openListModal('following')}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'inherit', padding: 0, font: 'inherit',
                  }}
                >
                  <strong style={{ color: 'white', fontSize: '1.05rem' }}>{profileUser.following?.length || 0}</strong>
                  <span style={{ color: 'var(--text-muted)', marginLeft: '4px' }}>Following</span>
                </button>
                <span>
                  <strong style={{ color: 'white', fontSize: '1.05rem' }}>{posts.length}</strong>
                  <span style={{ color: 'var(--text-muted)', marginLeft: '4px' }}>Posts</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <h3
          style={{
            fontSize: isMobile ? '0.9rem' : '1.1rem',
            fontWeight: '700',
            color: 'var(--text-muted)',
            margin: isMobile ? '0 0 8px 2px' : undefined,
            marginBottom: isMobile ? '8px' : '16px',
            letterSpacing: '0.05em',
          }}
        >
          {isOwner ? 'YOUR POSTS' : `${profileUser.username.toUpperCase()}'S POSTS`}
        </h3>

        {loadingPosts ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <div className="spinner" style={{ margin: '0 auto 12px' }} />
            <p style={{ color: 'var(--text-muted)' }}>Loading posts...</p>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: isMobile ? '6px' : '12px',
          }}>
            {isOwner && (
              <div
                onClick={() => navigate('/createpost')}
                title="Create New Post"
                style={{
                  aspectRatio: '1 / 1',
                  borderRadius: tileRadius,
                  border: '2px dashed var(--card-border)',
                  background: 'rgba(255,255,255,0.03)',
                  display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', gap: '10px',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.borderColor = 'var(--text-muted)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.borderColor = 'var(--card-border)'; }}
              >
                <div style={{
                  width: '48px', height: '48px', borderRadius: '12px',
                  background: 'rgba(255,255,255,0.08)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--text-main)', boxShadow: 'none',
                }}>
                  <Plus size={24} />
                </div>
                <span style={{ color: 'var(--text-muted)', fontWeight: '700', fontSize: '0.82rem' }}>New Post</span>
              </div>
            )}

            {posts.length === 0 && !isOwner && (
              <div style={{
                gridColumn: '1 / -1', textAlign: 'center',
                padding: '40px', color: 'var(--text-muted)'
              }}>
                <p style={{ fontSize: '1.1rem' }}>No posts yet</p>
              </div>
            )}

            {posts.map((post) => (
              <PostTile key={post._id} post={post} radius={tileRadius} onOpen={() => setSelectedPost(post)} />
            ))}
          </div>
        )}
      </main>

    </div>
  );
}

function PostTile({ post, onOpen, radius = '18px' }) {
  const [hovered, setHovered] = useState(false);
  const likeCount = Array.isArray(post.likes) ? post.likes.length : 0;
  const commentCount = post.commentsCount ?? post.commentCount ?? post.comments?.length ?? 0;

  return (
    <div
      onClick={onOpen}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        aspectRatio: '1 / 1',
        borderRadius: radius,
        overflow: 'hidden',
        position: 'relative',
        background: post.img ? '#000' : '#1a1a1a',
        border: '1px solid var(--card-border)',
        cursor: 'pointer',
      }}
    >
      {post.img ? (
        <img
          src={post.img}
          alt="post"
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          onError={(e) => { e.target.style.display = 'none'; }}
        />
      ) : (
        <div style={{
          width: '100%', height: '100%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '16px'
        }}>
          <p style={{
            color: 'rgba(255,255,255,0.9)', fontWeight: '600',
            fontSize: '0.82rem', textAlign: 'center', lineHeight: 1.4,
            overflow: 'hidden', display: '-webkit-box',
            WebkitLineClamp: 5, WebkitBoxOrient: 'vertical',
          }}>
            {post.text}
          </p>
        </div>
      )}

      {hovered && (
        <div style={{
          position: 'absolute', inset: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          gap: '24px', color: 'white', fontWeight: 700, fontSize: '1rem',
        }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Heart size={20} fill="white" /> {likeCount}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <MessageCircle size={20} fill="white" /> {commentCount}
          </span>
        </div>
      )}
    </div>
  );
}