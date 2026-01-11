const { pool } = require('../config/database');

// 获取用户的所有训练记录
const getUserWorkouts = async (req, res) => {
  try {
    const userId = req.user.id;

    const [workouts] = await pool.execute(`
      SELECT 
        w.id, 
        w.workout_date, 
        w.notes,
        COUNT(we.id) as exercise_count
      FROM workouts w
      LEFT JOIN workout_exercises we ON w.id = we.workout_id
      WHERE w.user_id = ?
      GROUP BY w.id
      ORDER BY w.workout_date DESC
    `, [userId]);

    res.json({
      workouts
    });

  } catch (error) {
    console.error('获取训练记录错误:', error);
    res.status(500).json({ 
      error: '服务器内部错误，请稍后重试' 
    });
  }
};

// 创建新的训练记录
const createWorkout = async (req, res) => {
  try {
    const userId = req.user.id;
    const { notes } = req.body;

    const [result] = await pool.execute(
      'INSERT INTO workouts (user_id, notes) VALUES (?, ?)',
      [userId, notes || null]
    );

    // 获取刚创建的训练记录
    const [workouts] = await pool.execute(
      'SELECT id, workout_date, notes FROM workouts WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      message: '训练记录创建成功',
      workout: workouts[0]
    });

  } catch (error) {
    console.error('创建训练记录错误:', error);
    res.status(500).json({ 
      error: '服务器内部错误，请稍后重试' 
    });
  }
};

// 获取特定训练的详细信息
const getWorkoutDetails = async (req, res) => {
  try {
    const userId = req.user.id;
    const workoutId = req.params.workoutId;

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

    // 获取训练的基本信息
    const [workoutInfo] = await pool.execute(
      'SELECT id, workout_date, notes FROM workouts WHERE id = ?',
      [workoutId]
    );

    // 获取训练中的动作列表
    const [exercises] = await pool.execute(`
      SELECT 
        we.id,
        we.order_index,
        el.name,
        el.icon_name
      FROM workout_exercises we
      JOIN exercises_library el ON we.exercise_library_id = el.id
      WHERE we.workout_id = ?
      ORDER BY we.order_index
    `, [workoutId]);

    // 获取每个动作的组数信息
    for (let exercise of exercises) {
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
      `, [exercise.id]);
      
      exercise.sets = sets;
    }

    res.json({
      workout: {
        ...workoutInfo[0],
        exercises
      }
    });

  } catch (error) {
    console.error('获取训练详情错误:', error);
    res.status(500).json({ 
      error: '服务器内部错误，请稍后重试' 
    });
  }
};

// 添加动作到训练记录
const addExerciseToWorkout = async (req, res) => {
  try {
    const userId = req.user.id;
    const workoutId = req.params.workoutId;
    const { exercise_library_id, target_reps, target_weight } = req.body;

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

    // 验证动作库存在
    const [exercises] = await pool.execute(
      'SELECT id FROM exercises_library WHERE id = ?',
      [exercise_library_id]
    );

    if (exercises.length === 0) {
      return res.status(404).json({ 
        error: '动作不存在' 
      });
    }

    // 获取当前训练中最大的order_index
    const [maxOrder] = await pool.execute(
      'SELECT MAX(order_index) as max_order FROM workout_exercises WHERE workout_id = ?',
      [workoutId]
    );

    const nextOrder = (maxOrder[0].max_order || 0) + 1;

    // 添加动作到训练
    const [result] = await pool.execute(
      'INSERT INTO workout_exercises (workout_id, exercise_library_id, order_index) VALUES (?, ?, ?)',
      [workoutId, exercise_library_id, nextOrder]
    );

    // 创建第一组训练组
    await pool.execute(
      'INSERT INTO workout_sets (exercise_id, set_number, target_reps, target_weight, completed) VALUES (?, ?, ?, ?, ?)',
      [result.insertId, 1, target_reps || 10, target_weight || 50, false]
    );

    // 获取刚添加的动作信息
    const [addedExercise] = await pool.execute(`
      SELECT 
        we.id,
        we.order_index,
        el.name,
        el.icon_name
      FROM workout_exercises we
      JOIN exercises_library el ON we.exercise_library_id = el.id
      WHERE we.id = ?
    `, [result.insertId]);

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
    `, [result.insertId]);

    res.status(201).json({
      message: '动作添加成功',
      exercise: {
        ...addedExercise[0],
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
  getUserWorkouts,
  createWorkout,
  getWorkoutDetails,
  addExerciseToWorkout
};