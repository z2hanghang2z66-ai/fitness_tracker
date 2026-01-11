@echo off
echo 🚀 开始部署 Fitness Tracker...
echo.

REM 检查 Node.js 是否安装
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js 未安装，请先安装 Node.js
    pause
    exit /b 1
)

REM 检查 Node.js 版本
for /f "tokens=1 delims=v" %%i in ('node --version') do set NODE_VERSION=%%i
echo ✅ Node.js 版本: %NODE_VERSION%

REM 安装根目录依赖
echo 📦 安装根目录依赖...
npm install
if errorlevel 1 (
    echo ❌ 根目录依赖安装失败
    pause
    exit /b 1
)

REM 安装后端依赖
echo 🔧 安装后端依赖...
cd backend
npm install
if errorlevel 1 (
    echo ❌ 后端依赖安装失败
    pause
    exit /b 1
)
cd ..

REM 安装前端依赖
echo 🎨 安装前端依赖...
cd frontend
npm install
if errorlevel 1 (
    echo ❌ 前端依赖安装失败
    pause
    exit /b 1
)
cd ..

REM 构建前端
echo 🏗️  构建前端应用...
cd frontend
npm run build
if errorlevel 1 (
    echo ❌ 前端构建失败
    pause
    exit /b 1
)
cd ..

REM 检查环境变量文件
if not exist "backend\.env" (
    echo ⚠️  未找到环境变量文件，正在创建...
    copy backend\.env.example backend\.env >nul
    echo 📝 请编辑 backend\.env 文件，配置数据库和其他设置
)

echo.
echo ✅ 部署完成！
echo.
echo 🎯 启动应用:
echo    开发模式: npm run dev
echo    生产模式: npm start
echo.
echo 🌐 访问地址:
echo    前端: http://localhost:3000
echo    后端: http://localhost:3001
echo.
echo 📚 更多信息请查看 README.md
echo.
pause