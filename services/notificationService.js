const { Notification, NotificationTemplate, User, Student, Teacher } = require('../models');
const logger = require('../utils/logger');
const axios = require('axios');

class NotificationService {
  constructor() {
    this.wechatConfig = {
      appId: process.env.WECHAT_APP_ID,
      appSecret: process.env.WECHAT_APP_SECRET
    };
  }

  /**
   * 发送通知
   * @param {Object} params 通知参数
   * @param {Number|Array} params.recipient_ids 接收人ID列表
   * @param {String} params.recipient_type 接收人类型
   * @param {String} params.notification_type 通知类型
   * @param {String} params.title 通知标题
   * @param {String} params.content 通知内容
   * @param {Array} params.channels 发送渠道
   * @param {Object} params.variables 模板变量
   * @param {String} params.related_type 关联类型
   * @param {Number} params.related_id 关联ID
   */
  async sendNotification(params) {
    try {
      const {
        recipient_ids,
        recipient_type,
        notification_type,
        title,
        content,
        channels = ['system'],
        variables = {},
        related_type,
        related_id
      } = params;

      const recipientIdArray = Array.isArray(recipient_ids) ? recipient_ids : [recipient_ids];
      const results = [];

      // 为每个接收人创建通知记录
      for (const recipientId of recipientIdArray) {
        // 获取接收人信息
        const recipient = await this.getRecipient(recipientId, recipient_type);
        if (!recipient) {
          logger.warn(`接收人不存在: ${recipientId}, type: ${recipient_type}`);
          continue;
        }

        // 处理模板内容
        const processedContent = this.processTemplate(content, variables);
        const processedTitle = this.processTemplate(title, variables);

        // 创建通知记录
        const notification = await Notification.create({
          recipient_id: recipientId,
          recipient_type,
          notification_type,
          title: processedTitle,
          content: processedContent,
          send_channel: 'system', // 默认系统通知
          send_status: 'pending',
          related_type,
          related_id
        });

        // 根据渠道发送通知
        for (const channel of channels) {
          await this.sendByChannel({
            notification,
            recipient,
            channel,
            variables
          });
        }

        results.push(notification);
      }

      return {
        success: true,
        data: results
      };
    } catch (error) {
      logger.error('发送通知失败:', error);
      throw error;
    }
  }

  /**
   * 根据渠道发送通知
   */
  async sendByChannel({ notification, recipient, channel, variables }) {
    try {
      let result = { success: false, message: '' };

      switch (channel) {
        case 'wechat':
          result = await this.sendWechatNotification(notification, recipient, variables);
          break;
        case 'sms':
          result = await this.sendSMSNotification(notification, recipient);
          break;
        case 'email':
          result = await this.sendEmailNotification(notification, recipient);
          break;
        case 'system':
          result = { success: true, message: '系统通知创建成功' };
          break;
        default:
          result = { success: false, message: '不支持的通知渠道' };
      }

      // 更新通知状态
      await notification.update({
        send_channel: channel,
        send_status: result.success ? 'sent' : 'failed',
        send_time: result.success ? new Date() : null
      });

      return result;
    } catch (error) {
      logger.error(`发送${channel}通知失败:`, error);
      await notification.update({
        send_channel: channel,
        send_status: 'failed'
      });
      throw error;
    }
  }

  /**
   * 发送微信通知
   */
  async sendWechatNotification(notification, recipient, variables) {
    try {
      if (!recipient.wechat_openid) {
        return { success: false, message: '用户未绑定微信' };
      }

      // 获取访问令牌
      const accessToken = await this.getWechatAccessToken();
      if (!accessToken) {
        return { success: false, message: '获取微信访问令牌失败' };
      }

      // 获取通知模板
      const template = await NotificationTemplate.findOne({
        where: { template_type: notification.notification_type }
      });

      // 构建微信模板消息数据
      const templateData = {
        touser: recipient.wechat_openid,
        template_id: template ? template.wechat_template_id : 'default_template_id',
        data: this.buildWechatTemplateData(notification, variables)
      };

      // 发送模板消息
      const response = await axios.post(
        `https://api.weixin.qq.com/cgi-bin/message/template/send?access_token=${accessToken}`,
        templateData
      );

      if (response.data.errcode === 0) {
        logger.info(`微信通知发送成功: ${recipient.wechat_openid}`);
        return { success: true, message: '微信通知发送成功' };
      } else {
        logger.error(`微信通知发送失败: ${response.data.errmsg}`);
        return { success: false, message: response.data.errmsg };
      }
    } catch (error) {
      logger.error('发送微信通知异常:', error);
      return { success: false, message: '发送微信通知异常' };
    }
  }

  /**
   * 发送短信通知
   */
  async sendSMSNotification(notification, recipient) {
    try {
      // 这里可以集成阿里云、腾讯云等短信服务
      // 示例代码，需要根据实际短信服务商API调整
      
      if (!recipient.phone) {
        return { success: false, message: '用户手机号为空' };
      }

      // 模拟短信发送
      logger.info(`模拟发送短信到 ${recipient.phone}: ${notification.content}`);
      
      return { success: true, message: '短信发送成功' };
    } catch (error) {
      logger.error('发送短信通知失败:', error);
      return { success: false, message: '短信发送失败' };
    }
  }

  /**
   * 发送邮件通知
   */
  async sendEmailNotification(notification, recipient) {
    try {
      // 这里可以集成nodemailer等邮件服务
      if (!recipient.email) {
        return { success: false, message: '用户邮箱为空' };
      }

      // 模拟邮件发送
      logger.info(`模拟发送邮件到 ${recipient.email}: ${notification.title}`);
      
      return { success: true, message: '邮件发送成功' };
    } catch (error) {
      logger.error('发送邮件通知失败:', error);
      return { success: false, message: '邮件发送失败' };
    }
  }

