const express = require('express');
const router = express.Router();
const petugasController = require('../controllers/petugasController');
const { verifyToken, requireRole } = require('../middlewares/authMiddleware');

router.get('/', verifyToken, petugasController.getAll);
router.get('/:id', verifyToken, petugasController.getById);
router.post('/', verifyToken, requireRole('petugas'), petugasController.create);
router.put('/:id', verifyToken, requireRole('petugas'), petugasController.update);
router.delete('/:id', verifyToken, requireRole('petugas'), petugasController.remove);

module.exports = router;
