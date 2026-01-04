const express = require('express');
const router = express.Router();
const { getAvailableJobs, acceptJob, completeDelivery } = require('../controllers/driverController');

router.get('/jobs', getAvailableJobs);
router.post('/accept', acceptJob);
router.post('/complete', completeDelivery);

module.exports = router;