import request from '@/utils/request'

// 登录
export function login(data) {
  return request({
    url: '/auth/login',
    method: 'post',
    data
  })
}

// 获取用户信息
export function getUserInfo() {
  return request({
    url: '/auth/me',
    method: 'get'
  })
}

// 修改密码
export function updatePassword(data) {
  return request({
    url: '/auth/password',
    method: 'put',
    data
  })
}

// 刷新令牌
export function refreshToken() {
  return request({
    url: '/auth/refresh',
    method: 'post'
  })
}

// 微信登录
export function wechatLogin(data) {
  return request({
    url: '/auth/wechat-login',
    method: 'post',
    data
  })
}
