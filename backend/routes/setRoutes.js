const express = require('express');
const { body } = require('express-validator');
const { updateSet, addSetToExercise, deleteSet } = require('../controllers/setController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// 所有路由都需要认证
router.use(authenticateToken);

// 更新组数状态
router.put('/:setId', [
  body('target_reps')
    .optional()
    .isInt({ min: 0 })
    .withMessage('目标次数必须是非负整数'),
  body('target_weight')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('目标重量必须是非负数'),
  body('completed')
    .optional()
    .isBoolean()
    .withMessage('完成状态必须是布尔值')
], updateSet);

// 为动作添加新组数
router.post('/exercises/:exerciseId/sets', [
  body('target_reps')
    .optional()
    .isInt({ min: 0 })
    .withMessage('目标次数必须是非负整数'),
  body('target_weight')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('目标重量必须是非负数')
], addSetToExercise);

// 删除组数
router.delete('/:setId', deleteSet);

module.exports = router;