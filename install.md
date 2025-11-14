# 本地环境安装指南

## 环境要求检查

### 1. Node.js 安装
```bash
# 检查是否已安装 Node.js
node --version
npm --version

# 如果没有安装，请访问 https://nodejs.org 下载安装
# 建议安装 LTS 版本（16.0+）
```

### 2. MySQL 安装
```bash
# Windows 下载地址：https://dev.mysql.com/downloads/mysql/
# 或使用 XAMPP、WAMP 等集成环境

# 检查 MySQL 是否运行
mysql --version

# 登录 MySQL
mysql -u root -p
```

### 3. Redis 安装（可选）
```bash
# Windows 下载地址：https://github.com/microsoftarchive/redis/releases
# 或使用 Docker
docker run -d -p 6379:6379 redis:alpine
```

## 项目初始化步骤

### 1. 后端设置
```bash
cd e:/githubProject/paikesys_meituan

# 安装后端依赖
npm install

# 创建环境配置文件
copy .env.example .env
```

### 2. 编辑 .env 配置文件
```env
# 服务器配置
NODE_ENV=development
PORT=3000
HOST=localhost

# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_NAME=schedule_system
DB_USER=root
DB_PASSWORD=your_mysql_password

# JWT配置
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=24h

# 微信配置（可选）
WECHAT_APP_ID=your-wechat-app-id
WECHAT_APP_SECRET=your-wechat-app-secret
```

### 3. 数据库初始化
```bash
# 登录 MySQL
mysql -u root -p

# 创建数据库并导入
source e:/githubProject/paikesys_meituan/database.sql

# 或者使用命令行
mysql -u root -p schedule_system < e:/githubProject/paikesys_meituan/database.sql
```

### 4. 启动后端服务
```bash
cd e:/githubProject/paikesys_meituan
npm run dev

# 或使用 nodemon（如果已安装）
nodemon app.js
```

### 5. 前端设置
```bash
# 新开一个终端窗口
cd e:/githubProject/paikesys_meituan/frontend

# 安装前端依赖
npm install

# 启动前端开发服务器
npm run dev
```

## 访问地址

启动成功后，您可以通过以下地址访问：

- **前端管理界面**: http://localhost:8080
- **后端API**: http://localhost:3000
- **API健康检查**: http://localhost:3000/health

## 默认登录账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 系统管理员 | admin | 123456 |
| 教务管理员 | educational | 123456 |
| 教师 | teacher | 123456 |
| 学生 | student | 123456 |

## 常见问题解决

### 1. 数据库连接失败
- 检查 MySQL 服务是否启动
- 确认 .env 文件中的数据库配置正确
- 检查用户名密码是否正确

### 2. 端口占用
```bash
# 查看端口占用
netstat -ano | findstr :3000
netstat -ano | findstr :8080

# 结束占用进程
taskkill /PID <进程ID> /F
```

### 3. 依赖安装失败
```bash
# 清理缓存
npm cache clean --force

# 删除 node_modules 重新安装
rmdir /s node_modules
npm install
```

### 4. 前端页面空白
- 检查后端API是否正常启动
- 查看浏览器控制台错误信息
- 确认代理配置正确
