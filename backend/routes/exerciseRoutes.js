const express = require('express');
const { body } = require('express-validator');
const { getUserExercises, createExercise, addExerciseToWorkout } = require('../controllers/exerciseController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// 所有路由都需要认证
router.use(authenticateToken);

// 获取用户的动作库
router.get('/', getUserExercises);

// 创建新的动作到动作库
router.post('/', [
  body('name')
    .notEmpty()
    .withMessage('动作名称不能为空')
    .isLength({ max: 100 })
    .withMessage('动作名称不能超过100个字符')
], createExercise);

// 在训练中添加动作
router.post('/workouts/:workoutId/exercises', [
  body('exercise_library_id')
    .isInt({ min: 1 })
    .withMessage('动作ID必须是正整数'),
  body('target_reps')
    .optional()
    .isInt({ min: 0 })
    .withMessage('目标次数必须是非负整数'),
  body('target_weight')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('目标重量必须是非负数')
], addExerciseToWorkout);

module.exports = router;