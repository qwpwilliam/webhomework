@chcp 65001 >nul
@REM 姓名：齐元铭 | 学号：24001010416 |
@REM 时间：2026-11-09 | 大模型：deepseek-flash
@REM 作用：一键启动爱奇艺视频平台后端服务（端口 8416）
@echo off
title 爱奇艺视频平台 - 后端服务 (8416)
echo ==============================================
echo   爱奇艺视频平台 - 启动后端服务
echo   端口：8416   接口前缀：/api/
echo ==============================================
echo.

cd /d "%~dp0backend"

if not exist "node_modules" (
  echo [提示] 未检测到 node_modules，正在安装依赖...
  call cnpm i express cors dotenv mysql2 --save
  if errorlevel 1 (
    echo [提示] cnpm 安装失败，改用 npm 安装...
    call npm i express cors dotenv mysql2 --save
  )
  echo.
)

if not exist ".env" (
  echo [警告] 未找到 backend\.env，请先按 backend\qi_database.md 的说明创建数据库配置文件。
  echo.
)

echo 正在启动 Node 服务，请勿关闭本窗口...
echo 浏览器访问： http://localhost:8416/
echo.
node app.js

echo.
echo [服务已退出] 按任意键关闭窗口。
pause >nul
