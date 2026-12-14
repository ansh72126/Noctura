import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import User from '../models/User.js';

export const pairKey = (a, b) => [String(a), String(b)].sort().join(':');

export const isMutual = async (meId, otherId) => {
  const me = await User.findById(meId).select('following followers');
  if (!me) return false;
  const id = String(otherId);
  return me.following.some((x) => String(x) === id) && me.followers.some((x) => String(x) === id);
};

const member = (convo, userId) => convo?.participants.some((p) => String(p) === String(userId));

export const createOrGet = async (req, res) => {
  try {
    const otherId = req.body.userId;
    if (!otherId || String(otherId) === String(req.user._id)) return res.status(400).json({ error: 'Invalid user' });
    if (!(await isMutual(req.user._id, otherId))) return res.status(403).json({ error: 'You can only message mutual followers' });
    const key = pairKey(req.user._id, otherId);
    let convo = await Conversation.findOne({ participantKey: key });
    if (!convo) convo = await Conversation.create({ participants: [req.user._id, otherId], participantKey: key, lastMessageAt: new Date() });
    convo = await convo.populate('participants', 'username fullName profilePic');
    res.status(200).json(convo);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

export const inbox = async (req, res) => {
  try {
    const list = await Conversation.find({ participants: req.user._id }).sort({ lastMessageAt: -1 }).populate('participants', 'username fullName profilePic');
    const out = await Promise.all(list.map(async (c) => ({
      ...c.toObject(),
      unread: await Message.countDocuments({ conversation: c._id, sender: { $ne: req.user._id }, readAt: null }),
      other: c.participants.find((p) => String(p._id) !== String(req.user._id)),
    })));
    res.json(out);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

export const history = async (req, res) => {
  try {
    const convo = await Conversation.findById(req.params.id);
    if (!member(convo, req.user._id)) return res.status(403).json({ error: 'Forbidden' });
    const limit = Math.min(Number(req.query.limit) || 30, 50);
    const q = { conversation: convo._id };
    if (req.query.before) q.createdAt = { $lt: new Date(req.query.before) };
    const msgs = await Message.find(q).sort({ createdAt: -1 }).limit(limit);
    res.json(msgs.reverse());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

export const markRead = async (req, res) => {
  try {
    const convo = await Conversation.findById(req.params.id);
    if (!member(convo, req.user._id)) return res.status(403).json({ error: 'Forbidden' });
    const now = new Date();
    await Message.updateMany({ conversation: convo._id, sender: { $ne: req.user._id }, readAt: null }, { readAt: now });
    res.json({ ok: true, readAt: now });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

export const eligible = async (req, res) => {
  try {
    const me = await User.findById(req.user._id).select('following followers');
    const ids = me.following.filter((id) => me.followers.some((f) => String(f) === String(id)));
    const q = req.query.q ? { username: new RegExp(req.query.q, 'i') } : {};
    const users = await User.find({ _id: { $in: ids }, ...q }).select('username fullName profilePic').limit(20);
    res.json(users);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

export async function persistMessage({ conversationId, senderId, content, type = 'text', clientId }) {
  if (clientId) {
    const dup = await Message.findOne({ clientId });
    if (dup) return dup;
  }
  const convo = await Conversation.findById(conversationId);
  if (!member(convo, senderId)) { const err = new Error('Forbidden'); err.status = 403; throw err; }
  const other = convo.participants.find((p) => String(p) !== String(senderId));
  if (!(await isMutual(senderId, other))) { const err = new Error('You can only message mutual followers'); err.status = 403; throw err; }
  if (!content?.trim() || type !== 'text') { const err = new Error('Invalid message'); err.status = 400; throw err; }
  let msg;
  try {
    msg = await Message.create({ conversation: convo._id, sender: senderId, content: content.trim(), type, clientId: clientId || undefined });
  } catch (e) {
    if (e.code === 11000 && clientId) return Message.findOne({ clientId });
    throw e;
  }
  await Conversation.findByIdAndUpdate(convo._id, { lastMessage: content.trim().slice(0, 120), lastMessageAt: msg.createdAt });
  return msg;
}
