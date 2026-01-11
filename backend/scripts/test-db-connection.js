const mysql = require('mysql2/promise');
require('dotenv').config();

async function testDatabaseConnection() {
  console.log('🧪 测试数据库连接...');
  
  const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'fitness_tracker',
    port: process.env.DB_PORT || 3306,
    connectionLimit: 10,
    acquireTimeout: 60000,
    timeout: 60000
  };

  console.log('📋 连接配置:');
  console.log(`   主机: ${dbConfig.host}`);
  console.log(`   端口: ${dbConfig.port}`);
  console.log(`   用户: ${dbConfig.user}`);
  console.log(`   数据库: ${dbConfig.database}`);

  let connection;
  
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ 数据库连接成功！');
    
    // 测试查询
    const [rows] = await connection.execute('SELECT 1 as test');
    console.log('✅ 查询测试成功');
    
    // 检查数据库表
    const [tables] = await connection.execute(`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = ?
    `, [dbConfig.database]);
    
    console.log('📊 数据库表列表:');
    if (tables.length > 0) {
      tables.forEach(table => {
        console.log(`   - ${table.TABLE_NAME}`);
      });
    } else {
      console.log('   ⚠️ 数据库为空，请运行 npm run init-db 初始化');
    }
    
  } catch (error) {
    console.error('❌ 数据库连接失败:', error.message);
    console.log('\n🔧 故障排除建议:');
    console.log('1. 检查 MySQL 服务是否运行');
    console.log('2. 验证 .env 文件中的数据库配置');
    console.log('3. 检查防火墙设置');
    console.log('4. 确认数据库用户权限');
    
    if (error.code === 'ECONNREFUSED') {
      console.log('💡 提示: MySQL 服务可能未启动');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('💡 提示: 用户名或密码错误');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.log('💡 提示: 数据库不存在，请运行 npm run init-db');
    }
    
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 运行测试
if (require.main === module) {
  testDatabaseConnection();
}

module.exports = testDatabaseConnection;