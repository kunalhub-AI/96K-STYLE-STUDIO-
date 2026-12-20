import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = getDb();
    const media = db
      .prepare('SELECT * FROM media_gallery ORDER BY display_order ASC, id DESC')
      .all();
    return NextResponse.json({ media });
  } catch (err) {
    console.error('Media GET error:', err);
    return NextResponse.json({ error: 'Failed to load media gallery.' }, { status: 500 });
  }
}
