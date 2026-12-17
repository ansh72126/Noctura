import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, AlertCircle, Send, Check, Image as ImageIcon, Type } from 'lucide-react';
import ImageDropzone from './ImageDropzone.jsx';
import useIsMobile from '../hooks/useIsMobile';
import.meta.env;

const PIXABAY_AVATAR = 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png';

export default function CreatePost({ user }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useIsMobile();
  const editPost = location.state?.post || null;
  const isEditing = Boolean(editPost);
  // Go back to the page the user came from (e.g. /feed); default to their profile
  const backTo = location.state?.from || `/profile/${user.username}`;

  const [text, setText] = useState(editPost?.text || '');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(editPost?.img || '');
  const [removeImage, setRemoveImage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Desktop: lock page scrolling while this page is open.
  // Phone: the page must scroll (image + caption + buttons are stacked), so no lock.
  useEffect(() => {
    if (isMobile) return undefined;
    const html = document.documentElement;
    const body = document.body;
    const prev = { h: html.style.overflow, b: body.style.overflow };
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prev.h;
      body.style.overflow = prev.b;
    };
  }, [isMobile]);

  useEffect(() => {
    return () => {
      if (imageFile && imagePreview.startsWith('blob:')) URL.revokeObjectURL(imagePreview);
    };
  }, [imageFile, imagePreview]);

  const handleFileSelect = (file) => {
    if (imagePreview.startsWith('blob:')) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setRemoveImage(false);
    if (error) setError('');
  };

  const handleClearImage = () => {
    if (imagePreview.startsWith('blob:')) URL.revokeObjectURL(imagePreview);
    setImageFile(null);
    setImagePreview('');
    setRemoveImage(isEditing && Boolean(editPost?.img));
  };

  const hasImage = Boolean(imagePreview);
  const canSubmit = hasImage; // image is compulsory, caption is optional

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) {
      setError('Please add an image to create a post.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const API_BASE = `${import.meta.env.VITE_API_BASE}${import.meta.env.VITE_API_PATH}`;
      const url = isEditing
        ? `${API_BASE}/posts/${editPost._id}`
        : `${API_BASE}/posts/create`;
      const formData = new FormData();
      formData.append('text', text.trim());
      if (imageFile) formData.append('image', imageFile);
      if (removeImage) formData.append('removeImage', 'true');

      const res = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        credentials: 'include',
        body: formData,
      });
      const contentType = res.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Server returned an unexpected response. Please restart the backend.');
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong');
      navigate(backTo);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="create-post-page"
      style={isMobile ? {
        // phone: normal scrolling page, with room for the bottom bar
        minHeight: '100dvh',
        boxSizing: 'border-box',
        padding: '8px 8px calc(76px + env(safe-area-inset-bottom))',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
      } : {
        height: '100dvh',
        maxHeight: '100dvh',
        boxSizing: 'border-box',
        overflow: 'hidden',
        padding: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <form
        className="create-post-card"
        onSubmit={handleSubmit}
        style={isMobile ? {
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          maxWidth: '100%',
          height: 'auto',
          maxHeight: 'none',
          margin: 0,
          padding: '10px',
          boxSizing: 'border-box',
          overflow: 'visible',
        } : {
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '100%',
          minHeight: 0,
          overflow: 'hidden',
        }}
      >
        <div
          className="create-post-header"
          style={isMobile ? { flexShrink: 0, padding: '0 0 8px', margin: 0 } : { flexShrink: 0 }}
        >
          <button
            type="button"
            onClick={() => navigate(backTo)}
            aria-label="Back"
            title="Back"
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid var(--card-border)',
              borderRadius: '10px',
              color: 'var(--text-main)',
              width: '36px',
              height: '36px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <ArrowLeft size={18} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ fontSize: '1.05rem', fontWeight: '700', margin: 0 }}>
              {isEditing ? 'Edit Post' : 'Create New Post'}
            </h1>
            {isEditing && (
              <span
                style={{
                  background: 'rgba(0, 149, 246, 0.14)',
                  border: '1px solid rgba(0, 149, 246, 0.35)',
                  color: 'var(--accent)',
                  fontSize: '0.7rem',
                  fontWeight: '700',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  letterSpacing: '0.03em',
                }}
              >
                EDITING
              </span>
            )}
          </div>

          <div style={{ width: '36px' }} aria-hidden="true" />
        </div>

        <div
          className="create-post-grid"
          style={isMobile ? {
            // phone: single column, image on top, details underneath
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            padding: 0,
            overflow: 'visible',
          } : { flex: '1 1 auto', minHeight: 0, overflow: 'hidden' }}
        >
          <div
            className="create-post-media"
            style={isMobile ? {
              width: '100%',
              height: '80vw',
              maxHeight: '440px',
              minHeight: '240px',
              overflow: 'hidden',
            } : { minHeight: 0, overflow: 'hidden' }}
          >
            <ImageDropzone
              preview={hasImage ? imagePreview : null}
              onFileSelect={handleFileSelect}
              onClear={handleClearImage}
              hint={isMobile ? 'Tap to choose a photo (required)' : 'Drag & drop a photo here (required)'}
              height="100%"
              minHeight="0"
            />
          </div>

          <div
            className="create-post-details"
            style={isMobile ? {
              overflow: 'visible',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              padding: 0,
            } : { minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
              <img
                src={user.profilePic || PIXABAY_AVATAR}
                alt=""
                onError={(e) => { e.target.onerror = null; e.target.src = PIXABAY_AVATAR; }}
                style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--card-border)' }}
              />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                  {user.username}
                </div>
                {user.fullName && (
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {user.fullName}
                  </div>
                )}
              </div>
            </div>

            {error && (
              <div className="alert-error" style={{ marginBottom: 0, flexShrink: 0 }}>
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            <div
              style={isMobile
                ? { display: 'flex', flexDirection: 'column', gap: '8px' }
                : { flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}
            >
              <textarea
                className="form-control"
                rows="3"
                maxLength={2200}
                placeholder="Write a caption (optional)..."
                value={text}
                onChange={(e) => { setText(e.target.value); if (error) setError(''); }}
                style={{
                  ...(isMobile
                    ? { flex: 'none', height: '120px', fontSize: '16px' } // 16px stops iOS zoom-on-focus
                    : { flex: 1, minHeight: 0 }),
                  resize: 'none',
                  background: '#0a0a0a',
                  border: '1px solid var(--card-border)',
                  borderRadius: '12px',
                  padding: '14px',
                  lineHeight: 1.5,
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', color: 'var(--text-muted)', flexShrink: 0 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: hasImage ? 'var(--success-text)' : 'var(--error-text)' }}>
                    <ImageIcon size={13} />
                    {hasImage ? 'Photo attached' : 'Photo required'}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: text.trim() ? 'var(--success-text)' : 'var(--text-muted)' }}>
                    <Type size={13} />
                    {text.trim() ? 'Caption added' : 'No caption yet'}
                  </span>
                </span>
                <span>{text.length}/2200</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: isMobile ? 'stretch' : 'flex-end', gap: '10px', paddingTop: '8px', borderTop: '1px solid var(--card-border)', flexShrink: 0 }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => navigate(backTo)}
                style={{ padding: isMobile ? '12px 16px' : '9px 16px', fontSize: '0.85rem', flex: isMobile ? 1 : undefined }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={loading || !canSubmit}
                style={{
                  padding: isMobile ? '12px 18px' : '9px 18px',
                  fontSize: '0.85rem',
                  flex: isMobile ? 2 : undefined,
                  opacity: loading || !canSubmit ? 0.55 : 1,
                  cursor: loading || !canSubmit ? 'not-allowed' : 'pointer',
                }}
              >
                {loading ? (
                  <>
                    <div className="spinner" style={{ width: '15px', height: '15px' }} />
                    <span>{isEditing ? 'Saving...' : 'Publishing...'}</span>
                  </>
                ) : (
                  <>
                    {isEditing ? <Check size={15} /> : <Send size={15} />}
                    <span>{isEditing ? 'Save Changes' : 'Publish Post'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}