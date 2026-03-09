@echo off
echo ========================================
echo Facebook Ads API自动化服务
echo ========================================
echo.

REM 检查Node.js是否安装
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo ❌ 错误: 未找到Node.js
    echo 请先安装Node.js 16.0.0或更高版本
    echo 下载地址: https://nodejs.org/
    pause
    exit /b 1
)

REM 检查Node.js版本
for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo ✅ Node.js版本: %NODE_VERSION%

REM 检查npm是否安装
where npm >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo ❌ 错误: 未找到npm
    pause
    exit /b 1
)

REM 检查依赖是否安装
if not exist "node_modules" (
    echo ⚠️  依赖未安装，正在安装...
    call npm install
    if %ERRORLEVEL% neq 0 (
        echo ❌ 依赖安装失败
        pause
        exit /b 1
    )
    echo ✅ 依赖安装完成
)

REM 检查.env文件
if not exist ".env" (
    echo ⚠️  未找到.env文件
    echo 正在从.env.example创建...
    copy .env.example .env >nul 2>nul
    if %ERRORLEVEL% neq 0 (
        echo ❌ 创建.env文件失败
        echo 请手动复制.env.example为.env并配置
        pause
        exit /b 1
    )
    echo ✅ .env文件已创建
    echo 请编辑.env文件配置Facebook App ID和App Secret
    pause
)

REM 检查必要目录
if not exist "logs" mkdir logs
if not exist "data" mkdir data
if not exist "public" mkdir public

echo.
echo ========================================
echo 启动服务器...
echo ========================================
echo.

REM 启动服务器
node src/server.js

if %ERRORLEVEL% neq 0 (
    echo.
    echo ❌ 服务器启动失败
    echo 可能的原因:
    echo 1. 端口被占用
    echo 2. .env配置错误
    echo 3. 依赖问题
    echo.
    echo 请检查logs/app.log获取详细错误信息
    pause
    exit /b 1
)