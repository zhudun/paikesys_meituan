-- 数据库初始化脚本
-- 使用方法：mysql -u root -p < init-database.sql

-- 创建数据库
CREATE DATABASE IF NOT EXISTS schedule_system DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 使用数据库
USE schedule_system;

-- 插入初始数据
-- 1. 插入学校
INSERT INTO schools (id, school_name, school_code, address, phone, principal, status, created_at) VALUES
(1, '示例学校', 'DEMO001', '北京市朝阳区示例街道123号', '010-12345678', '张校长', 'active', NOW());

-- 2. 插入年级
INSERT INTO grades (id, grade_name, school_id, sort_order, created_at) VALUES
(1, '一年级', 1, 1, NOW()),
(2, '二年级', 1, 2, NOW()),
(3, '三年级', 1, 3, NOW());

-- 3. 插入班级
INSERT INTO classes (id, class_name, class_code, grade_id, school_id, student_count, created_at) VALUES
(1, '一年级一班', 'G1-C1', 1, 1, 30, NOW()),
(2, '一年级二班', 'G1-C2', 1, 1, 28, NOW()),
(3, '二年级一班', 'G2-C1', 2, 1, 32, NOW()),
(4, '三年级一班', 'G3-C1', 3, 1, 29, NOW());

-- 4. 插入科目
INSERT INTO subjects (id, subject_name, subject_code, school_id, category, weekly_hours, is_core, created_at) VALUES
(1, '语文', 'CHINESE', 1, '文科', 6, TRUE, NOW()),
(2, '数学', 'MATH', 1, '理科', 6, TRUE, NOW()),
(3, '英语', 'ENGLISH', 1, '文科', 4, TRUE, NOW()),
(4, '物理', 'PHYSICS', 1, '理科', 3, TRUE, NOW()),
(5, '化学', 'CHEMISTRY', 1, '理科', 3, TRUE, NOW()),
(6, '生物', 'BIOLOGY', 1, '理科', 2, TRUE, NOW()),
(7, '历史', 'HISTORY', 1, '文科', 2, FALSE, NOW()),
(8, '地理', 'GEOGRAPHY', 1, '文科', 2, FALSE, NOW()),
(9, '政治', 'POLITICS', 1, '文科', 2, FALSE, NOW()),
(10, '体育', 'SPORTS', 1, '体育', 2, FALSE, NOW()),
(11, '音乐', 'MUSIC', 1, '艺术', 1, FALSE, NOW()),
(12, '美术', 'ART', 1, '艺术', 1, FALSE, NOW());

-- 5. 插入课程
INSERT INTO courses (id, course_name, course_code, subject_id, grade_id, school_id, weekly_hours, total_hours, credit, is_required, created_at) VALUES
-- 一年级课程
(1, '一年级语文', 'G1_CHINESE', 1, 1, 1, 6, 120, 8.0, TRUE, NOW()),
(2, '一年级数学', 'G1_MATH', 2, 1, 1, 6, 120, 8.0, TRUE, NOW()),
(3, '一年级英语', 'G1_ENGLISH', 3, 1, 1, 4, 80, 6.0, TRUE, NOW()),
(4, '一年级体育', 'G1_SPORTS', 10, 1, 1, 2, 40, 2.0, TRUE, NOW()),
(5, '一年级音乐', 'G1_MUSIC', 11, 1, 1, 1, 20, 1.0, FALSE, NOW()),
(6, '一年级美术', 'G1_ART', 12, 1, 1, 1, 20, 1.0, FALSE, NOW()),
-- 二年级课程
(7, '二年级语文', 'G2_CHINESE', 1, 2, 1, 6, 120, 8.0, TRUE, NOW()),
(8, '二年级数学', 'G2_MATH', 2, 2, 1, 6, 120, 8.0, TRUE, NOW()),
(9, '二年级英语', 'G2_ENGLISH', 3, 2, 1, 4, 80, 6.0, TRUE, NOW()),
(10, '二年级物理', 'G2_PHYSICS', 4, 2, 1, 3, 60, 4.0, TRUE, NOW()),
(11, '二年级体育', 'G2_SPORTS', 10, 2, 1, 2, 40, 2.0, TRUE, NOW()),
-- 三年级课程
(12, '三年级语文', 'G3_CHINESE', 1, 3, 1, 6, 120, 8.0, TRUE, NOW()),
(13, '三年级数学', 'G3_MATH', 2, 3, 1, 6, 120, 8.0, TRUE, NOW()),
(14, '三年级英语', 'G3_ENGLISH', 3, 3, 1, 4, 80, 6.0, TRUE, NOW()),
(15, '三年级化学', 'G3_CHEMISTRY', 5, 3, 1, 3, 60, 4.0, TRUE, NOW());

