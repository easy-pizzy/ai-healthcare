import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ChevronRight, FileText, Megaphone, MessageSquare, Plus } from 'lucide-react';
import {
  INQUIRY_STATUS_LABEL,
  INQUIRY_STATUS_STYLE,
  POST_KIND_LABEL,
  formatDate,
  listInquiries,
  listPosts,
  onStoreChange,
  type Inquiry,
  type Post,
} from '../lib/contentStore';

/** 대시보드 상단: 문의 · 게시글 운영 현황 */
export function ContentOverview() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [failed, setFailed] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    const load = () => {
      listInquiries().then(setInquiries);
      listPosts().then(rows => { setPosts(rows); setFailed(false); }).catch(() => setFailed(true));
    };
    load();
    return onStoreChange(load);
  }, []);

  const pending = inquiries.filter((q) => q.status === 'pending').length;
  const published = (kind: Post['kind']) => posts.filter((p) => p.kind === kind && p.status === 'published').length;
  const drafts = posts.filter((p) => p.status === 'draft').length;

  if (failed) return <p role="alert">게시글 현황을 불러오지 못했습니다.</p>;
  const cards = [
    {
      to: '/admin/inquiries',
      icon: MessageSquare,
      tone: 'bg-red-50 text-red-600',
      label: '미답변 문의',
      value: pending,
      sub: `전체 ${inquiries.length}건`,
      highlight: pending > 0,
    },
    {
      to: '/admin/notices',
      icon: Megaphone,
      tone: 'bg-blue-50 text-blue-600',
      label: '게시중인 공지사항',
      value: published('notice'),
      sub: '홈페이지 노출 중',
    },
    {
      to: '/admin/blog',
      icon: FileText,
      tone: 'bg-purple-50 text-purple-600',
      label: '게시중인 블로그',
      value: published('blog'),
      sub: drafts ? `임시저장 ${drafts}건` : '홈페이지 노출 중',
    },
  ];

  return (
    <section className="mb-8 break-keep" aria-label="운영 현황">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {cards.map(({ to, icon: Icon, tone, label, value, sub, highlight }) => (
          <Link
            key={to}
            to={to}
            className={`group bg-white rounded-xl border p-5 flex items-center gap-4 hover:shadow-sm transition-all ${
              highlight ? 'border-red-200' : 'border-gray-200'
            }`}
          >
            <div className={`p-3 rounded-lg ${tone}`}>
              <Icon className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-600">{label}</p>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-500">{sub}</p>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-gray-500" />
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 최근 문의 */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="flex items-center justify-between p-5 border-b border-gray-200">
            <h2 className="font-bold text-gray-900">최근 문의</h2>
            <Link to="/admin/inquiries" className="text-sm text-emerald-700 hover:underline">
              전체보기
            </Link>
          </div>
          {inquiries.length === 0 ? (
            <p className="p-8 text-center text-sm text-gray-500">접수된 문의가 없습니다.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {inquiries.slice(0, 5).map((q) => (
                <li key={q.id} className="px-5 py-3 flex items-center gap-3">
                  <span className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full ${INQUIRY_STATUS_STYLE[q.status]}`}>
                    {INQUIRY_STATUS_LABEL[q.status]}
                  </span>
                  <p className="flex-1 min-w-0 text-sm text-gray-800 truncate">{q.message}</p>
                  <span className="shrink-0 text-xs text-gray-400">{formatDate(q.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 최근 게시글 + 바로 작성 */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="flex items-center justify-between p-5 border-b border-gray-200">
            <h2 className="font-bold text-gray-900">최근 게시글</h2>
            <div className="flex gap-2">
              <Link
                to="/admin/notices"
                className="inline-flex items-center gap-1 text-sm px-2.5 py-1 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
              >
                <Plus className="w-3.5 h-3.5" />
                공지
              </Link>
              <Link
                to="/admin/blog"
                className="inline-flex items-center gap-1 text-sm px-2.5 py-1 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
              >
                <Plus className="w-3.5 h-3.5" />
                블로그
              </Link>
            </div>
          </div>
          {posts.length === 0 ? (
            <p className="p-8 text-center text-sm text-gray-500">작성된 게시글이 없습니다.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {[...posts]
                .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
                .slice(0, 5)
                .map((p) => (
                  <li key={p.id} className="px-5 py-3 flex items-center gap-3">
                    <span className="shrink-0 text-xs text-gray-500 w-14">{POST_KIND_LABEL[p.kind]}</span>
                    <p className="flex-1 min-w-0 text-sm text-gray-800 truncate">
                      {p.title}
                      {p.status === 'draft' && <span className="ml-1.5 text-xs text-gray-400">(임시저장)</span>}
                    </p>
                    <span className="shrink-0 text-xs text-gray-400">{formatDate(p.updatedAt)}</span>
                  </li>
                ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
