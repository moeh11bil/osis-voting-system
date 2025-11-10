import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import './assets/css/main.css'

// Import views
import HomeView from './views/HomeView.vue'
import VotingView from './views/VotingView.vue'
import AdminLoginView from './views/AdminLoginView.vue'
import AdminDashboardView from './views/AdminDashboardView.vue'
import ResultsView from './views/ResultsView.vue'

// Import protected route wrapper
import ProtectedRoute from './components/ProtectedRoute.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomeView
  },
  {
    path: '/voting',
    name: 'Voting',
    component: VotingView
  },
  {
    path: '/results',
    name: 'Results',
    component: ResultsView
  },
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: AdminLoginView
  },
  {
    path: '/admin/dashboard',
    name: 'AdminDashboard',
    component: ProtectedRoute,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'AdminDashboardMain',
        component: AdminDashboardView
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Check auth before each route
router.beforeEach((to, from, next) => {
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
  const token = localStorage.getItem('adminToken')
  
  // Prevent access to login page if already logged in
  if (to.name === 'AdminLogin' && token) {
    next('/admin/dashboard')
  }
  // Redirect admin who is logged in to dashboard when accessing public pages
  else if ((to.name === 'Home' || to.name === 'Voting' || to.name === 'Results') && token) {
    next('/admin/dashboard')
  }
  // Redirect to login if trying to access protected route without token
  else if (requiresAuth && !token) {
    next('/admin/login')
  } else {
    next()
  }
})

const app = createApp(App)
app.use(router)
app.mount('#app')