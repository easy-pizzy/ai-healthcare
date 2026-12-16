import { useEffect, useState } from 'react';
import { db } from './supabase';

const demoKey = 'admin-session';

async function isAdmin(userId: string) {
  const { data, error } = await db!.from('blog_admins').select('user_id')
    .eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return !!data;
}

export function useAdmin() {
  const [allowed, setAllowed] = useState<boolean | null>(() =>
    db ? null : sessionStorage.getItem(demoKey) === '1');
  useEffect(() => {
    if (!db) return;
    let version = 0;
    const { data } = db.auth.onAuthStateChange((_, session) => {
      const current = ++version;
      if (!session) return setAllowed(false);
      setTimeout(() => {
        if (current !== version) return;
        isAdmin(session.user.id).catch(() => false).then(ok => {
          if (current === version) setAllowed(ok);
        });
      }, 0);
    });
    return () => { version++; data.subscription.unsubscribe(); };
  }, []);
  return allowed;
}

export async function login(id: string, password: string) {
  if (!db) {
    if (id.trim() !== 'admin' || password !== '1234') return false;
    sessionStorage.setItem(demoKey, '1');
    return true;
  }
  const { data, error } = await db.auth.signInWithPassword({ email: id.trim(), password });
  if (error || !data.user) return false;
  if (await isAdmin(data.user.id)) return true;
  await logout();
  return false;
}

export async function logout() {
  sessionStorage.removeItem(demoKey);
  if (db) {
    const { error } = await db.auth.signOut({ scope: 'local' });
    if (error) throw error;
  }
}
