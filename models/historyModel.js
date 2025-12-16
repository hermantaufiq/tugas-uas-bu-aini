const db = require('../config/database');

const insert = db.prepare(`
  INSERT INTO history (disease, confidence, solution, image_path)
  VALUES (@disease, @confidence, @solution, @image_path)
`);

const selectAll = db.prepare(`
  SELECT id, disease, confidence, solution, image_path, created_at FROM history ORDER BY created_at DESC
`);

const deleteById = db.prepare(`
  DELETE FROM history WHERE id = ?
`);

const deleteAll = db.prepare(`
  DELETE FROM history
`);

const selectPage = db.prepare(`
  SELECT id, disease, confidence, solution, image_path, created_at FROM history ORDER BY created_at DESC LIMIT ? OFFSET ?
`);

const countAll = db.prepare(`
  SELECT COUNT(*) as total FROM history
`);

module.exports = {
  insert: (data) => insert.run(data),
  all: () => selectAll.all(),
  deleteById: (id) => deleteById.run(id),
  deleteAll: () => deleteAll.run(),
  page: (limit, offset) => selectPage.all(limit, offset),
  count: () => countAll.get().total,
};
