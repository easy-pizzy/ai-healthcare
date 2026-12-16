import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowRight, FileText, Megaphone } from 'lucide-react';
import { Reveal, RevealGroup, RevealItem } from './Reveal';
import { BlogCard } from '../pages/BlogPage';
import { NoticeRow } from '../pages/NoticePage';
import { listPosts, onStoreChange, type Post } from '../lib/contentStore';

/** 홈 화면에 보여줄 개수 */
const NOTICE_LIMIT = 5;
const BLOG_LIMIT = 3;

/** 홈 화면: 공지사항 영역 + 블로그 영역 (관리자 화면에서 "게시중"인 글만 노출) */
export function NewsSection() {
  const [notices, setNotices] = useState<Post[]>([]);
  const [failed, setFailed] = useState(false);
  const [blogs, setBlogs] = useState<Post[]>([]);

  useEffect(() => {
    const load = () => {
      listPosts('notice').then((l) => setNotices(l.filter((p) => p.status === 'published')));
      listPosts('blog', true).then(rows => { setBlogs(rows); setFailed(false); }).catch(() => setFailed(true));
    };
    load();
    return onStoreChange(load);
  }, []);

  return (
    <>
      {/* 공지사항 */}
      <section id="notices" className="py-20 bg-gray-50 scroll-mt-16 break-keep">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            icon={<Megaphone className="w-5 h-5 text-blue-600" />}
            iconBg="bg-blue-100"
            title="공지사항"
            desc="스마트 경로당 운영 관련 안내를 확인하세요"
            to="/notices"
          />
          <Reveal>
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              {notices.length === 0 ? (
                <p className="py-12 text-center text-sm text-gray-500">등록된 공지사항이 없습니다.</p>
              ) : (
                <ul className="divide-y divide-gray-100">
                  {notices.slice(0, NOTICE_LIMIT).map((p) => (
                    <li key={p.id}>
                      <NoticeRow post={p} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 블로그 */}
      <section id="blog" className="py-20 bg-white scroll-mt-16 break-keep">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            icon={<FileText className="w-5 h-5 text-purple-600" />}
            iconBg="bg-purple-100"
            title="블로그"
            desc="어르신 건강 정보와 스마트 경로당 소식을 전해드립니다"
            to="/blog"
          />
          {failed ? <p role="alert">블로그를 불러오지 못했습니다.</p> : blogs.length === 0 ? (
            <p className="py-12 text-center text-sm text-gray-500 bg-gray-50 rounded-2xl">등록된 블로그 글이 없습니다.</p>
          ) : (
            <RevealGroup key={blogs.length} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {blogs.slice(0, BLOG_LIMIT).map((p) => (
                <RevealItem key={p.id}>
                  <BlogCard post={p} />
                </RevealItem>
              ))}
            </RevealGroup>
          )}
        </div>
      </section>
    </>
  );
}

function SectionHeading({
  icon,
  iconBg,
  title,
  desc,
  to,
}: {
  icon: ReactNode;
  iconBg: string;
  title: string;
  desc: string;
  to: string;
}) {
  return (
    <Reveal className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <div className={`p-2 rounded-lg ${iconBg}`}>{icon}</div>
          <h2 className="text-3xl font-bold text-gray-900">{title}</h2>
        </div>
        <p className="text-gray-600">{desc}</p>
      </div>
      <Link
        to={to}
        className="group inline-flex items-center gap-1 self-start sm:self-auto text-sm font-medium text-emerald-700 hover:text-emerald-800"
      >
        전체보기
        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
      </Link>
    </Reveal>
  );
}
