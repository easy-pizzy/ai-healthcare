import { Link } from 'react-router';
import { Home } from 'lucide-react';
import { SubPageLayout } from '../components/SiteLayout';

/** 없는 주소로 들어왔을 때 보여주는 화면 */
export function NotFoundPage() {
  return (
    <SubPageLayout title="페이지를 찾을 수 없어요" description="주소가 바뀌었거나 삭제된 페이지일 수 있습니다">
      <div className="py-16 text-center">
        <p className="text-6xl font-bold text-emerald-500 mb-4">404</p>
        <p className="text-gray-600 mb-8">입력하신 주소를 다시 확인하시거나, 홈에서 원하는 메뉴를 찾아보세요.</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-emerald-500 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-emerald-600 transition-colors"
        >
          <Home className="w-4 h-4" />
          홈으로 가기
        </Link>
      </div>
    </SubPageLayout>
  );
}
