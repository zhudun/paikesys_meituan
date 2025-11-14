# 部署指南

## 🚀 快速本地测试

### 方法1：一键启动脚本（Windows）
```bash
# 双击运行或在命令行执行
start.bat
```

### 方法2：手动启动
```bash
# 1. 启动 MySQL 服务
# 2. 初始化数据库
mysql -u root -p < init-database.sql

# 3. 启动后端
npm install
npm run dev

# 4. 启动前端（新终端）
cd frontend
npm install
npm run dev
```

访问地址：
- 前端：http://localhost:8080
- 后端：http://localhost:3000
- 默认账号：admin / 123456

## 🌐 GitHub 部署预览

### 方案1：GitHub Pages（仅前端）
```bash
# 1. Fork 项目到自己的 GitHub
# 2. 在项目 Settings > Pages 中启用
# 3. 选择 gh-pages 分支
# 4. 访问：https://your-username.github.io/paikesys_meituan/
```

### 方案2：GitHub + Railway（全栈部署）
1. **准备工作**
   - Fork 项目到 GitHub
   - 注册 Railway 账号

2. **部署后端**
   ```bash
   # 在 Railway 中创建新项目
   # 选择 GitHub 仓库
   # 自动部署，Railway 会读取 railway.json 配置
   ```

3. **部署前端**
   - 使用 Vercel 或 Netlify
   - 配置 API 代理到 Railway 后端地址

### 方案3：GitHub + Render（免费套餐）
1. **后端部署**
   - 在 Render 创建 Web Service
   - 连接 GitHub 仓库
   - 设置环境变量

2. **前端部署**
   - 在 Render 创建 Static Site
   - 配置构建命令和输出目录

## 🐳 Docker 部署

### 本地 Docker 环境
```bash
# 构建并启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

### 生产环境部署
```bash
# 使用生产配置
docker-compose -f docker-compose.prod.yml up -d

# 数据备份
docker-compose exec mysql mysqldump -u root -p schedule_system > backup.sql
```

## ☁️ 云平台部署

### 腾讯云
1. **云服务器 CVM**
   - 安装 Node.js 18+
   - 安装 MySQL 8.0
   - 使用 PM2 管理进程

2. **对象存储 COS**
   - 存储静态文件
   - 配置 CDN 加速

### 阿里云
1. **ECS 云服务器**
   - 部署应用代码
   - 配置安全组规则

2. **RDS 数据库**
   - 托管 MySQL 服务
   - 自动备份和监控

## 📱 小程序发布

### 1. 注册小程序
- 前往微信公众平台
- 注册小程序账号
- 完善企业信息

### 2. 配置服务器域名
```
request合法域名：
https://your-domain.com/api

uploadFile合法域名：
https://your-domain.com/api

downloadFile合法域名：
https://your-domain.com/api
```

### 3. 上传代码
- 使用微信开发者工具
- 上传代码包
- 提交审核

## 🔧 环境变量配置

### 后端环境变量
```env
NODE_ENV=production
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=schedule_system
DB_USER=root
DB_PASSWORD=your_password
JWT_SECRET=your-jwt-secret
REDIS_HOST=localhost
REDIS_PORT=6379
```

### 前端环境变量
```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_APP_TITLE=智能排课系统
```

## 📊 监控和日志

### PM2 监控
```bash
# 安装 PM2
npm install -g pm2

# 启动应用
pm2 start app.js --name schedule-system

# 监控面板
pm2 monit

# 查看日志
pm2 logs schedule-system
```

### 日志管理
```bash
# 日志文件位置
logs/
├── app.log        # 应用日志
├── error.log      # 错误日志
├── access.log     # 访问日志
└── nginx/         # Nginx 日志
```

## 🔒 安全配置

### 1. HTTPS 配置
```nginx
server {
    listen 443 ssl;
    server_name your-domain.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    location / {
        proxy_pass http://localhost:3000;
    }
}
```

### 2. 防火墙设置
```bash
# 开放必要端口
ufw allow 80
ufw allow 443
ufw allow 22
ufw enable
```

### 3. 数据库安全
```sql
-- 创建专用数据库用户
CREATE USER 'schedule_user'@'localhost' IDENTIFIED BY 'strong_password';
GRANT SELECT, INSERT, UPDATE, DELETE ON schedule_system.* TO 'schedule_user'@'localhost';
FLUSH PRIVILEGES;
```

## 🚀 性能优化

### 1. 数据库优化
```sql
-- 添加索引
CREATE INDEX idx_schedule_semester ON schedules(semester_id);
CREATE INDEX idx_user_type ON users(user_type);
CREATE INDEX idx_notification_status ON notifications(send_status);
```

### 2. 缓存策略
```javascript
// Redis 缓存示例
const cacheKey = `schedule:${classId}:${semesterId}`;
const cached = await redis.get(cacheKey);
if (cached) return JSON.parse(cached);
```

### 3. 前端优化
- 启用 Gzip 压缩
- 配置 CDN
- 代码分割和懒加载

## 📞 技术支持

如果在部署过程中遇到问题，可以：

1. 查看项目 Issues
2. 阅读技术文档
3. 联系开发团队
4. 参考社区教程

---

**注意**: 生产环境部署前请务必：
- 修改默认密码
- 配置 HTTPS
- 设置防火墙
- 备份数据
- 监控服务状态
