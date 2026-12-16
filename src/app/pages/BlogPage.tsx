import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowLeft, ArrowRight, Calendar, FileText } from 'lucide-react';
import { SubPageLayout } from '../components/SiteLayout';
import { PostThumbnail } from '../components/PostThumbnail';
import { formatDate, listPosts, onStoreChange, type Post } from '../lib/contentStore';

/** /blog — 목록, /blog?id=글번호 — 글 보기 */
export function BlogPage() {
  const [params] = useSearchParams();
  const id = params.get('id');
  const [failed, setFailed] = useState(false);
  const [posts, setPosts] = useState<Post[] | null>(null);

  useEffect(() => {
    const load = () => listPosts('blog', true).then(rows => { setPosts(rows); setFailed(false); }).catch(() => setFailed(true));
    load();
    return onStoreChange(load);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [id]);

  return (
    <SubPageLayout title="블로그" description="어르신 건강 정보와 스마트 경로당 소식을 전해드립니다">
      {failed ? <p role="alert">블로그를 불러오지 못했습니다.</p> : posts === null ? null : id ? <BlogDetail posts={posts} id={id} /> : <BlogList posts={posts} />}
    </SubPageLayout>
  );
}

function BlogList({ posts }: { posts: Post[] }) {
  if (posts.length === 0) {
    return (
      <div className="py-20 text-center text-gray-500">
        <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
        등록된 블로그 글이 없습니다.
      </div>
    );
  }
  return (
    <>
      <p className="text-sm text-gray-500 mb-6">
        총 <strong className="text-gray-900">{posts.length}</strong>개의 글
      </p>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((p) => (
          <li key={p.id}>
            <BlogCard post={p} />
          </li>
        ))}
      </ul>
    </>
  );
}

/** 블로그 카드 (홈 화면에서도 사용) */
export function BlogCard({ post }: { post: Post }) {
  return (
    <Link
      to={{ pathname: '/blog', search: `?id=${post.id}` }}
      className="group h-full flex flex-col bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-lg hover:border-emerald-200 transition-all"
    >
      <PostThumbnail src={post.thumbnail} alt="" className="group-hover:[&_img]:scale-105 [&_img]:transition-transform [&_img]:duration-500" />
      <div className="p-5 flex flex-col flex-1">
        <span className="flex items-center gap-1 text-xs text-gray-500 mb-2">
          <Calendar className="w-3.5 h-3.5" />
          {formatDate(post.createdAt)}
        </span>
        <span className="block text-lg font-bold text-gray-900 group-hover:text-emerald-700 mb-2 line-clamp-2">{post.title}</span>
        <span className="block text-sm text-gray-600 line-clamp-2 flex-1">{post.content}</span>
        <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-emerald-700">
          자세히 보기
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </span>
      </div>
    </Link>
  );
}

function BlogDetail({ posts, id }: { posts: Post[]; id: string }) {
  const index = posts.findIndex((p) => p.id === id);
  const post = posts[index];

  if (!post) {
    return (
      <div className="py-20 text-center">
        <p className="text-gray-600 mb-6">글을 찾을 수 없습니다. 삭제되었거나 비공개로 바뀌었을 수 있어요.</p>
        <BackToList />
      </div>
    );
  }

  const newer = posts[index - 1];
  const older = posts[index + 1];

  return (
    <article className="max-w-3xl mx-auto">
      <BackToList />
      <h2 className="text-3xl font-bold text-gray-900 mt-6 mb-3 leading-snug">{post.title}</h2>
      <p className="flex items-center gap-1.5 text-sm text-gray-500 mb-8">
        <Calendar className="w-4 h-4" />
        {formatDate(post.createdAt)} · {post.author}
      </p>
      {post.thumbnail && <PostThumbnail src={post.thumbnail} alt={post.title} className="rounded-2xl mb-8" />}
      <div className="text-gray-700 text-lg leading-relaxed whitespace-pre-line">{post.content}</div>

      <nav className="mt-12 pt-6 border-t border-gray-200 grid grid-cols-1 sm:grid-cols-2 gap-3" aria-label="다른 글">
        {older ? <NeighborLink post={older} label="이전 글" /> : <span />}
        {newer && <NeighborLink post={newer} label="다음 글" alignRight />}
      </nav>
    </article>
  );
}

function NeighborLink({ post, label, alignRight }: { post: Post; label: string; alignRight?: boolean }) {
  return (
    <Link
      to={{ pathname: '/blog', search: `?id=${post.id}` }}
      className={`block rounded-xl border border-gray-200 p-4 hover:border-emerald-300 hover:bg-emerald-50/40 ${alignRight ? 'sm:text-right' : ''}`}
    >
      <span className="text-xs text-gray-500">{label}</span>
      <span className="block font-medium text-gray-900 line-clamp-1">{post.title}</span>
    </Link>
  );
}

function BackToList() {
  return (
    <Link to="/blog" className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900">
      <ArrowLeft className="w-4 h-4" />
      목록으로
    </Link>
  );
}
