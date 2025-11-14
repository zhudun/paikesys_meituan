const { Schedule, Schedule, Teacher, Classroom, TimeSlot, Course, Class, Semester } = require('../models');
const logger = require('../utils/logger');
const _ = require('lodash');

class SchedulingService {
  constructor() {
    this.populationSize = 100;
    this.generations = 500;
    this.mutationRate = 0.1;
    this.eliteSize = 20;
  }

  /**
   * 自动排课主函数
   * @param {Object} params 排课参数
   * @param {Number} params.semester_id 学期ID
   * @param {Array} params.class_ids 班级ID列表
   * @param {Array} params.course_ids 课程ID列表
   * @param {Array} params.teacher_ids 教师ID列表
   * @returns {Promise<Object>} 排课结果
   */
  async autoSchedule(params) {
    try {
      const { semester_id, class_ids, course_ids, teacher_ids } = params;
      
      // 1. 获取排课基础数据
      const schedulingData = await this.getSchedulingData({
        semester_id,
        class_ids,
        course_ids,
        teacher_ids
      });

      // 2. 检查数据完整性
      this.validateSchedulingData(schedulingData);

      // 3. 使用遗传算法进行排课
      const solution = await this.geneticAlgorithm(schedulingData);

      // 4. 保存排课结果
      const result = await this.saveScheduleResult(solution, semester_id);

      return {
        success: true,
        data: result,
        statistics: this.calculateStatistics(solution, schedulingData)
      };
    } catch (error) {
      logger.error('自动排课失败:', error);
      throw error;
    }
  }

  /**
   * 获取排课所需的基础数据
   */
  async getSchedulingData(params) {
    const { semester_id, class_ids, course_ids, teacher_ids } = params;

    // 获取学期信息
    const semester = await Semester.findByPk(semester_id);
    if (!semester) {
      throw new Error('学期不存在');
    }

    // 获取班级信息
    const classes = await Class.findAll({
      where: { id: class_ids },
      include: [{
        model: Course,
        as: 'Courses',
        where: { id: course_ids }
      }]
    });

    // 获取教师信息
    const teachers = await Teacher.findAll({
      where: { id: teacher_ids },
      include: [{
        model: User,
        as: 'User',
        attributes: ['id', 'real_name']
      }]
    });

    // 获取时间段信息
    const timeSlots = await TimeSlot.findAll({
      where: { school_id: semester.school_id }
    });

    // 获取教室信息
    const classrooms = await Classroom.findAll({
      where: { 
        school_id: semester.school_id,
        status: 'available'
      }
    });

    // 获取课程信息
    const courses = await Course.findAll({
      where: { id: course_ids },
      include: [{
        model: Subject,
        as: 'Subject'
      }]
    });

    return {
      semester,
      classes,
      teachers,
      timeSlots,
      classrooms,
      courses
    };
  }

  /**
   * 验证排课数据的完整性
   */
  validateSchedulingData(data) {
    const { classes, teachers, timeSlots, classrooms, courses } = data;

    if (classes.length === 0) {
      throw new Error('没有可排课的班级');
    }

    if (teachers.length === 0) {
      throw new Error('没有可排课的教师');
    }

    if (timeSlots.length === 0) {
      throw new Error('没有可用的时间段');
    }

    if (classrooms.length === 0) {
      throw new Error('没有可用的教室');
    }

    if (courses.length === 0) {
      throw new Error('没有可排课的课程');
    }

    // 检查教师和课程的数量匹配
    const totalRequiredHours = courses.reduce((sum, course) => sum + course.weekly_hours, 0);
    const totalAvailableHours = teachers.reduce((sum, teacher) => sum + teacher.max_weekly_hours, 0);

    if (totalRequiredHours > totalAvailableHours) {
      throw new Error('教师课时不足，无法完成排课');
    }
  }

