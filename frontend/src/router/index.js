import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录', requiresAuth: false }
  },
  {
    path: '/',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true },
    redirect: '/dashboard',
    children: [
      {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { title: '首页', icon: 'House' }
      },
      {
        path: '/users',
        name: 'Users',
        component: () => import('@/views/Users/index.vue'),
        meta: { title: '用户管理', icon: 'User', permission: 'user:view' }
      },
      {
        path: '/teachers',
        name: 'Teachers',
        component: () => import('@/views/Teachers/index.vue'),
        meta: { title: '教师管理', icon: 'Avatar', permission: 'teacher:view' }
      },
      {
        path: '/students',
        name: 'Students',
        component: () => import('@/views/Students/index.vue'),
        meta: { title: '学生管理', icon: 'UserFilled', permission: 'student:view' }
      },
      {
        path: '/classes',
        name: 'Classes',
        component: () => import('@/views/Classes/index.vue'),
        meta: { title: '班级管理', icon: 'School', permission: 'class:view' }
      },
      {
        path: '/courses',
        name: 'Courses',
        component: () => import('@/views/Courses/index.vue'),
        meta: { title: '课程管理', icon: 'Reading', permission: 'course:view' }
      },
      {
        path: '/classrooms',
        name: 'Classrooms',
        component: () => import('@/views/Classrooms/index.vue'),
        meta: { title: '教室管理', icon: 'OfficeBuilding', permission: 'classroom:view' }
      },
      {
        path: '/schedules',
        name: 'Schedules',
        component: () => import('@/views/Schedules/index.vue'),
        meta: { title: '排课管理', icon: 'Calendar', permission: 'schedule:view' },
        children: [
          {
            path: '',
            name: 'ScheduleList',
            component: () => import('@/views/Schedules/List.vue'),
            meta: { title: '排课列表' }
          },
          {
            path: 'auto',
            name: 'AutoSchedule',
            component: () => import('@/views/Schedules/Auto.vue'),
            meta: { title: '智能排课', permission: 'schedule:create' }
          },
          {
            path: 'timetable/:type/:id',
            name: 'Timetable',
            component: () => import('@/views/Schedules/Timetable.vue'),
            meta: { title: '课表查看' }
          }
        ]
      },
      {
        path: '/notifications',
        name: 'Notifications',
        component: () => import('@/views/Notifications/index.vue'),
        meta: { title: '通知管理', icon: 'Bell', permission: 'notification:view' }
      },
      {
        path: '/system',
        name: 'System',
        component: () => import('@/views/System/index.vue'),
        meta: { title: '系统设置', icon: 'Setting', permission: 'system:view' }
      }
    ]
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('@/views/Profile.vue'),
    meta: { title: '个人信息', requiresAuth: true }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/404.vue'),
    meta: { title: '页面不存在' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach(async (to, from, next) => {
  const userStore = useUserStore()
  
  // 设置页面标题
  document.title = to.meta.title ? `${to.meta.title} - 智能排课系统` : '智能排课系统'
  
  // 检查是否需要认证
  if (to.meta.requiresAuth !== false) {
    if (!userStore.isLoggedIn) {
      next('/login')
      return
    }
    
    // 检查权限
    if (to.meta.permission) {
      const hasPermission = userStore.hasPermission(to.meta.permission)
      if (!hasPermission) {
        ElMessage.error('权限不足')
        next(from.path)
        return
      }
    }
  }
  
  // 已登录用户访问登录页，重定向到首页
  if (to.path === '/login' && userStore.isLoggedIn) {
    next('/')
    return
  }
  
  next()
})

export default router
