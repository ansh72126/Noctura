import React, { useState, useEffect, useRef } from 'react';
import { Box, Button, Input, Menu, MenuItem, Typography, Avatar as MuiAvatar } from '@mui/material';
import { Heart, MoreHorizontal, X, ArrowLeft } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import useIsMobile from '../hooks/useIsMobile';
import.meta.env;

const API = `${import.meta.env.VITE_API_BASE}${import.meta.env.VITE_API_PATH}/posts`;
const PIXABAY_AVATAR = 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const BG = '#212328';
const LINE = '#3a3d42';
const MUTED = '#a8a8a8';
const ACCENT = '#4cb5f9';
const HEART = '#ff3040';

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (isNaN(date.getTime())) return '';
  const diffMs = Math.max(0, Date.now() - date.getTime());
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} ${mins === 1 ? ' min' : 'mins'} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? ' hr' : 'hrs'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} ${days === 1 ? ' day' : ' days'} ago`;
  if (days < 30) {
    const weeks = Math.floor(days / 7);
    return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;
  }
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} ${months === 1 ? 'month' : 'months'} ago`;
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

const nameOf = (u) => (u && (u.fullName || u.username)) || 'Anonymous';

function formatShort(value) {
  if (!value) return '';
  const date = new Date(value);
  if (isNaN(date.getTime())) return '';
  const mins = Math.floor(Math.max(0, Date.now() - date.getTime()) / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}${mins === 1 ? ' min' : ' mins'} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}${hours === 1 ? ' hr' : ' hrs'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}${days === 1 ? ' day' : ' days'} ago`;
  if (days < 30) {
    const weeks = Math.floor(days / 7);
    return `${weeks}${weeks === 1 ? ' week' : ' weeks'} ago`;
  }
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}${months === 1 ? ' month' : ' months'} ago`;
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

const timeOf = (c) => {
  let value = c.createdAt || c.created_at || c.date || c.updatedAt;
  if (!value && /^[0-9a-f]{24}$/i.test(String(c._id))) {
    value = parseInt(String(c._id).slice(0, 8), 16) * 1000;
  }
  return formatShort(value);
};
const userIdOf = (u) => (u ? String(u._id || u) : '');

