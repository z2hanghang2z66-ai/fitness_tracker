const { pool } = require('../config/database');

async function checkWorkoutData() {
  try {
    console.log('🔍 检查训练数据...\n');
    
    // 获取所有训练记录
    const [workouts] = await pool.execute('SELECT id, workout_date FROM workouts ORDER BY workout_date DESC LIMIT 5');
    
    console.log(`📊 找到 ${workouts.length} 个训练记录:\n`);
    
    for (const workout of workouts) {
      console.log(`🏋️ 训练 ID: ${workout.id}, 日期: ${workout.workout_date}`);
      
      // 获取训练中的动作
      const [exercises] = await pool.execute(`
        SELECT we.id, we.order_index, el.name, el.icon_name
        FROM workout_exercises we
        JOIN exercises_library el ON we.exercise_library_id = el.id
        WHERE we.workout_id = ?
        ORDER BY we.order_index
      `, [workout.id]);
      
      console.log(`  动作数量: ${exercises.length}`);
      
      for (const exercise of exercises) {
        // 获取每个动作的组数
        const [sets] = await pool.execute(`
          SELECT id, set_number, target_reps, target_weight, completed
          FROM workout_sets
          WHERE exercise_id = ?
          ORDER BY set_number
        `, [exercise.id]);
        
        console.log(`    💪 ${exercise.name} (ID: ${exercise.id}): ${sets.length} 组`);
        
        for (const set of sets) {
          console.log(`        📦 第 ${set.set_number} 组: ${set.target_reps} 次 ${set.target_weight} kg (${set.completed ? '✅ 完成' : '❌ 未完成'})`);
        }
      }
      console.log('');
    }
    
    console.log('✅ 数据检查完成');
    
  } catch (error) {
    console.error('❌ 检查数据时出错:', error);
  } finally {
    await pool.end();
  }
}

checkWorkoutData();