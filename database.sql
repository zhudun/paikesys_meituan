-- 智能排课系统数据库设计
-- 创建时间：2025-11-14

-- 创建数据库
CREATE DATABASE IF NOT EXISTS schedule_system DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
USE schedule_system;

-- 用户表
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL COMMENT '用户名',
    password VARCHAR(255) NOT NULL COMMENT '密码(加密)',
    real_name VARCHAR(50) NOT NULL COMMENT '真实姓名',
    phone VARCHAR(20) COMMENT '手机号',
    email VARCHAR(100) COMMENT '邮箱',
    avatar VARCHAR(255) COMMENT '头像URL',
    user_type ENUM('admin', 'educational', 'teacher', 'student', 'parent') NOT NULL COMMENT '用户类型',
    status ENUM('active', 'inactive', 'locked') DEFAULT 'active' COMMENT '状态',
    wechat_openid VARCHAR(100) COMMENT '微信OpenID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_phone (phone),
    INDEX idx_wechat_openid (wechat_openid)
) COMMENT '用户表';

-- 角色表
CREATE TABLE roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    role_name VARCHAR(50) NOT NULL COMMENT '角色名称',
    role_code VARCHAR(50) UNIQUE NOT NULL COMMENT '角色代码',
    description TEXT COMMENT '角色描述',
    permissions JSON COMMENT '权限列表',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT '角色表';

-- 用户角色关联表
CREATE TABLE user_roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    role_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    UNIQUE KEY uk_user_role (user_id, role_id)
) COMMENT '用户角色关联表';

-- 学校信息表
CREATE TABLE schools (
    id INT PRIMARY KEY AUTO_INCREMENT,
    school_name VARCHAR(100) NOT NULL COMMENT '学校名称',
    school_code VARCHAR(50) UNIQUE NOT NULL COMMENT '学校代码',
    address VARCHAR(255) COMMENT '地址',
    phone VARCHAR(20) COMMENT '联系电话',
    principal VARCHAR(50) COMMENT '校长',
    description TEXT COMMENT '学校简介',
    status ENUM('active', 'inactive') DEFAULT 'active' COMMENT '状态',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT '学校信息表';

-- 学期表
CREATE TABLE semesters (
    id INT PRIMARY KEY AUTO_INCREMENT,
    semester_name VARCHAR(50) NOT NULL COMMENT '学期名称',
    school_id INT NOT NULL,
    start_date DATE NOT NULL COMMENT '开始日期',
    end_date DATE NOT NULL COMMENT '结束日期',
    current_week TINYINT DEFAULT 1 COMMENT '当前周次',
    total_weeks TINYINT NOT NULL COMMENT '总周数',
    status ENUM('planning', 'active', 'finished') DEFAULT 'planning' COMMENT '状态',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (school_id) REFERENCES schools(id),
    INDEX idx_school_semester (school_id, status)
) COMMENT '学期表';

-- 年级表
CREATE TABLE grades (
    id INT PRIMARY KEY AUTO_INCREMENT,
    grade_name VARCHAR(20) NOT NULL COMMENT '年级名称',
    school_id INT NOT NULL,
    sort_order INT DEFAULT 0 COMMENT '排序',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (school_id) REFERENCES schools(id),
    UNIQUE KEY uk_school_grade (school_id, grade_name)
) COMMENT '年级表';

-- 班级表
CREATE TABLE classes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    class_name VARCHAR(50) NOT NULL COMMENT '班级名称',
    class_code VARCHAR(50) UNIQUE NOT NULL COMMENT '班级代码',
    grade_id INT NOT NULL,
    school_id INT NOT NULL,
    head_teacher_id INT COMMENT '班主任ID',
    student_count INT DEFAULT 0 COMMENT '学生数量',
    classroom_id INT COMMENT '固定教室ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (grade_id) REFERENCES grades(id),
    FOREIGN KEY (school_id) REFERENCES schools(id),
    FOREIGN KEY (head_teacher_id) REFERENCES users(id),
    INDEX idx_school_grade (school_id, grade_id)
) COMMENT '班级表';

