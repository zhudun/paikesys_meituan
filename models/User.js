const bcrypt = require('bcryptjs');

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    username: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      comment: '用户名'
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
      comment: '密码(加密)'
    },
    real_name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      comment: '真实姓名'
    },
    phone: {
      type: DataTypes.STRING(20),
      comment: '手机号'
    },
    email: {
      type: DataTypes.STRING(100),
      comment: '邮箱'
    },
    avatar: {
      type: DataTypes.STRING(255),
      comment: '头像URL'
    },
    user_type: {
      type: DataTypes.ENUM('admin', 'educational', 'teacher', 'student', 'parent'),
      allowNull: false,
      comment: '用户类型'
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive', 'locked'),
      defaultValue: 'active',
      comment: '状态'
    },
    wechat_openid: {
      type: DataTypes.STRING(100),
      comment: '微信OpenID'
    },
    last_login_at: {
      type: DataTypes.DATE,
      comment: '最后登录时间'
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'users',
    timestamps: true,
    underscored: true,
    hooks: {
      beforeCreate: async (user) => {
        if (user.password) {
          user.password = await bcrypt.hash(user.password, 10);
        }
      },
      beforeUpdate: async (user) => {
        if (user.changed('password')) {
          user.password = await bcrypt.hash(user.password, 10);
        }
      }
    }
  });

  // 实例方法
  User.prototype.validatePassword = async function(password) {
    return await bcrypt.compare(password, this.password);
  };

  User.prototype.toJSON = function() {
    const values = Object.assign({}, this.get());
    delete values.password;
    return values;
  };

  // 类方法
  User.findByUsername = function(username) {
    return this.findOne({
      where: { username },
      include: [{
        association: 'Roles',
        attributes: ['id', 'role_name', 'role_code', 'permissions']
      }]
    });
  };

  User.findByPhone = function(phone) {
    return this.findOne({
      where: { phone },
      include: [{
        association: 'Roles',
        attributes: ['id', 'role_name', 'role_code', 'permissions']
      }]
    });
  };

  User.findByWechatOpenId = function(openid) {
    return this.findOne({
      where: { wechat_openid: openid },
      include: [{
        association: 'Roles',
        attributes: ['id', 'role_name', 'role_code', 'permissions']
      }]
    });
  };

  return User;
};
