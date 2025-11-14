const express = require('express');
const { body } = require('express-validator');
const jwt = require('jsonwebtoken');
const { User, Role, UserRole } = require('../models');
const logger = require('../utils/logger');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// 登录
router.post('/login', [
  body('username').notEmpty().withMessage('用户名不能为空'),
  body('password').notEmpty().withMessage('密码不能为空')
], async (req, res) => {
  try {
    const { username, password } = req.body;

    // 查找用户
    const user = await User.findByUsername(username);
    
    if (!user) {
      return res.status(401).json({
        code: 401,
        message: '用户名或密码错误'
      });
    }

    // 验证密码
    const isValidPassword = await user.validatePassword(password);
    
    if (!isValidPassword) {
      return res.status(401).json({
        code: 401,
        message: '用户名或密码错误'
      });
    }

    // 检查用户状态
    if (user.status !== 'active') {
      return res.status(401).json({
        code: 401,
        message: '用户已被禁用'
      });
    }

    // 生成JWT令牌
    const token = jwt.sign(
      { 
        id: user.id, 
        username: user.username, 
        user_type: user.user_type 
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    // 更新最后登录时间
    user.last_login_at = new Date();
    await user.save();

    // 记录登录日志
    logger.info(`用户登录成功: ${username}`, {
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      code: 200,
      message: '登录成功',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          real_name: user.real_name,
          phone: user.phone,
          email: user.email,
          avatar: user.avatar,
          user_type: user.user_type,
          roles: user.Roles || []
        }
      }
    });
  } catch (error) {
    logger.error('登录失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误'
    });
  }
});

// 获取当前用户信息
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      include: [{
        association: 'Roles',
        attributes: ['id', 'role_name', 'role_code', 'permissions']
      }]
    });

    res.json({
      code: 200,
      message: '获取用户信息成功',
      data: {
        user: {
          id: user.id,
          username: user.username,
          real_name: user.real_name,
          phone: user.phone,
          email: user.email,
          avatar: user.avatar,
          user_type: user.user_type,
          status: user.status,
          last_login_at: user.last_login_at,
          roles: user.Roles || []
        }
      }
    });
  } catch (error) {
    logger.error('获取用户信息失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误'
    });
  }
});

// 修改密码
router.put('/password', [
  authMiddleware,
  body('old_password').notEmpty().withMessage('原密码不能为空'),
  body('new_password').isLength({ min: 6 }).withMessage('新密码至少6位'),
  body('confirm_password').custom((value, { req }) => {
    if (value !== req.body.new_password) {
      throw new Error('确认密码与新密码不匹配');
    }
    return true;
  })
], async (req, res) => {
  try {
    const { old_password, new_password } = req.body;
    const user = await User.findByPk(req.user.id);

    // 验证原密码
    const isValidPassword = await user.validatePassword(old_password);
    if (!isValidPassword) {
      return res.status(400).json({
        code: 400,
        message: '原密码错误'
      });
    }

    // 更新密码
    user.password = new_password;
    await user.save();

    logger.info(`用户修改密码: ${user.username}`);

    res.json({
      code: 200,
      message: '密码修改成功'
    });
  } catch (error) {
    logger.error('修改密码失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误'
    });
  }
});

// 刷新令牌
router.post('/refresh', authMiddleware, async (req, res) => {
  try {
    const user = req.user;

    // 生成新的JWT令牌
    const token = jwt.sign(
      { 
        id: user.id, 
        username: user.username, 
        user_type: user.user_type 
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    res.json({
      code: 200,
      message: '令牌刷新成功',
      data: { token }
    });
  } catch (error) {
    logger.error('刷新令牌失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误'
    });
  }
});

// 微信登录
router.post('/wechat-login', [
  body('code').notEmpty().withMessage('微信授权码不能为空'),
  body('user_type').isIn(['teacher', 'student', 'parent']).withMessage('用户类型不正确')
], async (req, res) => {
  try {
    const { code, user_type, user_info } = req.body;

    // 这里需要调用微信API获取openid
    // const wechatResponse = await getWechatUserInfo(code);
    // const openid = wechatResponse.openid;

    // 模拟数据
    const openid = 'mock_openid_' + Date.now();

    // 查找或创建用户
    let user = await User.findByWechatOpenId(openid);
    
    if (!user) {
      // 新用户需要绑定手机号等信息
      return res.json({
        code: 201,
        message: '需要绑定用户信息',
        data: { 
          openid,
          need_bind: true,
          user_type
        }
      });
    }

    // 检查用户状态
    if (user.status !== 'active') {
      return res.status(401).json({
        code: 401,
        message: '用户已被禁用'
      });
    }

    // 生成JWT令牌
    const token = jwt.sign(
      { 
        id: user.id, 
        username: user.username, 
        user_type: user.user_type 
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    // 更新最后登录时间
    user.last_login_at = new Date();
    await user.save();

    res.json({
      code: 200,
      message: '微信登录成功',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          real_name: user.real_name,
          phone: user.phone,
          email: user.email,
          avatar: user.avatar,
          user_type: user.user_type,
          roles: user.Roles || []
        }
      }
    });
  } catch (error) {
    logger.error('微信登录失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误'
    });
  }
});

module.exports = router;
