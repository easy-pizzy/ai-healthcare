import { createBrowserRouter } from 'react-router';
import { HomePage } from './components/HomePage';
import { AdminLayout } from './components/AdminLayout';
import { Dashboard } from './pages/Dashboard';
import { MemberManagement } from './pages/MemberManagement';
import { HealthInfoManagement } from './pages/HealthInfoManagement';
import { AdminLogin } from './pages/AdminLogin';
import { PostManagement } from './pages/PostManagement';
import { InquiryManagement } from './pages/InquiryManagement';
import { BlogPage } from './pages/BlogPage';
import { NoticePage } from './pages/NoticePage';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: HomePage
  },
  {
    path: '/blog',
    Component: BlogPage
  },
  {
    path: '/notices',
    Component: NoticePage
  },
  {
    path: '/admin/login',
    Component: AdminLogin
  },
  {
    path: '/admin',
    Component: AdminLayout,
    children: [
      {
        index: true,
        Component: Dashboard
      },
      {
        path: 'members',
        Component: MemberManagement
      },
      {
        path: 'health',
        Component: HealthInfoManagement
      },
      {
        path: 'blog',
        element: <PostManagement key="blog" kind="blog" />
      },
      {
        path: 'notices',
        element: <PostManagement key="notice" kind="notice" />
      },
      {
        path: 'inquiries',
        Component: InquiryManagement
      }
    ]
  }
], {
  // GitHub Pages 하위 경로(/ai-healthcare)에서도 주소가 맞도록 설정
  basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/',
});
