const express = require('express');
const { body, query } = require('express-validator');
const { Schedule, Class, Course, Teacher, Classroom, TimeSlot, Semester } = require('../models');
const schedulingService = require('../services/schedulingService');
const logger = require('../utils/logger');
const { checkPermission } = require('../middleware/auth');

const router = express.Router();

// 获取排课列表
router.get('/', [
  query('semester_id').optional().isInt().withMessage('学期ID必须是整数'),
  query('class_id').optional().isInt().withMessage('班级ID必须是整数'),
  query('teacher_id').optional().isInt().withMessage('教师ID必须是整数'),
  query('week_day').optional().isInt({ min: 1, max: 7 }).withMessage('星期几必须在1-7之间')
], async (req, res) => {
  try {
    const { semester_id, class_id, teacher_id, week_day, page = 1, limit = 20 } = req.query;
    
    const where = {};
    if (semester_id) where.semester_id = semester_id;
    if (class_id) where.class_id = class_id;
    if (teacher_id) where.teacher_id = teacher_id;
    if (week_day) where.week_day = week_day;

    const { count, rows } = await Schedule.findAndCountAll({
      where,
      include: [
        {
          model: Class,
          as: 'Class',
          include: [{
            model: Course,
            as: 'Courses'
          }]
        },
        {
          model: Course,
          as: 'Course',
          include: [{
            association: 'Subject'
          }]
        },
        {
          model: Teacher,
          as: 'Teacher',
          include: [{
            model: require('../models').User,
            as: 'User',
            attributes: ['id', 'real_name']
          }]
        },
        {
          model: Classroom,
          as: 'Classroom'
        },
        {
          model: TimeSlot,
          as: 'TimeSlot'
        }
      ],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
      order: [['week_day', 'ASC'], ['time_slot_id', 'ASC']]
    });

    res.json({
      code: 200,
      message: '获取排课列表成功',
      data: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        schedules: rows
      }
    });
  } catch (error) {
    logger.error('获取排课列表失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误'
    });
  }
});

// 自动排课
router.post('/auto', [
  checkPermission('schedule:create'),
  body('semester_id').isInt().withMessage('学期ID必须是整数'),
  body('class_ids').isArray().withMessage('班级ID列表必须是数组'),
  body('course_ids').isArray().withMessage('课程ID列表必须是数组'),
  body('teacher_ids').isArray().withMessage('教师ID列表必须是数组')
], async (req, res) => {
  try {
    const { semester_id, class_ids, course_ids, teacher_ids } = req.body;
    
    // 调用排课服务
    const result = await schedulingService.autoSchedule({
      semester_id,
      class_ids,
      course_ids,
      teacher_ids
    });

    res.json({
      code: 200,
      message: '自动排课成功',
      data: result
    });
  } catch (error) {
    logger.error('自动排课失败:', error);
    res.status(500).json({
      code: 500,
      message: error.message || '自动排课失败'
    });
  }
});

// 手动添加排课
router.post('/', [
  checkPermission('schedule:create'),
  body('semester_id').isInt().withMessage('学期ID必须是整数'),
  body('class_id').isInt().withMessage('班级ID必须是整数'),
  body('course_id').isInt().withMessage('课程ID必须是整数'),
  body('teacher_id').isInt().withMessage('教师ID必须是整数'),
  body('classroom_id').isInt().withMessage('教室ID必须是整数'),
  body('time_slot_id').isInt().withMessage('时间段ID必须是整数'),
  body('week_day').isInt({ min: 1, max: 7 }).withMessage('星期几必须在1-7之间')
], async (req, res) => {
  try {
    const {
      semester_id,
      class_id,
      course_id,
      teacher_id,
      classroom_id,
      time_slot_id,
      week_day,
      start_week = 1,
      end_week
    } = req.body;

    // 检查冲突
    const conflicts = await Schedule.findConflicts({
      semester_id,
      week_day,
      time_slot_id,
      teacher_id,
      classroom_id,
      class_id
    });

    if (conflicts.length > 0) {
      return res.status(400).json({
        code: 400,
        message: '排课冲突',
        conflicts
      });
    }

    // 创建排课记录
    const schedule = await Schedule.create({
      semester_id,
      class_id,
      course_id,
      teacher_id,
      classroom_id,
      time_slot_id,
      week_day,
      start_week,
      end_week,
      schedule_type: 'regular',
      status: 'scheduled'
    });

    res.json({
      code: 200,
      message: '添加排课成功',
      data: schedule
    });
  } catch (error) {
    logger.error('添加排课失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误'
    });
  }
});

// 更新排课
router.put('/:id', [
  checkPermission('schedule:edit'),
  body('classroom_id').optional().isInt().withMessage('教室ID必须是整数'),
  body('time_slot_id').optional().isInt().withMessage('时间段ID必须是整数'),
  body('week_day').optional().isInt({ min: 1, max: 7 }).withMessage('星期几必须在1-7之间')
], async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const schedule = await Schedule.findByPk(id);
    if (!schedule) {
      return res.status(404).json({
        code: 404,
        message: '排课记录不存在'
      });
    }

    // 如果修改了时间相关的字段，需要检查冲突
    const timeFields = ['time_slot_id', 'week_day', 'classroom_id', 'teacher_id'];
    const hasTimeChange = timeFields.some(field => updateData[field] && updateData[field] !== schedule[field]);

    if (hasTimeChange) {
      const checkData = {
        semester_id: schedule.semester_id,
        week_day: updateData.week_day || schedule.week_day,
        time_slot_id: updateData.time_slot_id || schedule.time_slot_id,
        teacher_id: updateData.teacher_id || schedule.teacher_id,
        classroom_id: updateData.classroom_id || schedule.classroom_id,
        class_id: schedule.class_id,
        exclude_id: id
      };

      const conflicts = await Schedule.findConflicts(checkData);
      if (conflicts.length > 0) {
        return res.status(400).json({
          code: 400,
          message: '排课冲突',
          conflicts
        });
      }
    }

    // 更新排课记录
    await schedule.update(updateData);

    res.json({
      code: 200,
      message: '更新排课成功',
      data: schedule
    });
  } catch (error) {
    logger.error('更新排课失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误'
    });
  }
});

