import { useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { AuthContext } from './useAuth';

function translateAuthError(error) {
  const msg = (error?.message || '').toLowerCase();
  if (msg.includes('invalid login credentials')) {
    return 'Email atau kata sandi salah. Periksa kembali lalu coba lagi.';
  }
  if (msg.includes('user already registered') || msg.includes('already been registered')) {
    return 'Email ini sudah terdaftar. Silakan masuk menggunakan tab Masuk.';
  }
  if (msg.includes('password should be at least')) {
    return 'Kata sandi terlalu pendek. Gunakan minimal 6 karakter.';
  }
  if (msg.includes('unable to validate email') || msg.includes('invalid email')) {
    return 'Format email tidak valid. Contoh: nama@email.com';
  }
  if (msg.includes('email not confirmed')) {
    return 'Email belum dikonfirmasi. Periksa kotak masuk email kamu.';
  }
  if (msg.includes('rate limit') || msg.includes('too many requests')) {
    return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.';
  }
  return error?.message || 'Terjadi kesalahan saat memproses akun. Coba lagi.';
}

async function fetchProfile(userId) {
  if (!supabase || !userId) return { data: null, error: null };
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role')
    .eq('id', userId)
    .single();

  return { data: data ?? null, error: error ?? null };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return undefined;
    }

    let active = true;

    async function initSession() {
      const { data } = await supabase.auth.getSession();
      const sessionUser = data?.session?.user ?? null;
      if (!active) return;

      setUser(sessionUser);
      if (sessionUser) {
        const { data: prof } = await fetchProfile(sessionUser.id);
        if (active) setProfile(prof);
      } else {
        setProfile(null);
      }
      if (active) setLoading(false);
    }

    initSession();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const sessionUser = session?.user ?? null;
      setUser(sessionUser);

      if (sessionUser) {
        fetchProfile(sessionUser.id).then(({ data: prof }) => {
          if (active) setProfile(prof);
        });
      } else {
        setProfile(null);
      }
    });

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  async function signInVisitor(email, password) {
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Koneksi Supabase belum dikonfigurasi di file .env.' };
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return { error: translateAuthError(error) };
    }
    const { data: prof } = await fetchProfile(data.user.id);
    setProfile(prof);
    return { data, profile: prof };
  }

  async function signUpVisitor({ fullName, email, password }) {
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Koneksi Supabase belum dikonfigurasi di file .env.' };
    }
    // Peran selalu ditetapkan oleh trigger server sebagai 'pengunjung'
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName.trim() },
      },
    });
    if (error) {
      return { error: translateAuthError(error) };
    }
    if (data.user && data.session) {
      const { data: prof } = await fetchProfile(data.user.id);
      setProfile(prof);
      return { data, profile: prof };
    }
    return {
      data,
      needsConfirmation: true,
    };
  }

  async function signInEo(email, password) {
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Koneksi Supabase belum dikonfigurasi di file .env.' };
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return { error: translateAuthError(error) };
    }

    const { data: prof, error: profError } = await fetchProfile(data.user.id);
    if (profError) {
      await supabase.auth.signOut();
      setUser(null);
      setProfile(null);
      return {
        error: `Gagal membaca profil akun EO: ${profError.message}`,
      };
    }

    if (!prof || prof.role !== 'eo') {
      await supabase.auth.signOut();
      setUser(null);
      setProfile(null);
      return {
        error:
          'Akun ini tidak memiliki akses penyelenggara (EO). Gunakan halaman Masuk Pengunjung.',
      };
    }

    setProfile(prof);
    return { data, profile: prof };
  }

  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isEo: profile?.role === 'eo',
        isVisitor: profile?.role === 'pengunjung',
        signInVisitor,
        signUpVisitor,
        signInEo,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