-- 6. 插入教室
INSERT INTO classrooms (id, room_no, school_id, building, floor, capacity, room_type, status, created_at) VALUES
(1, 'A101', 1, 'A栋', 1, 40, 'classroom', 'available', NOW()),
(2, 'A102', 1, 'A栋', 1, 40, 'classroom', 'available', NOW()),
(3, 'A201', 1, 'A栋', 2, 40, 'classroom', 'available', NOW()),
(4, 'A202', 1, 'A栋', 2, 40, 'classroom', 'available', NOW()),
(5, 'B101', 1, 'B栋', 1, 50, 'lab', 'available', NOW()),
(6, 'B102', 1, 'B栋', 1, 50, 'lab', 'available', NOW()),
(7, 'C101', 1, 'C栋', 1, 60, 'computer', 'available', NOW()),
(8, 'C102', 1, 'C栋', 1, 60, 'computer', 'available', NOW()),
(9, 'D101', 1, 'D栋', 1, 30, 'music', 'available', NOW()),
(10, 'D102', 1, 'D栋', 1, 30, 'art', 'available', NOW());

-- 7. 插入时间段
INSERT INTO time_slots (id, slot_name, start_time, end_time, slot_order, school_id, created_at) VALUES
(1, '早读', '07:30:00', '08:00:00', 0, 1, NOW()),
(2, '第1节', '08:00:00', '08:45:00', 1, 1, NOW()),
(3, '第2节', '08:55:00', '09:40:00', 2, 1, NOW()),
(4, '第3节', '10:00:00', '10:45:00', 3, 1, NOW()),
(5, '第4节', '10:55:00', '11:40:00', 4, 1, NOW()),
(6, '第5节', '14:00:00', '14:45:00', 5, 1, NOW()),
(7, '第6节', '14:55:00', '15:40:00', 6, 1, NOW()),
(8, '第7节', '16:00:00', '16:45:00', 7, 1, NOW()),
(9, '第8节', '16:55:00', '17:40:00', 8, 1, NOW());

-- 8. 插入学期
INSERT INTO semesters (id, semester_name, school_id, start_date, end_date, current_week, total_weeks, status, created_at) VALUES
(1, '2025年春季学期', 1, '2025-02-20', '2025-07-15', 1, 20, 'active', NOW());

-- 9. 插入初始用户数据（密码已加密：123456）
INSERT INTO users (id, username, password, real_name, phone, email, user_type, status, created_at) VALUES
(1, 'admin', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '系统管理员', '13800000001', 'admin@demo.com', 'admin', 'active', NOW()),
(2, 'educational', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '教务管理员', '13800000002', 'edu@demo.com', 'educational', 'active', NOW()),
(3, 'teacher01', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '张老师', '13800000003', 'zhang@demo.com', 'teacher', 'active', NOW()),
(4, 'teacher02', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '李老师', '13800000004', 'li@demo.com', 'teacher', 'active', NOW()),
(5, 'student01', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '张三', '13800000005', 'zhangsan@demo.com', 'student', 'active', NOW()),
(6, 'student02', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '李四', '13800000006', 'lisi@demo.com', 'student', 'active', NOW());

