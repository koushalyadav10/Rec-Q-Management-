const Emergency = require('../models/Emergency');
const logger = require('../utils/logger');

exports.getDashboardStats = async (req, res) => {
  try {
    const total = await Emergency.countDocuments();
    const pending = await Emergency.countDocuments({ status: 'Pending' });
    const inProgress = await Emergency.countDocuments({ status: 'In Progress' });
    const resolved = await Emergency.countDocuments({ status: 'Resolved' });
    const critical = await Emergency.countDocuments({ severity: 'Critical' });
    
    const recentEmergencies = await Emergency.find()
      .sort({ createdAt: -1 })
      .limit(5);
    
    res.json({
      stats: { total, pending, inProgress, resolved, critical },
      recent: recentEmergencies
    });
  } catch (error) {
    logger.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.bulkUpdateStatus = async (req, res) => {
  try {
    const { ids, status } = req.body;
    const result = await Emergency.updateMany(
      { _id: { $in: ids } },
      { status, updatedAt: Date.now() }
    );
    
    logger.info(`Bulk updated ${result.modifiedCount} emergencies`);
    res.json({ modifiedCount: result.modifiedCount });
  } catch (error) {
    logger.error('Error in bulk update:', error);
    res.status(500).json({ error: error.message });
  }
};