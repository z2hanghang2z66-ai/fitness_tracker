const mysql = require('mysql2/promise');
require('dotenv').config(); // 加载 .env 文件

// 数据库配置
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '123456',
  database: process.env.DB_NAME || 'fitness_tracker',
  port: process.env.DB_PORT || 3306
};

async function clearDatabaseData() {
  let connection;
  
  try {
    console.log('🔗 连接到 MySQL 数据库...');
    
    // 连接到数据库
    connection = await mysql.createConnection(dbConfig);
    
    console.log('🗑️  开始清除数据库数据...');
    
    // 按照外键依赖关系的顺序删除数据
    // 注意：由于有外键约束，必须按正确顺序删除
    const deleteQueries = [
      'DELETE FROM workout_sets',
      'DELETE FROM workout_exercises', 
      'DELETE FROM workouts',
      'DELETE FROM exercises_library',
      'DELETE FROM users'
    ];
    
    for (const query of deleteQueries) {
      try {
        const [result] = await connection.execute(query);
        console.log(`✅ ${query} - 删除 ${result.affectedRows} 条记录`);
      } catch (error) {
        console.error(`❌ ${query} - 删除失败:`, error.message);
      }
    }
    
    console.log('\n🎉 数据库数据清除完成！');
    console.log('📋 表结构保持不变，所有数据已被清空');
    
  } catch (error) {
    console.error('❌ 数据库连接或操作失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 运行数据清除
if (require.main === module) {
  clearDatabaseData();
}

module.exports = clearDatabaseData;