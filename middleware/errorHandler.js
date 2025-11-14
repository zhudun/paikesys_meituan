const logger = require('../utils/logger');
const { ValidationError } = require('sequelize');

// 错误处理中间件
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // 记录错误日志
  logger.error('错误详情:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  // Sequelize验证错误
  if (err instanceof ValidationError) {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = {
      code: 400,
      message: '数据验证失败',
      details: message
    };
  }

  // JWT错误
  if (err.name === 'JsonWebTokenError') {
    error = {
      code: 401,
      message: '无效的认证令牌'
    };
  }

  if (err.name === 'TokenExpiredError') {
    error = {
      code: 401,
      message: '认证令牌已过期'
    };
  }

  // 重复键错误
  if (err.code === 'ER_DUP_ENTRY') {
    error = {
      code: 400,
      message: '数据已存在，请检查重复项'
    };
  }

  // 外键约束错误
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    error = {
      code: 400,
      message: '关联数据不存在'
    };
  }

  // 默认错误
  if (!error.code) {
    error = {
      code: 500,
      message: process.env.NODE_ENV === 'production' 
        ? '服务器内部错误' 
        : error.message || '服务器内部错误'
    };
  }

  // 开发环境返回详细错误信息
  if (process.env.NODE_ENV === 'development') {
    error.stack = err.stack;
  }

  res.status(error.code).json(error);
};

module.exports = errorHandler;
