@echo off
chcp 65001 >nul
echo.
echo ========================================
echo    Fitness Tracker 后端快速启动脚本
echo ========================================
echo.

REM 检查 Node.js 是否安装
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ 错误: 未找到 Node.js，请先安装 Node.js
    echo    下载地址: https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js 已安装

REM 检查 MySQL 是否运行
echo.
echo 🔍 检查 MySQL 服务状态...
net start | findstr "MySQL" >nul
if errorlevel 1 (
    echo ⚠️  MySQL 服务未运行，尝试启动...
    net start mysql80 >nul 2>&1
    if errorlevel 1 (
        echo ❌ 无法启动 MySQL 服务，请手动启动 MySQL
        echo    命令: net start mysql80
        pause
        exit /b 1
    )
    echo ✅ MySQL 服务已启动
) else (
    echo ✅ MySQL 服务正在运行
)

REM 安装依赖
echo.
echo 📦 安装项目依赖...
npm install
if errorlevel 1 (
    echo ❌ 依赖安装失败
    pause
    exit /b 1
)
echo ✅ 依赖安装成功

REM 设置环境变量
echo.
echo ⚙️  配置环境变量...
if not exist .env (
    copy .env.example .env >nul
    echo ✅ 已创建 .env 文件，请编辑数据库密码
    echo    文件位置: %CD%\.env
    echo.
    echo 📝 请编辑 .env 文件，设置正确的数据库密码:
    echo    DB_PASSWORD=your_mysql_password_here
    echo.
    pause
)

REM 测试数据库连接
echo.
echo 🧪 测试数据库连接...
npm run test-db
if errorlevel 1 (
    echo.
    echo ❌ 数据库连接失败
    echo 🔧 请检查:
    echo    1. MySQL 服务是否运行
    echo    2. .env 文件中的数据库密码是否正确
    echo    3. 数据库用户是否有权限
    echo.
    pause
    exit /b 1
)

REM 初始化数据库
echo.
echo 📊 初始化数据库...
npm run init-db
if errorlevel 1 (
    echo ❌ 数据库初始化失败
    pause
    exit /b 1
)
echo ✅ 数据库初始化成功

REM 启动服务器
echo.
echo 🚀 启动后端服务器...
echo.
echo 📋 服务器信息:
echo    端口: 3001
echo    环境: development
echo    健康检查: http://localhost:3001/health
echo.
echo ⚠️  按 Ctrl+C 停止服务器
echo.

npm start

pause