export default function PostDialog({
  postId,
  initialPost,
  user,
  onClose,
  onLikesChange,
  onCommentsChange,
  onEdit,
  onDelete,
  onPostDeleted,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useIsMobile();
  const [post, setPost] = useState(initialPost || null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [error, setError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [notice, setNotice] = useState('');
  const [menu, setMenu] = useState(null);
  const [postMenu, setPostMenu] = useState(null);
  const scrollRef = useRef(null);

  const loadComments = async () => {
    const res = await fetch(`${API}/${postId}/comments`, { credentials: 'include' }).then((r) => r.json());
    const list = Array.isArray(res) ? res : res.data;
    const safe = Array.isArray(list) ? list : [];
    setComments(safe);
    if (onCommentsChange) onCommentsChange(postId, safe.length);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!initialPost) {
          const resp = await fetch(`${API}/${postId}`, { credentials: 'include' });
          if (!resp.ok) throw new Error(`GET ${API}/${postId} failed: ${resp.status}`);
          const postRes = await resp.json();
          setPost(postRes.data || postRes);
        }
      } catch (err) {
        console.error('Error loading post:', err);
        setError('Failed to load post');
      }
      try {
        await loadComments();
      } catch (err) {
        console.error('Error loading comments:', err);
      }
    };
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && !menu && !postMenu) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, menu, postMenu]);

  // Lock the page behind the dialog. Only the scroll area may scroll.
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prev = { h: html.style.overflow, b: body.style.overflow, p: body.style.paddingRight };
    const scrollbar = window.innerWidth - html.clientWidth;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;

    const block = (e) => {
      if (scrollRef.current && scrollRef.current.contains(e.target)) return;
      e.preventDefault();
    };
    document.addEventListener('wheel', block, { passive: false });
    document.addEventListener('touchmove', block, { passive: false });

    return () => {
      html.style.overflow = prev.h;
      body.style.overflow = prev.b;
      body.style.paddingRight = prev.p;
      document.removeEventListener('wheel', block);
      document.removeEventListener('touchmove', block);
    };
  }, []);

  const flashNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 2500);
  };

  const handleCommentSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!newComment.trim()) return;
    setSubmitError('');

    try {
      const res = await fetch(`${API}/${postId}/comments`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newComment.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        console.error('Comment failed:', res.status, data);
        setSubmitError(data.error || data.message || `Failed to post comment (${res.status})`);
        return;
      }
      setNewComment('');
      await loadComments();
    } catch (err) {
      console.error('Error creating comment:', err);
      setSubmitError('Could not reach the server');
    }
  };

  const handleDelete = async (commentId) => {
    setMenu(null);
    setSubmitError('');
    try {
      const res = await fetch(`${API}/${postId}/comments/${commentId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        console.error('Delete failed:', res.status, data);
        setSubmitError(data.error || data.message || `Failed to delete comment (${res.status})`);
        return;
      }
      const next = comments.filter((c) => String(c._id) !== String(commentId));
      setComments(next);
      if (onCommentsChange) onCommentsChange(postId, next.length);
    } catch (err) {
      console.error('Error deleting comment:', err);
      setSubmitError('Could not reach the server');
    }
  };

  const overlay = {
    position: 'fixed',
    inset: 0,
    zIndex: 1300,
    backgroundColor: isMobile ? BG : 'rgba(0,0,0,0.7)',
    display: 'flex',
    alignItems: isMobile ? 'stretch' : 'center',
    justifyContent: 'center',
    p: isMobile ? 0 : 2,
  };

  if (!post) {
    return (
      <Box sx={overlay} onClick={onClose}>
        <Box
          sx={{ backgroundColor: BG, color: '#fff', borderRadius: 2, p: 3, m: 'auto' }}
          onClick={(e) => e.stopPropagation()}
        >
          <Typography>{error || 'Loading...'}</Typography>
          <Button size="small" onClick={onClose} sx={{ mt: 2, color: ACCENT }}>Close</Button>
        </Box>
      </Box>
    );
  }

  const postUser = post.user || {};
  const isPostOwner = Boolean(user) && userIdOf(postUser) === String(user._id);
  const hasImg = Boolean(post.img);
  const likes = Array.isArray(post.likes) ? post.likes : [];
  const likeCount = likes.length;
  const likedByMe = Boolean(user) && likes.some((l) => userIdOf(l) === String(user._id));

  const handleEditPost = () => {
    setPostMenu(null);
    if (onEdit) {
      onEdit(post);
      return;
    }
    onClose();
    navigate('/createpost', { state: { post, from: location.pathname } });
  };

  const handleDeletePost = async () => {
    setPostMenu(null);
    if (onDelete) {
      onDelete(post);
      return;
    }
    const id = post._id || postId;
    try {
      const res = await fetch(`${API}/${id}`, { method: 'DELETE', credentials: 'include' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        flashNotice(data.error || 'Failed to delete post');
        return;
      }
      if (onPostDeleted) onPostDeleted(id);
      onClose();
    } catch {
      flashNotice('Error deleting post');
    }
  };

  const handleLike = async () => {
    if (!user) return;
    if (userIdOf(postUser) === String(user._id)) {
      flashNotice('You cannot like your own post');
      return;
    }
    const id = post._id || postId;
    try {
      const res = await fetch(`${API}/like/${id}`, { method: 'POST', credentials: 'include' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        flashNotice(data.error || 'Error');
        return;
      }
      setPost((p) => ({ ...p, likes: data.likes }));
      if (onLikesChange) onLikesChange(id, data.likes);
    } catch {
      flashNotice('Error processing like');
    }
  };

  // Like row + date (reused: pinned on desktop, inside the scroll area on mobile)
  const likeBlock = (
    <Box
      sx={isMobile
        ? { px: 2, pt: 1.5, pb: 0.5 }
        : { borderTop: `1px solid ${LINE}`, px: 2, pt: 1.5, pb: 1 }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box
          component="button"
          type="button"
          aria-label={likedByMe ? 'Unlike post' : 'Like post'}
          onClick={handleLike}
          sx={{
            display: 'flex', p: 0, border: 'none', background: 'transparent',
            cursor: 'pointer', transition: 'transform .12s',
            '&:hover': { transform: 'scale(1.12)' },
            '&:active': { transform: 'scale(0.92)' },
          }}
        >
          <Heart size={24} color={likedByMe ? HEART : '#fff'} fill={likedByMe ? HEART : 'none'} />
        </Box>
        <Typography sx={{ fontWeight: 700, fontSize: '0.9rem' }}>
          {likeCount} {likeCount === 1 ? 'like' : 'likes'}
        </Typography>
        {notice && (
          <Typography sx={{ fontSize: '0.8rem', color: MUTED, ml: 'auto' }}>{notice}</Typography>
        )}
      </Box>
      <Typography sx={{ fontSize: '0.75rem', color: MUTED, mt: 0.5 }}>{formatDate(post.createdAt)}</Typography>
    </Box>
  );

  return (
    <Box sx={overlay} onClick={onClose}>
      {/* Desktop-only close button (mobile uses the back arrow) */}
      {!isMobile && (
        <Box
          component="button"
          type="button"
          aria-label="Close"
          onClick={(e) => { e.stopPropagation(); onClose(); }}
          sx={{
            position: 'absolute', top: 16, right: 20, display: 'flex', p: 0.5,
            border: 'none', background: 'transparent', color: '#fff',
            cursor: 'pointer', opacity: 0.85, '&:hover': { opacity: 1 },
          }}
        >
          <X size={30} />
        </Box>
      )}

      <Box
        onClick={(e) => e.stopPropagation()}
        sx={{
          display: 'flex',
          flexDirection: isMobile ? 'column' : { xs: 'column', md: 'row' },
          width: '100%',
          maxWidth: isMobile ? '100%' : (hasImg ? 1000 : 520),
          height: isMobile ? '100dvh' : '88vh',
          backgroundColor: BG,
          color: '#fff',
          borderRadius: isMobile ? 0 : 2,
          overflow: 'hidden',
        }}
      >
        {/* Desktop: image on the left */}
        {hasImg && !isMobile && (
          <Box
            sx={{
              flex: { xs: '0 0 35%', md: '1 1 58%' },
              minHeight: 0,
              backgroundColor: '#000',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <img
              src={post.img}
              alt="Post"
              style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', display: 'block' }}
            />
          </Box>
        )}

        <Box
          sx={{
            flex: isMobile ? '1 1 auto' : (hasImg ? { xs: '1 1 auto', md: '0 0 400px' } : '1 1 auto'),
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
          }}
        >
          {/* Header */}
          <Box
            sx={{
              display: 'flex', alignItems: 'center', gap: 1.5,
              p: isMobile ? '10px 12px' : 2,
              paddingTop: isMobile ? 'max(10px, env(safe-area-inset-top))' : undefined,
              borderBottom: `1px solid ${LINE}`,
            }}
          >
            {isMobile && (
              <Box
                component="button"
                type="button"
                aria-label="Back"
                onClick={onClose}
                sx={{ display: 'flex', p: 0.5, border: 'none', background: 'transparent', color: '#fff', cursor: 'pointer' }}
              >
                <ArrowLeft size={24} />
              </Box>
            )}
            <MuiAvatar src={postUser.profilePic || PIXABAY_AVATAR} alt="" sx={{ width: 32, height: 32 }} />
            <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', flex: 1 }}>{nameOf(postUser)}</Typography>
            {isPostOwner && (
              <Box
                component="button"
                type="button"
                aria-label="Post options"
                onClick={(e) => setPostMenu(e.currentTarget)}
                sx={{
                  display: 'flex', p: 0.5, border: 'none', borderRadius: '50%',
                  background: 'transparent', color: '#fff', cursor: 'pointer',
                  '&:hover': { backgroundColor: 'rgba(255,255,255,0.08)' },
                }}
              >
                <MoreHorizontal size={20} />
              </Box>
            )}
          </Box>

          <Box
            ref={scrollRef}
            sx={{
              flex: 1,
              overflowY: 'auto',
              overscrollBehavior: 'contain',
              WebkitOverflowScrolling: 'touch',
              p: isMobile ? 0 : 2,
              pt: isMobile ? 0 : 1.5,
            }}
          >
            {/* Mobile: image inside the scroll area, full width */}
            {isMobile && hasImg && (
              <Box sx={{ backgroundColor: '#000' }}>
                <img
                  src={post.img}
                  alt="Post"
                  style={{ width: '100%', maxHeight: '70vh', objectFit: 'contain', display: 'block' }}
                />
              </Box>
            )}

            {isMobile && likeBlock}

            <Box sx={{ p: isMobile ? 2 : 0, pt: isMobile ? 1 : 0 }}>
              {post.text && (
                <Box sx={{ mt: 0.5 }}>
                  <Typography component="span" sx={{ fontWeight: 700, fontSize: '0.9rem', mr: 1 }}>
                    {nameOf(postUser)}
                  </Typography>
                  <Typography component="span" sx={{ fontSize: '0.9rem', wordBreak: 'break-word' }}>
                    {post.text}
                  </Typography>
                </Box>
              )}

              {comments.length > 0 ? (
                comments.map((c) => {
                  const author = c.user || {};
                  const isMine = Boolean(user) && userIdOf(c.user) === String(user._id);
                  return (
                    <Box key={c._id} sx={{ display: 'flex', gap: '10px', mt: 2 }}>
                      <MuiAvatar src={author.profilePic || PIXABAY_AVATAR} alt="" sx={{ width: 28, height: 28 }} />
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: '6px', flexWrap: 'wrap' }}>
                          <Typography component="span" sx={{ fontWeight: 700, fontSize: '0.85rem', color: '#fff' }}>
                            {nameOf(author)}
                          </Typography>
                          <Typography component="span" sx={{ fontSize: '0.75rem', color: MUTED }}>
                            · {timeOf(c)}
                          </Typography>
                        </Box>
                        <Typography sx={{ fontSize: '0.9rem', color: '#e8e8e8', mt: 0.5, wordBreak: 'break-word' }}>
                          {c.text}
                        </Typography>
                      </Box>
                      {isMine && (
                        <Box
                          component="button"
                          type="button"
                          aria-label="Comment options"
                          onClick={(e) => setMenu({ anchorEl: e.currentTarget, commentId: c._id })}
                          sx={{
                            alignSelf: 'flex-start', display: 'flex', p: 0.5, border: 'none',
                            borderRadius: '50%', background: 'transparent', color: MUTED, cursor: 'pointer',
                            '&:hover': { color: '#fff', backgroundColor: 'rgba(255,255,255,0.08)' },
                          }}
                        >
                          <MoreHorizontal size={18} />
                        </Box>
                      )}
                    </Box>
                  );
                })
              ) : (
                <Typography sx={{ color: MUTED, fontSize: '0.9rem', mt: 2 }}>
                  No comments yet. Start the conversation.
                </Typography>
              )}
            </Box>
          </Box>

          {/* Desktop: like row pinned under the scroll area */}
          {!isMobile && likeBlock}

          {/* Comment input (pinned at the bottom on mobile) */}
          <Box
            sx={{
              display: 'flex', alignItems: 'center', gap: 1, px: 2, py: 1,
              borderTop: `1px solid ${LINE}`,
              paddingBottom: isMobile ? 'max(8px, env(safe-area-inset-bottom))' : undefined,
            }}
          >
            <Input
              disableUnderline
              fullWidth
              placeholder="Add a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleCommentSubmit(e); }}
              // 16px on mobile stops iOS Safari from zooming when the input is focused
              sx={{ color: '#fff', fontSize: isMobile ? '16px' : '0.9rem' }}
              inputProps={{ style: { fontSize: isMobile ? '16px' : undefined } }}
            />
            <Button
              size="small"
              onClick={handleCommentSubmit}
              disabled={!newComment.trim()}
              sx={{ color: ACCENT, fontWeight: 700, textTransform: 'none', '&.Mui-disabled': { color: 'rgba(76,181,249,0.4)' } }}
            >
              Post
            </Button>
          </Box>
          {submitError && (
            <Typography sx={{ color: '#ff6b6b', fontSize: '0.8rem', px: 2, pb: 1 }}>{submitError}</Typography>
          )}

          {/* Comment menu */}
          <Menu
            anchorEl={menu ? menu.anchorEl : null}
            open={Boolean(menu)}
            onClose={() => setMenu(null)}
            disableScrollLock
            sx={{
              '& .MuiPaper-root': {
                backgroundColor: '#2a2d33', color: '#fff', border: `1px solid ${LINE}`,
                boxShadow: '0 8px 24px rgba(0,0,0,0.5)', minWidth: 120,
              },
            }}
          >
            <MenuItem
              onClick={() => handleDelete(menu.commentId)}
              sx={{
                color: '#ff6b6b', fontWeight: 600, fontSize: '0.9rem',
                '&:hover': { backgroundColor: 'rgba(255,107,107,0.12)' },
              }}
            >
              Delete
            </MenuItem>
          </Menu>

          {/* Post menu (owner only) */}
          <Menu
            anchorEl={postMenu}
            open={Boolean(postMenu)}
            onClose={() => setPostMenu(null)}
            disableScrollLock
            sx={{
              '& .MuiPaper-root': {
                backgroundColor: '#2a2d33', color: '#fff', border: `1px solid ${LINE}`,
                boxShadow: '0 8px 24px rgba(0,0,0,0.5)', minWidth: 140,
              },
            }}
          >
            <MenuItem onClick={handleEditPost} sx={{ fontSize: '0.9rem', fontWeight: 600 }}>
              Edit
            </MenuItem>
            <MenuItem
              onClick={handleDeletePost}
              sx={{
                color: '#ff6b6b', fontWeight: 600, fontSize: '0.9rem',
                '&:hover': { backgroundColor: 'rgba(255,107,107,0.12)' },
              }}
            >
              Delete
            </MenuItem>
          </Menu>
        </Box>
      </Box>
    </Box>
  );
}