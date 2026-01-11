const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

// 数据库配置（请根据您的 MySQL 设置修改）
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  port: process.env.DB_PORT || 3306
};

async function initializeDatabase() {
  let connection;
  
  try {
    console.log('🔗 连接到 MySQL 服务器...');
    
    // 连接到 MySQL 服务器（不指定数据库）
    connection = await mysql.createConnection(dbConfig);
    
    // 创建数据库（如果不存在）
    const dbName = process.env.DB_NAME || 'fitness_tracker';
    console.log(`📊 创建数据库: ${dbName}`);
    
    await connection.execute(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    console.log('✅ 数据库创建成功');
    
    // 使用新创建的数据库
    await connection.execute(`USE \`${dbName}\``);
    
    // 读取并执行建表 SQL
    const sqlFilePath = path.join(__dirname, '..', '..', 'fitness_tracker_schema.sql');
    const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');
    
    // 分割 SQL 语句（以分号分隔）
    const sqlStatements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    console.log(`📝 执行 ${sqlStatements.length} 个 SQL 语句...`);
    
    for (const sql of sqlStatements) {
      try {
        await connection.execute(sql);
        console.log('✅ SQL 语句执行成功');
      } catch (error) {
        console.warn('⚠️ SQL 语句执行警告:', error.message);
      }
    }
    
    console.log('🎉 数据库初始化完成！');
    console.log('\n📋 已创建的表:');
    console.log('   - users (用户表)');
    console.log('   - exercises_library (动作库表)');
    console.log('   - workouts (训练记录表)');
    console.log('   - workout_exercises (训练动作详情表)');
    console.log('   - workout_sets (训练组数详情表)');
    
  } catch (error) {
    console.error('❌ 数据库初始化失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 运行初始化
if (require.main === module) {
  initializeDatabase();
}

module.exports = initializeDatabase;