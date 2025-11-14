const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

const { sequelize } = require('./models');
const logger = require('./utils/logger');
const errorHandler = require('./middleware/errorHandler');
const authMiddleware = require('./middleware/auth');

// 导入路由
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const schoolRoutes = require('./routes/schools');
const gradeRoutes = require('./routes/grades');
const classRoutes = require('./routes/classes');
const teacherRoutes = require('./routes/teachers');
const studentRoutes = require('./routes/students');
const subjectRoutes = require('./routes/subjects');
const classroomRoutes = require('./routes/classrooms');
const courseRoutes = require('./routes/courses');
const scheduleRoutes = require('./routes/schedules');
const notificationRoutes = require('./routes/notifications');
const systemRoutes = require('./routes/system');

const app = express();

// 安全中间件
app.use(helmet());
app.use(compression());
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://your-domain.com'] 
    : ['http://localhost:8080', 'http://localhost:3001'],
  credentials: true
}));

// 限流中间件
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 1000, // 限制每个IP每15分钟最多1000个请求
  message: {
    code: 429,
    message: '请求过于频繁，请稍后再试'
  }
});
app.use(limiter);

// 解析中间件
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 静态文件服务
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 日志中间件
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });
  next();
});

// API路由
app.use('/api/auth', authRoutes);
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/schools', authMiddleware, schoolRoutes);
app.use('/api/grades', authMiddleware, gradeRoutes);
app.use('/api/classes', authMiddleware, classRoutes);
app.use('/api/teachers', authMiddleware, teacherRoutes);
app.use('/api/students', authMiddleware, studentRoutes);
app.use('/api/subjects', authMiddleware, subjectRoutes);
app.use('/api/classrooms', authMiddleware, classroomRoutes);
app.use('/api/courses', authMiddleware, courseRoutes);
app.use('/api/schedules', authMiddleware, scheduleRoutes);
app.use('/api/notifications', authMiddleware, notificationRoutes);
app.use('/api/system', authMiddleware, systemRoutes);

// 健康检查
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// 404处理
app.use('*', (req, res) => {
  res.status(404).json({
    code: 404,
    message: '接口不存在'
  });
});

// 错误处理中间件
app.use(errorHandler);

// 数据库连接
async function initDatabase() {
  try {
    await sequelize.authenticate();
    logger.info('数据库连接成功');
    
    if (process.env.NODE_ENV === 'development') {
      await sequelize.sync({ alter: true });
      logger.info('数据库同步完成');
    }
  } catch (error) {
    logger.error('数据库连接失败:', error);
    process.exit(1);
  }
}

// 启动服务器
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || 'localhost';

async function startServer() {
  await initDatabase();
  
  app.listen(PORT, HOST, () => {
    logger.info(`服务器运行在 http://${HOST}:${PORT}`);
    logger.info(`环境: ${process.env.NODE_ENV}`);
  });
}

// 优雅关闭
process.on('SIGTERM', async () => {
  logger.info('收到SIGTERM信号，正在关闭服务器...');
  await sequelize.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('收到SIGINT信号，正在关闭服务器...');
  await sequelize.close();
  process.exit(0);
});

// 未捕获的异常处理
process.on('uncaughtException', (error) => {
  logger.error('未捕获的异常:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('未处理的Promise拒绝:', reason);
  process.exit(1);
});

startServer().catch(error => {
  logger.error('服务器启动失败:', error);
  process.exit(1);
});

module.exports = app;
