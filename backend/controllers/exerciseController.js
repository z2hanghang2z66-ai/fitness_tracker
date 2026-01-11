const { pool } = require('../config/database');

// 获取用户的动作库
const getUserExercises = async (req, res) => {
  try {
    const userId = req.user.id;

    const [exercises] = await pool.execute(
      'SELECT id, name, icon_name, created_at FROM exercises_library WHERE user_id = ? ORDER BY name',
      [userId]
    );

    res.json({
      exercises
    });

  } catch (error) {
    console.error('获取动作库错误:', error);
    res.status(500).json({ 
      error: '服务器内部错误，请稍后重试' 
    });
  }
};

// 创建新的动作到动作库
const createExercise = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, icon_name } = req.body;

    // 检查动作是否已存在
    const [existingExercises] = await pool.execute(
      'SELECT id FROM exercises_library WHERE user_id = ? AND name = ?',
      [userId, name]
    );

    if (existingExercises.length > 0) {
      return res.status(400).json({ 
        error: '该动作名称已存在' 
      });
    }

    const [result] = await pool.execute(
      'INSERT INTO exercises_library (user_id, name, icon_name) VALUES (?, ?, ?)',
      [userId, name, icon_name || 'dumbbell']
    );

    // 获取刚创建的动作
    const [exercises] = await pool.execute(
      'SELECT id, name, icon_name, created_at FROM exercises_library WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      message: '动作创建成功',
      exercise: exercises[0]
    });

  } catch (error) {
    console.error('创建动作错误:', error);
    res.status(500).json({ 
      error: '服务器内部错误，请稍后重试' 
    });
  }
};

// 在训练中添加动作
const addExerciseToWorkout = async (req, res) => {
  try {
    const userId = req.user.id;
    const workoutId = req.params.workoutId;
    const { exercise_library_id, target_reps = 10, target_weight = 50 } = req.body;

    // 验证训练记录属于当前用户
    const [workouts] = await pool.execute(
      'SELECT id FROM workouts WHERE id = ? AND user_id = ?',
      [workoutId, userId]
    );

    if (workouts.length === 0) {
      return res.status(404).json({ 
        error: '训练记录不存在' 
      });
    }

    // 验证动作属于当前用户
    const [exercises] = await pool.execute(
      'SELECT id FROM exercises_library WHERE id = ? AND user_id = ?',
      [exercise_library_id, userId]
    );

    if (exercises.length === 0) {
      return res.status(404).json({ 
        error: '动作不存在' 
      });
    }

    // 获取当前训练中动作的最大顺序号
    const [maxOrder] = await pool.execute(
      'SELECT MAX(order_index) as max_order FROM workout_exercises WHERE workout_id = ?',
      [workoutId]
    );

    const nextOrder = (maxOrder[0].max_order || 0) + 1;

    // 在训练中添加动作
    const [result] = await pool.execute(
      'INSERT INTO workout_exercises (workout_id, exercise_library_id, order_index) VALUES (?, ?, ?)',
      [workoutId, exercise_library_id, nextOrder]
    );

    // 为动作添加默认组数，允许前端传递完成状态
    const exerciseId = result.insertId;
    await pool.execute(
      'INSERT INTO workout_sets (exercise_id, set_number, target_reps, target_weight, completed) VALUES (?, 1, ?, ?, ?)',
      [exerciseId, target_reps, target_weight, req.body.completed || 0]
    );

    // 获取刚添加的动作信息
    const [addedExercises] = await pool.execute(`
      SELECT 
        we.id,
        we.order_index,
        el.name,
        el.icon_name
      FROM workout_exercises we
      JOIN exercises_library el ON we.exercise_library_id = el.id
      WHERE we.id = ?
    `, [exerciseId]);

    // 获取组数信息
    const [sets] = await pool.execute(`
      SELECT 
        id,
        set_number,
        target_reps,
        target_weight,
        completed
      FROM workout_sets
      WHERE exercise_id = ?
      ORDER BY set_number
    `, [exerciseId]);

    res.status(201).json({
      message: '动作添加成功',
      exercise: {
        ...addedExercises[0],
        sets
      }
    });

  } catch (error) {
    console.error('添加动作到训练错误:', error);
    res.status(500).json({ 
      error: '服务器内部错误，请稍后重试' 
    });
  }
};

module.exports = {
  getUserExercises,
  createExercise,
  addExerciseToWorkout
};