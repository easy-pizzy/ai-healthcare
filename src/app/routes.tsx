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
import { NotFoundPage } from './pages/NotFoundPage';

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
  },
  {
    // 위에 없는 주소는 모두 '페이지를 찾을 수 없어요' 화면으로
    path: '*',
    Component: NotFoundPage
  }
], {
  // GitHub Pages 하위 경로(/저장소이름)에서도 주소가 맞도록 설정
  basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/',
});
