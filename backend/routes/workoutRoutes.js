const express = require('express');
const { getUserWorkouts, createWorkout, getWorkoutDetails, addExerciseToWorkout } = require('../controllers/workoutController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// 所有路由都需要认证
router.use(authenticateToken);

// 获取用户的所有训练记录
router.get('/', getUserWorkouts);

// 创建新的训练记录
router.post('/', createWorkout);

// 获取特定训练的详细信息
router.get('/:workoutId', getWorkoutDetails);

// 添加动作到训练记录
router.post('/:workoutId/exercises', addExerciseToWorkout);

module.exports = router;