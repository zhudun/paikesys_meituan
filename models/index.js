const { Sequelize } = require('sequelize');
const config = require('../config/database');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

// 创建Sequelize实例
const sequelize = new Sequelize(
  process.env.DB_NAME || dbConfig.database,
  process.env.DB_USER || dbConfig.username,
  process.env.DB_PASSWORD || dbConfig.password,
  {
    host: process.env.DB_HOST || dbConfig.host,
    port: process.env.DB_PORT || dbConfig.port,
    dialect: dbConfig.dialect,
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    define: {
      timestamps: true,
      underscored: false,
      freezeTableName: true
    }
  }
);

// 导入模型
const User = require('./User')(sequelize, Sequelize.DataTypes);
const Role = require('./Role')(sequelize, Sequelize.DataTypes);
const UserRole = require('./UserRole')(sequelize, Sequelize.DataTypes);
const School = require('./School')(sequelize, Sequelize.DataTypes);
const Semester = require('./Semester')(sequelize, Sequelize.DataTypes);
const Grade = require('./Grade')(sequelize, Sequelize.DataTypes);
const Class = require('./Class')(sequelize, Sequelize.DataTypes);
const Teacher = require('./Teacher')(sequelize, Sequelize.DataTypes);
const Student = require('./Student')(sequelize, Sequelize.DataTypes);
const Subject = require('./Subject')(sequelize, Sequelize.DataTypes);
const Classroom = require('./Classroom')(sequelize, Sequelize.DataTypes);
const Course = require('./Course')(sequelize, Sequelize.DataTypes);
const TeacherCourse = require('./TeacherCourse')(sequelize, Sequelize.DataTypes);
const TimeSlot = require('./TimeSlot')(sequelize, Sequelize.DataTypes);
const Schedule = require('./Schedule')(sequelize, Sequelize.DataTypes);
const ScheduleChange = require('./ScheduleChange')(sequelize, Sequelize.DataTypes);
const NotificationTemplate = require('./NotificationTemplate')(sequelize, Sequelize.DataTypes);
const Notification = require('./Notification')(sequelize, Sequelize.DataTypes);
const SystemConfig = require('./SystemConfig')(sequelize, Sequelize.DataTypes);
const OperationLog = require('./OperationLog')(sequelize, Sequelize.DataTypes);

// 定义关联关系
const models = {
  User,
  Role,
  UserRole,
  School,
  Semester,
  Grade,
  Class,
  Teacher,
  Student,
  Subject,
  Classroom,
  Course,
  TeacherCourse,
  TimeSlot,
  Schedule,
  ScheduleChange,
  NotificationTemplate,
  Notification,
  SystemConfig,
  OperationLog
};

// 设置模型关联
Object.keys(models).forEach(modelName => {
  if (models[modelName].associate) {
    models[modelName].associate(models);
  }
});

// 用户和角色多对多关系
User.belongsToMany(Role, { through: UserRole, foreignKey: 'user_id' });
Role.belongsToMany(User, { through: UserRole, foreignKey: 'role_id' });

// 学校关联
School.hasMany(Semester, { foreignKey: 'school_id' });
School.hasMany(Grade, { foreignKey: 'school_id' });
School.hasMany(Class, { foreignKey: 'school_id' });
School.hasMany(Teacher, { foreignKey: 'school_id' });
School.hasMany(Student, { foreignKey: 'school_id' });
School.hasMany(Subject, { foreignKey: 'school_id' });
School.hasMany(Classroom, { foreignKey: 'school_id' });
School.hasMany(Course, { foreignKey: 'school_id' });
School.hasMany(TimeSlot, { foreignKey: 'school_id' });

// 学期关联
Semester.hasMany(TeacherCourse, { foreignKey: 'semester_id' });
Semester.hasMany(Schedule, { foreignKey: 'semester_id' });

// 年级班级关联
Grade.hasMany(Class, { foreignKey: 'grade_id' });
Grade.hasMany(Student, { foreignKey: 'grade_id' });
Grade.hasMany(Course, { foreignKey: 'grade_id' });

// 班级关联
Class.hasMany(Student, { foreignKey: 'class_id' });
Class.hasMany(Schedule, { foreignKey: 'class_id' });
Class.belongsTo(Grade, { foreignKey: 'grade_id' });
Class.belongsTo(School, { foreignKey: 'school_id' });
Class.belongsTo(User, { foreignKey: 'head_teacher_id', as: 'headTeacher' });

// 教师关联
Teacher.belongsTo(User, { foreignKey: 'user_id' });
Teacher.belongsTo(School, { foreignKey: 'school_id' });
Teacher.hasMany(TeacherCourse, { foreignKey: 'teacher_id' });
Teacher.hasMany(Schedule, { foreignKey: 'teacher_id' });

// 学生关联
Student.belongsTo(User, { foreignKey: 'user_id' });
Student.belongsTo(School, { foreignKey: 'school_id' });
Student.belongsTo(Grade, { foreignKey: 'grade_id' });
Student.belongsTo(Class, { foreignKey: 'class_id' });

// 科目关联
Subject.belongsTo(School, { foreignKey: 'school_id' });
Subject.hasMany(Course, { foreignKey: 'subject_id' });

// 教室关联
Classroom.belongsTo(School, { foreignKey: 'school_id' });
Classroom.hasMany(Schedule, { foreignKey: 'classroom_id' });

// 课程关联
Course.belongsTo(Subject, { foreignKey: 'subject_id' });
Course.belongsTo(Grade, { foreignKey: 'grade_id' });
Course.belongsTo(School, { foreignKey: 'school_id' });
Course.hasMany(TeacherCourse, { foreignKey: 'course_id' });
Course.hasMany(Schedule, { foreignKey: 'course_id' });

// 教师授课关联
TeacherCourse.belongsTo(Teacher, { foreignKey: 'teacher_id' });
TeacherCourse.belongsTo(Course, { foreignKey: 'course_id' });
TeacherCourse.belongsTo(Semester, { foreignKey: 'semester_id' });

// 时间段关联
TimeSlot.belongsTo(School, { foreignKey: 'school_id' });
TimeSlot.hasMany(Schedule, { foreignKey: 'time_slot_id' });

// 排课关联
Schedule.belongsTo(Semester, { foreignKey: 'semester_id' });
Schedule.belongsTo(Class, { foreignKey: 'class_id' });
Schedule.belongsTo(Course, { foreignKey: 'course_id' });
Schedule.belongsTo(Teacher, { foreignKey: 'teacher_id' });
Schedule.belongsTo(Classroom, { foreignKey: 'classroom_id' });
Schedule.belongsTo(TimeSlot, { foreignKey: 'time_slot_id' });

// 调课关联
ScheduleChange.belongsTo(Schedule, { foreignKey: 'original_schedule_id', as: 'originalSchedule' });
ScheduleChange.belongsTo(Teacher, { foreignKey: 'new_teacher_id', as: 'newTeacher' });
ScheduleChange.belongsTo(Classroom, { foreignKey: 'new_classroom_id', as: 'newClassroom' });
ScheduleChange.belongsTo(TimeSlot, { foreignKey: 'new_time_slot_id', as: 'newTimeSlot' });
ScheduleChange.belongsTo(User, { foreignKey: 'requested_by', as: 'requester' });
ScheduleChange.belongsTo(User, { foreignKey: 'approved_by', as: 'approver' });

// 通知关联
Notification.belongsTo(User, { foreignKey: 'recipient_id', as: 'recipient' });

// 操作日志关联
OperationLog.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = {
  sequelize,
  Sequelize,
  ...models
};
