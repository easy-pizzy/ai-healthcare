import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
if ((url || key) && (!url || !key?.startsWith('sb_publishable_'))) {
  throw new Error('Supabase 프로젝트 URL과 publishable 키 설정을 확인하세요.');
}
export const db = url && key ? createClient(url, key, {
  auth: { storage: sessionStorage, detectSessionInUrl: false },
}) : null;
