module.exports = (sequelize, DataTypes) => {
  const School = sequelize.define('School', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    school_name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: '学校名称'
    },
    school_code: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      comment: '学校代码'
    },
    address: {
      type: DataTypes.STRING(255),
      comment: '地址'
    },
    phone: {
      type: DataTypes.STRING(20),
      comment: '联系电话'
    },
    principal: {
      type: DataTypes.STRING(50),
      comment: '校长'
    },
    description: {
      type: DataTypes.TEXT,
      comment: '学校简介'
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      defaultValue: 'active',
      comment: '状态'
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
    tableName: 'schools',
    timestamps: true,
    underscored: true
  });

  return School;
};
