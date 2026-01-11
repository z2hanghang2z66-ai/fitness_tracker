# Fitness Tracker Backend

基于 Node.js 和 MySQL 的健身追踪器后端 API，为前端应用提供完整的用户认证和训练数据管理功能。

## 功能特性

- ✅ 用户注册和登录（JWT 认证）
- ✅ 训练记录管理
- ✅ 动作库管理
- ✅ 组数状态跟踪
- ✅ 数据验证和错误处理
- ✅ CORS 支持
- ✅ 数据库连接池

## 技术栈

- **运行时**: Node.js
- **框架**: Express.js
- **数据库**: MySQL 8.0
- **认证**: JWT + bcryptjs
- **验证**: express-validator
- **安全**: CORS, 密码哈希

## 快速开始

### 1. 环境要求

- Node.js 16+
- MySQL 8.0+

### 2. 安装依赖

```bash
cd backend
npm install
```

### 3. 数据库设置

1. 创建数据库：
```sql
CREATE DATABASE fitness_tracker;
```

2. 执行建表语句（使用项目根目录的 `fitness_tracker_schema.sql`）

### 4. 环境配置

复制环境配置文件：
```bash
cp .env.example .env
```

编辑 `.env` 文件，配置数据库连接和 JWT 密钥：
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=fitness_tracker
DB_PORT=3306

JWT_SECRET=your_super_secret_jwt_key_here

PORT=3001
NODE_ENV=development
```

### 5. 启动服务器

```bash
# 开发模式（自动重启）
npm run dev

# 生产模式
npm start
```

服务器将在 http://localhost:3001 启动

## API 端点

### 认证相关

- `POST /api/users/register` - 用户注册
- `POST /api/users/login` - 用户登录
- `GET /api/users/me` - 获取当前用户信息

### 训练记录

- `GET /api/workouts` - 获取用户的所有训练记录
- `POST /api/workouts` - 创建新的训练记录
- `GET /api/workouts/:workoutId` - 获取特定训练的详细信息

### 动作管理

- `GET /api/exercises` - 获取用户的动作库
- `POST /api/exercises` - 创建新动作到动作库
- `POST /api/exercises/workouts/:workoutId/exercises` - 在训练中添加动作

### 组数管理

- `PUT /api/sets/:setId` - 更新组数状态
- `POST /api/sets/exercises/:exerciseId/sets` - 为动作添加新组数
- `DELETE /api/sets/:setId` - 删除组数

## 数据库结构

数据库设计遵循以下表结构：

### users (用户表)
- `id` - 主键
- `username` - 用户名（唯一）
- `email` - 邮箱（唯一）
- `password_hash` - 哈希密码
- `created_at` - 创建时间

### exercises_library (动作库表)
- `id` - 主键
- `user_id` - 用户外键
- `name` - 动作名称
- `icon_name` - 图标名称
- `created_at` - 创建时间

### workouts (训练记录表)
- `id` - 主键
- `user_id` - 用户外键
- `workout_date` - 训练日期
- `notes` - 训练笔记

### workout_exercises (训练动作详情表)
- `id` - 主键
- `workout_id` - 训练外键
- `exercise_library_id` - 动作库外键
- `order_index` - 动作顺序

### workout_sets (训练组数详情表)
- `id` - 主键
- `exercise_id` - 训练动作外键
- `set_number` - 组数序号
- `target_reps` - 目标次数
- `target_weight` - 目标重量
- `completed` - 完成状态

## 安全特性

- 密码使用 bcryptjs 进行安全哈希
- JWT 令牌认证
- 输入数据验证和清理
- SQL 注入防护
- CORS 配置

## 开发脚本

```bash
# 安装依赖
npm install

# 开发模式（自动重启）
npm run dev

# 生产模式
npm start

# 运行测试
npm test
```

## 错误处理

API 返回标准化的错误响应格式：

```json
{
  "error": "错误描述",
  "details": "详细错误信息（可选）"
}
```

## 贡献指南

1. Fork 项目
2. 创建功能分支
3. 提交更改
4. 推送到分支
5. 创建 Pull Request

## 许可证

MIT License