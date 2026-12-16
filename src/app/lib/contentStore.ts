import { db } from './supabase';

export type PostKind = 'blog' | 'notice';
export type PostStatus = 'draft' | 'published';

export interface Post {
  id: string;
  kind: PostKind; // 블로그 / 공지사항 구분 (테이블을 나눌지 합칠지는 미정)
  title: string;
  content: string;
  status: PostStatus; // 임시저장 / 게시
  pinned: boolean; // 상단 고정 (공지사항용)
  thumbnail?: string; // 대표(썸네일) 이미지 주소 — 블로그용. 지금은 이미지 자체를 글자로 바꿔 저장, 나중에 Supabase Storage 주소로 교체
  author: string;
  createdAt: string; // ISO 날짜 문자열
  updatedAt: string;
}

export type InquiryStatus = 'pending' | 'in_progress' | 'answered';

export interface Inquiry {
  id: string;
  category: string; // 문의 분류
  name: string;
  email: string;
  phone: string;
  organization: string;
  subject: string;
  message: string;
  status: InquiryStatus; // 답변 여부
  adminMemo: string; // 관리자 메모 / 답변 내용
  createdAt: string;
  updatedAt: string;
}

export const POST_KIND_LABEL: Record<PostKind, string> = { blog: '블로그', notice: '공지사항' };
export const POST_STATUS_LABEL: Record<PostStatus, string> = { draft: '임시저장', published: '게시중' };
export const INQUIRY_STATUS_LABEL: Record<InquiryStatus, string> = {
  pending: '미답변',
  in_progress: '처리중',
  answered: '답변완료',
};
export const INQUIRY_STATUS_STYLE: Record<InquiryStatus, string> = {
  pending: 'bg-red-50 text-red-700',
  in_progress: 'bg-amber-50 text-amber-700',
  answered: 'bg-emerald-50 text-emerald-700',
};

/* ------------------------------------------------------------------ */
/* 임시 저장소 도우미                                                     */
/* ------------------------------------------------------------------ */

const POSTS_KEY = 'demo-posts-v2'; // v2: 썸네일 추가로 예시 데이터를 새로 만듦
const INQUIRIES_KEY = 'demo-inquiries';
const CHANGE_EVENT = 'content-store-change';

const memory: Record<string, unknown> = {};

function readList<T>(key: string, seed: () => T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T[];
  } catch {
    /* 저장소를 못 쓰면 메모리 사용 */
  }
  if (!memory[key]) memory[key] = seed();
  return memory[key] as T[];
}

function writeList<T>(key: string, list: T[]) {
  memory[key] = list;
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch (err) {
    // 브라우저 저장 공간(약 5MB)이 꽉 차면 새로고침 시 사라질 수 있음 — Supabase 연결 후 해결
    console.warn('[contentStore] 브라우저 저장 공간에 저장하지 못했습니다.', err);
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** 데이터가 바뀌면 알려줍니다 (사이드바 배지 등 갱신용) */
export function onStoreChange(cb: () => void) {
  window.addEventListener(CHANGE_EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(CHANGE_EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

const newId = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()));
const now = () => new Date().toISOString();
const daysAgo = (d: number) => new Date(Date.now() - d * 86400000).toISOString();

/** 예시용 썸네일 (그라데이션 + 이모지). 실제 사진을 올리면 그 사진이 대신 보입니다. */
function demoThumb(from: string, to: string, emoji: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/><circle cx="660" cy="80" r="140" fill="#fff" opacity=".15"/><circle cx="120" cy="420" r="110" fill="#fff" opacity=".12"/><text x="400" y="270" font-size="150" text-anchor="middle">${emoji}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** 업로드한 사진을 썸네일 크기(가로 최대 1200px)로 줄여 저장용 글자 데이터로 바꿉니다 */
export function imageFileToThumbnail(file: File, maxWidth = 1200): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('이미지를 읽을 수 없습니다.'));
    };
    img.src = url;
  });
}

/* ------------------------------------------------------------------ */
/* 블로그 · 공지사항                                                     */
/* ------------------------------------------------------------------ */

