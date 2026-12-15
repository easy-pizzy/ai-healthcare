import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowLeft, Calendar, Megaphone, Pin } from 'lucide-react';
import { SubPageLayout } from '../components/SiteLayout';
import { formatDate, listPosts, onStoreChange, type Post } from '../lib/contentStore';

/** /notices — 목록, /notices?id=글번호 — 글 보기 */
export function NoticePage() {
  const [params] = useSearchParams();
  const id = params.get('id');
  const [posts, setPosts] = useState<Post[] | null>(null);

  useEffect(() => {
    const load = () => listPosts('notice').then((l) => setPosts(l.filter((p) => p.status === 'published')));
    load();
    return onStoreChange(load);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [id]);

  return (
    <SubPageLayout title="공지사항" description="스마트 경로당 운영 관련 안내를 확인하세요">
      {posts === null ? null : id ? <NoticeDetail posts={posts} id={id} /> : <NoticeList posts={posts} />}
    </SubPageLayout>
  );
}

/** 공지 목록 한 줄 (홈 화면에서도 사용) */
export function NoticeRow({ post, number }: { post: Post; number?: number }) {
  return (
    <Link
      to={{ pathname: '/notices', search: `?id=${post.id}` }}
      className="group flex items-center gap-4 px-4 sm:px-6 py-4 hover:bg-gray-50 transition-colors"
    >
      <span className="w-12 shrink-0 text-center text-sm text-gray-500 hidden sm:block">
        {post.pinned ? (
          <span className="inline-flex items-center gap-0.5 text-xs font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
            <Pin className="w-3 h-3" />
            중요
          </span>
        ) : (
          number
        )}
      </span>
      <span className="flex-1 min-w-0">
        <span className="flex items-center gap-1.5">
          {post.pinned && <Pin className="w-4 h-4 text-red-500 shrink-0 sm:hidden" aria-label="중요 공지" />}
          <span className={`truncate group-hover:text-emerald-700 ${post.pinned ? 'font-semibold text-gray-900' : 'text-gray-800'}`}>
            {post.title}
          </span>
        </span>
        <span className="sm:hidden text-xs text-gray-500">{formatDate(post.createdAt)}</span>
      </span>
      <span className="hidden sm:block shrink-0 text-sm text-gray-500">{formatDate(post.createdAt)}</span>
    </Link>
  );
}

function NoticeList({ posts }: { posts: Post[] }) {
  if (posts.length === 0) {
    return (
      <div className="py-20 text-center text-gray-500">
        <Megaphone className="w-12 h-12 mx-auto mb-3 text-gray-300" />
        등록된 공지사항이 없습니다.
      </div>
    );
  }
  // 일반 공지에 최신글이 큰 번호가 되도록 번호 매기기
  const normal = posts.filter((p) => !p.pinned);
  return (
    <>
      <p className="text-sm text-gray-500 mb-4">
        총 <strong className="text-gray-900">{posts.length}</strong>건
      </p>
      <div className="border-t-2 border-gray-900">
        <div className="hidden sm:flex items-center gap-4 px-6 py-3 bg-gray-50 border-b border-gray-200 text-sm font-medium text-gray-600">
          <span className="w-12 text-center">번호</span>
          <span className="flex-1">제목</span>
          <span>등록일</span>
        </div>
        <ul className="divide-y divide-gray-200 border-b border-gray-200">
          {posts.map((p) => (
            <li key={p.id}>
              <NoticeRow post={p} number={p.pinned ? undefined : normal.length - normal.indexOf(p)} />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function NoticeDetail({ posts, id }: { posts: Post[]; id: string }) {
  const index = posts.findIndex((p) => p.id === id);
  const post = posts[index];

  if (!post) {
    return (
      <div className="py-20 text-center">
        <p className="text-gray-600 mb-6">공지사항을 찾을 수 없습니다. 삭제되었거나 비공개로 바뀌었을 수 있어요.</p>
        <BackToList />
      </div>
    );
  }

  const prev = posts[index + 1];
  const next = posts[index - 1];

  return (
    <article>
      <div className="border-t-2 border-gray-900 border-b border-gray-200 px-2 sm:px-6 py-6">
        {post.pinned && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded-full mb-3">
            <Pin className="w-3 h-3" />
            중요 공지
          </span>
        )}
        <h2 className="text-2xl font-bold text-gray-900 leading-snug mb-3">{post.title}</h2>
        <p className="flex items-center gap-1.5 text-sm text-gray-500">
          <Calendar className="w-4 h-4" />
          {formatDate(post.createdAt)} · {post.author}
        </p>
      </div>
      <div className="px-2 sm:px-6 py-10 text-gray-700 leading-relaxed whitespace-pre-line min-h-[200px]">{post.content}</div>

      <ul className="border-t border-gray-200 divide-y divide-gray-200 border-b text-sm">
        {[
          { label: '이전글', p: prev },
          { label: '다음글', p: next },
        ].map(({ label, p }) => (
          <li key={label} className="flex items-center gap-4 px-2 sm:px-6 py-3">
            <span className="w-12 shrink-0 text-gray-500">{label}</span>
            {p ? (
              <Link to={{ pathname: '/notices', search: `?id=${p.id}` }} className="truncate text-gray-800 hover:text-emerald-700">
                {p.title}
              </Link>
            ) : (
              <span className="text-gray-400">{label}이 없습니다.</span>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-8 text-center">
        <Link
          to="/notices"
          className="inline-flex items-center gap-1 px-6 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
        >
          목록
        </Link>
      </div>
    </article>
  );
}

function BackToList() {
  return (
    <Link to="/notices" className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900">
      <ArrowLeft className="w-4 h-4" />
      목록으로
    </Link>
  );
}
