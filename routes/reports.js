const express = require('express');
const router = express.Router();
const { checkJWT, checkUser } = require('../middleware/auth');
const models = require('../models/Index');
const { Op } = require('sequelize');

// Rapport mensuel
router.get('/monthly/:customerId/:year/:month', checkJWT, async (req, res) => {
  try {
    const { customerId, year, month } = req.params;
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const preparations = await models.Preparations.findAll({
      where: {
        customerId: customerId,
        start: {
          [Op.between]: [startDate, endDate]
        }
      },
      include: [{
        model: models.Steps
      }]
    });

    const totalVehicles = preparations.length;

    const prestationCounts = {};
    preparations.forEach(prep => {
      if (prep.Steps && prep.Steps.length > 0) {
        prep.Steps.forEach(step => {
          const type = step.name || 'Autre';
          prestationCounts[type] = (prestationCounts[type] || 0) + 1;
        });
      }
    });

    const prestationsArray = Object.entries(prestationCounts).map(([type, count]) => ({
      type,
      count
    }));

    res.status(200).json({
      success: true,
      totalVehicles,
      preparations: prestationsArray,
      period: { start: startDate, end: endDate }
    });
  } catch (error) {
    console.error("Erreur rapport mensuel:", error);
    res.status(500).json({
      message: "Erreur lors de la génération du rapport",
      error: error.message
    });
  }
});

// Rapport annuel
router.get('/annual/:customerId/:year', checkJWT, async (req, res) => {
  try {
    const { customerId, year } = req.params;
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31, 23, 59, 59);

    const preparations = await models.Preparations.findAll({
      where: {
        customerId: customerId,
        start: {
          [Op.between]: [startDate, endDate]
        }
      },
      include: [{
        model: models.Steps
      }]
    });

    const totalVehicles = preparations.length;

    const prestationCounts = {};
    preparations.forEach(prep => {
      if (prep.Steps && prep.Steps.length > 0) {
        prep.Steps.forEach(step => {
          const type = step.name || 'Autre';
          prestationCounts[type] = (prestationCounts[type] || 0) + 1;
        });
      }
    });

    const prestationsArray = Object.entries(prestationCounts).map(([type, count]) => ({
      type,
      count
    }));

    res.status(200).json({
      success: true,
      totalVehicles,
      preparations: prestationsArray,
      period: { start: startDate, end: endDate }
    });
  } catch (error) {
    console.error("Erreur rapport annuel:", error);
    res.status(500).json({
      message: "Erreur lors de la génération du rapport",
      error: error.message
    });
  }
});

module.exports = router;
