import SplashView from './views/SplashView.vue'
import WelcomeView from './views/WelcomeView.vue'
import GuidelinesView from './views/GuidelinesView.vue'
import LoginView from './views/LoginView.vue'
import EmailView from './views/EmailView.vue'
import PolicyView from './views/PolicyView.vue'

export const routes = [
  { path: '/', name: 'splash', component: SplashView },
  { path: '/welcome', name: 'welcome', component: WelcomeView },
  { path: '/guidelines', name: 'guidelines', component: GuidelinesView },
  { path: '/login', name: 'login', component: LoginView },
  { path: '/email', name: 'email', component: EmailView },
  {
    path: '/community-guidelines',
    name: 'community-guidelines',
    component: GuidelinesView,
    meta: { private: true }
  },
  { path: '/terms', name: 'terms', component: PolicyView },
  { path: '/privacy', name: 'privacy', component: PolicyView },
  {
    path: '/discover',
    name: 'discover',
    component: () => import('./views/DiscoverView.vue'),
    meta: { tab: true }
  },
  { path: '/saved', name: 'saved', component: () => import('./views/SavedView.vue'), meta: { private: true } },
  { path: '/live', name: 'live', component: () => import('./views/LiveView.vue'), meta: { tab: true } },
  { path: '/inbox', name: 'inbox', component: () => import('./views/InboxView.vue'), meta: { tab: true } },
  {
    path: '/profile',
    name: 'profile',
    component: () => import('./views/ProfileView.vue'),
    meta: { tab: true }
  },
  { path: '/write', name: 'write', component: () => import('./views/WriteView.vue'), meta: { private: true } },
  { path: '/post', name: 'post', component: () => import('./views/PostView.vue'), meta: { private: true } },
  {
    path: '/setup',
    name: 'setup',
    component: () => import('./views/ProfileForm.vue'),
    meta: { private: true }
  },
  {
    path: '/account/edit',
    name: 'edit',
    component: () => import('./views/ProfileForm.vue'),
    meta: { private: true }
  },
  {
    path: '/person/:id',
    name: 'person',
    component: () => import('./views/PersonView.vue'),
    meta: { private: true }
  },
  {
    path: '/letter/:id',
    name: 'letter',
    component: () => import('./views/LetterView.vue'),
    meta: { private: true }
  },
  {
    path: '/world',
    name: 'world',
    component: () => import('./views/CommunityView.vue'),
    meta: { private: true }
  },
  {
    path: '/room/:id',
    name: 'room',
    component: () => import('./views/CommunityView.vue'),
    meta: { private: true }
  },
  {
    path: '/host',
    name: 'host',
    component: () => import('./views/CommunityView.vue'),
    meta: { private: true }
  },
  {
    path: '/account/:section(settings|wallet|drafts|friends|reports|blocked|delete|delivery)',
    name: 'account',
    component: () => import('./views/AccountView.vue'),
    meta: { private: true }
  },
  { path: '/:unknown(.*)', redirect: '/' }
]
