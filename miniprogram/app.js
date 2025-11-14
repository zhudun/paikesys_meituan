App({
  globalData: {
    userInfo: null,
    token: null,
    baseUrl: 'https://your-domain.com/api',
    isLogin: false
  },

  onLaunch(options) {
    console.log('小程序启动', options)
    
    // 检查登录状态
    this.checkLoginStatus()
    
    // 获取系统信息
    this.getSystemInfo()
  },

  onShow(options) {
    console.log('小程序显示', options)
  },

  onHide() {
    console.log('小程序隐藏')
  },

  onError(msg) {
    console.error('小程序错误', msg)
  },

  // 检查登录状态
  checkLoginStatus() {
    const token = wx.getStorageSync('token')
    const userInfo = wx.getStorageSync('userInfo')
    
    if (token && userInfo) {
      this.globalData.token = token
      this.globalData.userInfo = userInfo
      this.globalData.isLogin = true
    }
  },

  // 获取系统信息
  getSystemInfo() {
    wx.getSystemInfo({
      success: (res) => {
        this.globalData.systemInfo = res
      }
    })
  },

  // 微信登录
  wxLogin() {
    return new Promise((resolve, reject) => {
      wx.login({
        success: (loginRes) => {
          if (loginRes.code) {
            // 调用后端接口进行登录
            this.request({
              url: '/auth/wechat-login',
              method: 'POST',
              data: {
                code: loginRes.code,
                user_type: 'student' // 默认学生类型
              }
            }).then(res => {
              if (res.code === 200) {
                this.globalData.token = res.data.token
                this.globalData.userInfo = res.data.user
                this.globalData.isLogin = true
                
                // 保存到本地存储
                wx.setStorageSync('token', res.data.token)
                wx.setStorageSync('userInfo', res.data.user)
                
                resolve(res.data)
              } else {
                reject(new Error(res.message))
              }
            }).catch(reject)
          } else {
            reject(new Error('获取微信登录码失败'))
          }
        },
        fail: reject
      })
    })
  },

  // 退出登录
  logout() {
    this.globalData.token = null
    this.globalData.userInfo = null
    this.globalData.isLogin = false
    
    wx.removeStorageSync('token')
    wx.removeStorageSync('userInfo')
  },

  // 网络请求封装
  request(options) {
    return new Promise((resolve, reject) => {
      const { url, method = 'GET', data = {}, header = {} } = options
      
      // 添加认证头
      if (this.globalData.token) {
        header.Authorization = `Bearer ${this.globalData.token}`
      }

      wx.request({
        url: this.globalData.baseUrl + url,
        method,
        data,
        header: {
          'Content-Type': 'application/json',
          ...header
        },
        success: (res) => {
          if (res.statusCode === 200) {
            resolve(res.data)
          } else if (res.statusCode === 401) {
            // token过期，重新登录
            this.logout()
            wx.showToast({
              title: '登录已过期',
              icon: 'none'
            })
            reject(new Error('登录已过期'))
          } else {
            reject(new Error(res.data.message || '请求失败'))
          }
        },
        fail: (err) => {
          wx.showToast({
            title: '网络错误',
            icon: 'none'
          })
          reject(err)
        }
      })
    })
  },

  // 显示加载中
  showLoading(title = '加载中...') {
    wx.showLoading({
      title,
      mask: true
    })
  },

  // 隐藏加载中
  hideLoading() {
    wx.hideLoading()
  },

  // 显示提示
  showToast(title, icon = 'success') {
    wx.showToast({
      title,
      icon,
      duration: 2000
    })
  },

  // 显示确认框
  showModal(options) {
    return new Promise((resolve) => {
      wx.showModal({
        title: '提示',
        ...options,
        success: (res) => {
          resolve(res.confirm)
        }
      })
    })
  }
})
