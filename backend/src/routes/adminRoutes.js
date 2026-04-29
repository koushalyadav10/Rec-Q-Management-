const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');

router.get('/dashboard', adminController.getDashboardStats);
router.post('/bulk-update', adminController.bulkUpdateStatus);

module.exports = router;