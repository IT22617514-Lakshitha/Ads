const prisma = require('../config/database');
const sharp = require('sharp');
const { v4: uuidv4 } = require('uuid');
const { uploadToS3 } = require('../config/storage');

// POST /api/posts — create a post
const createPost = async (req, res) => {
  try {
    const { title, content, tier = 'FREE', contentType = 'TEXT' } = req.body;
    const creatorId = req.user.id;

    if (!req.user.isCreator || !req.user.creatorApproved) {
      return res.status(403).json({ error: 'Creator account required' });
    }

    const post = await prisma.post.create({
      data: { creatorId, title, content, tier, contentType },
    });

    // Handle uploaded files
    if (req.files && req.files.length > 0) {
      const mediaItems = [];

      for (let i = 0; i < req.files.length; i++) {
        const file = req.files[i];
        const isImage = file.mimetype.startsWith('image/');
        const ext = file.originalname.split('.').pop();
        const key = `posts/${creatorId}/${post.id}/${uuidv4()}.${ext}`;

        let buffer = file.buffer;
        let thumbnailUrl = null;
        let blurUrl = null;
        let width = null;
        let height = null;

        if (isImage) {
          const metadata = await sharp(buffer).metadata();
          width = metadata.width;
          height = metadata.height;

          // Generate blur placeholder
          const blurBuffer = await sharp(buffer).resize(20, 20).blur(5).toBuffer();
          const blurKey = `posts/${creatorId}/${post.id}/blur_${uuidv4()}.jpg`;
          blurUrl = await uploadToS3(blurKey, blurBuffer, 'image/jpeg');

          // Generate thumbnail
          const thumbBuffer = await sharp(buffer).resize(400, 400, { fit: 'cover' }).toBuffer();
          const thumbKey = `posts/${creatorId}/${post.id}/thumb_${uuidv4()}.jpg`;
          thumbnailUrl = await uploadToS3(thumbKey, thumbBuffer, 'image/jpeg');
        }

        const url = await uploadToS3(key, buffer, file.mimetype);

        mediaItems.push({
          postId: post.id,
          url,
          thumbnailUrl,
          blurUrl,
          mediaType: isImage ? 'IMAGE' : 'VIDEO',
          size: file.size,
          width,
          height,
          order: i,
        });
      }

      await prisma.media.createMany({ data: mediaItems });
    }

    const fullPost = await prisma.post.findUnique({
      where: { id: post.id },
      include: { media: { orderBy: { order: 'asc' } } },
    });

    res.status(201).json(fullPost);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// DELETE /api/posts/:id
const deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const post = await prisma.post.findUnique({ where: { id } });

    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.creatorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await prisma.post.delete({ where: { id } });
    res.json({ message: 'Post deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// POST /api/posts/:id/favorite
const toggleFavorite = async (req, res) => {
  try {
    const { id: postId } = req.params;
    const userId = req.user.id;

    const existing = await prisma.favorite.findUnique({
      where: { userId_postId: { userId, postId } },
    });

    if (existing) {
      await prisma.favorite.delete({ where: { userId_postId: { userId, postId } } });
      return res.json({ favorited: false });
    }

    await prisma.favorite.create({ data: { userId, postId } });
    res.json({ favorited: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /api/posts/feed — infinite scroll feed
const getFeed = async (req, res) => {
  try {
    const { cursor, limit = 12 } = req.query;
    const userId = req.user?.id;

    const where = { isPublished: true };

    // Only show posts from subscribed creators + free posts
    if (userId) {
      const subscriptions = await prisma.subscription.findMany({
        where: { subscriberId: userId, status: 'ACTIVE', endDate: { gt: new Date() } },
        select: { creatorId: true },
      });
      const creatorIds = subscriptions.map((s) => s.creatorId);

      where.OR = [
        { tier: 'FREE' },
        { creatorId: { in: creatorIds } },
      ];
    } else {
      where.tier = 'FREE';
    }

    if (cursor) {
      where.createdAt = { lt: new Date(cursor) };
    }

    const posts = await prisma.post.findMany({
      where,
      take: Number(limit) + 1,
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
        creator: {
          select: {
            id: true, username: true, displayName: true, avatarUrl: true, isVerified: true,
          },
        },
        media: {
          select: { id: true, url: true, thumbnailUrl: true, blurUrl: true, mediaType: true, order: true },
          orderBy: { order: 'asc' },
        },
      },
    });

    const hasMore = posts.length > Number(limit);
    if (hasMore) posts.pop();

    const nextCursor = hasMore && posts.length > 0 ? posts[posts.length - 1].createdAt.toISOString() : null;

    res.json({ posts, nextCursor, hasMore });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { createPost, deletePost, toggleFavorite, getFeed };