  /**
   * 获取微信访问令牌
   */
  async getWechatAccessToken() {
    try {
      const response = await axios.get(
        `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${this.wechatConfig.appId}&secret=${this.wechatConfig.appSecret}`
      );

      if (response.data.access_token) {
        return response.data.access_token;
      } else {
        logger.error('获取微信访问令牌失败:', response.data);
        return null;
      }
    } catch (error) {
      logger.error('获取微信访问令牌异常:', error);
      return null;
    }
  }

  /**
   * 构建微信模板消息数据
   */
  buildWechatTemplateData(notification, variables) {
    return {
      first: {
        value: notification.title,
        color: '#173177'
      },
      keyword1: {
        value: new Date().toLocaleString(),
        color: '#173177'
      },
      keyword2: {
        value: notification.content,
        color: '#173177'
      },
      remark: {
        value: '请及时查看',
        color: '#173177'
      }
    };
  }

  /**
   * 获取接收人信息
   */
  async getRecipient(recipientId, recipientType) {
    try {
      switch (recipientType) {
        case 'teacher':
          const teacher = await Teacher.findOne({
            where: { id: recipientId },
            include: [{
              model: User,
              as: 'User',
              attributes: ['id', 'real_name', 'phone', 'email', 'wechat_openid']
            }]
          });
          return teacher ? teacher.User : null;
          
        case 'student':
          const student = await Student.findOne({
            where: { id: recipientId },
            include: [{
              model: User,
              as: 'User',
              attributes: ['id', 'real_name', 'phone', 'email', 'wechat_openid']
            }]
          });
          return student ? student.User : null;
          
        case 'parent':
          // 家长信息在学生表中
          const studentWithParent = await Student.findOne({
            where: { id: recipientId },
            attributes: ['parent_name', 'parent_phone', 'parent_wechat']
          });
          if (studentWithParent) {
            return {
              id: recipientId,
              real_name: studentWithParent.parent_name,
              phone: studentWithParent.parent_phone,
              wechat_openid: studentWithParent.parent_wechat
            };
          }
          return null;
          
        case 'admin':
          return await User.findByPk(recipientId);
          
        default:
          return null;
      }
    } catch (error) {
      logger.error('获取接收人信息失败:', error);
      return null;
    }
  }

  /**
   * 处理模板内容
   */
  processTemplate(content, variables) {
    let processed = content;
    
    // 替换模板变量
    Object.keys(variables).forEach(key => {
      const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
      processed = processed.replace(regex, variables[key]);
    });
    
    return processed;
  }

  /**
   * 获取用户通知列表
   */
  async getUserNotifications(userId, userType, options = {}) {
    try {
      const {
        page = 1,
        limit = 20,
        unread_only = false,
        notification_type
      } = options;

      const where = {
        recipient_id: userId,
        recipient_type: userType
      };

      if (unread_only) {
        where.send_status = 'sent';
        where.read_time = null;
      }

      if (notification_type) {
        where.notification_type = notification_type;
      }

      const { count, rows } = await Notification.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: (parseInt(page) - 1) * parseInt(limit),
        order: [['created_at', 'DESC']]
      });

      return {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        notifications: rows
      };
    } catch (error) {
      logger.error('获取用户通知列表失败:', error);
      throw error;
    }
  }

  /**
   * 标记通知为已读
   */
  async markAsRead(notificationId, userId) {
    try {
      const notification = await Notification.findOne({
        where: {
          id: notificationId,
          recipient_id: userId
        }
      });

      if (!notification) {
        throw new Error('通知不存在或无权限');
      }

      await notification.update({
        read_time: new Date(),
        send_status: 'read'
      });

      return notification;
    } catch (error) {
      logger.error('标记通知已读失败:', error);
      throw error;
    }
  }

  /**
   * 批量标记通知为已读
   */
  async markAllAsRead(userId, userType) {
    try {
      await Notification.update(
        {
          read_time: new Date(),
          send_status: 'read'
        },
        {
          where: {
            recipient_id: userId,
            recipient_type: userType,
            read_time: null
          }
        }
      );

      return { success: true, message: '已标记所有通知为已读' };
    } catch (error) {
      logger.error('批量标记通知已读失败:', error);
      throw error;
    }
  }

  /**
   * 获取未读通知数量
   */
  async getUnreadCount(userId, userType) {
    try {
      const count = await Notification.count({
        where: {
          recipient_id: userId,
          recipient_type: userType,
          send_status: 'sent',
          read_time: null
        }
      });

      return count;
    } catch (error) {
      logger.error('获取未读通知数量失败:', error);
      throw error;
    }
  }

  /**
   * 发送排课通知
   */
  async sendScheduleNotification(params) {
    const {
      recipient_ids,
      recipient_type,
      schedule_type = 'schedule_publish',
      schedule_info,
      variables = {}
    } = params;

    let title, content;

    switch (schedule_type) {
      case 'schedule_publish':
        title = '课表发布通知';
        content = `您有新的课表已发布，{{semester}} 学期的课表已安排完成，请及时查看。`;
        break;
      case 'schedule_change':
        title = '课表变更通知';
        content = `您的课程 {{course_name}} 时间有变更，原时间：{{old_time}}，新时间：{{new_time}}，请注意查收。`;
        break;
      default:
        title = '课表通知';
        content = '课表有更新，请及时查看。';
    }

    return await this.sendNotification({
      recipient_ids,
      recipient_type,
      notification_type: 'schedule',
      title,
      content,
      channels: ['system', 'wechat'],
      variables: {
        ...variables,
        ...schedule_info
      },
      related_type: 'schedule',
      related_id: schedule_info?.schedule_id
    });
  }
}

module.exports = new NotificationService();
