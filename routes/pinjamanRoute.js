const express = require('express');
const router = express.Router();
const pinjamanController = require('../controllers/pinjamanController');
const { verifyToken, requireRole } = require('../middlewares/authMiddleware');

router.get('/', pinjamanController.getAll);
router.get('/:id', pinjamanController.getById);
router.post('/', verifyToken, pinjamanController.create);
router.put('/:id', verifyToken, pinjamanController.update);
router.delete('/:id', verifyToken, requireRole('admin'), pinjamanController.remove);

module.exports = router;
