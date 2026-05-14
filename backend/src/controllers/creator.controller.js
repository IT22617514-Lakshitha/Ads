const prisma = require('../config/database');
const sharp = require('sharp');
const { v4: uuidv4 } = require('uuid');
const { uploadToS3 } = require('../config/storage');

// GET /api/creators — paginated creator discovery
const listCreators = async (req, res) => {
  try {
    const { page = 1, limit = 12, category, search, sort = 'popular' } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where = {
      isCreator: true,
      creatorApproved: true,
      isActive: true,
    };

    if (search) {
      where.OR = [
        { username: { contains: search, mode: 'insensitive' } },
        { displayName: { contains: search, mode: 'insensitive' } },
        { bio: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (category) {
      where.categories = { some: { category: { slug: category } } };
    }

    const orderBy =
      sort === 'newest'
        ? { createdAt: 'desc' }
        : sort === 'price_low'
        ? { subscriptionPrice: 'asc' }
        : sort === 'price_high'
        ? { subscriptionPrice: 'desc' }
        : { subscribers: { _count: 'desc' } }; // popular

    const [creators, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: Number(limit),
        select: {
          id: true,
          username: true,
          displayName: true,
          avatarUrl: true,
          bannerUrl: true,
          bio: true,
          subscriptionPrice: true,
          isVerified: true,
          categories: { select: { category: { select: { name: true, slug: true } } } },
          _count: { select: { subscribers: true, posts: true } },
        },
        orderBy,
      }),
      prisma.user.count({ where }),
    ]);

    res.json({
      creators,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /api/creators/:username
const getCreator = async (req, res) => {
  try {
    const { username } = req.params;

    const creator = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        bannerUrl: true,
        bio: true,
        subscriptionPrice: true,
        socialLinks: true,
        isVerified: true,
        createdAt: true,
        categories: { select: { category: { select: { name: true, slug: true, color: true } } } },
        _count: { select: { subscribers: true, posts: true } },
      },
    });

    if (!creator || !creator.id) {
      return res.status(404).json({ error: 'Creator not found' });
    }

    // Check if current user is subscribed
    let isSubscribed = false;
    if (req.user) {
      const sub = await prisma.subscription.findFirst({
        where: {
          subscriberId: req.user.id,
          creatorId: creator.id,
          status: 'ACTIVE',
          endDate: { gt: new Date() },
        },
      });
      isSubscribed = !!sub;
    }

    res.json({ ...creator, isSubscribed });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /api/creators/:username/posts
const getCreatorPosts = async (req, res) => {
  try {
    const { username } = req.params;
    const { page = 1, limit = 12 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const creator = await prisma.user.findUnique({
      where: { username },
      select: { id: true },
    });

    if (!creator) return res.status(404).json({ error: 'Creator not found' });

    // Check subscription
    let isSubscribed = false;
    if (req.user) {
      const sub = await prisma.subscription.findFirst({
        where: {
          subscriberId: req.user.id,
          creatorId: creator.id,
          status: 'ACTIVE',
          endDate: { gt: new Date() },
        },
      });
      isSubscribed = !!sub;
    }

    const isOwner = req.user?.id === creator.id;

    const posts = await prisma.post.findMany({
      where: { creatorId: creator.id, isPublished: true },
      skip,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        content: true,
        tier: true,
        contentType: true,
        viewCount: true,
        likeCount: true,
        createdAt: true,
        media: {
          select: {
            id: true,
            url: true,
            thumbnailUrl: true,
            blurUrl: true,
            mediaType: true,
            width: true,
            height: true,
            order: true,
          },
          orderBy: { order: 'asc' },
        },
      },
    });

    // Blur premium media for non-subscribers
    const processedPosts = posts.map((post) => {
      if (post.tier === 'PREMIUM' && !isSubscribed && !isOwner) {
        return {
          ...post,
          content: null,
          media: post.media.map((m) => ({
            ...m,
            url: m.blurUrl || m.thumbnailUrl || null,
            isLocked: true,
          })),
          isLocked: true,
        };
      }
      return { ...post, isLocked: false };
    });

    const total = await prisma.post.count({ where: { creatorId: creator.id, isPublished: true } });

    res.json({
      posts: processedPosts,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { listCreators, getCreator, getCreatorPosts };
