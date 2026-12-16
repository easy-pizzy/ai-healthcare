import { db } from '../lib/supabase';
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Edit, Eye, FileText, ImagePlus, Megaphone, Pin, Plus, Search, Trash2, X } from 'lucide-react';
import { PostThumbnail } from '../components/PostThumbnail';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../components/ui/dialog';
import {
  POST_KIND_LABEL,
  POST_STATUS_LABEL,
  deletePost, importBlogs,
  formatDate,
  imageFileToThumbnail,
  listPosts,
  onStoreChange,
  savePost,
  type Post,
  type PostKind,
  type PostStatus,
} from '../lib/contentStore';

const COPY: Record<PostKind, { title: string; desc: string; icon: typeof FileText }> = {
  blog: { title: '블로그 관리', desc: '홈페이지에 노출될 블로그 글을 작성하고 관리합니다', icon: FileText },
  notice: { title: '공지사항 관리', desc: '홈페이지에 노출될 공지사항을 작성하고 관리합니다', icon: Megaphone },
};

type Filter = 'all' | PostStatus;

export function PostManagement({ kind }: { kind: PostKind }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [failed, setFailed] = useState(false);
  const [editing, setEditing] = useState<Post | 'new' | null>(null);
  const [preview, setPreview] = useState<Post | null>(null);

  useEffect(() => {
    let version = 0;
    setPosts([]);
    const load = () => {
      const current = ++version;
      listPosts(kind).then(rows => {
        if (version === current) { setPosts(rows); setFailed(false); }
      }).catch(() => { if (version === current) setFailed(true); });
    };
    load();
    const stop = onStoreChange(load);
    return () => { version++; stop(); };
  }, [kind]);

  const visible = useMemo(
    () =>
      posts.filter(
        (p) =>
          (filter === 'all' || p.status === filter) &&
          (!query.trim() || p.title.includes(query.trim()) || p.content.includes(query.trim())),
      ),
    [posts, filter, query],
  );

  const counts = {
    all: posts.length,
    published: posts.filter((p) => p.status === 'published').length,
    draft: posts.filter((p) => p.status === 'draft').length,
  };

  const { title, desc, icon: Icon } = COPY[kind];
  const label = POST_KIND_LABEL[kind];

  const onDelete = async (p: Post) => {
    if (!window.confirm(`"${p.title}" 글을 삭제할까요?\n삭제하면 되돌릴 수 없습니다.`)) return;
    try { await deletePost(p); } catch { alert('삭제하지 못했습니다. 연결과 권한을 확인하세요.'); }
  };

  return (
    <div className="break-keep">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{title}</h1>
          <p className="text-gray-600">{desc}</p>
          {kind === 'blog' && <p className="mt-2 text-sm text-gray-600">
            {db ? '저장 위치 · Supabase' : '저장 위치 · 이 브라우저 (Supabase 미연결)'}
            {db && <button type="button" className="ml-3 text-emerald-700 underline"
              onClick={() => importBlogs().catch(() => alert('복사하지 못했습니다. 연결과 권한을 확인하세요.'))}>
              기존 글 가져오기
            </button>}
          </p>}
          {failed && <p role="alert">글을 불러오지 못했습니다. 연결을 확인한 뒤 새로고침해 주세요.</p>}
        </div>
        <button
          type="button"
          onClick={() => setEditing('new')}
          className="inline-flex items-center justify-center gap-2 bg-emerald-500 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-emerald-600 transition-colors"
        >
          <Plus className="w-5 h-5" />새 {label} 작성
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        {/* 필터 · 검색 */}
        <div className="p-4 border-b border-gray-200 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <div className="flex gap-2" role="tablist">
            {(['all', 'published', 'draft'] as Filter[]).map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filter === f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  filter === f ? 'bg-emerald-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {f === 'all' ? '전체' : POST_STATUS_LABEL[f]} <span className="opacity-70">{counts[f]}</span>
              </button>
            ))}
          </div>
          <div className="relative md:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="제목 또는 내용 검색"
              aria-label="글 검색"
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* 목록 */}
        {visible.length === 0 ? (
          <div className="py-16 text-center text-gray-500">
            <Icon className="w-10 h-10 mx-auto mb-3 text-gray-300" />
            <p>{posts.length === 0 ? `아직 작성된 ${label}이 없습니다.` : '조건에 맞는 글이 없습니다.'}</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {visible.map((p) => (
              <li key={p.id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-3 hover:bg-gray-50">
                {kind === 'blog' && (
                  <PostThumbnail src={p.thumbnail} alt="" className="w-full sm:w-28 rounded-lg shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    {p.pinned && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                        <Pin className="w-3 h-3" />
                        고정
                      </span>
                    )}
                    <StatusBadge status={p.status} />
                    <button
                      type="button"
                      onClick={() => setPreview(p)}
                      className="font-medium text-gray-900 hover:text-emerald-700 text-left truncate"
                    >
                      {p.title}
                    </button>
                  </div>
                  <p className="text-sm text-gray-500 truncate">{p.content}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {p.author} · 작성 {formatDate(p.createdAt)}
                    {p.updatedAt !== p.createdAt && ` · 수정 ${formatDate(p.updatedAt)}`}
                  </p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <IconButton label="미리보기" onClick={() => setPreview(p)}>
                    <Eye className="w-4 h-4" />
                  </IconButton>
                  <IconButton label="수정" onClick={() => setEditing(p)}>
                    <Edit className="w-4 h-4" />
                  </IconButton>
                  <IconButton label="삭제" danger onClick={() => onDelete(p)}>
                    <Trash2 className="w-4 h-4" />
                  </IconButton>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <PostEditor
        kind={kind}
        post={editing === 'new' ? null : editing}
        open={editing !== null}
        onClose={() => setEditing(null)}
      />

      <Dialog open={preview !== null} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent className="sm:max-w-2xl break-keep">
          {preview && (
            <>
              <div className="flex items-center gap-2">
                <StatusBadge status={preview.status} />
                <span className="text-xs text-gray-500">{formatDate(preview.createdAt, true)}</span>
              </div>
              <DialogTitle className="text-xl">{preview.title}</DialogTitle>
              <DialogDescription className="sr-only">{label} 미리보기</DialogDescription>
              {preview.thumbnail && <PostThumbnail src={preview.thumbnail} alt={preview.title} className="rounded-lg" />}
              <div className="text-gray-700 whitespace-pre-line leading-relaxed max-h-[60vh] overflow-y-auto">
                {preview.content}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PostEditor({ kind, post, open, onClose }: { kind: PostKind; post: Post | null; open: boolean; onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [pinned, setPinned] = useState(false);
  const [thumbnail, setThumbnail] = useState<string | undefined>();
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle(post?.title ?? '');
    setContent(post?.content ?? '');
    setPinned(post?.pinned ?? false);
    setThumbnail(post?.thumbnail);
    setError('');
  }, [open, post]);

  const save = async (status: PostStatus) => {
    if (!title.trim()) return setError('제목을 입력해 주세요.');
    if (status === 'published' && !content.trim()) return setError('게시하려면 내용을 입력해 주세요.');
    setSaving(true);
    try {
      await savePost({
        id: post?.id,
        kind,
        title: title.trim(),
        content: content.trim(),
        pinned,
        thumbnail: kind === 'blog' ? thumbnail : undefined,
        status,
        author: post?.author ?? '관리자',
      });
    } catch {
      setError('저장하지 못했습니다. 연결과 관리자 권한을 확인한 뒤 다시 시도하세요.');
      return;
    } finally {
      setSaving(false);
    }
    onClose();
  };

  const onPickImage = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return setError('이미지 파일만 올릴 수 있습니다.');
    try {
      setThumbnail(await imageFileToThumbnail(file));
      setError('');
    } catch {
      setError('이미지를 불러오지 못했습니다. 다른 파일로 시도해 주세요.');
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    save('published');
  };

  const label = POST_KIND_LABEL[kind];

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-2xl break-keep max-h-[90vh] overflow-y-auto">
        <DialogTitle>{post ? `${label} 수정` : `새 ${label} 작성`}</DialogTitle>
        <DialogDescription>
          게시하면 홈페이지에 노출되고, 임시저장하면 관리자 화면에서만 보입니다.
        </DialogDescription>
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="post-title" className="block text-sm font-medium text-gray-700 mb-1.5">
              제목 <span className="text-red-500">*</span>
            </label>
            <input
              id="post-title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              placeholder="제목을 입력하세요"
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          {kind === 'blog' && (
            <div>
              <p className="block text-sm font-medium text-gray-700 mb-1.5">
                썸네일 이미지 <span className="font-normal text-gray-500">(목록·홈 화면 카드에 보여요. 가로형 16:9 권장)</span>
              </p>
              {thumbnail ? (
                <div className="relative w-full sm:w-80">
                  <PostThumbnail src={thumbnail} alt="썸네일 미리보기" className="rounded-lg border border-gray-200" />
                  <div className="absolute top-2 right-2 flex gap-1">
                    <label className="cursor-pointer bg-white/90 hover:bg-white text-gray-700 text-xs font-medium px-2.5 py-1.5 rounded-md shadow-sm">
                      변경
                      <input type="file" accept="image/*" className="sr-only" onChange={(e) => onPickImage(e.target.files?.[0])} />
                    </label>
                    <button
                      type="button"
                      onClick={() => setThumbnail(undefined)}
                      aria-label="썸네일 삭제"
                      className="bg-white/90 hover:bg-white text-gray-700 p-1.5 rounded-md shadow-sm"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <label
                  className="flex flex-col items-center justify-center gap-1 w-full sm:w-80 aspect-video rounded-lg border-2 border-dashed border-gray-300 text-gray-500 hover:border-emerald-400 hover:text-emerald-600 hover:bg-emerald-50/40 cursor-pointer transition-colors"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    onPickImage(e.dataTransfer.files?.[0]);
                  }}
                >
                  <ImagePlus className="w-7 h-7" />
                  <span className="text-sm font-medium">이미지 선택 또는 끌어다 놓기</span>
                  <input type="file" accept="image/*" className="sr-only" onChange={(e) => onPickImage(e.target.files?.[0])} />
                </label>
              )}
            </div>
          )}
          <div>
            <label htmlFor="post-content" className="block text-sm font-medium text-gray-700 mb-1.5">
              내용
            </label>
            <textarea
              id="post-content"
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                setError('');
              }}
              rows={10}
              placeholder="내용을 입력하세요"
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-y"
            />
            {/* TODO: 이미지 첨부, 서식(굵게·링크 등) 편집기 — Supabase Storage 연결 후 추가 */}
          </div>
          {kind === 'notice' && (
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
                className="w-4 h-4 accent-emerald-500"
              />
              목록 상단에 고정
            </label>
          )}
          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100"
            >
              취소
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => save('draft')}
              className="px-4 py-2.5 rounded-lg text-sm font-medium border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              임시저장
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2.5 rounded-lg text-sm font-medium bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-50"
            >
              {post?.status === 'published' ? '수정 후 게시' : '게시하기'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function StatusBadge({ status }: { status: PostStatus }) {
  return (
    <span
      className={`text-xs font-medium px-2 py-0.5 rounded-full ${
        status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'
      }`}
    >
      {POST_STATUS_LABEL[status]}
    </span>
  );
}

function IconButton({
  label,
  danger,
  onClick,
  children,
}: {
  label: string;
  danger?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`p-2 rounded-lg transition-colors ${
        danger ? 'text-gray-400 hover:text-red-600 hover:bg-red-50' : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'
      }`}
    >
      {children}
    </button>
  );
}
