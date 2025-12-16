const express = require('express');
const router = express.Router();
const controller = require('../controllers/historyController');

router.get('/', controller.getAll);
router.get('/paginated', controller.getPaginated);
router.delete('/:id', controller.deleteById);
router.delete('/', controller.deleteAll);

module.exports = router;