-- 10. 插入用户角色关联
INSERT INTO user_roles (user_id, role_id, created_at) VALUES
(1, 1, NOW()), -- admin - 系统管理员
(2, 2, NOW()), -- educational - 教务管理员
(3, 3, NOW()), -- teacher01 - 教师
(4, 3, NOW()), -- teacher02 - 教师
(5, 4, NOW()), -- student01 - 学生
(6, 4, NOW()); -- student02 - 学生

-- 11. 插入教师信息
INSERT INTO teachers (id, user_id, teacher_no, school_id, title, education, hire_date, max_weekly_hours, created_at) VALUES
(1, 3, 'T001', 1, '高级教师', '本科', '2020-09-01', 20, NOW()),
(2, 4, 'T002', 1, '一级教师', '硕士', '2019-09-01', 18, NOW());

-- 12. 插入学生信息
INSERT INTO students (id, user_id, student_no, school_id, grade_id, class_id, enrollment_date, status, parent_phone, parent_name, created_at) VALUES
(1, 5, 'S001', 1, 1, 1, '2024-09-01', 'active', '13800000007', '张父', NOW()),
(2, 6, 'S002', 1, 1, 2, '2024-09-01', 'active', '13800000008', '李母', NOW());

-- 13. 插入通知模板
INSERT INTO notification_templates (id, template_name, template_type, template_content, created_at) VALUES
(1, '课表发布通知', 'schedule_publish', '尊敬的{{user_type}}，您有新的课表已发布，{{semester}}学期的课表已安排完成，请及时查看。', NOW()),
(2, '课表变更通知', 'schedule_change', '尊敬的{{user_type}}，您的课程{{course_name}}时间有变更，原时间：{{old_time}}，新时间：{{new_time}}，请注意查收。', NOW()),
(3, '考试通知', 'exam_notice', '考试通知：{{exam_name}}将于{{exam_time}}在{{exam_place}}举行，请做好准备。', NOW()),
(4, '系统公告', 'system_announcement', '{{title}}：{{content}}', NOW());

-- 14. 插入系统配置
INSERT INTO system_configs (config_key, config_value, config_type, description, created_at) VALUES
('school_name', '示例学校', 'string', '学校名称', NOW()),
('semester_start_time', '08:00', 'string', '上午开始时间', NOW()),
('semester_end_time', '17:30', 'string', '下午结束时间', NOW()),
('lunch_break_start', '12:00', 'string', '午休开始时间', NOW()),
('lunch_break_end', '14:00', 'string', '午休结束时间', NOW()),
('max_daily_hours', '8', 'number', '每日最大课时', NOW()),
('auto_schedule_enabled', 'true', 'boolean', '是否启用自动排课', NOW()),
('notification_enabled', 'true', 'boolean', '是否启用通知功能', NOW());

-- 15. 插入示例排课数据
INSERT INTO schedules (semester_id, class_id, course_id, teacher_id, classroom_id, time_slot_id, week_day, start_week, end_week, schedule_type, status, created_at) VALUES
-- 一年级一班课表示例
(1, 1, 1, 1, 1, 2, 1, 1, 20, 'regular', 'scheduled', NOW()), -- 周一第1节 语文
(1, 1, 2, 2, 1, 3, 1, 1, 20, 'regular', 'scheduled', NOW()), -- 周一第2节 数学
(1, 1, 3, 1, 1, 4, 1, 1, 20, 'regular', 'scheduled', NOW()), -- 周一第3节 英语
(1, 1, 4, 2, 10, 5, 3, 1, 20, 'regular', 'scheduled', NOW()), -- 周三第4节 体育
(1, 1, 5, 1, 9, 6, 5, 1, 20, 'regular', 'scheduled', NOW()), -- 周五第5节 音乐
(1, 1, 6, 2, 10, 7, 2, 1, 20, 'regular', 'scheduled', NOW()); -- 周二第6节 美术

-- 提交所有更改
COMMIT;

-- 显示初始化完成信息
SELECT '数据库初始化完成！' as message;
