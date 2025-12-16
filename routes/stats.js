const express = require('express');
const router = express.Router();
const statisticsService = require('../services/statisticsService');

/**
 * GET /stats - Get all statistics
 */
router.get('/', (req, res) => {
  res.json({
    success: true,
    data: statisticsService.getStats()
  });
});

/**
 * GET /stats/distribution - Get disease distribution
 */
router.get('/distribution', (req, res) => {
  res.json({
    success: true,
    data: {
      mostCommon: statisticsService.getMostCommonDisease(),
      distribution: statisticsService.getDiseaseDistribution()
    }
  });
});

/**
 * POST /stats/reset - Reset statistics (admin only)
 */
router.post('/reset', (req, res) => {
  // TODO: Add authentication check here
  statisticsService.reset();
  res.json({
    success: true,
    message: 'Statistics reset successfully'
  });
});

module.exports = router;
