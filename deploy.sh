#!/bin/bash

# Fitness Tracker 部署脚本
# 适用于 Linux/macOS 系统

echo "🚀 开始部署 Fitness Tracker..."

# 检查 Node.js 版本
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2)
REQUIRED_VERSION="16.0.0"

if [ "$(printf '%s\n' "$REQUIRED_VERSION" "$NODE_VERSION" | sort -V | head -n1)" = "$REQUIRED_VERSION" ]; then 
    echo "✅ Node.js 版本满足要求: $NODE_VERSION"
else
    echo "❌ Node.js 版本过低，需要 >= $REQUIRED_VERSION，当前版本: $NODE_VERSION"
    exit 1
fi

# 安装根目录依赖
echo "📦 安装根目录依赖..."
npm install

# 安装后端依赖
echo "🔧 安装后端依赖..."
cd backend
npm install
cd ..

# 安装前端依赖
echo "🎨 安装前端依赖..."
cd frontend
npm install
cd ..

# 构建前端
echo "🏗️  构建前端应用..."
cd frontend
npm run build
cd ..

# 检查环境变量文件
if [ ! -f "backend/.env" ]; then
    echo "⚠️  未找到环境变量文件，正在创建..."
    cp backend/.env.example backend/.env
    echo "📝 请编辑 backend/.env 文件，配置数据库和其他设置"
fi

echo "✅ 部署完成！"
echo ""
echo "🎯 启动应用:"
echo "   开发模式: npm run dev"
echo "   生产模式: npm start"
echo ""
echo "🌐 访问地址:"
echo "   前端: http://localhost:3000"
echo "   后端: http://localhost:3001"
echo ""
echo "📚 更多信息请查看 README.md"