#!/bin/bash

# GitHub Pages 部署脚本
# 将前端构建文件部署到 GitHub Pages

echo "开始部署前端到 GitHub Pages..."

# 进入前端目录
cd frontend

# 安装依赖
npm install

# 修改 Vite 配置以适配 GitHub Pages
sed -i "s|base: '/',|base: '/paikesys_meituan/',|" vite.config.js

# 构建生产版本
npm run build

# 创建 gh-pages 分支
git checkout --orphan gh-pages

# 清理分支
git rm -rf .

# 复制构建文件
cp -r dist/* .

# 创建 .nojekyll 文件
touch .nojekyll

# 创建 index.html
cat > index.html << EOF
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>智能排课系统演示</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="refresh" content="0; url=/paikesys_meituan/">
</head>
<body>
    <div style="text-align: center; margin-top: 100px;">
        <h1>智能排课系统演示</h1>
        <p>页面跳转中...</p>
    </div>
</body>
</html>
EOF

# 提交更改
git add .
git commit -m "Deploy frontend to GitHub Pages"

# 推送到远程
git push origin gh-pages

# 返回主分支
git checkout main

echo "部署完成！"
echo "访问地址：https://your-username.github.io/paikesys_meituan/"
