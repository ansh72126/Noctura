import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import UserListModal from './UserListModal.jsx';
import PostDialog from './PostDialog';
import useIsMobile from '../hooks/useIsMobile';
import.meta.env;

const PIXABAY_AVATAR = 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const API_BASE = `${import.meta.env.VITE_API_BASE}${import.meta.env.VITE_API_PATH}`;

function formatPostDate(dateStr) {
  const date = new Date(dateStr);
  if (!dateStr || isNaN(date.getTime())) return '';
  const diffMs = Math.max(0, Date.now() - date.getTime());
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} ${mins === 1 ? 'minute' : 'minutes'} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  if (days < 30) {
    const weeks = Math.floor(days / 7);
    return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;
  }
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} ${months === 1 ? 'month' : 'months'} ago`;
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export default function Feed({ user, onUserUpdate }) {
  const isMobile = useIsMobile();
  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [toastMessage, setToastMessage] = useState('');
  const [likesModal, setLikesModal] = useState(null);
  const [likesUsers, setLikesUsers] = useState([]);
  const [loadingLikes, setLoadingLikes] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [selectedPostId, setSelectedPostId] = useState(null);
  const navigate = useNavigate();

  const fetchPosts = async () => {
    try {
      const res = await fetch(`${API_BASE}/posts/all`, { credentials: 'include' });
      if (res.ok) setPosts(await res.json());
    } catch (err) {
      console.error('Failed to fetch posts:', err);
    } finally {
      setLoadingPosts(false);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleFollowToggle = async (targetUserId, currentlyFollowing) => {
    const endpoint = currentlyFollowing ? 'unfollow' : 'follow';
    const method = currentlyFollowing ? 'DELETE' : 'POST';
    try {
      const res = await fetch(`${API_BASE}/users/${endpoint}/${targetUserId}`, {
        method,
        credentials: 'include',
      });
      const data = await res.json();
      if (res.ok) {
        onUserUpdate(data.currentUser);
        if (!currentlyFollowing) setSuggestions((list) => list.filter((u) => String(u._id) !== String(targetUserId)));
        showToast(currentlyFollowing ? 'Unfollowed' : 'Followed!');
      } else {
        showToast(data.error || 'Error');
      }
    } catch {
      showToast('Error updating follow status');
    }
  };

  const openLikesModal = async (postId) => {
    setLikesModal(postId);
    setLoadingLikes(true);
    setLikesUsers([]);
    try {
      const res = await fetch(`${API_BASE}/posts/${postId}/likes`, { credentials: 'include' });
      if (res.ok) setLikesUsers(await res.json());
    } catch {
      showToast('Failed to load likes');
    } finally {
      setLoadingLikes(false);
    }
  };

  const handleLikeUnlike = async (postId, postAuthorId) => {
    if (String(postAuthorId) === String(user._id)) {
      showToast('You cannot like your own post');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/posts/like/${postId}`, {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json();
      if (res.ok) {
        setPosts((prev) => prev.map((p) => (p._id === postId ? { ...p, likes: data.likes } : p)));
        showToast(data.message.includes('unliked') ? 'Post unliked' : 'Post liked');
      } else {
        showToast(data.error || 'Error');
      }
    } catch {
      showToast('Error processing like');
    }
  };

  useEffect(() => { fetchPosts(); }, []);

  useEffect(() => {
    fetch(`${API_BASE}/users/suggestions`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : []))
      .then(setSuggestions)
      .catch(() => { });
  }, [user.following?.length]);

  return (
    <div
      className="feed-layout"
      style={isMobile ? {
        display: 'block',
        width: '100%',
        margin: 0,
        padding: '8px 8px calc(70px + env(safe-area-inset-bottom))',
        boxSizing: 'border-box',
      } : {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        gap: '110px',
        width: '100%',
        margin: 0,
        padding: '24px 16px 24px 140px',
        boxSizing: 'border-box',
      }}
    >
      {isMobile && (
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            boxSizing: 'border-box',
            height: 'calc(48px + env(safe-area-inset-top))',
            paddingTop: 'env(safe-area-inset-top)',
            margin: '-8px -8px 8px',
            background: '#000',
          }}
        >
          <img src="/Noctura-png.png" alt="" style={{ width: '28px', height: '28px' }} />
          <span style={{ fontSize: '1.35rem', fontWeight: 800, letterSpacing: '0.02em', color: '#fff' }}>
            Noctura
          </span>
        </header>
      )}

      <div
        className="page-content"
        style={isMobile
          ? { width: '100%', maxWidth: '100%', margin: 0, padding: 0 }
          : { flex: '0 1 470px', width: '100%', maxWidth: '470px', minWidth: 0, margin: 0, padding: 0 }}
      >
        {toastMessage && (
          <div style={{
            position: 'fixed', top: '20px', zIndex: 2000,
            ...(isMobile ? { left: '50%', transform: 'translateX(-50%)' } : { right: '20px' }),
            background: '#121212', border: '1px solid var(--card-border)',
            color: 'white', padding: '12px 20px', borderRadius: '8px',
            fontWeight: '600', fontSize: '0.9rem',
          }}>
            {toastMessage}
          </div>
        )}

        {likesModal && (
          <UserListModal
            title="Liked by"
            users={likesUsers}
            loading={loadingLikes}
            loggedInUser={user}
            onClose={() => setLikesModal(null)}
            onFollowToggle={handleFollowToggle}
          />
        )}

        {loadingPosts ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <div className="spinner" style={{ margin: '0 auto 12px' }} />
            <p style={{ color: 'var(--text-muted)' }}>Loading feed...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="glass-card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <p style={{ fontSize: '1.05rem', marginBottom: '8px' }}>No posts yet</p>
            <p style={{ fontSize: '0.9rem' }}>Create a post to get started.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: isMobile ? '8px' : '24px' }}>
            {posts.map((post) => {
              const authorObj = post.user || {};
              const authorName = authorObj.fullName || 'Anonymous';
              const authorUsername = authorObj.username || 'user';
              const authorId = authorObj._id || authorObj;
              const isOwnPost = String(authorId) === String(user._id);
              const isLikedByMe = Array.isArray(post.likes) && post.likes.some(
                (id) => id.toString() === user._id.toString()
              );
              const likeCount = post.likes ? post.likes.length : 0;

              return (
                <div
                  key={post._id}
                  className="glass-card"
                  style={isMobile
                    ? { padding: '10px 10px 8px' }
                    : { padding: '16px 16px 14px' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <div
                      style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
                      onClick={() => navigate(`/profile/${authorUsername}`)}
                    >
                      <img
                        src={authorObj.profilePic || PIXABAY_AVATAR}
                        alt=""
                        onError={(e) => { e.target.onerror = null; e.target.src = PIXABAY_AVATAR; }}
                        style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                      />
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <h4 style={{ fontWeight: '700', fontSize: '0.92rem' }}>{authorName}</h4>
                          {isOwnPost && (
                            <span style={{
                              background: 'rgba(255,255,255,0.08)', color: 'var(--text-muted)',
                              fontSize: '0.7rem', padding: '2px 8px', borderRadius: '6px', fontWeight: '700',
                            }}>
                              You
                            </span>
                          )}
                        </div>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>@{authorUsername}</span>
                      </div>
                    </div>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                      {formatPostDate(post.createdAt)}
                    </span>
                  </div>

                  {post.img && (
                    <div style={{
                      borderRadius: '8px',
                      overflow: 'hidden',
                      border: '1px solid var(--card-border)',
                      margin: '0 0 10px',
                      background: '#000',
                    }}>
                      <img
                        src={post.img}
                        alt="Post"
                        style={{ width: '100%', maxHeight: isMobile ? '75vh' : '480px', objectFit: 'contain', display: 'block' }}
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    </div>
                  )}

                  {post.text && (
                    <p style={{ fontSize: '0.98rem', lineHeight: 1.5, color: 'var(--text-main)', marginBottom: '12px' }}>
                      {post.text}
                    </p>
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <button
                      type="button"
                      style={{
                        background: 'transparent',
                        border: '1px solid var(--card-border)',
                        color: isLikedByMe ? 'var(--error-text)' : 'var(--text-muted)',
                        padding: '6px 12px',
                        borderRadius: '8px',
                        cursor: isOwnPost ? 'not-allowed' : 'pointer',
                        display: 'flex', alignItems: 'center', gap: '6px',
                        fontWeight: '600', fontFamily: 'inherit', fontSize: '0.85rem',
                        opacity: isOwnPost ? 0.55 : 1,
                      }}
                      onClick={() => handleLikeUnlike(post._id, authorId)}
                    >
                      <span>{isLikedByMe ? '♥' : '♡'}</span>
                      <span>{likeCount}</span>
                    </button>

                    {likeCount > 0 && (
                      <button
                        type="button"
                        onClick={() => openLikesModal(post._id)}
                        style={{
                          background: 'none', border: 'none', color: 'var(--accent)',
                          fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer',
                          fontFamily: 'inherit', padding: 0,
                        }}
                      >
                        See who liked
                      </button>
                    )}

                    <button
                      type="button"
                      title="View comments"
                      onClick={() => setSelectedPostId(post._id)}
                      style={{
                        background: 'transparent',
                        border: '1px solid var(--card-border)',
                        color: 'var(--text-muted)',
                        fontSize: '0.85rem',
                        fontFamily: 'inherit',
                        fontWeight: '600',
                        padding: '6px 12px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        display: 'flex', alignItems: 'center', gap: '6px',
                      }}
                    >
                      <MessageCircle size={16} /> Comments
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selectedPostId && (
        <PostDialog
          postId={selectedPostId}
          initialPost={posts.find((p) => p._id === selectedPostId)}
          user={user}
          onLikesChange={(id, likes) => setPosts((prev) => prev.map((p) => (p._id === id ? { ...p, likes } : p)))}
          onClose={() => setSelectedPostId(null)}
        />
      )}

      {!isMobile && (
        <aside
          className="suggest-pane"
          style={{
            flex: '0 0 319px',
            width: '319px',
            position: 'static',
            left: 'auto',
            right: 'auto',
            height: 'auto',
            transform: 'none',
            alignSelf: 'flex-start',
            margin: 0,
            padding: 0,
          }}
        >
          <div className="suggest-me" style={{ cursor: 'pointer' }} onClick={() => navigate(`/profile/${user.username}`)}>
            <img className="suggest-ava" src={user.profilePic || PIXABAY_AVATAR} alt="" />
            <div>
              <b>{user.fullName}</b>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{user.username}</div>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', margin: '18px 0 12px', fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--text-muted)', fontWeight: 700 }}>Suggested for you</span>
          </div>
          {!suggestions.length && <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Follow people to see suggestions.</p>}
          {suggestions.slice(0, 5).map((s) => (
            <div key={s._id} className="suggest-row">
              <img className="suggest-ava" src={s.profilePic || PIXABAY_AVATAR} alt="" style={{ width: 36, height: 36, cursor: 'pointer' }} onClick={() => navigate(`/profile/${s.username}`)} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <b style={{ display: 'block', cursor: 'pointer' }} onClick={() => navigate(`/profile/${s.username}`)}>{s.fullName}</b>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                  {s.followedBy?.length ? `Followed by ${s.followedBy.join(', ')}` : 'Suggested for you'}
                </span>
              </div>
              <button type="button" onClick={() => handleFollowToggle(s._id, false)} style={{ background: 'none', border: 'none', color: 'var(--accent)', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>Follow</button>
            </div>
          ))}
          <div style={{
            padding: '32px 16px 12px', fontSize: '0.75rem', color: 'var(--text-muted)',
            textAlign: 'center', marginTop: '12px'
          }}>
            &copy; 2026 Noctura &middot; Ansh Soni
          </div>
        </aside>
      )}
    </div>
  );
}