function seedPosts(): Post[] {
  return [
    {
      id: newId(), kind: 'notice', title: '12월 경로당 건강검진 일정 안내', status: 'published', pinned: true, author: '관리자',
      content: '12월 정기 건강검진이 경로당별로 진행됩니다. 자세한 일정은 각 경로당에 게시된 안내문을 확인해 주세요.',
      createdAt: daysAgo(2), updatedAt: daysAgo(2),
    },
    {
      id: newId(), kind: 'notice', title: '시스템 점검 안내 (12/20 02:00~04:00)', status: 'published', pinned: false, author: '관리자',
      content: '안정적인 서비스 제공을 위해 시스템 점검이 진행됩니다. 점검 시간 동안 일부 기능 이용이 제한됩니다.',
      createdAt: daysAgo(5), updatedAt: daysAgo(5),
    },
    {
      id: newId(), kind: 'blog', title: '겨울철 어르신 건강관리 수칙 5가지', status: 'published', pinned: false, author: '관리자',
      thumbnail: demoThumb('#60a5fa', '#a78bfa', '❄️'),
      content: '추운 날씨에는 혈압 관리가 특히 중요합니다.\n\n1. 실내 온도를 18~20℃로 유지하세요.\n2. 외출 시 모자·목도리로 체온을 지키세요.\n3. 가벼운 실내 운동을 꾸준히 하세요.\n4. 따뜻한 물로 수분을 충분히 섭취하세요.\n5. 혈압을 매일 같은 시간에 측정하세요.',
      createdAt: daysAgo(3), updatedAt: daysAgo(3),
    },
    {
      id: newId(), kind: 'blog', title: '경로당 건강체조 교실이 시작됐어요', status: 'published', pinned: false, author: '관리자',
      thumbnail: demoThumb('#34d399', '#10b981', '🤸'),
      content: '매주 화·목 오전 10시, 경로당에서 건강체조 교실이 열립니다. 관절에 무리가 가지 않는 동작으로 구성되어 누구나 함께할 수 있어요.',
      createdAt: daysAgo(6), updatedAt: daysAgo(6),
    },
    {
      id: newId(), kind: 'blog', title: '혈압 측정, 이렇게 하면 정확해요', status: 'published', pinned: false, author: '관리자',
      thumbnail: demoThumb('#fb7185', '#f97316', '🩺'),
      content: '측정 전 5분간 편안히 앉아 쉬고, 팔을 심장 높이에 맞춘 뒤 측정하세요. 커피나 흡연 후 30분 이내에는 측정을 피하는 것이 좋습니다.',
      createdAt: daysAgo(9), updatedAt: daysAgo(9),
    },
    {
      id: newId(), kind: 'blog', title: '스마트 경로당 1년, 무엇이 달라졌을까', status: 'draft', pinned: false, author: '관리자',
      content: '(작성 중)',
      createdAt: daysAgo(1), updatedAt: daysAgo(1),
    },
  ];
}

