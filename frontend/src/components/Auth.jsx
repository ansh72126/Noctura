import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Mic, Video, PhoneOff } from 'lucide-react';

function Field({ name, type = 'text', placeholder, value, onChange, autoComplete, isPassword, show = false, onToggle, error }) {
  return (
    <div className="auth-field">
      <input
        type={isPassword ? (show ? 'text' : 'password') : type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-label={placeholder}
        aria-invalid={!!error}
        autoComplete={autoComplete}
        autoCapitalize={name === 'fullName' ? 'words' : 'none'}
        autoCorrect="off"
        spellCheck={false}
        className={`${isPassword ? 'has-eye' : ''} ${error ? 'error-border' : ''}`}
      />
      {isPassword && (
        <button
          type="button"
          className="auth-eye"
          onClick={onToggle}
          aria-label={show ? 'Hide password' : 'Show password'}
          aria-pressed={show}
          title={show ? 'Hide password' : 'Show password'}
        >
          {show ? <Eye size={20} /> : <EyeOff size={20} />}
        </button>
      )}
      {error && <span className="error-text" role="alert">{error}</span>}
    </div>
  );
}

function Person({ shade }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <circle cx="50" cy="40" r="17" fill={shade} />
      <path d="M16 100a34 34 0 0 1 68 0z" fill={shade} />
    </svg>
  );
}

/* ---- custom filled icons (gradients are defined once in <IconDefs/>) ---- */
function IconDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="gHeart" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff6b8a" /><stop offset="1" stopColor="#e11d48" /></linearGradient>
        <linearGradient id="gFace" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe270" /><stop offset="1" stopColor="#ffa200" /></linearGradient>
        <linearGradient id="gFlame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ff3d2e" /><stop offset="1" stopColor="#ff9a3c" /></linearGradient>
        <linearGradient id="gFlameIn" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ffb300" /><stop offset="1" stopColor="#fff176" /></linearGradient>
        <linearGradient id="gSpark" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff0a8" /><stop offset="1" stopColor="#ffa800" /></linearGradient>
        <linearGradient id="gPlay" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7c3aed" /><stop offset="1" stopColor="#ec4899" /></linearGradient>
        <clipPath id="gBucket"><path d="M5.5 10.5h13l-1.7 11H7.2z" /></clipPath>
      </defs>
    </svg>
  );
}

const ico = (size) => ({ width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true });

function HeartIcon({ size = 26 }) {
  return (
    <svg {...ico(size)}>
      <path fill="url(#gHeart)" d="M12 21.5s-8.5-5.2-8.5-11.2C3.5 6.9 5.8 5 8.3 5c1.7 0 3.1.9 3.7 2.2C12.6 5.9 14 5 15.7 5c2.5 0 4.8 1.9 4.8 5.3 0 6-8.5 11.2-8.5 11.2z" />
      <ellipse cx="8" cy="9" rx="1.8" ry="1.1" fill="#fff" opacity="0.4" transform="rotate(-30 8 9)" />
    </svg>
  );
}

function LaughIcon({ size = 26 }) {
  return (
    <svg {...ico(size)}>
      <circle cx="12" cy="12" r="10" fill="url(#gFace)" />
      <path d="M6.8 10.4q1.7-2 3.4 0M13.8 10.4q1.7-2 3.4 0" fill="none" stroke="#7a4b00" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M6.6 13.4h10.8c0 3.3-2.3 5.4-5.4 5.4s-5.4-2.1-5.4-5.4z" fill="#7a2e00" />
      <ellipse cx="12" cy="17.6" rx="2.5" ry="1.2" fill="#ff6b81" />
    </svg>
  );
}

function WowIcon({ size = 26 }) {
  return (
    <svg {...ico(size)}>
      <circle cx="12" cy="12" r="10" fill="url(#gFace)" />
      <circle cx="8.6" cy="10" r="1.4" fill="#5a3a00" />
      <circle cx="15.4" cy="10" r="1.4" fill="#5a3a00" />
      <ellipse cx="12" cy="16.4" rx="2.4" ry="3" fill="#7a2e00" />
    </svg>
  );
}

function FlameIcon({ size = 26 }) {
  return (
    <svg {...ico(size)}>
      <path fill="url(#gFlame)" d="M12 2c1 4 5.5 6.3 5.5 11.2A5.5 5.5 0 0 1 12 19a5.5 5.5 0 0 1-5.5-5.8c0-2.2 1-3.6 2.2-4.8.2 1.4.9 2.3 1.9 2.8C10.2 8.2 10.6 4.4 12 2z" />
      <path fill="url(#gFlameIn)" d="M12 19c1.9 0 3.2-1.2 3.2-2.9 0-1.7-1.4-2.6-3.2-4.5-1.8 1.9-3.2 2.8-3.2 4.5 0 1.7 1.3 2.9 3.2 2.9z" />
    </svg>
  );
}

