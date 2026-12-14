import { Coffee, Home } from 'lucide-react';

export default function WatchParty() {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      minHeight: '100vh', padding: '40px', gap: '24px'
    }}>
      <h1 style={{ fontSize: '2rem', fontWeight: '700', color: '#f5f5f5' }}>
        WatchParty Coming Soon
      </h1>

      <div style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--card-border)',
        borderRadius: '16px',
        padding: '40px',
        maxWidth: '540px',
        textAlign: 'center',
        gap: '24px'
      }}>
        <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>
          <Coffee size={48} color="#ffb800" />
        </div>

        <p style={{
          color: '#f5f5f5',
          fontSize: '1rem',
          lineHeight: 1.7,
          margin: 0
        }}>
          The night crieth for company, and watch parties are on the way.
          Until then, thou mayest doomscroll.
        </p>

        <p style={{
          color: 'var(--text-muted)',
          fontSize: '0.95rem',
          margin: 0
        }}>
          Coming soon. Thank you for your patience.
        </p>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          window.location.href = '/feed';
        }}
        className="watchparty-feed-btn"
      >
        <Home size={16} /> Go to Feed
      </button>

      <style>{`
        .watchparty-feed-btn {
          background: var(--accent);
          color: white;
          font-weight: 600;
          font-size: 0.85rem;
          padding: 10px 20px;
          border-radius: 8px;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: all 0.15s ease;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }

        .watchparty-feed-btn:hover {
          background: #1877f2;
          box-shadow: 0 4px 8px rgba(0,0,0,0.3);
        }

        .watchparty-feed-btn:active {
          transform: scale(0.98);
        }
      `}</style>

      <style>{`
        @keyframes subtle-bounce {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.02); }
        }
      `}</style>
    </div>
  );
}
