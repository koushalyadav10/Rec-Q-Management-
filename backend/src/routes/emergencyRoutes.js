const express = require('express');
const router = express.Router();
const emergencyController = require('../controllers/emergency.controller');

router.post('/', emergencyController.createEmergency);
router.get('/', emergencyController.getAllEmergencies);
router.get('/:id', emergencyController.getEmergencyById);
router.put('/:id/status', emergencyController.updateEmergencyStatus);
router.delete('/:id', emergencyController.deleteEmergency);

module.exports = router;