  /**
   * 遗传算法实现
   */
  async geneticAlgorithm(data) {
    let population = this.initializePopulation(data);
    let bestSolution = null;
    let bestFitness = -1;

    for (let generation = 0; generation < this.generations; generation++) {
      // 计算适应度
      const fitnessScores = population.map(individual => ({
        individual,
        fitness: this.calculateFitness(individual, data)
      }));

      // 排序找出最佳解
      fitnessScores.sort((a, b) => b.fitness - a.fitness);

      if (fitnessScores[0].fitness > bestFitness) {
        bestFitness = fitnessScores[0].fitness;
        bestSolution = fitnessScores[0].individual;
        logger.info(`第${generation}代，最佳适应度: ${bestFitness}`);
      }

      // 检查是否达到最优解
      if (bestFitness >= 0.95) {
        logger.info(`找到满意解，停止迭代，代数: ${generation}`);
        break;
      }

      // 选择、交叉、变异
      population = this.evolvePopulation(fitnessScores, data);
    }

    return bestSolution;
  }

  /**
   * 初始化种群
   */
  initializePopulation(data) {
    const population = [];
    
    for (let i = 0; i < this.populationSize; i++) {
      const individual = this.createIndividual(data);
      population.push(individual);
    }

    return population;
  }

  /**
   * 创建个体（一个完整的排课方案）
   */
  createIndividual(data) {
    const { classes, courses, teachers, timeSlots, classrooms } = data;
    const schedule = [];

    // 为每个班级的每门课程安排时间
    classes.forEach(classObj => {
      classObj.Courses.forEach(course => {
        const classSchedule = this.scheduleCourseForClass(
          classObj, 
          course, 
          teachers, 
          timeSlots, 
          classrooms,
          schedule
        );
        schedule.push(...classSchedule);
      });
    });

    return schedule;
  }

  /**
   * 为单个班级的单门课程排课
   */
  scheduleCourseForClass(classObj, course, teachers, timeSlots, classrooms, existingSchedule) {
    const schedule = [];
    const hoursToSchedule = course.weekly_hours;
    
    // 找到能教这门课的教师
    const availableTeachers = teachers.filter(teacher => 
      this.canTeacherTeachCourse(teacher, course)
    );

    if (availableTeachers.length === 0) {
      throw new Error(`没有教师能教授课程: ${course.course_name}`);
    }

    // 随机选择教师
    const teacher = _.sample(availableTeachers);

    for (let i = 0; i < hoursToSchedule; i++) {
      let scheduled = false;
      let attempts = 0;
      
      while (!scheduled && attempts < 100) {
        // 随机选择时间和教室
        const timeSlot = _.sample(timeSlots);
        const weekDay = _.random(1, 7);
        const classroom = _.sample(classrooms.filter(room => room.capacity >= classObj.student_count));

        // 检查冲突
        const hasConflict = this.checkConflict(
          existingSchedule, 
          classObj.id, 
          teacher.id, 
          classroom.id, 
          timeSlot.id, 
          weekDay
        );

        if (!hasConflict) {
          schedule.push({
            class_id: classObj.id,
            course_id: course.id,
            teacher_id: teacher.id,
            classroom_id: classroom.id,
            time_slot_id: timeSlot.id,
            week_day: weekDay,
            start_week: 1,
            end_week: 20 // 假设20周
          });
          scheduled = true;
        }
        
        attempts++;
      }

      if (!scheduled) {
        logger.warn(`无法为班级${classObj.class_name}的课程${course.course_name}排课`);
      }
    }

    return schedule;
  }

  /**
   * 检查教师是否能教授某门课程
   */
  canTeacherTeachCourse(teacher, course) {
    // 这里可以根据实际情况添加更复杂的逻辑
    // 比如教师的专业背景、资质等
    return true;
  }

  /**
   * 检查排课冲突
   */
  checkConflict(schedule, classId, teacherId, classroomId, timeSlotId, weekDay) {
    return schedule.some(item => 
      item.week_day === weekDay && 
      item.time_slot_id === timeSlotId &&
      (item.class_id === classId || 
       item.teacher_id === teacherId || 
       item.classroom_id === classroomId)
    );
  }