function changed() {
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function blogPost(row: any): Post {
  return { ...row, kind: 'blog', pinned: false, thumbnail: row.thumbnail ?? undefined };
}

export async function listPosts(kind?: PostKind, publishedOnly = false): Promise<Post[]> {
  const local = db && kind === 'blog' ? [] : readList<Post>(POSTS_KEY, seedPosts);
  const posts = local.filter(p => (!kind || p.kind === kind) && (!db || p.kind !== 'blog'));
  if (db && kind !== 'notice') {
    const pageSize = 100;
    for (let start = 0; ; start += pageSize) {
      let query = db.from('blog_posts').select('*').order('createdAt', { ascending: false })
        .order('id').range(start, start + pageSize - 1);
      if (publishedOnly) query = query.eq('status', 'published');
      const { data, error } = await query;
      if (error) throw error;
      posts.push(...data.map(blogPost));
      if (data.length < pageSize) break;
    }
  }
  return posts.filter(p => !publishedOnly || p.status === 'published')
    .sort((a,b) => Number(b.pinned) - Number(a.pinned) || Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export async function savePost(input: Omit<Post, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Promise<Post> {
  if (db && input.kind === 'blog') {
    const { id, title, content, status, thumbnail, author } = input;
    const row = { title, content, status, thumbnail: thumbnail ?? null, author };
    const table = db.from('blog_posts');
    const query = id ? table.update({ ...row, updatedAt: now() }).eq('id', id) : table.insert(row);
    const { data, error } = await query.select().single();
    if (error) throw error;
    changed();
    return blogPost(data);
  }
  const all = readList(POSTS_KEY, seedPosts);
  if (input.id) {
    const updated = all.map((p) => (p.id === input.id ? { ...p, ...input, id: p.id, updatedAt: now() } : p));
    writeList(POSTS_KEY, updated);
    return updated.find((p) => p.id === input.id)!;
  }
  const post: Post = { ...input, id: newId(), createdAt: now(), updatedAt: now() };
  writeList(POSTS_KEY, [post, ...all]);
  return post;
}

export async function deletePost(post: Post) {
  if (db && post.kind === 'blog') {
    const { error } = await db.from('blog_posts').delete().eq('id', post.id).select('id').single();
    if (error) throw error;
    changed();
    return;
  }
  writeList(POSTS_KEY, readList(POSTS_KEY, seedPosts).filter(p => p.id !== post.id));
}

// 기존 글은 명시적으로 선택할 때만 임시저장으로 복사한다.
export async function importBlogs() {
  if (!db) return;
  const posts: Post[] = JSON.parse(localStorage.getItem(POSTS_KEY) || '[]');
  const rows = posts.filter(p => p.kind === 'blog').map(({ id,title,content,thumbnail,author,createdAt,updatedAt }) =>
    ({ id,title,content,thumbnail: thumbnail ?? null,author,createdAt,updatedAt,status: 'draft' }));
  if (!rows.length) return alert('이 브라우저에 저장된 블로그 글이 없습니다.');
  if (!confirm('예시 글을 포함한 ' + rows.length + '건을 Supabase에 임시저장으로 복사할까요? 이미 있는 글은 건너뜁니다.')) return;
  const { data, error } = await db.from('blog_posts').upsert(rows, { ignoreDuplicates: true }).select('id');
  if (error) throw error;
  changed();
  alert(data.length + '건을 복사했습니다.');
}

/* ------------------------------------------------------------------ */
/* 문의사항                                                              */
/* ------------------------------------------------------------------ */

function seedInquiries(): Inquiry[] {
  return [
    {
      id: newId(), category: '도입문의', name: '김민준', email: 'minjun@example.com', phone: '010-1111-2222', organization: '○○군 보건소',
      subject: '[도입문의] 김민준님 문의', message: '저희 지역 경로당 20곳에 도입을 검토 중입니다. 설치 기간과 절차가 궁금합니다.',
      status: 'pending', adminMemo: '', createdAt: daysAgo(0.2), updatedAt: daysAgo(0.2),
    },
    {
      id: newId(), category: '기타', name: '이서연', email: 'seoyeon@example.com', phone: '', organization: '',
      subject: '[기타] 이서연님 문의', message: '보호자 계정으로 어머니 건강 리포트를 보려면 어떻게 해야 하나요?',
      status: 'in_progress', adminMemo: '담당 경로당 확인 중', createdAt: daysAgo(1), updatedAt: daysAgo(0.5),
    },
    {
      id: newId(), category: '제휴문의', name: '박지훈', email: 'jihoon@example.com', phone: '010-3333-4444', organization: '△△헬스케어',
      subject: '[제휴문의] 박지훈님 문의', message: '건강측정 기기 연동 제휴를 제안드리고 싶습니다.',
      status: 'answered', adminMemo: '12/10 전화 회신 완료', createdAt: daysAgo(4), updatedAt: daysAgo(3),
    },
  ];
}

/** [Supabase] supabase.from('inquiries').select('*').order('created_at', { ascending: false }) */
export async function listInquiries(): Promise<Inquiry[]> {
  return [...readList(INQUIRIES_KEY, seedInquiries)].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** 홈페이지 방문자가 문의를 남길 때 호출. [Supabase] supabase.from('inquiries').insert(...) */
export async function createInquiry(
  input: Omit<Inquiry, 'id' | 'status' | 'adminMemo' | 'createdAt' | 'updatedAt'>,
): Promise<Inquiry> {
  const inquiry: Inquiry = { ...input, id: newId(), status: 'pending', adminMemo: '', createdAt: now(), updatedAt: now() };
  writeList(INQUIRIES_KEY, [inquiry, ...readList(INQUIRIES_KEY, seedInquiries)]);
  return inquiry;
}

/** 답변 여부·메모 수정. [Supabase] supabase.from('inquiries').update({ status, admin_memo }).eq('id', id) */
export async function updateInquiry(id: string, patch: Partial<Pick<Inquiry, 'status' | 'adminMemo'>>): Promise<void> {
  writeList(
    INQUIRIES_KEY,
    readList(INQUIRIES_KEY, seedInquiries).map((q) => (q.id === id ? { ...q, ...patch, updatedAt: now() } : q)),
  );
}

/** [Supabase] supabase.from('inquiries').delete().eq('id', id) */
export async function deleteInquiry(id: string): Promise<void> {
  writeList(INQUIRIES_KEY, readList(INQUIRIES_KEY, seedInquiries).filter((q) => q.id !== id));
}

/* ------------------------------------------------------------------ */

export function formatDate(iso: string, withTime = false) {
  const d = new Date(iso);
  return withTime
    ? d.toLocaleString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    : d.toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' });
}
