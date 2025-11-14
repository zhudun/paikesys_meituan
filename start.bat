@echo off
echo ========================================
echo      智能排课系统 - 快速启动脚本
echo ========================================
echo.

echo 检查 Node.js 环境...
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] 未检测到 Node.js，请先安装 Node.js
    echo 下载地址: https://nodejs.org
    pause
    exit /b 1
)
echo [OK] Node.js 已安装

echo.
echo 检查 MySQL 连接...
mysql -u root -p -e "SELECT 1;" >nul 2>&1
if errorlevel 1 (
    echo [WARNING] MySQL 连接失败，请确保 MySQL 服务已启动
    echo 可以使用 XAMPP 或单独安装 MySQL
    pause
) else (
    echo [OK] MySQL 连接正常
)

echo.
echo 初始化项目依赖...
if not exist "node_modules" (
    echo 安装后端依赖...
    npm install
    if errorlevel 1 (
        echo [ERROR] 后端依赖安装失败
        pause
        exit /b 1
    )
)

cd frontend >nul 2>&1
if not exist "node_modules" (
    echo 安装前端依赖...
    npm install
    if errorlevel 1 (
        echo [ERROR] 前端依赖安装失败
        cd ..
        pause
        exit /b 1
    )
)
cd ..

echo.
echo 检查环境配置...
if not exist ".env" (
    echo 复制环境配置文件...
    copy .env.example .env >nul
    echo [INFO] 请编辑 .env 文件配置数据库信息
)

echo.
echo 启动服务...
echo [1/3] 启动后端服务...
start "后端服务" cmd /k "npm run dev"

echo [2/3] 等待后端启动...
timeout /t 3 /nobreak >nul

echo [3/3] 启动前端服务...
cd frontend
start "前端服务" cmd /k "npm run dev"
cd ..

echo.
echo ========================================
echo           服务启动完成
echo ========================================
echo 前端地址: http://localhost:8080
echo 后端地址: http://localhost:3000
echo.
echo 默认账号:
echo 管理员: admin / 123456
echo 教务:   educational / 123456
echo 教师:   teacher / 123456
echo 学生:   student / 123456
echo.
echo 按任意键退出...
pause >nul
