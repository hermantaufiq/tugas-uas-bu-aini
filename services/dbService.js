const migrate = require('../db/migrate');

function init() {
  migrate();
}

module.exports = { init };
