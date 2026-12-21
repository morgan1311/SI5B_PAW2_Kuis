const express = require('express');
const router = express.Router();
const petugasController = require('../controllers/petugasController');
const { verifyToken, requireRole } = require('../middlewares/authMiddleware');

router.get('/', petugasController.getAll);
router.get('/:id', petugasController.getById);
router.post('/', verifyToken, petugasController.create);
router.put('/:id', verifyToken, petugasController.update);
router.delete('/:id', verifyToken, requireRole('admin'), petugasController.remove);

module.exports = router;
