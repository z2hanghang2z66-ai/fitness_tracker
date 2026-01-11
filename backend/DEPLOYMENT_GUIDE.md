# Fitness Tracker 后端部署指南

## 1. 环境要求

### 必需软件
- **Node.js** 16.0 或更高版本
- **MySQL** 8.0 或更高版本
- **npm** 或 **yarn** 包管理器

### 验证环境
```bash
# 检查 Node.js 版本
node --version

# 检查 npm 版本
npm --version

# 检查 MySQL 版本
mysql --version
```

## 2. 数据库设置

### 2.1 启动 MySQL 服务
```bash
# Windows (使用管理员权限)
net start mysql80

# macOS (使用 Homebrew)
brew services start mysql

# Linux (Ubuntu/Debian)
sudo systemctl start mysql
```

### 2.2 创建数据库用户（可选）
```sql
-- 连接到 MySQL
mysql -u root -p

-- 创建专用用户（推荐）
CREATE USER 'fitness_user'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON fitness_tracker.* TO 'fitness_user'@'localhost';
FLUSH PRIVILEGES;
```

### 2.3 初始化数据库
```bash
# 进入项目目录
cd backend

# 设置数据库密码环境变量（根据您的 MySQL 设置）
$env:DB_PASSWORD="your_mysql_password"

# 运行数据库初始化脚本
npm run init-db
```

## 3. 后端服务器配置

### 3.1 安装依赖
```bash
cd backend
npm install
```

### 3.2 环境配置
1. 复制环境配置文件：
```bash
cp .env.example .env
```

2. 编辑 `.env` 文件：
```env
# 数据库配置（根据您的设置修改）
DB_HOST=localhost
DB_USER=root                    # 或使用上面创建的 fitness_user
DB_PASSWORD=123456
DB_NAME=fitness_tracker
DB_PORT=3306

# JWT 密钥（生产环境请使用强密钥）
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production

# 服务器配置
PORT=3001
NODE_ENV=development
```

### 3.3 启动服务器

#### 开发模式（自动重启）
```bash
npm run dev
```

#### 生产模式
```bash
npm start
```

#### 预期输出
```
🚀 服务器运行在端口 3001
📊 环境: development
🔗 健康检查: http://localhost:3001/health
📚 API 文档:
   POST /api/users/register - 用户注册
   POST /api/users/login - 用户登录
   GET /api/workouts - 获取训练记录
   POST /api/workouts - 创建训练
   POST /api/exercises/workouts/:workoutId/exercises - 添加动作到训练
   PUT /api/sets/:setId - 更新组数状态
```

## 4. API 测试

### 4.1 健康检查
```bash
curl http://localhost:3001/health
```

预期响应：
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "database": "connected",
  "environment": "development"
}
```

### 4.2 运行完整 API 测试
```bash
node test-api.js
```

## 5. 前端集成

### 5.1 配置前端 API 端点
在您的前端项目中，将 API 基础 URL 设置为：
```javascript
const API_BASE_URL = 'http://localhost:3001/api';
```

### 5.2 CORS 配置
后端已配置允许以下来源访问：
- `http://localhost:3000`
- `http://127.0.0.1:3000`

如需添加其他域名，请修改 `server.js` 中的 CORS 配置。

## 6. 故障排除

### 6.1 常见问题

#### 数据库连接失败
**错误信息**: `Access denied for user 'root'@'localhost'`
**解决方案**:
1. 检查 MySQL 服务是否运行
2. 验证 `.env` 文件中的数据库凭据
3. 确保用户有访问权限

#### 端口被占用
**错误信息**: `Error: listen EADDRINUSE :::3001`
**解决方案**:
```bash
# 查找占用端口的进程
netstat -ano | findstr :3001

# 终止进程（替换 PID）
taskkill /PID <PID> /F
```

#### 模块未找到
**错误信息**: `Cannot find module`
**解决方案**:
```bash
# 重新安装依赖
rm -rf node_modules package-lock.json
npm install
```

### 6.2 日志检查
服务器日志包含以下信息：
- 数据库连接状态
- API 请求日志
- 错误堆栈跟踪

## 7. 生产环境部署

### 7.1 环境变量（生产）
```env
NODE_ENV=production
JWT_SECRET=very_strong_secret_key_here
DB_PASSWORD=production_database_password
```

### 7.2 安全建议
1. 使用强 JWT 密钥
2. 启用 HTTPS
3. 配置防火墙规则
4. 定期备份数据库
5. 监控服务器日志

### 7.3 性能优化
1. 使用 PM2 进程管理器
2. 配置数据库连接池
3. 启用 Gzip 压缩
4. 使用 CDN 静态资源

## 8. API 文档

完整的 API 端点文档请参考 `README.md` 文件。

## 9. 支持

如遇问题，请检查：
1. 服务器日志输出
2. 数据库连接状态
3. 环境变量配置
4. 网络连接

或参考项目根目录的 `README.md` 文件获取更多信息。