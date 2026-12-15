/**
 * 관리자 로그인 (임시)
 *
 * ⚠️ 주의: 아이디/비밀번호가 화면 코드 안에 들어 있어서, 사이트 코드를 열어보면 누구나 볼 수 있습니다.
 *    화면 구성 확인용 임시 방식이며, 실제 운영 전에는 Supabase Auth(이메일 로그인 등)로 교체해야 합니다.
 *    교체할 때는 이 파일의 login / logout / isLoggedIn 세 함수만 바꾸면 됩니다.
 */

const TEMP_ADMIN_ID = 'admin';
const TEMP_ADMIN_PASSWORD = '1234';

const SESSION_KEY = 'admin-session';

export function login(id: string, password: string): boolean {
  const ok = id.trim() === TEMP_ADMIN_ID && password === TEMP_ADMIN_PASSWORD;
  if (ok) {
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      /* 저장소가 막혀 있으면 새로고침 시 다시 로그인 */
    }
    memorySession = true;
  }
  return ok;
}

export function logout() {
  memorySession = false;
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* 무시 */
  }
}

let memorySession = false;

export function isLoggedIn(): boolean {
  if (memorySession) return true;
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}