  /**
   * 计算适应度
   */
  calculateFitness(individual, data) {
    let fitness = 1.0;
    const conflicts = this.detectConflicts(individual);
    
    // 根据冲突数量降低适应度
    fitness -= conflicts.length * 0.1;
    
    // 检查教师课时平衡
    const teacherBalance = this.checkTeacherBalance(individual, data.teachers);
    fitness += teacherBalance * 0.1;
    
    // 检查教室利用率
    const classroomUtilization = this.checkClassroomUtilization(individual, data.classrooms);
    fitness += classroomUtilization * 0.05;
    
    // 检查课程分布均衡性
    const distributionBalance = this.checkDistributionBalance(individual, data.classes);
    fitness += distributionBalance * 0.05;
    
    return Math.max(0, fitness);
  }

  /**
   * 检测冲突
   */
  detectConflicts(schedule) {
    const conflicts = [];
    
    for (let i = 0; i < schedule.length; i++) {
      for (let j = i + 1; j < schedule.length; j++) {
        const item1 = schedule[i];
        const item2 = schedule[j];
        
        if (item1.week_day === item2.week_day && 
            item1.time_slot_id === item2.time_slot_id) {
          
          // 同一时间，同一班级
          if (item1.class_id === item2.class_id) {
            conflicts.push({ type: 'class_conflict', items: [item1, item2] });
          }
          
          // 同一时间，同一教师
          if (item1.teacher_id === item2.teacher_id) {
            conflicts.push({ type: 'teacher_conflict', items: [item1, item2] });
          }
          
          // 同一时间，同一教室
          if (item1.classroom_id === item2.classroom_id) {
            conflicts.push({ type: 'classroom_conflict', items: [item1, item2] });
          }
        }
      }
    }
    
    return conflicts;
  }

  /**
   * 检查教师课时平衡
   */
  checkTeacherBalance(schedule, teachers) {
    const teacherHours = {};
    
    teachers.forEach(teacher => {
      teacherHours[teacher.id] = 0;
    });
    
    schedule.forEach(item => {
      teacherHours[item.teacher_id] = (teacherHours[item.teacher_id] || 0) + 1;
    });
    
    const hours = Object.values(teacherHours);
    const mean = hours.reduce((sum, h) => sum + h, 0) / hours.length;
    const variance = hours.reduce((sum, h) => sum + Math.pow(h - mean, 2), 0) / hours.length;
    
    // 方差越小，平衡性越好
    return 1 - Math.min(1, variance / (mean * mean));
  }

  /**
   * 检查教室利用率
   */
  checkClassroomUtilization(schedule, classrooms) {
    const classroomUsage = {};
    
    classrooms.forEach(classroom => {
      classroomUsage[classroom.id] = 0;
    });
    
    schedule.forEach(item => {
      classroomUsage[item.classroom_id] = (classroomUsage[item.classroom_id] || 0) + 1;
    });
    
    const totalSlots = classrooms.length * 5 * 7; // 假设每天5个时间段，一周7天
    const usedSlots = schedule.length;
    
    return usedSlots / totalSlots;
  }

  /**
   * 检查课程分布均衡性
   */
  checkDistributionBalance(schedule, classes) {
    const classScheduleCount = {};
    
    classes.forEach(cls => {
      classScheduleCount[cls.id] = 0;
    });
    
    schedule.forEach(item => {
      classScheduleCount[item.class_id] = (classScheduleCount[item.class_id] || 0) + 1;
    });
    
    const counts = Object.values(classScheduleCount);
    const mean = counts.reduce((sum, c) => sum + c, 0) / counts.length;
    const variance = counts.reduce((sum, c) => sum + Math.pow(c - mean, 2), 0) / counts.length;
    
    return 1 - Math.min(1, variance / (mean * mean));
  }

