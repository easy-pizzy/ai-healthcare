import { useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { Heart, Menu, X } from 'lucide-react';

/* ------------------------------------------------------------------ */
/* GNB 메뉴 — 순서·이름을 바꾸려면 여기만 고치면 됩니다                    */
/*  section: 홈 화면 안의 영역으로 스크롤 / to: 별도 페이지로 이동          */
/* ------------------------------------------------------------------ */
type NavItem = { label: string; section?: string; to?: string };

export const NAV_ITEMS: NavItem[] = [
  { label: '소개', section: 'top' },
  { label: '기능', section: 'features' },
  { label: '접속하기', section: 'access' },
  { label: '공지사항', to: '/notices' },
  { label: '블로그', to: '/blog' },
];

/** 홈 화면 영역으로 이동 (다른 페이지에 있으면 홈으로 간 뒤 스크롤) */
function useSectionLink() {
  const location = useLocation();
  const navigate = useNavigate();
  return (section: string) => (e: MouseEvent) => {
    e.preventDefault();
    if (location.pathname === '/') {
      if (section === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
      else document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      navigate(section === 'top' ? '/' : { pathname: '/', hash: section });
    }
  };
}

/** 홈 화면에 #영역 주소로 들어왔을 때 그 영역으로 스크롤 */
export function useScrollToHash() {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const id = window.setTimeout(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
    return () => window.clearTimeout(id);
  }, [hash]);
}

export function SiteHeader() {
  const location = useLocation();
  const goSection = useSectionLink();
  const [open, setOpen] = useState(false);

  // 페이지가 바뀌면 모바일 메뉴 닫기
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const isActive = (item: NavItem) => !!item.to && location.pathname.replace(/\/$/, '').startsWith(item.to);

  const linkClass = (item: NavItem) =>
    `text-sm font-medium transition-colors ${
      isActive(item) ? 'text-emerald-700' : 'text-gray-700 hover:text-gray-900'
    }`;

  const renderLink = (item: NavItem, extra = '') =>
    item.to ? (
      <Link
        key={item.label}
        to={item.to}
        aria-current={isActive(item) ? 'page' : undefined}
        className={`${linkClass(item)} ${extra}`}
      >
        {item.label}
      </Link>
    ) : (
      <a
        key={item.label}
        href={`#${item.section}`}
        onClick={(e) => {
          setOpen(false);
          goSection(item.section!)(e);
        }}
        className={`${linkClass(item)} ${extra}`}
      >
        {item.label}
      </a>
    );

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="bg-white border-b border-gray-200 sticky top-0 z-50 break-keep"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" onClick={goSection('top')} className="flex items-center gap-3 min-w-0">
            <div className="bg-emerald-500 p-2 rounded-lg shrink-0">
              <Heart className="w-6 h-6 text-white" fill="white" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-lg text-gray-900 truncate">하동군 스마트 경로당</p>
              <p className="text-xs text-gray-500">헬스케어 포털</p>
            </div>
          </Link>

          {/* 데스크톱 메뉴 */}
          <div className="hidden md:flex items-center gap-6">
            {NAV_ITEMS.map((item) => renderLink(item))}
            <Link
              to="/admin"
              className="bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-600 transition-colors"
            >
              로그인
            </Link>
          </div>

          {/* 모바일 메뉴 버튼 */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? '메뉴 닫기' : '메뉴 열기'}
            aria-expanded={open}
            className="md:hidden p-2 -mr-2 text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* 모바일 메뉴 */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden border-t border-gray-100 bg-white"
          >
            <div className="px-4 py-2 flex flex-col">
              {NAV_ITEMS.map((item) => renderLink(item, 'py-3 border-b border-gray-50 text-base'))}
              <Link
                to="/admin"
                className="my-3 text-center bg-emerald-500 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-emerald-600"
              >
                로그인
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

export function SiteFooter() {
  const goSection = useSectionLink();
  const linkCls = 'hover:text-white transition-colors';
  return (
    <footer className="bg-gray-900 text-gray-300 py-12 break-keep">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-emerald-500 p-2 rounded-lg">
                <Heart className="w-5 h-5 text-white" fill="white" />
              </div>
              <div>
                <p className="font-bold text-white">하동군 스마트 경로당</p>
                <p className="text-xs text-gray-400">헬스케어 포털</p>
              </div>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              하동군 어르신들의 건강하고 행복한 일상을 위한
              <br />
              스마트 헬스케어 통합 관리 시스템
            </p>
          </div>

          <div>
            <p className="font-bold text-white mb-4">바로가기</p>
            <ul className="space-y-2 text-sm">
              {NAV_ITEMS.map((item) => (
                <li key={item.label}>
                  {item.to ? (
                    <Link to={item.to} className={linkCls}>
                      {item.label}
                    </Link>
                  ) : (
                    <a href={`#${item.section}`} onClick={goSection(item.section!)} className={linkCls}>
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
              <li>
                <a href="#contact" onClick={goSection('contact')} className={linkCls}>
                  문의하기
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-bold text-white mb-4">고객지원</p>
            <ul className="space-y-2 text-sm">
              <li><a href="#faq" className={linkCls}>자주 묻는 질문</a></li>
              <li><a href="#privacy" className={linkCls}>개인정보처리방침</a></li>
              <li><a href="#terms" className={linkCls}>이용약관</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8">
          <p className="text-sm text-gray-400 text-center">© 2026 하동군청. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

/** 블로그 · 공지사항 같은 하위 페이지 공통 틀 */
export function SubPageLayout({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);
  return (
    <div className="min-h-screen bg-white flex flex-col overflow-x-clip">
      <SiteHeader />
      <header className="bg-gradient-to-br from-emerald-50 via-white to-blue-50 border-b border-gray-100 break-keep">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">{title}</h1>
          <p className="text-gray-600">{description}</p>
        </div>
      </header>
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 break-keep">{children}</main>
      <SiteFooter />
    </div>
  );
}
