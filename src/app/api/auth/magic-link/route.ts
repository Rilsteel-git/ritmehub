import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient, supabaseConfigured } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  if (!supabaseConfigured()) return NextResponse.json({ message: 'Supabase belum dikonfigurasi.' }, { status: 503 })
  let email: unknown
  try { email = (await request.json()).email } catch { return NextResponse.json({ message: 'Format permintaan tidak valid.' }, { status: 400 }) }
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return NextResponse.json({ message: 'Masukkan alamat email yang valid.' }, { status: 400 })
  }
  const supabase = await createSupabaseServerClient()
  const { error } = await supabase.auth.signInWithOtp({ email, options: {
    shouldCreateUser: false,
    emailRedirectTo: `${request.nextUrl.origin}/auth/callback`,
  } })
  if (error) return NextResponse.json({ message: 'Tautan belum bisa dikirim. Periksa akun dan konfigurasi Supabase.' }, { status: 400 })
  return NextResponse.json({ message: 'Jika email terdaftar, tautan masuk telah dikirim.' })
}