  /**
   * 种群进化
   */
  evolvePopulation(fitnessScores, data) {
    const newPopulation = [];
    
    // 保留精英
    for (let i = 0; i < this.eliteSize; i++) {
      newPopulation.push(fitnessScores[i].individual);
    }
    
    // 生成新个体
    while (newPopulation.length < this.populationSize) {
      const parent1 = this.selectParent(fitnessScores);
      const parent2 = this.selectParent(fitnessScores);
      
      let offspring = this.crossover(parent1, parent2);
      offspring = this.mutate(offspring, data);
      
      newPopulation.push(offspring);
    }
    
    return newPopulation;
  }

  /**
   * 选择父代
   */
  selectParent(fitnessScores) {
    // 轮盘赌选择
    const totalFitness = fitnessScores.reduce((sum, item) => sum + item.fitness, 0);
    let random = Math.random() * totalFitness;
    
    for (const item of fitnessScores) {
      random -= item.fitness;
      if (random <= 0) {
        return item.individual;
      }
    }
    
    return fitnessScores[fitnessScores.length - 1].individual;
  }

  /**
   * 交叉操作
   */
  crossover(parent1, parent2) {
    const crossoverPoint = Math.floor(Math.random() * parent1.length);
    return [
      ...parent1.slice(0, crossoverPoint),
      ...parent2.slice(crossoverPoint)
    ];
  }

  /**
   * 变异操作
   */
  mutate(individual, data) {
    if (Math.random() < this.mutationRate) {
      const mutateIndex = Math.floor(Math.random() * individual.length);
      const mutateItem = individual[mutateIndex];
      
      // 随机改变某个属性
      if (Math.random() < 0.5) {
        // 改变时间段
        const newTimeSlot = _.sample(data.timeSlots);
        if (newTimeSlot.id !== mutateItem.time_slot_id) {
          mutateItem.time_slot_id = newTimeSlot.id;
        }
      } else {
        // 改变教室
        const newClassroom = _.sample(data.classrooms);
        if (newClassroom.id !== mutateItem.classroom_id) {
          mutateItem.classroom_id = newClassroom.id;
        }
      }
    }
    
    return individual;
  }

  /**
   * 保存排课结果
   */
  async saveScheduleResult(solution, semesterId) {
    const result = [];
    
    // 先删除该学期的旧排课结果
    await Schedule.destroy({
      where: { semester_id: semesterId }
    });
    
    // 保存新的排课结果
    for (const item of solution) {
      const schedule = await Schedule.create({
        semester_id: semesterId,
        class_id: item.class_id,
        course_id: item.course_id,
        teacher_id: item.teacher_id,
        classroom_id: item.classroom_id,
        time_slot_id: item.time_slot_id,
        week_day: item.week_day,
        start_week: item.start_week,
        end_week: item.end_week,
        schedule_type: 'regular',
        status: 'scheduled'
      });
      
      result.push(schedule);
    }
    
    return result;
  }

  /**
   * 计算排课统计信息
   */
  calculateStatistics(solution, data) {
    const stats = {
      total_courses: solution.length,
      conflicts: this.detectConflicts(solution).length,
      teacher_workload: {},
      classroom_usage: {},
      class_schedule_count: {}
    };
    
    // 计算教师工作量
    solution.forEach(item => {
      stats.teacher_workload[item.teacher_id] = 
        (stats.teacher_workload[item.teacher_id] || 0) + 1;
    });
    
    // 计算教室使用率
    solution.forEach(item => {
      stats.classroom_usage[item.classroom_id] = 
        (stats.classroom_usage[item.classroom_id] || 0) + 1;
    });
    
    // 计算班级排课数量
    solution.forEach(item => {
      stats.class_schedule_count[item.class_id] = 
        (stats.class_schedule_count[item.class_id] || 0) + 1;
    });
    
    return stats;
  }
}

module.exports = new SchedulingService();