// 删除排课
router.delete('/:id', [
  checkPermission('schedule:delete')
], async (req, res) => {
  try {
    const { id } = req.params;

    const schedule = await Schedule.findByPk(id);
    if (!schedule) {
      return res.status(404).json({
        code: 404,
        message: '排课记录不存在'
      });
    }

    await schedule.destroy();

    res.json({
      code: 200,
      message: '删除排课成功'
    });
  } catch (error) {
    logger.error('删除排课失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误'
    });
  }
});

// 获取班级课表
router.get('/class/:classId', [
  query('semester_id').optional().isInt().withMessage('学期ID必须是整数'),
  query('week').optional().isInt({ min: 1, max: 20 }).withMessage('周次必须在1-20之间')
], async (req, res) => {
  try {
    const { classId } = req.params;
    const { semester_id, week } = req.query;

    const where = { class_id: classId };
    if (semester_id) where.semester_id = semester_id;

    const schedules = await Schedule.findAll({
      where,
      include: [
        {
          model: Course,
          as: 'Course',
          include: [{
            association: 'Subject'
          }]
        },
        {
          model: Teacher,
          as: 'Teacher',
          include: [{
            model: require('../models').User,
            as: 'User',
            attributes: ['id', 'real_name']
          }]
        },
        {
          model: Classroom,
          as: 'Classroom'
        },
        {
          model: TimeSlot,
          as: 'TimeSlot'
        }
      ],
      order: [['week_day', 'ASC'], ['time_slot_id', 'ASC']]
    });

    // 格式化课表为周视图
    const timetable = formatTimetable(schedules);

    res.json({
      code: 200,
      message: '获取班级课表成功',
      data: {
        class_id: classId,
        timetable
      }
    });
  } catch (error) {
    logger.error('获取班级课表失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误'
    });
  }
});

// 获取教师课表
router.get('/teacher/:teacherId', [
  query('semester_id').optional().isInt().withMessage('学期ID必须是整数'),
  query('week').optional().isInt({ min: 1, max: 20 }).withMessage('周次必须在1-20之间')
], async (req, res) => {
  try {
    const { teacherId } = req.params;
    const { semester_id, week } = req.query;

    const where = { teacher_id: teacherId };
    if (semester_id) where.semester_id = semester_id;

    const schedules = await Schedule.findAll({
      where,
      include: [
        {
          model: Class,
          as: 'Class'
        },
        {
          model: Course,
          as: 'Course',
          include: [{
            association: 'Subject'
          }]
        },
        {
          model: Classroom,
          as: 'Classroom'
        },
        {
          model: TimeSlot,
          as: 'TimeSlot'
        }
      ],
      order: [['week_day', 'ASC'], ['time_slot_id', 'ASC']]
    });

    // 格式化课表
    const timetable = formatTimetable(schedules);

    res.json({
      code: 200,
      message: '获取教师课表成功',
      data: {
        teacher_id: teacherId,
        timetable
      }
    });
  } catch (error) {
    logger.error('获取教师课表失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误'
    });
  }
});

// 检测排课冲突
router.post('/check-conflicts', [
  checkPermission('schedule:view'),
  body('semester_id').isInt().withMessage('学期ID必须是整数'),
  body('week_day').isInt({ min: 1, max: 7 }).withMessage('星期几必须在1-7之间'),
  body('time_slot_id').isInt().withMessage('时间段ID必须是整数'),
  body('class_id').optional().isInt().withMessage('班级ID必须是整数'),
  body('teacher_id').optional().isInt().withMessage('教师ID必须是整数'),
  body('classroom_id').optional().isInt().withMessage('教室ID必须是整数')
], async (req, res) => {
  try {
    const {
      semester_id,
      week_day,
      time_slot_id,
      class_id,
      teacher_id,
      classroom_id,
      exclude_id
    } = req.body;

    const conflicts = await Schedule.findConflicts({
      semester_id,
      week_day,
      time_slot_id,
      class_id,
      teacher_id,
      classroom_id,
      exclude_id
    });

    res.json({
      code: 200,
      message: '冲突检测完成',
      data: {
        has_conflicts: conflicts.length > 0,
        conflicts
      }
    });
  } catch (error) {
    logger.error('检测排课冲突失败:', error);
    res.status(500).json({
      code: 500,
      message: '服务器内部错误'
    });
  }
});

// 格式化课表为周视图格式
function formatTimetable(schedules) {
  const timetable = {};
  
  // 初始化7天的课表
  for (let day = 1; day <= 7; day++) {
    timetable[day] = {};
  }

  schedules.forEach(schedule => {
    const day = schedule.week_day;
    const timeSlotId = schedule.time_slot_id;
    
    if (!timetable[day][timeSlotId]) {
      timetable[day][timeSlotId] = [];
    }

    timetable[day][timeSlotId].push({
      id: schedule.id,
      course_name: schedule.Course.course_name,
      subject_name: schedule.Course.Subject ? schedule.Course.Subject.subject_name : '',
      teacher_name: schedule.Teacher ? schedule.Teacher.User.real_name : '',
      classroom_name: schedule.Classroom.room_no,
      start_time: schedule.TimeSlot.start_time,
      end_time: schedule.TimeSlot.end_time,
      status: schedule.status
    });
  });

  return timetable;
}

module.exports = router;
