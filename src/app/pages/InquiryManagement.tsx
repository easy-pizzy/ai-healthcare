import { useEffect, useMemo, useState } from 'react';
import { Building2, CheckCircle2, Clock, Inbox, Loader, Mail, MessageSquare, Phone, Search, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../components/ui/dialog';
import {
  INQUIRY_STATUS_LABEL,
  INQUIRY_STATUS_STYLE,
  deleteInquiry,
  formatDate,
  listInquiries,
  onStoreChange,
  updateInquiry,
  type Inquiry,
  type InquiryStatus,
} from '../lib/contentStore';

type Filter = 'all' | InquiryStatus;

export function InquiryManagement() {
  const [items, setItems] = useState<Inquiry[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const load = () => listInquiries().then(setItems);
    load();
    return onStoreChange(load);
  }, []);

  const count = (s: InquiryStatus) => items.filter((q) => q.status === s).length;

  const visible = useMemo(() => {
    const t = query.trim();
    return items.filter(
      (q) =>
        (filter === 'all' || q.status === filter) &&
        (!t || [q.name, q.email, q.organization, q.message, q.category].some((v) => v.includes(t))),
    );
  }, [items, filter, query]);

  const selected = items.find((q) => q.id === selectedId) ?? null;

  const stats = [
    { key: 'all' as Filter, label: '전체 문의', value: items.length, icon: Inbox, tone: 'bg-blue-50 text-blue-600' },
    { key: 'pending' as Filter, label: '미답변', value: count('pending'), icon: Clock, tone: 'bg-red-50 text-red-600' },
    { key: 'in_progress' as Filter, label: '처리중', value: count('in_progress'), icon: Loader, tone: 'bg-amber-50 text-amber-600' },
    { key: 'answered' as Filter, label: '답변완료', value: count('answered'), icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-600' },
  ];

  return (
    <div className="break-keep">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">문의 관리</h1>
        <p className="text-gray-600">홈페이지 방문자가 남긴 문의를 확인하고 답변 여부를 관리합니다</p>
      </div>

      {/* 상태별 요약 — 누르면 해당 상태만 보기 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {stats.map(({ key, label, value, icon: Icon, tone }) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            aria-pressed={filter === key}
            className={`text-left bg-white rounded-xl border p-5 transition-colors ${
              filter === key ? 'border-emerald-500 ring-1 ring-emerald-500' : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className={`inline-flex p-2.5 rounded-lg mb-3 ${tone}`}>
              <Icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-sm text-gray-600">{label}</p>
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-4 border-b border-gray-200 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <p className="text-sm text-gray-600">
            {filter === 'all' ? '전체' : INQUIRY_STATUS_LABEL[filter]} <strong className="text-gray-900">{visible.length}</strong>건
          </p>
          <div className="relative md:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="이름, 이메일, 기관, 내용 검색"
              aria-label="문의 검색"
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="py-16 text-center text-gray-500">
            <MessageSquare className="w-10 h-10 mx-auto mb-3 text-gray-300" />
            <p>{items.length === 0 ? '아직 접수된 문의가 없습니다.' : '조건에 맞는 문의가 없습니다.'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="text-left font-medium px-4 py-3 whitespace-nowrap">상태</th>
                  <th className="text-left font-medium px-4 py-3 whitespace-nowrap">분류</th>
                  <th className="text-left font-medium px-4 py-3 min-w-[240px]">내용</th>
                  <th className="text-left font-medium px-4 py-3 whitespace-nowrap">작성자</th>
                  <th className="text-left font-medium px-4 py-3 whitespace-nowrap">접수일</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {visible.map((q) => (
                  <tr
                    key={q.id}
                    onClick={() => setSelectedId(q.id)}
                    className="hover:bg-gray-50 cursor-pointer"
                  >
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${INQUIRY_STATUS_STYLE[q.status]}`}>
                        {INQUIRY_STATUS_LABEL[q.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-gray-600">{q.category}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(q.id);
                        }}
                        className="text-left text-gray-900 hover:text-emerald-700 line-clamp-1"
                      >
                        {q.message}
                      </button>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="text-gray-900">{q.name || '(이름 없음)'}</p>
                      {q.organization && <p className="text-xs text-gray-500">{q.organization}</p>}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-gray-500">{formatDate(q.createdAt, true)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <InquiryDetail inquiry={selected} onClose={() => setSelectedId(null)} />
    </div>
  );
}

function InquiryDetail({ inquiry, onClose }: { inquiry: Inquiry | null; onClose: () => void }) {
  const [status, setStatus] = useState<InquiryStatus>('pending');
  const [memo, setMemo] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!inquiry) return;
    setStatus(inquiry.status);
    setMemo(inquiry.adminMemo);
    setSaved(false);
  }, [inquiry?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!inquiry) return <Dialog open={false} />;

  const dirty = status !== inquiry.status || memo !== inquiry.adminMemo;

  const save = async () => {
    await updateInquiry(inquiry.id, { status, adminMemo: memo });
    setSaved(true);
  };

  const remove = async () => {
    if (!window.confirm('이 문의를 삭제할까요?\n삭제하면 되돌릴 수 없습니다.')) return;
    await deleteInquiry(inquiry.id);
    onClose();
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-xl break-keep max-h-[90vh] overflow-y-auto">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span className="font-medium text-gray-700">{inquiry.category}</span>·
          <span>접수 {formatDate(inquiry.createdAt, true)}</span>
        </div>
        <DialogTitle className="text-lg">{inquiry.name || '(이름 없음)'}님의 문의</DialogTitle>
        <DialogDescription className="sr-only">문의 상세 내용과 답변 상태</DialogDescription>

        {/* 연락처 */}
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
          <ContactRow icon={Mail} label="이메일" value={inquiry.email} href={`mailto:${inquiry.email}`} />
          <ContactRow icon={Phone} label="연락처" value={inquiry.phone} href={inquiry.phone ? `tel:${inquiry.phone}` : undefined} />
          {inquiry.organization && <ContactRow icon={Building2} label="소속" value={inquiry.organization} />}
        </dl>

        {/* 문의 내용 */}
        <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-800 whitespace-pre-line leading-relaxed">
          {inquiry.message}
        </div>

        {/* 답변 처리 */}
        <div className="border-t border-gray-200 pt-4 space-y-3">
          <p className="text-sm font-medium text-gray-900">답변 여부</p>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="답변 여부">
            {(Object.keys(INQUIRY_STATUS_LABEL) as InquiryStatus[]).map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={status === s}
                onClick={() => {
                  setStatus(s);
                  setSaved(false);
                }}
                className={`py-2 rounded-lg text-sm font-medium border transition-colors ${
                  status === s ? `${INQUIRY_STATUS_STYLE[s]} border-current` : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {INQUIRY_STATUS_LABEL[s]}
              </button>
            ))}
          </div>
          <div>
            <label htmlFor="inq-memo" className="block text-sm font-medium text-gray-900 mb-1.5">
              관리자 메모 <span className="font-normal text-gray-500">(방문자에게 보이지 않음)</span>
            </label>
            <textarea
              id="inq-memo"
              rows={3}
              value={memo}
              onChange={(e) => {
                setMemo(e.target.value);
                setSaved(false);
              }}
              placeholder="예: 12/15 전화로 답변 완료"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-y"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={remove}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm text-gray-500 hover:text-red-600 hover:bg-red-50"
          >
            <Trash2 className="w-4 h-4" />
            삭제
          </button>
          <div className="flex items-center gap-3">
            {saved && !dirty && <span className="text-sm text-emerald-600">저장되었습니다</span>}
            <button
              type="button"
              onClick={save}
              disabled={!dirty}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-emerald-500 text-white hover:bg-emerald-600 disabled:bg-gray-200 disabled:text-gray-400"
            >
              저장
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ContactRow({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
  href?: string;
}) {
  return (
    <div className="flex items-center gap-2 min-w-0">
      <Icon className="w-4 h-4 text-gray-400 shrink-0" />
      <dt className="sr-only">{label}</dt>
      <dd className="truncate">
        {value ? (
          href ? (
            <a href={href} className="text-emerald-700 hover:underline">
              {value}
            </a>
          ) : (
            value
          )
        ) : (
          <span className="text-gray-400">{label} 미입력</span>
        )}
      </dd>
    </div>
  );
}
