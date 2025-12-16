const historyModel = require('../models/historyModel');

function getAll(req, res) {
  const rows = historyModel.all();
  res.json({ success: true, data: rows });
}

function getPaginated(req, res) {
  const limit = parseInt(req.query.limit, 10) || 10;
  const offset = parseInt(req.query.offset, 10) || 0;
  const total = historyModel.count();
  const rows = historyModel.page(limit, offset);
  res.json({ success: true, data: rows, pagination: { limit, offset, total, pages: Math.ceil(total / limit) } });
}

function deleteById(req, res) {
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ success: false, error: 'Invalid id' });
  historyModel.deleteById(id);
  res.json({ success: true, message: `History ${id} deleted` });
}

function deleteAll(req, res) {
  historyModel.deleteAll();
  res.json({ success: true, message: 'All history cleared' });
}

module.exports = { getAll, getPaginated, deleteById, deleteAll };
