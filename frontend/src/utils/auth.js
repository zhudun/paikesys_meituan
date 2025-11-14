import Cookies from 'js-cookie'

const TokenKey = 'schedule_system_token'

export function getToken() {
  return Cookies.get(TokenKey)
}

export function setToken(token) {
  return Cookies.set(TokenKey, token, { expires: 1 }) // 1天过期
}

export function removeToken() {
  return Cookies.remove(TokenKey)
}

// 本地存储工具函数
export function getStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch (error) {
    return localStorage.getItem(key)
  }
}

export function setStorage(key, value) {
  if (typeof value === 'object') {
    localStorage.setItem(key, JSON.stringify(value))
  } else {
    localStorage.setItem(key, value)
  }
}

export function removeStorage(key) {
  localStorage.removeItem(key)
}
