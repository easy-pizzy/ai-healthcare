import { ServiceLogo } from './ServiceLogo';
import { LayoutDashboard, Users, Activity, Bell, User, LogOut, Menu, X, FileText, Megaphone, MessageSquare } from 'lucide-react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router';
import { useEffect, useState } from 'react';
import { useAdmin, logout } from '../lib/adminAuth';
import { listInquiries, onStoreChange } from '../lib/contentStore';

export function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  // 미답변 문의 개수 (사이드바 · 알림 배지)
  useEffect(() => {
    const load = () => listInquiries().then((list) => setPendingCount(list.filter((q) => q.status === 'pending').length));
    load();
    return onStoreChange(load);
  }, []);

  // 로그인하지 않았으면 로그인 화면으로
  const allowed = useAdmin();
  if (allowed === null) return null;
  if (!allowed) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  const handleLogout = async () => {
    try { await logout(); } catch { return alert('로그아웃에 실패했습니다. 다시 시도해 주세요.'); }
    navigate('/admin/login', { replace: true });
  };

  const menuItems: { path: string; icon: typeof Users; label: string; badge?: number; section?: string }[] = [
    {
      path: '/admin',
      icon: LayoutDashboard,
      label: '메인 대시보드'
    },
    {
      path: '/admin/members',
      icon: Users,
      label: '회원관리'
    },
    {
      path: '/admin/health',
      icon: Activity,
      label: '건강 정보 관리'
    },
    {
      path: '/admin/notices',
      icon: Megaphone,
      label: '공지사항 관리',
      section: '콘텐츠'
    },
    {
      path: '/admin/blog',
      icon: FileText,
      label: '블로그 관리'
    },
    {
      path: '/admin/inquiries',
      icon: MessageSquare,
      label: '문의 관리',
      badge: pendingCount,
      section: '고객 지원'
    }
  ];

  const isActive = (path: string) => {
    if (path === '/admin') {
      return location.pathname.replace(/\/$/, '') === '/admin';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
              <ServiceLogo />
              <div>
                <h1 className="font-bold text-lg text-gray-900">행복군 스마트 경로당</h1>
                <p className="text-xs text-gray-500">관리자 시스템</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Link
                to="/admin/inquiries"
                aria-label={pendingCount ? `미답변 문의 ${pendingCount}건` : '알림'}
                title={pendingCount ? `미답변 문의 ${pendingCount}건` : '새 알림 없음'}
                className="relative p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Bell className="w-5 h-5" />
                {pendingCount > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>}
              </Link>
              <div className="flex items-center gap-2 pl-4 border-l border-gray-200">
                <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-gray-900">관리자</p>
                  <p className="text-xs text-gray-500">행복군 보건소</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                title="로그아웃"
                aria-label="로그아웃"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Left Navigation Bar */}
        <aside
          className={`${
            isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0 fixed lg:sticky top-16 left-0 z-40 w-64 shrink-0 h-[calc(100vh-4rem)] bg-white border-r border-gray-200 transition-transform duration-300 ease-in-out`}
        >
          <nav className="p-4 space-y-1 overflow-y-auto max-h-[calc(100%-9rem)]">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);

              return (
                <div key={item.path}>
                {item.section && (
                  <p className="px-4 pt-4 pb-1 text-xs font-medium text-gray-400">{item.section}</p>
                )}
                <Link
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    active
                      ? 'bg-emerald-50 text-emerald-700 font-medium'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${active ? 'text-emerald-600' : 'text-gray-400'}`} />
                  <span className="flex-1">{item.label}</span>
                  {!!item.badge && (
                    <span className="min-w-5 h-5 px-1.5 rounded-full bg-red-500 text-white text-xs font-medium flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </Link>
                </div>
              );
            })}
          </nav>

          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
            <div className="bg-emerald-50 rounded-lg p-4">
              <h4 className="text-sm font-medium text-emerald-900 mb-1">시스템 상태</h4>
              <p className="text-xs text-emerald-700">정상 운영 중</p>
              <div className="mt-3 flex items-center gap-2">
                <div className="flex-1 bg-emerald-200 rounded-full h-2">
                  <div className="bg-emerald-600 h-2 rounded-full" style={{ width: '87%' }}></div>
                </div>
                <span className="text-xs font-medium text-emerald-700">87%</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Mobile Overlay */}
        {isMobileMenuOpen && (
          <div
            className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30 top-16"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 min-h-[calc(100vh-4rem)]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
