const prisma = require('../config/database');

// GET /api/dashboard/stats — creator stats
const getStats = async (req, res) => {
  try {
    const creatorId = req.user.id;

    const [totalSubscribers, activeSubscribers, totalPosts, totalEarnings] = await Promise.all([
      prisma.subscription.count({ where: { creatorId } }),
      prisma.subscription.count({ where: { creatorId, status: 'ACTIVE', endDate: { gt: new Date() } } }),
      prisma.post.count({ where: { creatorId } }),
      prisma.payment.aggregate({
        where: { payeeId: creatorId, status: 'COMPLETED' },
        _sum: { amount: true },
      }),
    ]);

    // Monthly earnings (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyPayments = await prisma.payment.findMany({
      where: {
        payeeId: creatorId,
        status: 'COMPLETED',
        createdAt: { gte: sixMonthsAgo },
      },
      select: { amount: true, createdAt: true },
    });

    // Group by month
    const monthlyEarnings = {};
    for (const p of monthlyPayments) {
      const key = `${p.createdAt.getFullYear()}-${String(p.createdAt.getMonth() + 1).padStart(2, '0')}`;
      monthlyEarnings[key] = (monthlyEarnings[key] || 0) + Number(p.amount);
    }

    res.json({
      totalSubscribers,
      activeSubscribers,
      totalPosts,
      totalEarnings: totalEarnings._sum.amount || 0,
      monthlyEarnings,
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /api/dashboard/posts — creator's posts management
const getDashboardPosts = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where: { creatorId: req.user.id },
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          media: { orderBy: { order: 'asc' } },
          _count: { select: { favorites: true } },
        },
      }),
      prisma.post.count({ where: { creatorId: req.user.id } }),
    ]);

    res.json({ posts, pagination: { page: Number(page), limit: Number(limit), total } });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// PUT /api/dashboard/profile — update creator profile
const updateProfile = async (req, res) => {
  try {
    const { displayName, bio, subscriptionPrice, socialLinks } = req.body;

    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        displayName,
        bio,
        subscriptionPrice: subscriptionPrice ? Number(subscriptionPrice) : undefined,
        socialLinks: socialLinks ? JSON.parse(socialLinks) : undefined,
      },
      select: {
        id: true, username: true, displayName: true, bio: true,
        subscriptionPrice: true, socialLinks: true, avatarUrl: true, bannerUrl: true,
      },
    });

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /api/dashboard/subscribers
const getSubscribers = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [subscribers, total] = await Promise.all([
      prisma.subscription.findMany({
        where: { creatorId: req.user.id },
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          subscriber: {
            select: { id: true, username: true, displayName: true, avatarUrl: true, email: true },
          },
        },
      }),
      prisma.subscription.count({ where: { creatorId: req.user.id } }),
    ]);

    res.json({ subscribers, pagination: { page: Number(page), limit: Number(limit), total } });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getStats, getDashboardPosts, updateProfile, getSubscribers };
