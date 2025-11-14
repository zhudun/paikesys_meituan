const express = require('express');
const { body, query } = require('express-validator');
const { User, Role, UserRole, Teacher, Student } = require('../models');
const logger = require('../utils/logger');
const { checkPermission } = require('../middleware/auth');

const router = express.Router();

// 获取用户列表
router.get('/', [
  checkPermission('user:view'),
  query('page').optional().isInt({ min: 1 }).withMessage('页码必须是正整数'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('每页数量必须在1-100之间'),
  query('user_type').optional().isIn(['admin', 'educational', 'teacher', 'student', 'parent']).withMessage('用户类型不正确'),
  query('status').optional().isIn(['active', 'inactive', 'locked']).withMessage('状态不正确'),
  query('keyword').optional().isLength({ max: 50 }).withMessage('搜索关键词长度不能超过50')
], async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      user_type,
      status,
      keyword
    } = req.query;

    const where = {};
    if (user_type) where.user_type = user_type;
    if (status) where.status = status;
    
    if (keyword) {
      const { Sequelize } = require('sequelize');
      where[Sequelize.Op.or] = [
        { real_name: { [Sequelize.Op.like]: `%${keyword}%` } },
        { username: { [Sequelize.Op.like]: `%${keyword}%` } },
        { phone: { [Sequelize.Op.like]: `%${keyword}%` } }
      ];
    }

    const { count, rows } = await User.findAndCountAll({
      where,
      include: [{
        association: 'Roles',
        attributes: ['id', 'role_name', 'role_code'],
        through: { attributes: [] }
      }],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
      order: [['created_at', 'DESC']]
    });

    res.json({
      code: 200,
      message: '获取用户列表成功',
      data: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        users: rows
      }
    });
  } catch (error) {
    logger.error('获取用户列表失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误'
    });
  }
});

// 获取用户详情
router.get('/:id', [
  checkPermission('user:view')
], async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id, {
      include: [
        {
          association: 'Roles',
          attributes: ['id', 'role_name', 'role_code', 'permissions'],
          through: { attributes: [] }
        }
      ]
    });

    if (!user) {
      return res.status(404).json({
        code: 404,
        message: '用户不存在'
      });
    }

    // 根据用户类型获取额外信息
    let extraInfo = {};
    if (user.user_type === 'teacher') {
      const teacher = await Teacher.findOne({
        where: { user_id: id },
        include: [{
          model: require('../models').School,
          as: 'School',
          attributes: ['id', 'school_name']
        }]
      });
      extraInfo.teacher_info = teacher;
    } else if (user.user_type === 'student') {
      const student = await Student.findOne({
        where: { user_id: id },
        include: [
          {
            model: require('../models').School,
            as: 'School',
            attributes: ['id', 'school_name']
          },
          {
            model: require('../models').Grade,
            as: 'Grade',
            attributes: ['id', 'grade_name']
          },
          {
            model: require('../models').Class,
            as: 'Class',
            attributes: ['id', 'class_name']
          }
        ]
      });
      extraInfo.student_info = student;
    }

    res.json({
      code: 200,
      message: '获取用户详情成功',
      data: {
        user,
        ...extraInfo
      }
    });
  } catch (error) {
    logger.error('获取用户详情失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误'
    });
  }
});

// 创建用户
router.post('/', [
  checkPermission('user:create'),
  body('username').isLength({ min: 3, max: 50 }).withMessage('用户名长度必须在3-50之间'),
  body('password').isLength({ min: 6 }).withMessage('密码至少6位'),
  body('real_name').notEmpty().withMessage('真实姓名不能为空'),
  body('user_type').isIn(['admin', 'educational', 'teacher', 'student', 'parent']).withMessage('用户类型不正确'),
  body('phone').optional().isMobilePhone('zh-CN').withMessage('手机号格式不正确'),
  body('email').optional().isEmail().withMessage('邮箱格式不正确'),
  body('role_ids').optional().isArray().withMessage('角色ID列表必须是数组')
], async (req, res) => {
  try {
    const {
      username,
      password,
      real_name,
      user_type,
      phone,
      email,
      role_ids
    } = req.body;

    // 检查用户名是否已存在
    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      return res.status(400).json({
        code: 400,
        message: '用户名已存在'
      });
    }

    // 检查手机号是否已存在
    if (phone) {
      const existingPhone = await User.findOne({ where: { phone } });
      if (existingPhone) {
        return res.status(400).json({
          code: 400,
          message: '手机号已存在'
        });
      }
    }

    // 创建用户
    const user = await User.create({
      username,
      password,
      real_name,
      user_type,
      phone,
      email
    });

    // 分配角色
    if (role_ids && role_ids.length > 0) {
      const roleAssignments = role_ids.map(role_id => ({
        user_id: user.id,
        role_id
      }));
      await UserRole.bulkCreate(roleAssignments);
    }

    // 重新查询用户信息（包含角色）
    const createdUser = await User.findByPk(user.id, {
      include: [{
        association: 'Roles',
        attributes: ['id', 'role_name', 'role_code'],
        through: { attributes: [] }
      }]
    });

    res.status(201).json({
      code: 201,
      message: '创建用户成功',
      data: createdUser
    });
  } catch (error) {
    logger.error('创建用户失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误'
    });
  }
});

