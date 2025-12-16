const db = require('../config/database');

function migrate() {
  const create = `
  CREATE TABLE IF NOT EXISTS history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    disease TEXT NOT NULL,
    confidence REAL NOT NULL,
    solution TEXT,
    image_path TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  `;
  db.exec(create);
  console.log('Migration finished: table `history` ready');
}

if (require.main === module) {
  migrate();
}

module.exports = migrate;
