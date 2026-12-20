import { NextResponse } from 'next/server';
import { listCategories } from '@/lib/products';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const deptParam = searchParams.get('department');
    const department = deptParam === 'men' || deptParam === 'women' ? deptParam : undefined;
    const categories = listCategories(department);
    return NextResponse.json({ categories });
  } catch (err) {
    console.error('Categories GET error:', err);
    return NextResponse.json({ error: 'Failed to load categories.' }, { status: 500 });
  }
}
