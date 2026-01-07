import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

// Lazy-loaded layouts
const DefaultLayout = () => import('@/layouts/DefaultLayout.vue')

// Core routes
const coreRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/br-02'
  }
]

// BR-02 Module Routes (專案計畫管理)
const br02Routes: RouteRecordRaw[] = [
  {
    path: '/br-02',
    component: DefaultLayout,
    meta: {
      module: 'br-02',
      title: '專案計畫管理'
    },
    children: [
      {
        path: '',
        name: 'ProjectList',
        component: () => import('@/modules/br-02/pages/ProjectList.vue'),
        meta: {
          title: '專案總覽'
        }
      },
      {
        path: 'project/:id',
        name: 'ProjectDetail',
        component: () => import('@/modules/br-02/pages/ProjectDetail.vue'),
        meta: {
          title: '專案詳情'
        }
      },
      {
        path: 'categories',
        name: 'ProjectCategories',
        component: () => import('@/modules/br-02/pages/ProjectCategories.vue'),
        meta: {
          title: '專案類別'
        }
      },
      {
        path: 'calendar',
        name: 'ProjectCalendar',
        component: () => import('@/modules/br-02/pages/ProjectCalendar.vue'),
        meta: {
          title: '行事曆'
        }
      }
    ]
  }
]

// Combine all routes
const routes: RouteRecordRaw[] = [
  ...coreRoutes,
  ...br02Routes,
  // 404 fallback
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/pages/NotFound.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }
    return { top: 0 }
  }
})

// Navigation guard for page title
router.beforeEach((to, _from, next) => {
  const baseTitle = '軌道電力資訊管理系統'
  const pageTitle = to.meta.title as string | undefined
  document.title = pageTitle ? `${pageTitle} - ${baseTitle}` : baseTitle
  next()
})

export default router
