import { db } from '../lib/supabase';
import { ServiceLogo } from '../components/ServiceLogo';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, User } from 'lucide-react';
import { useAdmin, login } from '../lib/adminAuth';

export function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');

  // 로그인 전에 가려던 화면이 있으면 그쪽으로, 없으면 대시보드로
  const from = (location.state as { from?: string } | null)?.from || '/admin';

  const allowed = useAdmin();
  if (allowed === null) return null;
  if (allowed) return <Navigate to={from} replace />;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!id.trim() || !password) {
      setError('계정과 비밀번호를 모두 입력해 주세요.');
      return;
    }
    if (await login(id, password).catch(() => false)) {
      navigate(from, { replace: true });
    } else {
      setError('로그인에 실패했습니다. 계정 정보와 관리자 권한, 연결 상태를 확인하세요.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50 flex items-center justify-center px-4 py-12 break-keep">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <ServiceLogo className="size-28 mb-4" />
          <h1 className="text-2xl font-bold text-gray-900">관리자 로그인</h1>
          <p className="text-sm text-gray-500 mt-1">하동군 스마트 경로당 관리자 시스템</p>
        </div>

        <form onSubmit={onSubmit} noValidate className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
          <div>
            <label htmlFor="admin-id" className="block text-sm font-medium text-gray-700 mb-1.5">
              {db ? '이메일' : '아이디'}
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="admin-id"
                autoComplete="username"
                autoFocus
                value={id}
                onChange={(e) => {
                  setId(e.target.value);
                  setError('');
                }}
                placeholder={db ? '관리자 이메일을 입력하세요' : '아이디를 입력하세요'}
                className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-pw" className="block text-sm font-medium text-gray-700 mb-1.5">
              비밀번호
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="admin-pw"
                type={showPw ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="비밀번호를 입력하세요"
                className="w-full pl-9 pr-10 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? '비밀번호 숨기기' : '비밀번호 보기'}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-600"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="flex items-center gap-1.5 text-sm text-red-600">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full bg-emerald-500 text-white py-2.5 rounded-lg font-medium hover:bg-emerald-600 transition-colors"
          >
            로그인
          </button>
        </form>

        <Link to="/" className="mt-6 flex items-center justify-center gap-1 text-sm text-gray-500 hover:text-gray-700">
          <ArrowLeft className="w-4 h-4" />
          홈페이지로 돌아가기
        </Link>
      </div>
    </div>
  );
}
