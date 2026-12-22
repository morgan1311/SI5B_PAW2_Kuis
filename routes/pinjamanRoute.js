const express = require('express');
const router = express.Router();
const pinjamanController = require('../controllers/pinjamanController');
const { verifyToken, optionalAuth, requireRole } = require('../middlewares/authMiddleware');

router.get('/', optionalAuth, pinjamanController.getAll);
router.get('/:id', optionalAuth, pinjamanController.getById);
router.post('/', verifyToken, requireRole('anggota'), pinjamanController.create);
router.put('/:id', verifyToken, requireRole('petugas'), pinjamanController.update);
router.delete('/:id', verifyToken, requireRole('petugas'), pinjamanController.remove);

module.exports = router;
