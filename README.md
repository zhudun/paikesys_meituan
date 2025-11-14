# 智能排课系统

一个基于Node.js + Vue.js + 微信小程序的智能排课系统，支持自动排课、冲突检测、通知推送等功能。

## 项目特性

- 🔧 **智能排课**：基于遗传算法的自动排课系统
- 📊 **可视化管理**：直观的课表展示和数据统计
- 📱 **移动端支持**：微信小程序端支持
- 🔔 **通知推送**：支持微信公众号和小程序消息推送
- 🛡️ **权限管理**：基于角色的权限控制系统
- 🎯 **冲突检测**：实时检测排课冲突

## 技术栈

### 后端
- **框架**: Node.js + Express.js
- **数据库**: MySQL 8.0+
- **缓存**: Redis 6.0+
- **ORM**: Sequelize
- **认证**: JWT
- **算法**: 遗传算法（自动排课）

### 前端
- **框架**: Vue.js 3 + Vite
- **UI库**: Element Plus
- **状态管理**: Pinia
- **路由**: Vue Router
- **HTTP客户端**: Axios
- **图表**: ECharts

### 移动端
- **平台**: 微信小程序
- **开发框架**: 原生小程序开发

## 项目结构

```
paikesys_meituan/
├── backend/                 # 后端代码
│   ├── app.js              # 应用入口
│   ├── config/             # 配置文件
│   ├── middleware/         # 中间件
│   ├── models/             # 数据模型
│   ├── routes/             # 路由
│   ├── services/           # 业务服务
│   ├── utils/              # 工具函数
│   └── package.json        # 后端依赖
├── frontend/               # 前端代码
│   ├── src/
│   │   ├── api/            # API接口
│   │   ├── components/     # 组件
│   │   ├── router/         # 路由配置
│   │   ├── stores/         # 状态管理
│   │   ├── utils/          # 工具函数
│   │   ├── views/          # 页面组件
│   │   └── main.js         # 前端入口
│   ├── package.json        # 前端依赖
│   └── vite.config.js      # 构建配置
├── miniprogram/            # 微信小程序
│   ├── app.js             # 小程序入口
│   ├── pages/             # 页面文件
│   ├── utils/             # 工具函数
│   └── app.json           # 小程序配置
├── database.sql           # 数据库脚本
├── 需求文档.md             # 需求文档
└── README.md              # 项目说明
```

## 快速开始

### 环境要求

- Node.js 16.0+
- MySQL 8.0+
- Redis 6.0+
- 微信开发者工具（小程序开发）

### 安装步骤

1. **克隆项目**
```bash
git clone https://github.com/your-repo/paikesys_meituan.git
cd paikesys_meituan
```

2. **数据库初始化**
```bash
# 创建数据库并导入数据
mysql -u root -p < database.sql
```

3. **后端配置**
```bash
cd backend
npm install

# 配置环境变量
cp .env.example .env
# 编辑 .env 文件，配置数据库等信息

# 启动后端服务
npm run dev
```

4. **前端配置**
```bash
cd frontend
npm install

# 启动前端服务
npm run dev
```

5. **小程序配置**
```bash
# 使用微信开发者工具打开 miniprogram 目录
# 配置 app.js 中的 baseUrl 为后端地址
```

### 默认账号

- **管理员**: admin / 123456
- **教务管理员**: educational / 123456
- **教师**: teacher / 123456
- **学生**: student / 123456

## 功能模块

### 1. 用户管理
- 多角色用户管理（管理员、教务、教师、学生、家长）
- 权限控制和角色分配
- 用户信息维护

### 2. 基础数据管理
- 学校信息管理
- 年级班级管理
- 教师学生管理
- 科目课程管理
- 教室资源管理

### 3. 排课管理
- 智能自动排课（遗传算法）
- 手动排课调整
- 冲突检测和提示
- 课表生成和发布

### 4. 课表查看
- 班级课表查看
- 教师课表查看
- 学生个人课表
- 课表导出打印

### 5. 通知系统
- 课表发布通知
- 调课变更通知
- 微信模板消息推送
- 短信通知支持

### 6. 系统管理
- 学期管理
- 时间段配置
- 系统参数设置
- 操作日志记录

## 排课算法

系统采用**遗传算法**实现智能排课：

1. **编码方案**: 每个个体代表一个完整的排课方案
2. **适应度函数**: 综合考虑冲突数量、教师工作量、教室利用率等
3. **选择策略**: 轮盘赌选择，保留精英个体
4. **交叉操作**: 单点交叉，交换部分排课片段
5. **变异操作**: 随机调整时间或教室安排

## API文档

### 认证接口
- POST `/api/auth/login` - 用户登录
- GET `/api/auth/me` - 获取用户信息
- PUT `/api/auth/password` - 修改密码

### 排课接口
- GET `/api/schedules` - 获取排课列表
- POST `/api/schedules/auto` - 自动排课
- POST `/api/schedules` - 手动添加排课
- GET `/api/schedules/class/:id` - 获取班级课表

### 通知接口
- POST `/api/notifications/send` - 发送通知
- GET `/api/notifications/user/:id` - 获取用户通知
- PUT `/api/notifications/:id/read` - 标记已读

## 部署指南

### 1. 服务器环境
- Linux CentOS 7+
- Node.js 16.0+
- MySQL 8.0+
- Redis 6.0+
- Nginx

### 2. 部署步骤
```bash
# 1. 克隆代码
git clone https://github.com/your-repo/paikesys_meituan.git

# 2. 安装依赖
cd paikesys_meituan/backend
npm install --production

# 3. 配置环境变量
cp .env.example .env
# 编辑生产环境配置

# 4. 构建前端
cd ../frontend
npm install
npm run build

# 5. 配置Nginx
# 将前端构建文件部署到Nginx

# 6. 启动服务
pm2 start app.js
```

### 3. 微信小程序发布
1. 在微信公众平台注册小程序
2. 配置服务器域名
3. 上传代码并提交审核
4. 发布上线

## 开发指南

### 代码规范
- 使用ESLint进行代码检查
- 遵循Vue.js官方风格指南
- 使用Prettier进行代码格式化

### 提交规范
```
feat: 新功能
fix: 修复问题
docs: 文档更新
style: 代码格式调整
refactor: 代码重构
test: 测试相关
chore: 构建工具或辅助工具的变动
```

## 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 联系方式

- 项目维护者：[Your Name]
- 邮箱：[your.email@example.com]
- 项目地址：https://github.com/your-repo/paikesys_meituan

## 更新日志

### v1.0.0 (2025-11-14)
- ✨ 初始版本发布
- 🎯 完成核心排课功能
- 📱 实现微信小程序端
- 🔔 集成通知推送功能
