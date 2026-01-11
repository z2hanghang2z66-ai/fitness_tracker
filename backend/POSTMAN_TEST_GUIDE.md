# Fitness Tracker API Postman 测试指南

## 📋 测试环境信息
- **服务器地址**: `http://localhost:3001`
- **API 基础路径**: `/api`
- **测试工具**: Postman
- **认证方式**: JWT Bearer Token

## 🔧 准备工作

### 1. 导入 Postman 集合（可选）
您可以手动创建以下请求，或导入 Postman 集合文件（如果提供）。

### 2. 设置环境变量
在 Postman 中创建环境变量：
- `baseUrl`: `http://localhost:3001/api`
- `token`: （登录后自动设置）

## 🧪 API 测试步骤

### 步骤 1: 健康检查
**目的**: 验证服务器是否正常运行

**请求**:
- **方法**: GET
- **URL**: `http://localhost:3001/health`
- **Headers**: 默认

**预期响应** (200 OK):
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "database": "connected",
  "environment": "development"
}
```

### 步骤 2: 用户注册
**目的**: 创建测试用户账户

**请求**:
- **方法**: POST
- **URL**: `{{baseUrl}}/users/register`
- **Headers**: `Content-Type: application/json`
- **Body** (raw JSON):
```json
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "password123"
}
```

**预期响应** (201 Created):
```json
{
  "message": "用户注册成功",
  "user": {
    "id": 1,
    "username": "testuser",
    "email": "test@example.com"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**保存变量**: 将响应中的 `token` 保存为环境变量 `token`

### 步骤 3: 用户登录
**目的**: 获取认证令牌

**请求**:
- **方法**: POST
- **URL**: `{{baseUrl}}/users/login`
- **Headers**: `Content-Type: application/json`
- **Body** (raw JSON):
```json
{
  "email": "test@example.com",
  "password": "password123"
}
```

**预期响应** (200 OK):
```json
{
  "message": "登录成功",
  "user": {
    "id": 1,
    "username": "testuser",
    "email": "test@example.com"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 步骤 4: 获取当前用户信息
**目的**: 验证 JWT 令牌有效性

**请求**:
- **方法**: GET
- **URL**: `{{baseUrl}}/users/me`
- **Headers**: 
  - `Content-Type: application/json`
  - `Authorization: Bearer {{token}}`

**预期响应** (200 OK):
```json
{
  "id": 1,
  "username": "testuser",
  "email": "test@example.com",
  "created_at": "2024-01-01T12:00:00.000Z"
}
```

### 步骤 5: 创建训练记录
**目的**: 创建新的训练会话

**请求**:
- **方法**: POST
- **URL**: `{{baseUrl}}/workouts`
- **Headers**: 
  - `Content-Type: application/json`
  - `Authorization: Bearer {{token}}`
- **Body** (raw JSON):
```json
{
  "workout_name": "胸部训练",
  "workout_date": "2024-01-01",
  "notes": "今天的胸部训练感觉很好"
}
```

**预期响应** (201 Created):
```json
{
  "message": "训练记录创建成功",
  "workout": {
    "id": 1,
    "user_id": 1,
    "workout_name": "胸部训练",
    "workout_date": "2024-01-01",
    "notes": "今天的胸部训练感觉很好",
    "created_at": "2024-01-01T12:00:00.000Z"
  }
}
```

**保存变量**: 将响应中的 `workout.id` 保存为 `workoutId`

### 步骤 6: 获取用户训练记录
**目的**: 验证训练记录创建成功

**请求**:
- **方法**: GET
- **URL**: `{{baseUrl}}/workouts`
- **Headers**: 
  - `Content-Type: application/json`
  - `Authorization: Bearer {{token}}`

**预期响应** (200 OK):
```json
[
  {
    "id": 1,
    "user_id": 1,
    "workout_name": "胸部训练",
    "workout_date": "2024-01-01",
    "notes": "今天的胸部训练感觉很好",
    "created_at": "2024-01-01T12:00:00.000Z"
  }
]
```

### 步骤 6: 创建动作到动作库
**目的**: 创建自定义动作到用户的动作库

**请求**:
- **方法**: POST
- **URL**: `{{baseUrl}}/exercises`
- **Headers**: 
  - `Content-Type: application/json`
  - `Authorization: Bearer {{token}}`
- **Body** (raw JSON):
```json
{
  "name": "卧推",
  "icon_name": "dumbbell"
}
```

**预期响应** (201 Created):
```json
{
  "message": "动作创建成功",
  "exercise": {
    "id": 1,
    "name": "卧推",
    "icon_name": "dumbbell",
    "created_at": "2024-01-01T12:00:00.000Z"
  }
}
```

**保存变量**: 将响应中的 `exercise.id` 保存为 `exerciseId`

### 步骤 7: 在训练中添加动作
**目的**: 将动作库中的动作添加到训练中

**请求**:
- **方法**: POST
- **URL**: `{{baseUrl}}/exercises/workouts/{{workoutId}}/exercises`
- **Headers**: 
  - `Content-Type: application/json`
  - `Authorization: Bearer {{token}}`
- **Body** (raw JSON):
```json
{
  "exercise_library_id": {{exerciseId}},
  "target_reps": 10,
  "target_weight": 50
}
```

**预期响应** (201 Created):
```json
{
  "message": "动作添加成功",
  "exercise": {
    "id": 1,
    "order_index": 1,
    "name": "卧推",
    "icon_name": "dumbbell",
    "sets": [
      {
        "id": 1,
        "set_number": 1,
        "target_reps": 10,
        "target_weight": 50,
        "completed": false
      }
    ]
  }
}
```

**保存变量**: 将响应中的 `exercise.id` 保存为 `exerciseId`，`exercise.sets[0].id` 保存为 `setId`

### 步骤 8: 更新组数状态
**目的**: 标记组数完成并记录实际数据

**请求**:
- **方法**: PUT
- **URL**: `{{baseUrl}}/sets/{{setId}}`
- **Headers**: 
  - `Content-Type: application/json`
  - `Authorization: Bearer {{token}}`
- **Body** (raw JSON):
```json
{
  "completed": true,
  "actual_reps": 8,
  "actual_weight": 60
}
```

**预期响应** (200 OK):
```json
{
  "message": "组数更新成功",
  "set": {
    "id": 1,
    "exercise_id": 1,
    "set_number": 1,
    "target_reps": 10,
    "target_weight": 60,
    "completed": true,
    "actual_reps": 8,
    "actual_weight": 60,
    "updated_at": "2024-01-01T12:00:00.000Z"
  }
}
```

### 步骤 9: 获取训练详情
**目的**: 验证完整的训练数据

**请求**:
- **方法**: GET
- **URL**: `{{baseUrl}}/workouts/{{workoutId}}`
- **Headers**: 
  - `Content-Type: application/json`
  - `Authorization: Bearer {{token}}`

**预期响应** (200 OK):
```json
{
  "workout": {
    "id": 1,
    "user_id": 1,
    "workout_name": "胸部训练",
    "workout_date": "2024-01-01",
    "notes": "今天的胸部训练感觉很好",
    "created_at": "2024-01-01T12:00:00.000Z"
  },
  "exercises": [
    {
      "id": 1,
      "exercise_name": "卧推",
      "category": "胸部",
      "target_muscles": "胸大肌、三角肌前束、肱三头肌",
      "sets": [
        {
          "id": 1,
          "set_number": 1,
          "target_reps": 10,
          "target_weight": 60,
          "completed": true,
          "actual_reps": 8,
          "actual_weight": 60
        }
      ]
    }
  ]
}
```

## 🚨 错误测试场景

### 场景 1: 无效令牌访问
**请求**: GET `{{baseUrl}}/users/me`
**Headers**: `Authorization: Bearer invalid_token`
**预期响应**: 401 Unauthorized

### 场景 2: 重复用户注册
**请求**: POST `{{baseUrl}}/users/register`
**Body**: 使用已存在的邮箱
**预期响应**: 400 Bad Request

### 场景 3: 无效训练 ID
**请求**: GET `{{baseUrl}}/workouts/999`
**Headers**: 有效令牌
**预期响应**: 404 Not Found

## 📊 测试结果验证

### 成功标准
- ✅ 所有 API 端点返回预期状态码
- ✅ JWT 认证正常工作
- ✅ 数据正确持久化到数据库
- ✅ 错误处理符合预期

### 数据库验证
测试完成后，可以检查数据库表确保数据正确：
```sql
SELECT * FROM users;
SELECT * FROM workouts;
SELECT * FROM workout_exercises;
SELECT * FROM workout_sets;
```

## 🔄 自动化测试

您可以使用 Postman 的 Collection Runner 功能批量运行所有测试：
1. 将所有请求添加到集合
2. 设置测试脚本验证响应
3. 配置环境变量
4. 运行集合测试

## 📝 注意事项

1. **测试顺序**: 必须按顺序执行，因为后续请求依赖前面请求的结果
2. **数据清理**: 测试完成后可以删除测试数据
3. **并发测试**: 避免同时运行多个测试实例
4. **性能监控**: 观察 API 响应时间

## 🆘 故障排除

如果遇到问题：
1. 检查服务器日志
2. 验证数据库连接
3. 确认 JWT 令牌有效性
4. 检查请求头和参数格式

---

**测试完成！** 您的 Fitness Tracker API 现在已完全验证并可以投入使用。