function SparkIcon({ size = 26 }) {
  return (
    <svg {...ico(size)}>
      <path fill="url(#gSpark)" d="M12 2c.9 5.2 3.8 8.1 9 9-5.2.9-8.1 3.8-9 9-.9-5.2-3.8-8.1-9-9 5.2-.9 8.1-3.8 9-9z" />
    </svg>
  );
}

function PopcornIcon({ size = 20 }) {
  return (
    <svg {...ico(size)}>
      <g fill="#ffe9a8">
        <circle cx="8" cy="7.5" r="3" /><circle cx="12" cy="5.8" r="3.2" /><circle cx="16" cy="7.5" r="3" />
        <circle cx="10" cy="9.4" r="2.8" /><circle cx="14" cy="9.4" r="2.8" />
      </g>
      <path d="M5.5 10.5h13l-1.7 11H7.2z" fill="#fff" />
      <g clipPath="url(#gBucket)" fill="#ef4444">
        <rect x="7" y="10" width="2.4" height="12" /><rect x="11" y="10" width="2.4" height="12" /><rect x="15" y="10" width="2.4" height="12" />
      </g>
    </svg>
  );
}

function PlayIcon({ size = 20 }) {
  return (
    <svg {...ico(size)}>
      <circle cx="12" cy="12" r="10" fill="#fff" />
      <path d="M10 7.8v8.4l7-4.2z" fill="#7c3aed" />
    </svg>
  );
}

