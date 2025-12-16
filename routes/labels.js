const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

router.get('/', (req, res) => {
  const p = process.env.LABELS_PATH || path.join(__dirname, '../labels/labels.json');
  if (!fs.existsSync(p)) return res.status(404).json({ success: false, error: 'labels not found' });
  const raw = fs.readFileSync(p, 'utf8');
  const obj = JSON.parse(raw);
  res.json({ success: true, data: obj });
});

router.get('/detailed', (req, res) => {
  const p = process.env.LABELS_DETAILED_PATH || path.join(__dirname, '../labels/labels-detailed.json');
  if (!fs.existsSync(p)) return res.status(404).json({ success: false, error: 'detailed labels not found' });
  const raw = fs.readFileSync(p, 'utf8');
  const obj = JSON.parse(raw);
  res.json({ success: true, data: obj });
});

module.exports = router;