-- 教师表
CREATE TABLE teachers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    teacher_no VARCHAR(50) UNIQUE NOT NULL COMMENT '教师工号',
    school_id INT NOT NULL,
    title VARCHAR(50) COMMENT '职称',
    education VARCHAR(50) COMMENT '学历',
    certificate_no VARCHAR(100) COMMENT '教师资格证号',
    hire_date DATE COMMENT '入职日期',
    max_weekly_hours INT DEFAULT 20 COMMENT '最大周课时',
    unavailable_times JSON COMMENT '不可排课时间段',
    subject_preferences JSON COMMENT '科目偏好',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (school_id) REFERENCES schools(id)
) COMMENT '教师表';

-- 学生表
CREATE TABLE students (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    student_no VARCHAR(50) UNIQUE NOT NULL COMMENT '学号',
    school_id INT NOT NULL,
    grade_id INT NOT NULL,
    class_id INT NOT NULL,
    enrollment_date DATE COMMENT '入学日期',
    status ENUM('active', 'graduated', 'transferred', 'suspended') DEFAULT 'active' COMMENT '学籍状态',
    parent_phone VARCHAR(20) COMMENT '家长电话',
    parent_name VARCHAR(50) COMMENT '家长姓名',
    parent_wechat VARCHAR(50) COMMENT '家长微信',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (school_id) REFERENCES schools(id),
    FOREIGN KEY (grade_id) REFERENCES grades(id),
    FOREIGN KEY (class_id) REFERENCES classes(id)
) COMMENT '学生表';

-- 科目表
CREATE TABLE subjects (
    id INT PRIMARY KEY AUTO_INCREMENT,
    subject_name VARCHAR(50) NOT NULL COMMENT '科目名称',
    subject_code VARCHAR(50) UNIQUE NOT NULL COMMENT '科目代码',
    school_id INT NOT NULL,
    category VARCHAR(30) COMMENT '科目分类',
    weekly_hours INT DEFAULT 1 COMMENT '每周课时',
    is_core BOOLEAN DEFAULT FALSE COMMENT '是否主科',
    description TEXT COMMENT '科目描述',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (school_id) REFERENCES schools(id),
    INDEX idx_school_subject (school_id, subject_name)
) COMMENT '科目表';

-- 教室表
CREATE TABLE classrooms (
    id INT PRIMARY KEY AUTO_INCREMENT,
    room_no VARCHAR(50) NOT NULL COMMENT '教室编号',
    school_id INT NOT NULL,
    building VARCHAR(50) COMMENT '教学楼',
    floor INT COMMENT '楼层',
    capacity INT DEFAULT 0 COMMENT '容纳人数',
    room_type ENUM('classroom', 'lab', 'computer', 'music', 'art', 'sport', 'other') DEFAULT 'classroom' COMMENT '教室类型',
    equipment JSON COMMENT '设备配置',
    status ENUM('available', 'maintenance', 'unavailable') DEFAULT 'available' COMMENT '状态',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (school_id) REFERENCES schools(id),
    UNIQUE KEY uk_school_room (school_id, room_no)
) COMMENT '教室表';

-- 课程表
CREATE TABLE courses (
    id INT PRIMARY KEY AUTO_INCREMENT,
    course_name VARCHAR(100) NOT NULL COMMENT '课程名称',
    course_code VARCHAR(50) UNIQUE NOT NULL COMMENT '课程代码',
    subject_id INT NOT NULL,
    grade_id INT NOT NULL,
    school_id INT NOT NULL,
    weekly_hours INT NOT NULL COMMENT '每周课时',
    total_hours INT NOT NULL COMMENT '总课时',
    credit DECIMAL(3,1) COMMENT '学分',
    is_required BOOLEAN DEFAULT TRUE COMMENT '是否必修',
    description TEXT COMMENT '课程描述',
    status ENUM('active', 'inactive') DEFAULT 'active' COMMENT '状态',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (subject_id) REFERENCES subjects(id),
    FOREIGN KEY (grade_id) REFERENCES grades(id),
    FOREIGN KEY (school_id) REFERENCES schools(id)
) COMMENT '课程表';

