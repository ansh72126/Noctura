import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';
import Conversation from './models/Conversation.js';
import { isMutual, persistMessage, markRead } from './controllers/messageController.js';

const cookieToken = (header = '') => {
  const part = header.split(';').map((s) => s.trim()).find((s) => s.startsWith('jwt='));
  return part ? decodeURIComponent(part.slice(4)) : null;
};

const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((s) => s.trim().replace(/\/$/, ''))
  .filter(Boolean);

export function attachSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (
          !origin ||
          /^http:\/\/localhost:\d+$/.test(origin) ||
          allowedOrigins.includes(origin)
        ) {
          return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
    },
    pingInterval: 25000,
    pingTimeout: 30000,
  });

  io.use((socket, next) => {
    try {
      const token = cookieToken(socket.handshake.headers.cookie);
      const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
      socket.userId = String(decoded.userId);
      next();
    } catch {
      next(new Error('unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.userId}`);

    socket.on('join_conversation', async (id, ack) => {
      try {
        const convo = await Conversation.findById(id);
        const ok = convo?.participants.some((p) => String(p) === socket.userId);
        if (!ok) return ack?.({ error: 'Forbidden' });
        socket.join(`convo:${id}`);
        ack?.({ ok: true });
      } catch (e) {
        ack?.({ error: e.message });
      }
    });

    socket.on('leave_conversation', (id) => socket.leave(`convo:${id}`));

    socket.on('typing', (id) =>
      socket.to(`convo:${id}`).emit('user_typing', { conversationId: id, userId: socket.userId })
    );
    socket.on('stop_typing', (id) =>
      socket.to(`convo:${id}`).emit('user_stopped_typing', { conversationId: id, userId: socket.userId })
    );

    socket.on('mark_read', async (id) => {
      try {
        const fake = { user: { _id: socket.userId }, params: { id } };
        const res = { status: () => res, json: () => {} };
        await markRead(fake, res);
        const convo = await Conversation.findById(id);
        const other = convo?.participants.find((p) => String(p) !== socket.userId);
        if (other) {
          io.to(`user:${other}`).to(`convo:${id}`).emit('message_read', {
            conversationId: id,
            readAt: new Date(),
          });
        }
      } catch (e) {
        socket.emit('message_error', { error: e.message });
      }
    });

    socket.on('send_message', async (payload = {}, ack) => {
      try {
        const convo = await Conversation.findById(payload.conversationId);
        if (!convo) return ack?.({ error: 'Not found' });

        const isParticipant = convo.participants.some((p) => String(p) === socket.userId);
        if (!isParticipant) return ack?.({ error: 'Forbidden' });

        const otherId = convo.participants.find((p) => String(p) !== socket.userId);
        if (!(await isMutual(socket.userId, otherId))) {
          socket.emit('message_error', { error: 'Not mutual followers' });
          return ack?.({ error: 'Not mutual followers' });
        }

        const msg = await persistMessage({
          conversationId: payload.conversationId,
          senderId: socket.userId,
          content: payload.content,
          type: payload.type || 'text',
          clientId: payload.clientId,
        });
        const data = msg.toObject();

        io.to(`convo:${payload.conversationId}`).emit('receive_message', data);
        convo.participants.forEach((p) =>
          io.to(`user:${p}`).emit('inbox_update', {
            conversationId: String(convo._id),
            lastMessage: data.content,
            lastMessageAt: data.createdAt,
            sender: data.sender,
          })
        );
        socket.emit('message_sent', data);
        ack?.({ ok: true, message: data });
      } catch (e) {
        socket.emit('message_error', { error: e.message });
        ack?.({ error: e.message });
      }
    });
  });

  return io;
}