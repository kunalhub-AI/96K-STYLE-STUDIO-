import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = getDb();
    const products = (db.prepare('SELECT COUNT(*) as c FROM products').get() as { c: number }).c;
    const categories = (db.prepare('SELECT COUNT(*) as c FROM categories').get() as { c: number }).c;
    const variants = (db.prepare('SELECT COUNT(*) as c FROM product_variants').get() as { c: number }).c;
    return NextResponse.json({
      status: 'ok',
      service: '96K STYLE STUDIO',
      database: 'connected',
      counts: { products, categories, variants },
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      { status: 'error', error: err instanceof Error ? err.message : 'Database check failed' },
      { status: 500 }
    );
  }
}
