import { defineStore } from 'pinia'
import { login, getUserInfo } from '@/api/auth'
import { getToken, setToken, removeToken } from '@/utils/auth'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: getToken(),
    user: null,
    roles: [],
    permissions: []
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
    userRoles: (state) => state.roles || [],
    userPermissions: (state) => state.permissions || [],
    isAdmin: (state) => state.user?.user_type === 'admin',
    realName: (state) => state.user?.real_name || '',
    avatar: (state) => state.user?.avatar || ''
  },

  actions: {
    // 登录
    async login(loginForm) {
      try {
        const { data } = await login(loginForm)
        this.token = data.token
        this.user = data.user
        this.roles = data.user.roles || []
        
        // 提取权限
        this.permissions = this.roles.reduce((perms, role) => {
          if (role.permissions && Array.isArray(role.permissions)) {
            return [...perms, ...role.permissions]
          }
          return perms
        }, [])
        
        setToken(data.token)
        return data
      } catch (error) {
        throw error
      }
    },

    // 获取用户信息
    async getUserInfo() {
      try {
        const { data } = await getUserInfo()
        this.user = data.user
        this.roles = data.user.roles || []
        
        // 提取权限
        this.permissions = this.roles.reduce((perms, role) => {
          if (role.permissions && Array.isArray(role.permissions)) {
            return [...perms, ...role.permissions]
          }
          return perms
        }, [])
        
        return data
      } catch (error) {
        this.logout()
        throw error
      }
    },

    // 检查登录状态
    async checkLogin() {
      if (this.token) {
        try {
          await this.getUserInfo()
        } catch (error) {
          this.logout()
        }
      }
    },

    // 登出
    logout() {
      this.token = ''
      this.user = null
      this.roles = []
      this.permissions = []
      removeToken()
    },

    // 检查权限
    hasPermission(permission) {
      if (!permission) return true
      
      // 管理员拥有所有权限
      if (this.isAdmin) return true
      
      // 检查是否有通配符权限
      if (this.permissions.includes('*')) return true
      
      // 检查具体权限
      return this.permissions.includes(permission)
    },

    // 检查角色
    hasRole(role) {
      if (!role) return true
      return this.roles.some(r => r.role_code === role)
    },

    // 检查任一角色
    hasAnyRole(roles) {
      if (!roles || !Array.isArray(roles)) return true
      return roles.some(role => this.hasRole(role))
    }
  }
})
