import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { getDb } from './db';

const COOKIE_NAME = '96k_session';
const JWT_SECRET = process.env.JWT_SECRET || '96k-style-studio-dev-secret-change-in-production';

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
}

export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, 10);
}

export function verifyPassword(password: string, hash: string): boolean {
  return bcrypt.compareSync(password, hash);
}

export function signToken(payload: { userId: number; role: 'customer' | 'admin' }): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): { userId: number; role: 'customer' | 'admin' } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: number; role: 'customer' | 'admin' };
  } catch {
    return null;
  }
}

export async function setSessionCookie(userId: number, role: 'customer' | 'admin') {
  const token = signToken({ userId, role });
  const cookieStore = await cookies();
  const isHttps = (process.env.NEXT_PUBLIC_SITE_URL || '').startsWith('https://');
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  const isHttps = (process.env.NEXT_PUBLIC_SITE_URL || '').startsWith('https://');
  cookieStore.set(COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;
    const decoded = verifyToken(token);
    if (!decoded) return null;

    const db = getDb();
    const user = db
      .prepare('SELECT id, name, email, phone, role FROM users WHERE id = ?')
      .get(decoded.userId) as SessionUser | undefined;
    return user || null;
  } catch {
    return null;
  }
}

export async function requireAuth(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('UNAUTHORIZED');
  }
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    throw new Error('FORBIDDEN');
  }
  return user;
}

export function sanitizeText(input: string): string {
  return input
    .replace(/[<>]/g, '')
    .trim();
}
