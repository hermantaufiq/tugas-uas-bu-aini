const path = require('path');
const fs = require('fs');
const predictService = require('../services/predictService');
const historyModel = require('../models/historyModel');
const statisticsService = require('../services/statisticsService');

async function handlePredict(req, res) {
  if (!req.file) return res.status(400).json({ error: 'No image uploaded. Field name must be `image`' });

  const imagePath = path.relative(process.cwd(), req.file.path);
  try {
    const result = await predictService.predict(req.file.path);

    // Save to history
    historyModel.insert({
      disease: result.disease,
      confidence: result.confidence,
      solution: result.solution || null,
      image_path: imagePath,
    });

    // Record statistics
    statisticsService.recordPrediction(result.disease, result.confidence, req.file.size);

    return res.json({
      success: true,
      data: {
        disease: result.disease,
        confidence: result.confidence,
        solution: result.solution,
        description: result.description,
        symptoms: result.symptoms,
        treatment: result.treatment,
        prevention: result.prevention,
        image_url: `/uploads/${path.basename(req.file.path)}`
      }
    });
  } catch (err) {
    // Record error
    statisticsService.recordError();
    
    console.error(err);
    // On error, delete uploaded file to avoid clutter
    try { fs.unlinkSync(req.file.path); } catch (e) {}
    return res.status(500).json({ error: 'Prediction failed', details: err.message });
  }
}

module.exports = { handlePredict };
