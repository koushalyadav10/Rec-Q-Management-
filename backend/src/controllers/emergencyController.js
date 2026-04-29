const Emergency = require('../models/Emergency');
const logger = require('../utils/logger');

exports.createEmergency = async (req, res) => {
  try {
    const emergency = new Emergency(req.body);
    await emergency.save();
    
    const io = req.app.get('io');
    io.emit('new_emergency', emergency);
    
    logger.info(`New emergency created: ${emergency._id}`);
    res.status(201).json(emergency);
  } catch (error) {
    logger.error('Error creating emergency:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.getAllEmergencies = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = status ? { status } : {};
    
    const emergencies = await Emergency.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Emergency.countDocuments(query);
    
    res.json({
      emergencies,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    logger.error('Error fetching emergencies:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.getEmergencyById = async (req, res) => {
  try {
    const emergency = await Emergency.findById(req.params.id);
    if (!emergency) {
      return res.status(404).json({ error: 'Emergency not found' });
    }
    res.json(emergency);
  } catch (error) {
    logger.error('Error fetching emergency:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.updateEmergencyStatus = async (req, res) => {
  try {
    const { status, assignedTo } = req.body;
    const updateData = { status, assignedTo, updatedAt: Date.now() };
    
    if (status === 'Resolved') {
      updateData.resolvedAt = Date.now();
    }
    
    const emergency = await Emergency.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    
    if (!emergency) {
      return res.status(404).json({ error: 'Emergency not found' });
    }
    
    const io = req.app.get('io');
    io.emit('emergency_updated', emergency);
    
    logger.info(`Emergency updated: ${emergency._id} - Status: ${status}`);
    res.json(emergency);
  } catch (error) {
    logger.error('Error updating emergency:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.deleteEmergency = async (req, res) => {
  try {
    const emergency = await Emergency.findByIdAndDelete(req.params.id);
    if (!emergency) {
      return res.status(404).json({ error: 'Emergency not found' });
    }
    
    const io = req.app.get('io');
    io.emit('emergency_deleted', req.params.id);
    
    logger.info(`Emergency deleted: ${req.params.id}`);
    res.json({ message: 'Emergency deleted successfully' });
  } catch (error) {
    logger.error('Error deleting emergency:', error);
    res.status(500).json({ error: error.message });
  }
};