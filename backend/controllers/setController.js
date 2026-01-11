const { pool } = require('../config/database');

// 更新组数状态
const updateSet = async (req, res) => {
  try {
    const userId = req.user.id;
    const setId = req.params.setId;
    const { target_reps, target_weight, completed } = req.body;

    // 验证组数属于当前用户
    const [sets] = await pool.execute(`
      SELECT ws.id 
      FROM workout_sets ws
      JOIN workout_exercises we ON ws.exercise_id = we.id
      JOIN workouts w ON we.workout_id = w.id
      WHERE ws.id = ? AND w.user_id = ?
    `, [setId, userId]);

    if (sets.length === 0) {
      return res.status(404).json({ 
        error: '组数记录不存在' 
      });
    }

    // 构建更新字段
    const updateFields = [];
    const updateValues = [];

    if (target_reps !== undefined) {
      updateFields.push('target_reps = ?');
      updateValues.push(target_reps);
    }

    if (target_weight !== undefined) {
      updateFields.push('target_weight = ?');
      updateValues.push(target_weight);
    }

    if (completed !== undefined) {
      updateFields.push('completed = ?');
      updateValues.push(completed ? 1 : 0);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ 
        error: '没有提供要更新的字段' 
      });
    }

    updateValues.push(setId);

    // 执行更新
    await pool.execute(
      `UPDATE workout_sets SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // 获取更新后的组数信息
    const [updatedSets] = await pool.execute(`
      SELECT 
        id,
        set_number,
        target_reps,
        target_weight,
        completed
      FROM workout_sets
      WHERE id = ?
    `, [setId]);

    res.json({
      message: '组数更新成功',
      set: updatedSets[0]
    });

  } catch (error) {
    console.error('更新组数错误:', error);
    res.status(500).json({ 
      error: '服务器内部错误，请稍后重试' 
    });
  }
};

// 为动作添加新组数
const addSetToExercise = async (req, res) => {
  try {
    const userId = req.user.id;
    const exerciseId = req.params.exerciseId;
    const { target_reps, target_weight } = req.body;

    // 验证动作属于当前用户
    const [exercises] = await pool.execute(`
      SELECT we.id 
      FROM workout_exercises we
      JOIN workouts w ON we.workout_id = w.id
      WHERE we.id = ? AND w.user_id = ?
    `, [exerciseId, userId]);

    if (exercises.length === 0) {
      return res.status(404).json({ 
        error: '动作记录不存在' 
      });
    }

    // 获取当前最大组数
    const [maxSet] = await pool.execute(
      'SELECT MAX(set_number) as max_set FROM workout_sets WHERE exercise_id = ?',
      [exerciseId]
    );

    const nextSetNumber = (maxSet[0].max_set || 0) + 1;

    // 添加新组数
    const [result] = await pool.execute(
      'INSERT INTO workout_sets (exercise_id, set_number, target_reps, target_weight, completed) VALUES (?, ?, ?, ?, 0)',
      [exerciseId, nextSetNumber, target_reps || 10, target_weight || 50]
    );

    // 获取刚添加的组数信息
    const [newSets] = await pool.execute(`
      SELECT 
        id,
        set_number,
        target_reps,
        target_weight,
        completed
      FROM workout_sets
      WHERE id = ?
    `, [result.insertId]);

    res.status(201).json({
      message: '组数添加成功',
      set: newSets[0]
    });

  } catch (error) {
    console.error('添加组数错误:', error);
    res.status(500).json({ 
      error: '服务器内部错误，请稍后重试' 
    });
  }
};

// 删除组数
const deleteSet = async (req, res) => {
  try {
    const userId = req.user.id;
    const setId = req.params.setId;

    // 验证组数属于当前用户
    const [sets] = await pool.execute(`
      SELECT ws.id 
      FROM workout_sets ws
      JOIN workout_exercises we ON ws.exercise_id = we.id
      JOIN workouts w ON we.workout_id = w.id
      WHERE ws.id = ? AND w.user_id = ?
    `, [setId, userId]);

    if (sets.length === 0) {
      return res.status(404).json({ 
        error: '组数记录不存在' 
      });
    }

    // 删除组数
    await pool.execute('DELETE FROM workout_sets WHERE id = ?', [setId]);

    res.json({
      message: '组数删除成功'
    });

  } catch (error) {
    console.error('删除组数错误:', error);
    res.status(500).json({ 
      error: '服务器内部错误，请稍后重试' 
    });
  }
};

module.exports = {
  updateSet,
  addSetToExercise,
  deleteSet
};