-- 教师授课关联表
CREATE TABLE teacher_courses (
    id INT PRIMARY KEY AUTO_INCREMENT,
    teacher_id INT NOT NULL,
    course_id INT NOT NULL,
    semester_id INT NOT NULL,
    class_ids JSON COMMENT '授课班级列表',
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (teacher_id) REFERENCES teachers(id),
    FOREIGN KEY (course_id) REFERENCES courses(id),
    FOREIGN KEY (semester_id) REFERENCES semesters(id),
    UNIQUE KEY uk_teacher_course_semester (teacher_id, course_id, semester_id)
) COMMENT '教师授课关联表';

-- 时间段表
CREATE TABLE time_slots (
    id INT PRIMARY KEY AUTO_INCREMENT,
    slot_name VARCHAR(50) NOT NULL COMMENT '时段名称',
    start_time TIME NOT NULL COMMENT '开始时间',
    end_time TIME NOT NULL COMMENT '结束时间',
    slot_order INT NOT NULL COMMENT '时段顺序',
    school_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (school_id) REFERENCES schools(id),
    INDEX idx_school_slot (school_id, slot_order)
) COMMENT '时间段表';

-- 排课结果表
CREATE TABLE schedules (
    id INT PRIMARY KEY AUTO_INCREMENT,
    semester_id INT NOT NULL,
    class_id INT NOT NULL,
    course_id INT NOT NULL,
    teacher_id INT NOT NULL,
    classroom_id INT NOT NULL,
    time_slot_id INT NOT NULL,
    week_day TINYINT NOT NULL COMMENT '星期几(1-7)',
    start_week TINYINT DEFAULT 1 COMMENT '开始周次',
    end_week TINYINT COMMENT '结束周次',
    schedule_type ENUM('regular', 'temporary', 'makeup') DEFAULT 'regular' COMMENT '排课类型',
    status ENUM('scheduled', 'cancelled', 'postponed') DEFAULT 'scheduled' COMMENT '状态',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (semester_id) REFERENCES semesters(id),
    FOREIGN KEY (class_id) REFERENCES classes(id),
    FOREIGN KEY (course_id) REFERENCES courses(id),
    FOREIGN KEY (teacher_id) REFERENCES teachers(id),
    FOREIGN KEY (classroom_id) REFERENCES classrooms(id),
    FOREIGN KEY (time_slot_id) REFERENCES time_slots(id),
    UNIQUE KEY uk_schedule_time (semester_id, class_id, week_day, time_slot_id),
    INDEX idx_teacher_schedule (semester_id, teacher_id, week_day, time_slot_id),
    INDEX idx_classroom_schedule (semester_id, classroom_id, week_day, time_slot_id)
) COMMENT '排课结果表';

-- 临时调课表
CREATE TABLE schedule_changes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    original_schedule_id INT NOT NULL COMMENT '原排课ID',
    new_teacher_id INT COMMENT '新教师ID',
    new_classroom_id INT COMMENT '新教室ID',
    new_time_slot_id INT COMMENT '新时间段ID',
    new_week_day TINYINT COMMENT '新星期几',
    change_date DATE NOT NULL COMMENT '调课日期',
    change_reason TEXT COMMENT '调课原因',
    requested_by INT NOT NULL COMMENT '申请人ID',
    approved_by INT COMMENT '审批人ID',
    status ENUM('pending', 'approved', 'rejected', 'cancelled') DEFAULT 'pending' COMMENT '状态',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (original_schedule_id) REFERENCES schedules(id),
    FOREIGN KEY (new_teacher_id) REFERENCES teachers(id),
    FOREIGN KEY (new_classroom_id) REFERENCES classrooms(id),
    FOREIGN KEY (new_time_slot_id) REFERENCES time_slots(id),
    FOREIGN KEY (requested_by) REFERENCES users(id),
    FOREIGN KEY (approved_by) REFERENCES users(id)
) COMMENT '临时调课表';

