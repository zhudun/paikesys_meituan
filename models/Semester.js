module.exports = (sequelize, DataTypes) => {
  const Semester = sequelize.define('Semester', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    semester_name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      comment: '学期名称'
    },
    school_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: '学校ID'
    },
    start_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      comment: '开始日期'
    },
    end_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      comment: '结束日期'
    },
    current_week: {
      type: DataTypes.TINYINT,
      defaultValue: 1,
      comment: '当前周次'
    },
    total_weeks: {
      type: DataTypes.TINYINT,
      allowNull: false,
      comment: '总周数'
    },
    status: {
      type: DataTypes.ENUM('planning', 'active', 'finished'),
      defaultValue: 'planning',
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
    tableName: 'semesters',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['school_id', 'status']
      }
    ]
  });

  return Semester;
};
