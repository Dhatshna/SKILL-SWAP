const Message = require('../models/Message');
const User = require('../models/User');
const { verifyToken } = require('../utils/jwt');

const onlineUsers = new Map(); // userId -> Set(socketId)

const initSocket = (io) => {
  // Authenticate Socket.IO connections with JWT
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.replace('Bearer ', '');

      if (!token) {
        return next(new Error('Authentication error: token required'));
      }

      const decoded = verifyToken(token);
      const user = await User.findById(decoded.id).select('name avatar status');
      if (!user || user.status === 'suspended') {
        return next(new Error('Authentication error: user unavailable'));
      }

      socket.userId = String(user._id);
      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Authentication error: invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.userId;
    socket.join(`user:${userId}`);

    if (!onlineUsers.has(userId)) {
      onlineUsers.set(userId, new Set());
    }
    onlineUsers.get(userId).add(socket.id);

    io.emit('presence:update', Array.from(onlineUsers.keys()));

    // Send real-time message
    socket.on('chat:send', async ({ recipientId, content }, ack) => {
      try {
        if (!recipientId || !content || !String(content).trim()) {
          if (ack) ack({ ok: false, error: 'Message cannot be empty.' });
          return;
        }

        const key = Message.buildConversationKey(userId, recipientId);
        const message = await Message.create({
          conversationKey: key,
          sender: userId,
          recipient: recipientId,
          content: String(content).trim().slice(0, 2000),
        });

        const populated = await message.populate([
          { path: 'sender', select: 'name avatar' },
          { path: 'recipient', select: 'name avatar' },
        ]);

        io.to(`user:${recipientId}`).emit('chat:message', populated);
        io.to(`user:${userId}`).emit('chat:message', populated);

        if (ack) ack({ ok: true, message: populated });
      } catch (err) {
        if (ack) ack({ ok: false, error: err.message });
      }
    });

    // Typing indicators
    socket.on('chat:typing', ({ recipientId, isTyping }) => {
      if (recipientId) {
        io.to(`user:${recipientId}`).emit('chat:typing', {
          fromUserId: userId,
          isTyping: Boolean(isTyping),
        });
      }
    });

    // Mark messages as read
    socket.on('chat:read', async ({ partnerId }) => {
      if (!partnerId) return;
      const key = Message.buildConversationKey(userId, partnerId);
      await Message.updateMany(
        { conversationKey: key, recipient: userId, readAt: null },
        { $set: { readAt: new Date() } }
      );
      io.to(`user:${partnerId}`).emit('chat:read', { byUserId: userId });
    });

    socket.on('disconnect', async () => {
      const sockets = onlineUsers.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          onlineUsers.delete(userId);
          await User.findByIdAndUpdate(userId, { lastActiveAt: new Date() }).catch(() => {});
        }
      }
      io.emit('presence:update', Array.from(onlineUsers.keys()));
    });
  });
};

module.exports = { initSocket, onlineUsers };

