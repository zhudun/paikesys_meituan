module.exports = (sequelize, DataTypes) => {
  const Schedule = sequelize.define('Schedule', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    semester_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: '学期ID'
    },
    class_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: '班级ID'
    },
    course_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: '课程ID'
    },
    teacher_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: '教师ID'
    },
    classroom_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: '教室ID'
    },
    time_slot_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: '时间段ID'
    },
    week_day: {
      type: DataTypes.TINYINT,
      allowNull: false,
      comment: '星期几(1-7)'
    },
    start_week: {
      type: DataTypes.TINYINT,
      defaultValue: 1,
      comment: '开始周次'
    },
    end_week: {
      type: DataTypes.TINYINT,
      comment: '结束周次'
    },
    schedule_type: {
      type: DataTypes.ENUM('regular', 'temporary', 'makeup'),
      defaultValue: 'regular',
      comment: '排课类型'
    },
    status: {
      type: DataTypes.ENUM('scheduled', 'cancelled', 'postponed'),
      defaultValue: 'scheduled',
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
    tableName: 'schedules',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['semester_id', 'class_id', 'week_day', 'time_slot_id']
      },
      {
        fields: ['semester_id', 'teacher_id', 'week_day', 'time_slot_id']
      },
      {
        fields: ['semester_id', 'classroom_id', 'week_day', 'time_slot_id']
      }
    ]
  });

  // 类方法
  Schedule.findConflicts = function(params) {
    const { semester_id, week_day, time_slot_id, teacher_id, classroom_id, class_id, exclude_id } = params;
    
    const whereConditions = {
      semester_id,
      week_day,
      time_slot_id,
      status: 'scheduled'
    };

    const orConditions = [];
    
    if (teacher_id) {
      orConditions.push({ teacher_id });
    }
    
    if (classroom_id) {
      orConditions.push({ classroom_id });
    }
    
    if (class_id) {
      orConditions.push({ class_id });
    }

    if (exclude_id) {
      whereConditions.id = { [sequelize.Sequelize.Op.ne]: exclude_id };
    }

    return this.findAll({
      where: {
        ...whereConditions,
        [sequelize.Sequelize.Op.or]: orConditions
      },
      include: [
        { model: sequelize.models.Teacher, as: 'Teacher' },
        { model: sequelize.models.Classroom, as: 'Classroom' },
        { model: sequelize.models.Class, as: 'Class' }
      ]
    });
  };

  return Schedule;
};