// 更新用户
router.put('/:id', [
  checkPermission('user:edit'),
  body('real_name').optional().notEmpty().withMessage('真实姓名不能为空'),
  body('phone').optional().isMobilePhone('zh-CN').withMessage('手机号格式不正确'),
  body('email').optional().isEmail().withMessage('邮箱格式不正确'),
  body('status').optional().isIn(['active', 'inactive', 'locked']).withMessage('状态不正确')
], async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        code: 404,
        message: '用户不存在'
      });
    }

    // 检查手机号是否已被其他用户使用
    if (updateData.phone && updateData.phone !== user.phone) {
      const existingPhone = await User.findOne({
        where: { phone: updateData.phone, id: { [require('sequelize').Op.ne]: id } }
      });
      if (existingPhone) {
        return res.status(400).json({
          code: 400,
          message: '手机号已被其他用户使用'
        });
      }
    }

    // 更新用户信息
    await user.update(updateData);

    // 更新角色
    if (updateData.role_ids) {
      await UserRole.destroy({ where: { user_id: id } });
      
      if (updateData.role_ids.length > 0) {
        const roleAssignments = updateData.role_ids.map(role_id => ({
          user_id: id,
          role_id
        }));
        await UserRole.bulkCreate(roleAssignments);
      }
    }

    // 重新查询用户信息
    const updatedUser = await User.findByPk(id, {
      include: [{
        association: 'Roles',
        attributes: ['id', 'role_name', 'role_code'],
        through: { attributes: [] }
      }]
    });

    res.json({
      code: 200,
      message: '更新用户成功',
      data: updatedUser
    });
  } catch (error) {
    logger.error('更新用户失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误'
    });
  }
});

// 删除用户
router.delete('/:id', [
  checkPermission('user:delete')
], async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        code: 404,
        message: '用户不存在'
      });
    }

    // 检查是否可以删除（有关联数据时不能删除）
    if (user.user_type === 'teacher') {
      const teacher = await Teacher.findOne({ where: { user_id: id } });
      if (teacher) {
        return res.status(400).json({
          code: 400,
          message: '该用户有关联的教师信息，无法删除'
        });
      }
    }

    if (user.user_type === 'student') {
      const student = await Student.findOne({ where: { user_id: id } });
      if (student) {
        return res.status(400).json({
          code: 400,
          message: '该用户有关联的学生信息，无法删除'
        });
      }
    }

    // 删除用户角色关联
    await UserRole.destroy({ where: { user_id: id } });
    
    // 删除用户
    await user.destroy();

    res.json({
      code: 200,
      message: '删除用户成功'
    });
  } catch (error) {
    logger.error('删除用户失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误'
    });
  }
});

// 重置密码
router.put('/:id/reset-password', [
  checkPermission('user:edit'),
  body('new_password').isLength({ min: 6 }).withMessage('新密码至少6位')
], async (req, res) => {
  try {
    const { id } = req.params;
    const { new_password } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        code: 404,
        message: '用户不存在'
      });
    }

    // 重置密码
    user.password = new_password;
    await user.save();

    logger.info(`管理员重置用户密码: ${user.username}`);

    res.json({
      code: 200,
      message: '重置密码成功'
    });
  } catch (error) {
    logger.error('重置密码失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误'
    });
  }
});

// 启用/禁用用户
router.put('/:id/status', [
  checkPermission('user:edit'),
  body('status').isIn(['active', 'inactive', 'locked']).withMessage('状态不正确')
], async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        code: 404,
        message: '用户不存在'
      });
    }

    await user.update({ status });

    logger.info(`管理员修改用户状态: ${user.username} -> ${status}`);

    res.json({
      code: 200,
      message: '修改用户状态成功',
      data: { id, status }
    });
  } catch (error) {
    logger.error('修改用户状态失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误'
    });
  }
});

// 获取角色列表
router.get('/roles/list', [
  checkPermission('user:view')
], async (req, res) => {
  try {
    const roles = await Role.findAll({
      attributes: ['id', 'role_name', 'role_code', 'description', 'permissions'],
      order: [['id', 'ASC']]
    });

    res.json({
      code: 200,
      message: '获取角色列表成功',
      data: roles
    });
  } catch (error) {
    logger.error('获取角色列表失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误'
    });
  }
});

module.exports = router;
