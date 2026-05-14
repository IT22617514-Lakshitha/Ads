const prisma = require('../config/database');

// GET /api/admin/users
const listUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, search } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where = {};
    if (role) where.role = role;
    if (search) {
      where.OR = [
        { username: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        select: {
          id: true, email: true, username: true, displayName: true,
          role: true, isActive: true, isCreator: true, creatorApproved: true,
          isVerified: true, createdAt: true,
          _count: { select: { subscribers: true, posts: true } },
        },
      }),
      prisma.user.count({ where }),
    ]);

    res.json({ users, pagination: { page: Number(page), limit: Number(limit), total } });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// PUT /api/admin/users/:id/ban
const banUser = async (req, res) => {
  try {
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { isActive: false },
      select: { id: true, username: true, isActive: true },
    });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// PUT /api/admin/users/:id/unban
const unbanUser = async (req, res) => {
  try {
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { isActive: true },
      select: { id: true, username: true, isActive: true },
    });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// PUT /api/admin/creators/:id/approve
const approveCreator = async (req, res) => {
  try {
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { creatorApproved: true },
      select: { id: true, username: true, creatorApproved: true },
    });

    await prisma.notification.create({
      data: {
        userId: req.params.id,
        type: 'creator_approved',
        title: 'Creator Account Approved!',
        body: 'Your creator account has been approved. You can now start posting premium content.',
      },
    });

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /api/admin/reports
const getReports = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where = {};
    if (status) where.status = status;

    const [reports, total] = await Promise.all([
      prisma.report.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          reporter: { select: { id: true, username: true } },
          creator: { select: { id: true, username: true } },
          post: { select: { id: true, title: true } },
        },
      }),
      prisma.report.count({ where }),
    ]);

    res.json({ reports, pagination: { page: Number(page), limit: Number(limit), total } });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// PUT /api/admin/reports/:id — resolve report
const resolveReport = async (req, res) => {
  try {
    const { status, adminNote } = req.body;
    const report = await prisma.report.update({
      where: { id: req.params.id },
      data: { status: status || 'RESOLVED', adminNote },
    });
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /api/admin/payments
const getPayments = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [payments, total, stats] = await Promise.all([
      prisma.payment.findMany({
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          payer: { select: { id: true, username: true } },
          payee: { select: { id: true, username: true } },
        },
      }),
      prisma.payment.count(),
      prisma.payment.aggregate({
        where: { status: 'COMPLETED' },
        _sum: { amount: true },
        _count: true,
      }),
    ]);

    res.json({
      payments,
      pagination: { page: Number(page), limit: Number(limit), total },
      stats: { totalRevenue: stats._sum.amount || 0, totalCompleted: stats._count },
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /api/admin/stats
const getAdminStats = async (req, res) => {
  try {
    const [totalUsers, totalCreators, totalPosts, totalRevenue, pendingApprovals, openReports] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isCreator: true } }),
      prisma.post.count(),
      prisma.payment.aggregate({ where: { status: 'COMPLETED' }, _sum: { amount: true } }),
      prisma.user.count({ where: { isCreator: true, creatorApproved: false } }),
      prisma.report.count({ where: { status: 'OPEN' } }),
    ]);

    res.json({
      totalUsers,
      totalCreators,
      totalPosts,
      totalRevenue: totalRevenue._sum.amount || 0,
      pendingApprovals,
      openReports,
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { listUsers, banUser, unbanUser, approveCreator, getReports, resolveReport, getPayments, getAdminStats };
