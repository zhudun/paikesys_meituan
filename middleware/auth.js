const jwt = require('jsonwebtoken');
const { User } = require('../models');
const logger = require('../utils/logger');

// JWT认证中间件
const authMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        code: 401,
        message: '未提供认证令牌'
      });
    }

    // 验证JWT令牌
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 查找用户
    const user = await User.findByPk(decoded.id, {
      include: [{
        association: 'Roles',
        attributes: ['id', 'role_name', 'role_code', 'permissions']
      }]
    });

    if (!user) {
      return res.status(401).json({
        code: 401,
        message: '用户不存在'
      });
    }

    if (user.status !== 'active') {
      return res.status(401).json({
        code: 401,
        message: '用户已被禁用'
      });
    }

    // 更新最后登录时间
    user.last_login_at = new Date();
    await user.save();

    // 将用户信息添加到请求对象
    req.user = user;
    next();
  } catch (error) {
    logger.error('认证中间件错误:', error);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        code: 401,
        message: '无效的认证令牌'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        code: 401,
        message: '认证令牌已过期'
      });
    }
    
    res.status(500).json({
      code: 500,
      message: '服务器内部错误'
    });
  }
};

// 权限检查中间件
const checkPermission = (permission) => {
  return (req, res, next) => {
    try {
      const user = req.user;
      
      if (!user || !user.Roles) {
        return res.status(403).json({
          code: 403,
          message: '权限不足'
        });
      }

      // 检查是否有管理员权限
      const isAdmin = user.Roles.some(role => role.role_code === 'admin');
      if (isAdmin) {
        return next();
      }

      // 检查具体权限
      const hasPermission = user.Roles.some(role => {
        const permissions = role.permissions || [];
        return permissions.includes('*') || permissions.includes(permission);
      });

      if (!hasPermission) {
        return res.status(403).json({
          code: 403,
          message: `需要权限: ${permission}`
        });
      }

      next();
    } catch (error) {
      logger.error('权限检查错误:', error);
      res.status(500).json({
        code: 500,
        message: '服务器内部错误'
      });
    }
  };
};

// 角色检查中间件
const checkRole = (roles) => {
  return (req, res, next) => {
    try {
      const user = req.user;
      
      if (!user || !user.Roles) {
        return res.status(403).json({
          code: 403,
          message: '权限不足'
        });
      }

      const userRoles = user.Roles.map(role => role.role_code);
      const hasRole = roles.some(role => userRoles.includes(role));

      if (!hasRole) {
        return res.status(403).json({
          code: 403,
          message: `需要角色: ${roles.join(' 或 ')}`
        });
      }

      next();
    } catch (error) {
      logger.error('角色检查错误:', error);
      res.status(500).json({
        code: 500,
        message: '服务器内部错误'
      });
    }
  };
};

module.exports = {
  authMiddleware,
  checkPermission,
  checkRole
};