-- 通知模板表
CREATE TABLE notification_templates (
    id INT PRIMARY KEY AUTO_INCREMENT,
    template_name VARCHAR(100) NOT NULL COMMENT '模板名称',
    template_type ENUM('schedule_publish', 'schedule_change', 'exam_notice', 'holiday_notice') NOT NULL COMMENT '模板类型',
    template_content TEXT NOT NULL COMMENT '模板内容',
    wechat_template_id VARCHAR(100) COMMENT '微信模板ID',
    variables JSON COMMENT '变量定义',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT '通知模板表';

-- 通知记录表
CREATE TABLE notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    recipient_id INT NOT NULL COMMENT '接收人ID',
    recipient_type ENUM('teacher', 'student', 'parent', 'admin') NOT NULL COMMENT '接收人类型',
    notification_type ENUM('schedule', 'system', 'announcement') NOT NULL COMMENT '通知类型',
    title VARCHAR(200) NOT NULL COMMENT '通知标题',
    content TEXT NOT NULL COMMENT '通知内容',
    send_channel ENUM('wechat', 'sms', 'email', 'system') NOT NULL COMMENT '发送渠道',
    send_status ENUM('pending', 'sent', 'failed', 'read') DEFAULT 'pending' COMMENT '发送状态',
    send_time TIMESTAMP NULL COMMENT '发送时间',
    read_time TIMESTAMP NULL COMMENT '阅读时间',
    related_id INT COMMENT '关联ID',
    related_type VARCHAR(50) COMMENT '关联类型',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (recipient_id) REFERENCES users(id),
    INDEX idx_recipient_status (recipient_id, send_status),
    INDEX idx_send_time (send_time)
) COMMENT '通知记录表';

-- 系统配置表
CREATE TABLE system_configs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    config_key VARCHAR(100) UNIQUE NOT NULL COMMENT '配置键',
    config_value TEXT NOT NULL COMMENT '配置值',
    config_type ENUM('string', 'number', 'boolean', 'json') DEFAULT 'string' COMMENT '配置类型',
    description VARCHAR(255) COMMENT '配置描述',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT '系统配置表';

-- 操作日志表
CREATE TABLE operation_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    operation_type VARCHAR(50) NOT NULL COMMENT '操作类型',
    operation_desc VARCHAR(255) COMMENT '操作描述',
    module VARCHAR(50) NOT NULL COMMENT '模块',
    request_method VARCHAR(10) COMMENT '请求方法',
    request_url VARCHAR(255) COMMENT '请求URL',
    request_params TEXT COMMENT '请求参数',
    response_result TEXT COMMENT '响应结果',
    ip_address VARCHAR(50) COMMENT 'IP地址',
    user_agent TEXT COMMENT '用户代理',
    execution_time INT COMMENT '执行时间(ms)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_user_operation (user_id, operation_type),
    INDEX idx_created_at (created_at)
) COMMENT '操作日志表';

-- 插入默认数据
-- 插入默认角色
INSERT INTO roles (role_name, role_code, description, permissions) VALUES
('系统管理员', 'admin', '系统管理员，拥有所有权限', JSON_ARRAY('*')),
('教务管理员', 'educational', '教务管理员，负责排课和课程管理', JSON_ARRAY('user:view', 'user:create', 'user:edit', 'course:*', 'schedule:*', 'class:*', 'notification:*')),
('教师', 'teacher', '教师，查看个人课表和学生信息', JSON_ARRAY('schedule:view', 'student:view', 'notification:view')),
('学生', 'student', '学生，查看个人课表和成绩', JSON_ARRAY('schedule:view', 'grade:view', 'notification:view')),
('家长', 'parent', '家长，查看孩子课表和成绩', JSON_ARRAY('schedule:view', 'grade:view', 'notification:view'));

-- 插入默认系统配置
INSERT INTO system_configs (config_key, config_value, config_type, description) VALUES
('school_name', '示例学校', 'string', '学校名称'),
('semester_start_time', '08:00', 'string', '上午开始时间'),
('semester_end_time', '17:30', 'string', '下午结束时间'),
('lunch_break_start', '12:00', 'string', '午休开始时间'),
('lunch_break_end', '14:00', 'string', '午休结束时间'),
('max_daily_hours', '8', 'number', '每日最大课时'),
('wechat_app_id', '', 'string', '微信小程序AppID'),
('wechat_app_secret', '', 'string', '微信小程序AppSecret'),
('wechat_template_id', '', 'string', '微信模板消息ID'),
('sms_enabled', 'false', 'boolean', '是否启用短信通知');
