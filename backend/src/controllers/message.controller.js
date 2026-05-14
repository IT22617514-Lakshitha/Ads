const prisma = require('../config/database');

// GET /api/messages — conversations list
const getConversations = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get distinct conversation partners
    const messages = await prisma.message.findMany({
      where: {
        OR: [{ senderId: userId }, { receiverId: userId }],
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        senderId: true,
        receiverId: true,
        content: true,
        isRead: true,
        createdAt: true,
        sender: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
        receiver: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
      },
    });

    // Group by conversation partner
    const conversations = new Map();
    for (const msg of messages) {
      const partnerId = msg.senderId === userId ? msg.receiverId : msg.senderId;
      if (!conversations.has(partnerId)) {
        const partner = msg.senderId === userId ? msg.receiver : msg.sender;
        conversations.set(partnerId, {
          partner,
          lastMessage: msg,
          unreadCount: 0,
        });
      }
      if (!msg.isRead && msg.receiverId === userId) {
        conversations.get(partnerId).unreadCount++;
      }
    }

    res.json(Array.from(conversations.values()));
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /api/messages/:userId — get messages with user
const getMessages = async (req, res) => {
  try {
    const { userId: partnerId } = req.params;
    const userId = req.user.id;
    const { page = 1, limit = 30 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId, receiverId: partnerId },
          { senderId: partnerId, receiverId: userId },
        ],
      },
      skip,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        senderId: true,
        receiverId: true,
        content: true,
        mediaUrl: true,
        isRead: true,
        createdAt: true,
      },
    });

    // Mark messages as read
    await prisma.message.updateMany({
      where: { senderId: partnerId, receiverId: userId, isRead: false },
      data: { isRead: true },
    });

    res.json(messages.reverse());
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// POST /api/messages/:userId — send message
const sendMessage = async (req, res) => {
  try {
    const { userId: receiverId } = req.params;
    const senderId = req.user.id;
    const { content } = req.body;

    if (!content?.trim()) {
      return res.status(400).json({ error: 'Message content required' });
    }

    // Check if there's a subscription relationship (creator must be subscribed to)
    const receiver = await prisma.user.findUnique({ where: { id: receiverId }, select: { isCreator: true } });
    if (receiver?.isCreator) {
      const sub = await prisma.subscription.findFirst({
        where: { subscriberId: senderId, creatorId: receiverId, status: 'ACTIVE' },
      });
      if (!sub && req.user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Subscribe to send messages' });
      }
    }

    const message = await prisma.message.create({
      data: { senderId, receiverId, content: content.trim() },
      include: {
        sender: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
      },
    });

    // Notification
    await prisma.notification.create({
      data: {
        userId: receiverId,
        type: 'new_message',
        title: 'New Message',
        body: `${req.user.displayName || req.user.username} sent you a message`,
        data: { senderId, messageId: message.id },
      },
    });

    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getConversations, getMessages, sendMessage };
