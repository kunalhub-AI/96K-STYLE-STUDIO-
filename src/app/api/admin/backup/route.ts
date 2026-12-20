import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    await requireAdmin();
    const db = getDb();
    const snapshot = {
      exported_at: new Date().toISOString(),
      business: '96K STYLE STUDIO',
      tables: {
        categories: db.prepare('SELECT * FROM categories').all(),
        products: db.prepare('SELECT * FROM products').all(),
        product_images: db.prepare('SELECT * FROM product_images').all(),
        coupons: db.prepare('SELECT * FROM coupons').all(),
        orders: db.prepare('SELECT * FROM orders').all(),
        order_items: db.prepare('SELECT * FROM order_items').all(),
        payments: db.prepare('SELECT * FROM payments').all(),
        reviews: db.prepare('SELECT * FROM reviews').all(),
        store_settings: db.prepare('SELECT * FROM store_settings').all(),
        newsletter_subscribers: db.prepare('SELECT * FROM newsletter_subscribers').all(),
      },
    };

    return new NextResponse(JSON.stringify(snapshot, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="96k-style-studio-backup-${new Date().toISOString().slice(0, 10)}.json"`,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
}
