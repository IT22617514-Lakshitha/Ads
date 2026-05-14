const prisma = require('../config/database');
const crypto = require('crypto');

// POST /api/subscriptions/initiate — initiate PayHere payment
const initiate = async (req, res) => {
  try {
    const { creatorId } = req.body;
    const subscriberId = req.user.id;

    const creator = await prisma.user.findUnique({
      where: { id: creatorId, isCreator: true, creatorApproved: true },
      select: { id: true, username: true, displayName: true, subscriptionPrice: true },
    });

    if (!creator) return res.status(404).json({ error: 'Creator not found' });
    if (!creator.subscriptionPrice) return res.status(400).json({ error: 'Creator has not set a subscription price' });

    // Create pending subscription
    let subscription = await prisma.subscription.findFirst({
      where: { subscriberId, creatorId },
    });

    if (subscription && subscription.status === 'ACTIVE') {
      return res.status(409).json({ error: 'Already subscribed' });
    }

    if (!subscription) {
      subscription = await prisma.subscription.create({
        data: {
          subscriberId,
          creatorId,
          status: 'PENDING',
          price: creator.subscriptionPrice,
        },
      });
    }

    // Create pending payment
    const payment = await prisma.payment.create({
      data: {
        payerId: subscriberId,
        payeeId: creatorId,
        subscriptionId: subscription.id,
        amount: creator.subscriptionPrice,
        currency: 'LKR',
        gateway: 'payhere',
        status: 'PENDING',
      },
    });

    // PayHere hash: MD5(merchant_id + order_id + amount + currency + MD5(merchant_secret))
    const merchantId = process.env.PAYHERE_MERCHANT_ID;
    const merchantSecret = process.env.PAYHERE_MERCHANT_SECRET;
    const amount = Number(creator.subscriptionPrice).toFixed(2);
    const currency = 'LKR';
    const orderId = payment.id;

    const secretHash = crypto.createHash('md5').update(merchantSecret).digest('hex').toUpperCase();
    const hash = crypto
      .createHash('md5')
      .update(`${merchantId}${orderId}${amount}${currency}${secretHash}`)
      .digest('hex')
      .toUpperCase();

    const subscriber = await prisma.user.findUnique({
      where: { id: subscriberId },
      select: { displayName: true, email: true },
    });

    const payhereMode = process.env.PAYHERE_MODE === 'live' ? 'www' : 'sandbox';

    res.json({
      payhereUrl: `https://${payhereMode}.payhere.lk/pay/checkout`,
      params: {
        merchant_id: merchantId,
        return_url: `${process.env.FRONTEND_URL}/subscriptions?success=true`,
        cancel_url: `${process.env.FRONTEND_URL}/creator/${creator.username}`,
        notify_url: `${process.env.BACKEND_URL || 'http://localhost:5001'}/api/subscriptions/payhere-notify`,
        order_id: orderId,
        items: `Subscription to ${creator.displayName || creator.username}`,
        currency,
        amount,
        hash,
        first_name: subscriber.displayName || 'Subscriber',
        last_name: '',
        email: subscriber.email,
        phone: '0771234567',
        address: 'Colombo',
        city: 'Colombo',
        country: 'Sri Lanka',
        recurrence: '1 Month',
        duration: 'Forever',
        startup_fee: '0',
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// POST /api/subscriptions/payhere-notify — PayHere IPN webhook
const payhereNotify = async (req, res) => {
  try {
    const {
      merchant_id,
      order_id,
      payhere_amount,
      payhere_currency,
      status_code,
      md5sig,
    } = req.body;

    const merchantSecret = process.env.PAYHERE_MERCHANT_SECRET;
    const secretHash = crypto.createHash('md5').update(merchantSecret).digest('hex').toUpperCase();

    const expectedSig = crypto
      .createHash('md5')
      .update(`${merchant_id}${order_id}${payhere_amount}${payhere_currency}${status_code}${secretHash}`)
      .digest('hex')
      .toUpperCase();

    if (md5sig !== expectedSig) {
      return res.status(400).send('Invalid signature');
    }

    if (status_code === '2') {
      // Payment successful
      const payment = await prisma.payment.update({
        where: { id: order_id },
        data: { status: 'COMPLETED', gatewayPaymentId: order_id },
        include: { subscription: true },
      });

      if (payment.subscriptionId) {
        const startDate = new Date();
        const endDate = new Date();
        endDate.setMonth(endDate.getMonth() + 1);

        await prisma.subscription.update({
          where: { id: payment.subscriptionId },
          data: { status: 'ACTIVE', startDate, endDate },
        });

        // Create notification
        await prisma.notification.create({
          data: {
            userId: payment.payeeId,
            type: 'new_subscriber',
            title: 'New Subscriber!',
            body: 'You have a new subscriber.',
          },
        });
      }
    } else if (status_code === '-1') {
      await prisma.payment.update({ where: { id: order_id }, data: { status: 'CANCELLED' } });
    } else if (status_code === '-2') {
      await prisma.payment.update({ where: { id: order_id }, data: { status: 'FAILED' } });
    }

    res.send('OK');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error');
  }
};

// GET /api/subscriptions/my
const mySubscriptions = async (req, res) => {
  try {
    const subscriptions = await prisma.subscription.findMany({
      where: { subscriberId: req.user.id },
      include: {
        creator: {
          select: {
            id: true, username: true, displayName: true, avatarUrl: true, isVerified: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(subscriptions);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { initiate, payhereNotify, mySubscriptions };
