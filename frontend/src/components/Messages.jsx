import { Fragment, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { ArrowDown, ArrowLeft, Plus, Send } from 'lucide-react';
import.meta.env;

const API = `${import.meta.env.VITE_API_BASE}`;
const AV = 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const GAP_MINUTES = 20; // show a new timestamp after this much silence

const sid = (m) => String((m.sender && m.sender._id) || m.sender || '');
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a, b) => startOfDay(a).getTime() === startOfDay(b).getTime();

// Today, 2:01 AM · Yesterday, 9:18 PM · Thu, 11:03 AM · 12 Dec, 11:03 AM · 12 Dec 2025, 11:03 AM
function stampLabel(d) {
  const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const days = Math.round((startOfDay(new Date()) - startOfDay(d)) / 86400000);
  if (days <= 0) return `Today, ${time}`;
  if (days === 1) return `Yesterday, ${time}`;
  if (days < 7) return `${WEEKDAYS[d.getDay()]}, ${time}`;
  const date = `${d.getDate()} ${MONTHS[d.getMonth()]}`;
  return d.getFullYear() === new Date().getFullYear()
    ? `${date}, ${time}`
    : `${date} ${d.getFullYear()}, ${time}`;
}

export default function Messages({ user }) {
  const [inbox, setInbox] = useState([]);
  const [active, setActive] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState('');
  const [picker, setPicker] = useState(false);
  const [people, setPeople] = useState([]);
  const [pq, setPq] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const socket = useRef(null);
  const activeRef = useRef(null);
  const threadRef = useRef(null);
  const isAtBottomRef = useRef(true);
  activeRef.current = active;

  const loadInbox = async () => {
    const r = await fetch(`${API}/api/messages/conversations`, { credentials: 'include' });
    if (r.ok) setInbox(await r.json());
  };

  useEffect(() => {
    loadInbox();
    const s = io(API, { withCredentials: true });
    socket.current = s;
    s.on('receive_message', (m) => {
      const cur = activeRef.current;
      if (cur && String(m.conversation) === String(cur._id)) {
        setMsgs((prev) => (prev.some((x) => x._id === m._id) ? prev : [...prev, m]));
      }
      loadInbox();
    });
    s.on('inbox_update', loadInbox);
    s.on('user_typing', (d) => { if (activeRef.current && d.conversationId === activeRef.current._id && d.userId !== user._id) setTyping(true); });
    s.on('user_stopped_typing', () => setTyping(false));
    s.on('message_read', () => setMsgs((prev) => prev.map((m) => (String(m.sender) === String(user._id) ? { ...m, readAt: m.readAt || new Date() } : m))));
    s.on('message_error', (e) => setError(e.error));
    return () => s.disconnect();
  }, [user._id]);

  useEffect(() => {
    if (isAtBottomRef.current && threadRef.current) {
      threadRef.current.scrollTop = threadRef.current.scrollHeight;
    }
  }, [msgs, typing]);

  const handleScroll = () => {
    const el = threadRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const atBottom = distanceFromBottom <= 50;
    isAtBottomRef.current = atBottom;
    setShowScrollBtn(!atBottom);
  };

  const scrollToBottom = () => {
    threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight, behavior: 'smooth' });
  };

  const open = async (c) => {
    isAtBottomRef.current = true;
    setShowScrollBtn(false);
    setActive(c); setChatOpen(true); setError(''); setTyping(false);
    const r = await fetch(`${API}/api/messages/conversations/${c._id}`, { credentials: 'include' });
    if (r.ok) setMsgs(await r.json());
    socket.current?.emit('join_conversation', c._id);
    socket.current?.emit('mark_read', c._id);
    fetch(`${API}/api/messages/conversations/${c._id}/read`, { method: 'POST', credentials: 'include' });
    setInbox((list) => list.map((x) => (x._id === c._id ? { ...x, unread: 0 } : x)));
  };

  const send = () => {
    if (!text.trim() || !active) return;
    isAtBottomRef.current = true;
    setShowScrollBtn(false);
    const clientId = crypto.randomUUID();
    const content = text.trim();
    setText('');
    socket.current.emit('stop_typing', active._id);
    socket.current.emit('send_message', { conversationId: active._id, content, clientId }, (ack) => {
      if (ack?.error) setError(ack.error);
      else if (ack?.message) setMsgs((prev) => (prev.some((m) => m._id === ack.message._id) ? prev : [...prev, ack.message]));
    });
  };

  const start = async (u) => {
    const r = await fetch(`${API}/api/messages/conversations`, {
      method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: u._id }),
    });
    const data = await r.json();
    if (!r.ok) return setError(data.error);
    setPicker(false);
    await loadInbox();
    open({ ...data, other: data.participants.find((p) => String(p._id) !== String(user._id)), unread: 0 });
  };

  useEffect(() => {
    if (!picker) return;
    const t = setTimeout(async () => {
      const r = await fetch(`${API}/api/messages/eligible?q=${encodeURIComponent(pq)}`, { credentials: 'include' });
      if (r.ok) setPeople(await r.json());
    }, 200);
    return () => clearTimeout(t);
  }, [picker, pq]);

  const filtered = inbox.filter((c) => !q || c.other?.username?.includes(q.toLowerCase()) || c.other?.fullName?.toLowerCase().includes(q.toLowerCase()));
  const other = active?.other;

  // index of my last message, so "Seen" shows only under it
  let lastMineIdx = -1;
  for (let i = msgs.length - 1; i >= 0; i--) {
    if (sid(msgs[i]) === String(user._id)) { lastMineIdx = i; break; }
  }

  const gapMinutes = (a, b) => Math.abs(new Date(b.createdAt) - new Date(a.createdAt)) / 60000;
  const breaksGroup = (a, b) => gapMinutes(a, b) >= GAP_MINUTES || !sameDay(new Date(a.createdAt), new Date(b.createdAt));

  return (
    <div className={`msg-app${chatOpen ? ' chat-open' : ''}`}>
      <aside className="msg-inbox">
        <div className="msg-head">
          <strong>Inbox</strong>
          {/* phone only: the empty-state "Send message" button lives in the chat pane, which is hidden on phones */}
          <button type="button" className="msg-new-btn" aria-label="New message" onClick={() => setPicker(true)}>
            <Plus size={24} />
          </button>
        </div>
        <div style={{ padding: '8px 16px 12px' }}>
          <input className="msg-search" style={{ width: '100%' }} placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {error && <p style={{ color: 'var(--error-text)', fontSize: '0.8rem', padding: '0 16px' }}>{error}</p>}
        <div className="msg-list">
          {!filtered.length && <p style={{ color: 'var(--text-muted)', padding: 20, fontSize: '0.95rem' }}>No conversations yet.</p>}
          {filtered.map((c) => (
            <button key={c._id} type="button" className={`msg-row${active?._id === c._id ? ' active' : ''}`} onClick={() => open(c)}>
              <img className="msg-ava" src={c.other?.profilePic || AV} alt="" />
              <span style={{ flex: 1, minWidth: 0 }}>
                <b style={{ display: 'block' }}>{c.other?.username}</b>
                <span className="msg-last">{c.lastMessage || 'No messages yet'}</span>
              </span>
              {c.unread > 0 && <span className="unread" />}
            </button>
          ))}
        </div>
      </aside>

      <section className="msg-chat">
        {!active ? (
          <div className="msg-empty">
            <div className="msg-empty-icon"><Send size={44} strokeWidth={1.5} /></div>
            <h2>Your messages</h2>
            <p>Send a message to start a chat.</p>
            <button type="button" className="btn-primary msg-empty-btn" onClick={() => setPicker(true)}>
              Send message
            </button>
          </div>
        ) : (
          <>
            <div className="msg-head">
              <button type="button" className="msg-back" aria-label="Back to inbox" title="Back" onClick={() => setChatOpen(false)}>
                <ArrowLeft size={24} />
              </button>
              <img className="msg-ava" src={other?.profilePic || AV} alt="" />
              <div><b>{other?.username}</b><div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{other?.fullName}</div></div>
            </div>
            <div className="msg-thread-wrap">
              <div className="msg-thread" ref={threadRef} onScroll={handleScroll}>
                {msgs.map((m, i) => {
                  const prev = msgs[i - 1];
                  const next = msgs[i + 1];
                  const mine = sid(m) === String(user._id);
                  const showStamp = !prev || breaksGroup(prev, m);
                  const joinedPrev = Boolean(prev) && !showStamp && sid(prev) === sid(m);
                  const joinedNext = Boolean(next) && !breaksGroup(m, next) && sid(next) === sid(m);
                  const isLastOfGroup = !joinedNext;
                  const created = new Date(m.createdAt);

                  return (
                    <Fragment key={m._id || m.clientId}>
                      {showStamp && <div className="msg-stamp">{stampLabel(created)}</div>}
                      <div className={`msg-bubble-row ${mine ? 'me' : 'them'}`}>
                        {!mine && (
                          isLastOfGroup ? (
                            <img
                              className="msg-bubble-ava"
                              src={m.sender?.profilePic || other?.profilePic || AV}
                              alt=""
                            />
                          ) : (
                            <span className="msg-bubble-ava-spacer" />
                          )
                        )}
                        <div
                          className={`msg-bubble ${mine ? 'me' : 'them'}${joinedPrev ? ' gp' : ''}${joinedNext ? ' gn' : ''}${isLastOfGroup ? ' has-tail' : ''}`}
                          title={created.toLocaleString()}
                        >
                          {m.content}
                        </div>
                      </div>
                      {mine && i === lastMineIdx && m.readAt && <div className="msg-seen">Seen</div>}
                    </Fragment>
                  );
                })}
                {typing && (
                  <div className="msg-bubble-row them">
                    <img className="msg-bubble-ava" src={other?.profilePic || AV} alt="" />
                    <div className="msg-bubble them has-tail msg-typing" aria-label="Typing">
                      <span /><span /><span />
                    </div>
                  </div>
                )}
              </div>
              {showScrollBtn && (
                <button
                  type="button"
                  className="scroll-to-bottom-btn"
                  onClick={scrollToBottom}
                  aria-label="Scroll to bottom"
                  title="Scroll to bottom"
                >
                  <ArrowDown size={18} aria-hidden="true" />
                </button>
              )}
            </div>
            <form className="msg-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
              <input
                value={text}
                placeholder="Message..."
                onChange={(e) => {
                  setText(e.target.value);
                  socket.current?.emit('typing', active._id);
                  clearTimeout(socket.current._t);
                  socket.current._t = setTimeout(() => socket.current?.emit('stop_typing', active._id), 800);
                }}
              />
              <button className="btn-primary" type="submit" disabled={!text.trim()}>Send</button>
            </form>
          </>
        )}
      </section>

      {picker && (
        <div className="modal-overlay" onClick={() => setPicker(false)}>
          <div className="glass-card" style={{ width: 400, maxWidth: '92vw', maxHeight: '70vh', overflow: 'auto', padding: 20 }} onClick={(e) => e.stopPropagation()}>
            <strong style={{ fontSize: '1.1rem' }}>New conversation</strong>
            <input className="msg-search" style={{ width: '100%', margin: '14px 0' }} placeholder="Search mutual follows" value={pq} onChange={(e) => setPq(e.target.value)} />
            {!people.length && <p style={{ color: 'var(--text-muted)' }}>No mutual followers found.</p>}
            {people.map((u) => (
              <div key={u._id} className="msg-row">
                <img className="msg-ava" src={u.profilePic || AV} alt="" />
                <span style={{ flex: 1 }}>{u.username}</span>
                <button type="button" className="btn-primary" style={{ padding: '8px 14px' }} onClick={() => start(u)}>Message</button>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        .msg-app { --bubble-me: #4c5bf5; --bubble-them: #262a31; }

        /* ---- back arrow + phone-only "new message" button: hidden on desktop ---- */
        .msg-app .msg-back,
        .msg-app .msg-new-btn {
          display: none; align-items: center; justify-content: center;
          padding: 6px; border: none; background: transparent; color: #fff;
          cursor: pointer; border-radius: 50%; flex-shrink: 0;
        }
        .msg-app .msg-back:hover,
        .msg-app .msg-new-btn:hover { background: rgba(255,255,255,0.08); }
        .msg-app .msg-new-btn { margin-left: auto; }
        @media (max-width: 800px) { .msg-app .msg-back { display: flex; } }

        /* ---- fuller, larger layout ---- */
        /* both headers share the same height so their bottom borders line up */
        .msg-app .msg-head {
          box-sizing: border-box; height: 80px; min-height: 80px; flex-shrink: 0;
          padding: 0 20px; gap: 14px; align-items: center;
          border-bottom: 1px solid var(--card-border);
        }
        .msg-app .msg-inbox .msg-head { border-top: none; border-bottom: none; }
        .msg-app .msg-inbox .msg-head strong { font-size: 1.8rem; font-weight: 800; letter-spacing: -0.01em; }
        .msg-app .msg-ava { width: 52px; height: 52px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
        .msg-app .msg-chat .msg-head .msg-ava { width: 46px; height: 46px; }
        .msg-app .msg-row { padding: 12px 16px; gap: 14px; font-size: 1rem; align-items: center; }
        .msg-app .msg-row b { font-size: 1.08rem; font-weight: 600; }
        .msg-app .msg-last { display: block; color: var(--text-muted); font-size: 0.95rem; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .msg-app .msg-search { height: 44px; border-radius: 999px; padding: 0 18px; font-size: 0.95rem; }
        /* ---- centered empty state ---- */
        .msg-app .msg-empty {
          margin: auto; display: flex; flex-direction: column; align-items: center;
          text-align: center; gap: 8px; padding: 24px;
        }
        .msg-app .msg-empty-icon {
          width: 100px; height: 100px; border-radius: 50%; border: 2px solid #fff;
          display: flex; align-items: center; justify-content: center; margin-bottom: 10px;
        }
        .msg-app .msg-empty h2 { margin: 0; font-size: 1.3rem; font-weight: 700; }
        .msg-app .msg-empty p { margin: 0; color: var(--text-muted); font-size: 1rem; }
        .msg-app .msg-empty-btn { margin-top: 14px; padding: 11px 22px; font-size: 0.95rem; border-radius: 10px; }

        /* ---- thread ---- */
        .msg-app .msg-thread { padding: 20px 5px; display: flex; flex-direction: column; }
        .msg-app .msg-stamp {
          align-self: center; text-align: center; font-size: 0.78rem;
          color: var(--text-muted); margin: 20px 0 10px;
        }
        .msg-app .msg-bubble-row { display: flex; align-items: flex-end; gap: 10px; margin-top: 3px; }
        .msg-app .msg-bubble-row.me { justify-content: flex-end; }
        .msg-app .msg-bubble-ava { width: 30px; height: 30px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
        .msg-app .msg-bubble-ava-spacer { width: 30px; flex-shrink: 0; }

        .msg-app .msg-bubble {
          position: relative; max-width: min(68%, 560px);
          padding: 10px 16px; border-radius: 20px;
          font-size: 0.97rem; line-height: 1.4;
          white-space: pre-wrap; word-break: break-word;
        }
        .msg-app .msg-bubble.me   { background: var(--bubble-me);   color: #fff; }
        .msg-app .msg-bubble.them { background: var(--bubble-them); color: #f1f1f1; }

        /* tighten the corners between bubbles of the same group */
        .msg-app .msg-bubble.me.gp   { border-top-right-radius: 6px; }
        .msg-app .msg-bubble.me.gn   { border-bottom-right-radius: 6px; }
        .msg-app .msg-bubble.them.gp { border-top-left-radius: 6px; }
        .msg-app .msg-bubble.them.gn { border-bottom-left-radius: 6px; }

        /* the tail (only on the last bubble of a group) */
        .msg-app .msg-bubble.has-tail.me   { border-bottom-right-radius: 4px; }
        .msg-app .msg-bubble.has-tail.them { border-bottom-left-radius: 4px; }
        .msg-app .msg-bubble.has-tail::after {
          content: ''; position: absolute; bottom: 0; width: 12px; height: 14px;
          background: inherit;
          -webkit-mask: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 14'><path d='M0 0V14H12C6 13 1 9 0 0Z'/></svg>") center / 100% 100% no-repeat;
                  mask: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 14'><path d='M0 0V14H12C6 13 1 9 0 0Z'/></svg>") center / 100% 100% no-repeat;
        }
        .msg-app .msg-bubble.has-tail.me::after   { right: -6px; }
        .msg-app .msg-bubble.has-tail.them::after { left: -6px; transform: scaleX(-1); }

        .msg-app .msg-seen { align-self: flex-end; font-size: 0.72rem; color: var(--text-muted); margin: 4px 4px 0; }

        /* typing dots */
        .msg-app .msg-typing { display: inline-flex; gap: 4px; align-items: center; padding: 14px 16px; }
        .msg-app .msg-typing span {
          width: 7px; height: 7px; border-radius: 50%; background: #9aa0a6;
          animation: msgDot 1.2s infinite ease-in-out;
        }
        .msg-app .msg-typing span:nth-child(2) { animation-delay: 0.15s; }
        .msg-app .msg-typing span:nth-child(3) { animation-delay: 0.3s; }
        @keyframes msgDot { 0%, 60%, 100% { opacity: 0.35; transform: translateY(0); } 30% { opacity: 1; transform: translateY(-3px); } }

        /* ---- dark scrollbars ---- */
        .msg-app .msg-list, .msg-app .msg-thread, .msg-app .glass-card {
          scrollbar-width: thin; scrollbar-color: #2a2d33 #000;
        }
        .msg-app .msg-list::-webkit-scrollbar, .msg-app .msg-thread::-webkit-scrollbar { width: 8px; }
        .msg-app .msg-list::-webkit-scrollbar-track, .msg-app .msg-thread::-webkit-scrollbar-track { background: #000; }
        .msg-app .msg-list::-webkit-scrollbar-thumb, .msg-app .msg-thread::-webkit-scrollbar-thumb { background: #2a2d33; border-radius: 8px; }
        .msg-app .msg-list::-webkit-scrollbar-thumb:hover, .msg-app .msg-thread::-webkit-scrollbar-thumb:hover { background: #3a3d44; }

        /* ---- composer ---- */
        .msg-app .msg-input { padding: 14px 20px; gap: 12px; align-items: center; }
        .msg-app .msg-input input {
          flex: 1; height: 48px; border-radius: 999px; padding: 0 20px; font-size: 0.97rem;
        }
        .msg-app .msg-input .btn-primary { height: 44px; padding: 0 22px; border-radius: 999px; }

        /* =====================================================
           PHONE LAYOUT (same 768px breakpoint as useIsMobile)
           Inbox is one full screen; opening a chat replaces it
           with a full-screen chat that covers the bottom bar.
           ===================================================== */
        @media (max-width: 768px) {
          .msg-app {
            display: block !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            height: calc(100dvh - 54px - env(safe-area-inset-bottom)) !important;
            overflow: hidden;
          }

          .msg-app .msg-new-btn { display: flex; }

          /* inbox screen */
          .msg-app .msg-inbox {
            display: flex !important; flex-direction: column;
            width: 100% !important; max-width: 100% !important;
            height: 100%; border-right: none !important;
          }
          .msg-app .msg-inbox .msg-list { flex: 1; min-height: 0; overflow-y: auto; }
          .msg-app .msg-chat { display: none !important; }

          /* chat screen: full screen, above the bottom bar (z-index 1100) */
          .msg-app.chat-open {
            position: fixed; inset: 0; z-index: 1200;
            height: 100dvh !important; background: #000;
          }
          .msg-app.chat-open .msg-inbox { display: none !important; }
          .msg-app.chat-open .msg-chat {
            display: flex !important; flex-direction: column;
            width: 100% !important; height: 100%;
          }
          .msg-app.chat-open .msg-thread-wrap { flex: 1; min-height: 0; position: relative; }
          .msg-app.chat-open .msg-thread { height: 100%; overflow-y: auto; overscroll-behavior: contain; }

          /* compact headers */
          .msg-app .msg-head { height: 56px; min-height: 56px; padding: 0 12px; gap: 10px; }
          .msg-app .msg-inbox .msg-head strong { font-size: 1.4rem; }
          .msg-app.chat-open .msg-head {
            height: calc(56px + env(safe-area-inset-top));
            min-height: calc(56px + env(safe-area-inset-top));
            padding-top: env(safe-area-inset-top);
          }
          .msg-app .msg-chat .msg-head .msg-ava { width: 38px; height: 38px; }

          /* inbox rows */
          .msg-app .msg-ava { width: 48px; height: 48px; }
          .msg-app .msg-row { padding: 10px 16px; }
          .msg-app .msg-row b { font-size: 1rem; }
          .msg-app .msg-last { font-size: 0.88rem; }
          .msg-app .msg-search { font-size: 16px; } /* 16px stops iOS zoom-on-focus */

          /* thread */
          .msg-app .msg-thread { padding: 12px 12px; }
          .msg-app .msg-bubble { max-width: 80%; font-size: 0.95rem; }
          .msg-app .msg-stamp { margin: 14px 0 8px; }

          /* composer pinned at the bottom, clear of the home bar */
          .msg-app .msg-input {
            padding: 8px 12px calc(8px + env(safe-area-inset-bottom));
            gap: 8px; border-top: 1px solid var(--card-border);
          }
          .msg-app .msg-input input { height: 42px; font-size: 16px; padding: 0 16px; }
          .msg-app .msg-input .btn-primary { height: 40px; padding: 0 16px; }
        }
      `}</style>
    </div>
  );
}