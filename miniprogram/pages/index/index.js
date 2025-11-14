const app = getApp()

Page({
  data: {
    userInfo: null,
    weekSchedule: [],
    currentWeek: 1,
    loading: false,
    hasLogin: false
  },

  onLoad() {
    this.checkLoginStatus()
  },

  onShow() {
    if (this.data.hasLogin) {
      this.loadUserInfo()
      this.loadWeekSchedule()
    }
  },

  // 检查登录状态
  checkLoginStatus() {
    const hasLogin = app.globalData.isLogin
    const userInfo = app.globalData.userInfo
    
    this.setData({
      hasLogin,
      userInfo
    })

    if (hasLogin) {
      this.loadWeekSchedule()
    }
  },

  // 加载用户信息
  loadUserInfo() {
    this.setData({
      userInfo: app.globalData.userInfo
    })
  },

  // 加载本周课表
  loadWeekSchedule() {
    this.setData({ loading: true })
    
    app.request({
      url: '/schedules/student/' + this.data.userInfo.id,
      method: 'GET'
    }).then(res => {
      if (res.code === 200) {
        const timetable = res.data.timetable
        const weekSchedule = this.formatWeekSchedule(timetable)
        
        this.setData({
          weekSchedule,
          loading: false
        })
      }
    }).catch(() => {
      this.setData({ loading: false })
    })
  },

  // 格式化周课表
  formatWeekSchedule(timetable) {
    const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    const timeSlots = ['上午第1节', '上午第2节', '上午第3节', '下午第1节', '下午第2节', '下午第3节']
    
    const schedule = []
    
    for (let day = 1; day <= 7; day++) {
      const daySchedule = {
        day: weekDays[day - 1],
        dayNum: day,
        courses: []
      }

      for (let slot = 1; slot <= 6; slot++) {
        const courses = timetable[day] && timetable[day][slot] || []
        
        daySchedule.courses.push({
          timeSlot: timeSlots[slot - 1],
          slotNum: slot,
          courses: courses.map(course => ({
            name: course.course_name,
            teacher: course.teacher_name,
            classroom: course.classroom_name,
            time: `${course.start_time}-${course.end_time}`
          }))
        })
      }
      
      schedule.push(daySchedule)
    }
    
    return schedule
  },

  // 登录
  handleLogin() {
    app.showLoading('登录中...')
    
    app.wxLogin().then(userInfo => {
      app.hideLoading()
      this.setData({
        hasLogin: true,
        userInfo
      })
      this.loadWeekSchedule()
      app.showToast('登录成功')
    }).catch(err => {
      app.hideLoading()
      app.showToast(err.message || '登录失败')
    })
  },

  // 查看详情
  viewCourseDetail(e) {
    const { course } = e.currentTarget.dataset
    if (course && course.length > 0) {
      const detail = course[0]
      wx.showModal({
        title: detail.name,
        content: `教师：${detail.teacher}\n教室：${detail.classroom}\n时间：${detail.time}`,
        showCancel: false
      })
    }
  },

  // 查看完整课表
  viewFullSchedule() {
    wx.navigateTo({
      url: '/pages/schedule/schedule'
    })
  },

  // 查看通知
  viewNotifications() {
    wx.navigateTo({
      url: '/pages/notifications/notifications'
    })
  },

  // 个人中心
  viewProfile() {
    wx.navigateTo({
      url: '/pages/profile/profile'
    })
  },

  // 下拉刷新
  onPullDownRefresh() {
    if (this.data.hasLogin) {
      this.loadWeekSchedule()
    }
    wx.stopPullDownRefresh()
  }
})
