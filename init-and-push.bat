@echo off
echo 正在初始化Git仓库并推送到GitHub...
echo.

REM 删除现有的.git文件夹
rmdir /s /q .git 2>nul

REM 1. 创建README.md
echo # GitDemo > README.md

REM 2. 初始化Git
git init

REM 3. 添加README.md
git add README.md

REM 4. 提交
git commit -m "first commit"

REM 5. 重命名分支
git branch -M master

REM 6. 添加远程仓库
git remote add origin https://github.com/AttackCityLion/GitDemo.git

REM 7. 推送
git push -u origin master

echo.
echo 完成！