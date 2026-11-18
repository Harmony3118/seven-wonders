import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { useGameStore } from '@/stores/game.ts'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/about',
      name: 'about',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/AboutView.vue'),
    },
    {
      path: '/new',
      name: 'new',
      component: () => import('../views/NewGameView.vue'),
    },
    {
      path: '/join/:token',
      name: 'join',
      component: () => import('../views/JoinView.vue'),
    },
    {
      // path: '/game/:token',
      path: '/game',
      name: 'player-game',
      component: () => import('../views/PlayersView.vue'),
    },
  ],
})

export default router
