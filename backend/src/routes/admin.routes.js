const express = require('express');
const router = express.Router();
const {
  listUsers, banUser, unbanUser, approveCreator,
  getReports, resolveReport, getPayments, getAdminStats,
} = require('../controllers/admin.controller');
const { authenticate, requireRole } = require('../middleware/auth');

router.use(authenticate, requireRole('ADMIN'));

router.get('/stats', getAdminStats);
router.get('/users', listUsers);
router.put('/users/:id/ban', banUser);
router.put('/users/:id/unban', unbanUser);
router.put('/creators/:id/approve', approveCreator);
router.get('/reports', getReports);
router.put('/reports/:id', resolveReport);
router.get('/payments', getPayments);

module.exports = router;