export default function Auth({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    fullName: '', username: '', email: '', password: '', confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = isLogin ? 'Log in • Noctura' : 'Sign up • Noctura';
  }, [isLogin]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
    if (error) setError('');
  };

  const switchMode = () => {
    setIsLogin(v => !v);
    setErrors({});
    setError('');
    setShowPassword(false);
    setShowConfirm(false);
  };

  const validate = () => {
    const errs = {};
    const username = formData.username.trim();
    const { fullName, email, password, confirmPassword } = formData;

    if (!username) errs.username = isLogin ? 'Enter your username or email' : 'Username is required';
    else if (!isLogin) {
      if (username.length < 3) errs.username = 'Username must be at least 3 characters';
      else if (!/^[a-zA-Z0-9._]+$/.test(username)) errs.username = 'Use only letters, numbers, dots and underscores';
    }

    if (!isLogin) {
      if (fullName.trim().length < 2) errs.fullName = 'Full name is required';
      if (!email.trim()) errs.email = 'Email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = 'Enter a valid email address';
    }

    if (!password) errs.password = 'Password is required';
    else if (!isLogin) {
      if (password.length < 8) errs.password = 'Password must be at least 8 characters';
      else if (!/\d/.test(password)) errs.password = 'Password must contain a number';
      else if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) errs.password = 'Password must contain a special character';
    }

    if (!isLogin) {
      if (!confirmPassword) errs.confirmPassword = 'Please confirm your password';
      else if (confirmPassword !== password) errs.confirmPassword = 'Passwords do not match';
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      form.querySelector(`[name="${Object.keys(errs)[0]}"]`)?.focus();
      return;
    }
    setError('');
    setLoading(true);

    try {
      const username = formData.username.trim();
      const API_BASE = `${import.meta.env.VITE_API_BASE}${import.meta.env.VITE_API_PATH}`;
      const res = await fetch(`${API_BASE}/auth/${isLogin ? 'login' : 'signup'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(isLogin
          ? { username, password: formData.password }
          : { fullName: formData.fullName.trim(), username, email: formData.email.trim(), password: formData.password }
        ),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
      onAuthSuccess(data);
    } catch (err) {
      setError(err instanceof TypeError ? 'Unable to reach the server. Check your connection and try again.' : err.message);
    } finally {
      setLoading(false);
    }
  };

  const filled = isLogin
    ? formData.username.trim() && formData.password
    : formData.fullName.trim() &&
      formData.username.trim() &&
      formData.email.trim() &&
      formData.password &&
      formData.confirmPassword;

  return (
    <div className="auth-page">
      {/* ---------- Left: brand + hero (laptop only) ---------- */}
      <section className="auth-hero">
        <img className="auth-logo" src="/Noctura-png.png" alt="Noctura" style={{ width: '80px', height: '80px' }} />

        <div className="auth-hero-body">
          <h1 className="auth-motto">
            Some moments are better<br />
            watched <span className="auth-grad">together</span>.
          </h1>

          {/* watch-party illustration: video call + clapperboard + reactions + chat */}
          <div className="auth-collage" aria-hidden="true">
            <IconDefs />
            {/* video call window */}
            <div className="auth-call">
              <div className="auth-call-grid">
                <div className="auth-tile" style={{ background: 'linear-gradient(160deg,#22c1c3,#3b4cca)' }}>
                  <Person shade="rgba(255,255,255,0.55)" />
                </div>
                <div className="auth-tile speaking" style={{ background: 'linear-gradient(160deg,#fbbf24,#ec4899)' }}>
                  <Person shade="rgba(255,255,255,0.55)" />
                </div>
                <div className="auth-tile" style={{ background: 'linear-gradient(160deg,#a855f7,#6366f1)' }}>
                  <Person shade="rgba(255,255,255,0.55)" />
                </div>
                <div className="auth-tile" style={{ background: 'linear-gradient(160deg,#34d399,#0ea5e9)' }}>
                  <Person shade="rgba(255,255,255,0.55)" />
                </div>
              </div>
              <div className="auth-controls">
                <span><Mic size={16} /></span>
                <span><Video size={16} /></span>
                <span className="end"><PhoneOff size={16} /></span>
              </div>
            </div>

            {/* clapperboard */}
            <svg className="auth-clapper" viewBox="0 0 120 112" width="120" height="112">
              <defs>
                <clipPath id="authClapClip"><rect x="8" y="14" width="104" height="24" rx="5" /></clipPath>
              </defs>
              <rect x="8" y="42" width="104" height="64" rx="8" fill="#1b1e25" stroke="#fff" strokeWidth="2" />
              <rect x="20" y="58" width="50" height="6" rx="3" fill="#fff" opacity="0.85" />
              <rect x="20" y="72" width="72" height="6" rx="3" fill="#fff" opacity="0.45" />
              <rect x="20" y="86" width="38" height="6" rx="3" fill="#fff" opacity="0.45" />
              <g transform="rotate(-14 8 40)">
                <rect x="8" y="14" width="104" height="24" rx="5" fill="#fff" />
                <g clipPath="url(#authClapClip)" fill="#111">
                  <polygon points="14,14 32,14 22,38 4,38" />
                  <polygon points="42,14 60,14 50,38 32,38" />
                  <polygon points="70,14 88,14 78,38 60,38" />
                  <polygon points="98,14 116,14 106,38 88,38" />
                </g>
              </g>
            </svg>

            {/* floating reactions */}
            <div className="auth-react r1"><HeartIcon /></div>
            <div className="auth-react r2"><LaughIcon /></div>
            <div className="auth-react r3"><FlameIcon /></div>
            <div className="auth-react-bar"><SparkIcon size={24} /><WowIcon size={24} /><LaughIcon size={24} /><HeartIcon size={24} /></div>

            {/* chat bubbles */}
            <div className="auth-chat them"><span>Ready?</span><PopcornIcon /></div>
            <div className="auth-chat me"><span>Hit play!</span><PlayIcon /></div>
          </div>
        </div>
      </section>

      {/* ---------- Right: form ---------- */}
      <section className="auth-panel">
        <div className="auth-form-wrap">
          {/* shown on phones only, the hero logo is hidden there */}
          <img className="auth-mobile-logo" src="/Noctura-png.png" alt="Noctura" />

          <h2 className="auth-title">{isLogin ? 'Log into Noctura' : 'Create your account'}</h2>

          {error && (
            <div className="alert-error" style={{ marginBottom: 16 }}>
              <span>⚠</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <Field
              name="username"
              placeholder={isLogin ? 'Username or email' : 'Username'}
              autoComplete="username"
              value={formData.username}
              onChange={handleChange}
              error={errors.username}
            />
            {!isLogin && (
              <Field name="fullName" placeholder="Full name" autoComplete="name" value={formData.fullName} onChange={handleChange} error={errors.fullName} />
            )}
            {!isLogin && (
              <Field name="email" type="email" placeholder="Email" autoComplete="email" value={formData.email} onChange={handleChange} error={errors.email} />
            )}
            <Field
              name="password"
              placeholder="Password"
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              value={formData.password}
              onChange={handleChange}
              isPassword
              show={showPassword}
              onToggle={() => setShowPassword(v => !v)}
              error={errors.password}
            />
            {!isLogin && (
              <Field
                name="confirmPassword"
                placeholder="Confirm password"
                autoComplete="new-password"
                value={formData.confirmPassword}
                onChange={handleChange}
                isPassword
                show={showConfirm}
                onToggle={() => setShowConfirm(v => !v)}
                error={errors.confirmPassword}
              />
            )}

            <button type="submit" className="auth-btn auth-btn-primary" disabled={loading || !filled}>
              {loading ? (
                <><div className="spinner" style={{ width: 16, height: 16 }} /><span>{isLogin ? 'Signing in...' : 'Creating...'}</span></>
              ) : (
                <span>{isLogin ? 'Log in' : 'Create account'}</span>
              )}
            </button>
          </form>

          <button type="button" className="auth-btn auth-btn-outline" onClick={switchMode}>
            {isLogin ? 'Create new account' : 'I already have an account'}
          </button>
        </div>
      </section>

      <style>{`
        .auth-page {
          display: grid; grid-template-columns: 1fr 1fr; min-height: 100vh;
          background: #0b0d12; color: #fff;
        }

        /* ---- left ---- */
        .auth-hero {
          position: relative; padding: 48px 40px; display: flex; flex-direction: column;
          border-right: 1px solid #3a3d42; overflow: hidden;
        }
        .auth-logo { flex-shrink: 0; }
        .auth-hero-body {
          flex: 1; display: flex; flex-direction: column; align-items: center;
          justify-content: center; gap: 36px; text-align: center; margin-top: -24px;
        }
        .auth-motto { margin: 0; font-size: clamp(1.8rem, 2.6vw, 2.6rem); font-weight: 500; line-height: 1.45; letter-spacing: -0.01em; }
        .auth-grad {
          background: linear-gradient(90deg, #ff7a45, #ff2d95 55%, #c026d3);
          -webkit-background-clip: text; background-clip: text; color: transparent;
        }

        /* illustration */
        .auth-collage { position: relative; width: 460px; height: 400px; max-width: 100%; }

        .auth-call {
          position: absolute; left: 10px; top: 36px; width: 340px; height: 250px; z-index: 1;
          background: #171a21; border: 1px solid #2f333b; border-radius: 22px; padding: 10px;
          box-shadow: 0 14px 34px rgba(0,0,0,0.5);
        }
        .auth-call-grid {
          display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 8px;
          height: calc(100% - 44px);
        }
        .auth-tile { position: relative; border-radius: 14px; overflow: hidden; }
        .auth-tile.speaking { box-shadow: inset 0 0 0 3px #22c55e; }
        .auth-controls {
          position: absolute; left: 0; right: 0; bottom: 8px; display: flex; justify-content: center; gap: 12px;
        }
        .auth-controls span {
          width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
          background: #2d3139; color: #fff;
        }
        .auth-controls span.end { background: #ef4444; }

        .auth-clapper { position: absolute; right: 0; top: 0; z-index: 3; transform: rotate(9deg); filter: drop-shadow(0 8px 14px rgba(0,0,0,0.5)); }

        .auth-react {
          position: absolute; z-index: 3; width: 46px; height: 46px; border-radius: 50%;
          background: #fff; display: flex; align-items: center; justify-content: center; font-size: 1.4rem;
          box-shadow: 0 6px 16px rgba(0,0,0,0.45);
        }
        .auth-react.r1 { left: -8px;  top: 18px;  transform: rotate(-10deg); }
        .auth-react.r2 { right: 38px; top: 150px; transform: rotate(8deg); }
        .auth-react.r3 { right: 6px;  top: 226px; transform: rotate(-6deg); }
        .auth-react-bar {
          position: absolute; z-index: 3; left: 70px; top: 262px; display: flex; align-items: center; gap: 10px;
          background: #fff; border-radius: 999px; padding: 6px 14px; font-size: 1.15rem;
          box-shadow: 0 6px 16px rgba(0,0,0,0.45);
        }

        .auth-chat {
          position: absolute; z-index: 3; padding: 10px 16px; border-radius: 20px;
          font-size: 0.95rem; font-weight: 500; box-shadow: 0 6px 16px rgba(0,0,0,0.4);
          display: inline-flex; align-items: center; gap: 6px;
        }
        .auth-chat::after {
          content: ''; position: absolute; bottom: 0; width: 12px; height: 14px; background: inherit;
          -webkit-mask: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 14'><path d='M0 0V14H12C6 13 1 9 0 0Z'/></svg>") center / 100% 100% no-repeat;
                  mask: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 14'><path d='M0 0V14H12C6 13 1 9 0 0Z'/></svg>") center / 100% 100% no-repeat;
        }
        .auth-chat.them { left: 14px; top: 322px; background: #2b2f37; color: #f1f1f1; border-bottom-left-radius: 4px; }
        .auth-chat.them::after { left: -6px; transform: scaleX(-1); }
        .auth-chat.me { right: 18px; top: 350px; background: linear-gradient(135deg, #4c5bf5, #8a3ffc); color: #fff; border-bottom-right-radius: 4px; }
        .auth-chat.me::after { right: -6px; }

        /* ---- right ---- */
        .auth-panel {
          background: #25272b; display: flex; align-items: center; justify-content: center;
          padding: 40px 32px; overflow-y: auto;
        }
        .auth-form-wrap { width: 100%; max-width: 520px; }
        .auth-mobile-logo { display: none; }
        .auth-title { margin: 0 0 22px; font-size: 1.15rem; font-weight: 700; }

        .auth-field { position: relative; margin-bottom: 14px; }
        .auth-field input {
          width: 100%; box-sizing: border-box; height: 60px; padding: 0 20px;
          background: transparent; color: #fff; font-size: 1rem; font-family: inherit;
          border: 1px solid #4a4d53; border-radius: 18px; outline: none;
          transition: border-color .15s;
        }
        .auth-field input.has-eye { padding-right: 56px; }
        .auth-field input::placeholder { color: #a8a8a8; opacity: 1; }
        .auth-field input:focus::placeholder { color: transparent; }
        .auth-field input:hover { border-color: #6a6d73; }
        .auth-field input:focus { border-color: #fff; }
        .auth-field input.error-border { border-color: #ed4956; }
        .auth-field .error-text {
          display: block; font-size: 0.8rem; color: #ed4956;
          margin-top: 4px; margin-left: 2px;
        }

        .auth-eye {
          position: absolute; right: 14px; top: 12px;
          width: 36px; height: 36px; border: none; border-radius: 50%; background: transparent;
          color: #a8a8a8; cursor: pointer; display: flex; align-items: center; justify-content: center;
        }
        .auth-eye:hover { color: #fff; background: rgba(255,255,255,0.08); }
        .auth-field input::-ms-reveal,
        .auth-field input::-ms-clear { display: none; }

        .auth-btn {
          display: flex; align-items: center; justify-content: center; gap: 8px;
          width: 100%; height: 56px; border-radius: 999px; font-size: 1rem; font-weight: 600;
          font-family: inherit; cursor: pointer; transition: background .15s, opacity .15s;
        }
        .auth-btn-primary { margin-top: 12px; border: none; background: #0a64e0; color: #fff; }
        .auth-btn-primary:hover:not(:disabled) { background: #1a74f0; }
        .auth-btn-primary:disabled { background: #1a3f73; color: #8099bd; cursor: not-allowed; }
        .auth-btn-outline { margin-top: 36px; background: transparent; color: #2d9bff; border: 1px solid #0a84ff; }
        .auth-btn-outline:hover { background: rgba(10,132,255,0.1); }

        /* ---- phones and small tablets: no art, logo on top, form only ---- */
        @media (max-width: 900px) {
          .auth-page { grid-template-columns: 1fr; min-height: 100vh; min-height: 100dvh; }
          .auth-hero { display: none; }

          .auth-panel {
            background: #0b0d12;
            flex-direction: column;
            align-items: stretch;
            justify-content: flex-start;
            padding: calc(36px + env(safe-area-inset-top)) 20px calc(20px + env(safe-area-inset-bottom));
          }
          .auth-form-wrap {
            flex: 1;
            display: flex;
            flex-direction: column;
            max-width: 420px;
            margin: 0 auto;
          }
          .auth-form-wrap form { margin-bottom: 28px; }

          .auth-mobile-logo { display: block; width: 72px; height: 72px; margin: 0 auto 24px; }
          .auth-title { text-align: center; font-size: 1.1rem; margin-bottom: 24px; }

          .auth-field input {
            height: 52px;
            font-size: 16px; /* prevents iOS Safari zoom on focus */
            border-radius: 14px;
            background: #14161c;
            border-color: #3a3d44;
          }
          .auth-eye { top: 8px; }

          .auth-btn { height: 52px; }
          .auth-btn-primary { background: #2f3cff; }
          .auth-btn-primary:hover:not(:disabled) { background: #4553ff; }
          .auth-btn-primary:disabled { background: #1c2266; color: #8a90c9; }

          /* pinned to the bottom like the reference */
          .auth-btn-outline {
            margin-top: auto;
            border-color: #2f3cff;
            color: #7b86ff;
          }
        }
      `}</style>
    </div>
  );
}