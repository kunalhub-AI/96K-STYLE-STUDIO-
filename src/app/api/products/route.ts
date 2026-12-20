import { NextResponse } from 'next/server';
import { queryProducts } from '@/lib/products';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const suggestions = searchParams.get('suggestions') === 'true';
    const search = searchParams.get('search') || undefined;

    if (suggestions) {
      if (!search || search.trim().length < 2) {
        return NextResponse.json({ suggestions: [] });
      }
      const matches = queryProducts({ search, limit: 6 }).map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        department: p.department,
        category_name: p.category_name,
        price: p.discount_price ?? p.price,
        image: p.images[0]?.url || (p.department === 'women' ? '/images/women-sarees.jpg' : '/images/cat-shirts.jpg'),
      }));
      return NextResponse.json({ suggestions: matches });
    }

    const deptParam = searchParams.get('department');
    const department = deptParam === 'men' || deptParam === 'women' ? deptParam : undefined;

    const products = queryProducts({
      department,
      category: searchParams.get('category') || undefined,
      subcategory: searchParams.get('subcategory') || undefined,
      search,
      minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
      maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
      size: searchParams.get('size') || undefined,
      color: searchParams.get('color') || undefined,
      fabric: searchParams.get('fabric') || undefined,
      occasion: searchParams.get('occasion') || undefined,
      brand: searchParams.get('brand') || undefined,
      minDiscount: searchParams.get('minDiscount') ? Number(searchParams.get('minDiscount')) : undefined,
      minRating: searchParams.get('minRating') ? Number(searchParams.get('minRating')) : undefined,
      sort: searchParams.get('sort') || undefined,
      featured: searchParams.get('featured') === 'true',
      newArrivals: searchParams.get('newArrivals') === 'true',
      bestSellers: searchParams.get('bestSellers') === 'true',
      limit: searchParams.get('limit') ? Number(searchParams.get('limit')) : undefined,
    });

    return NextResponse.json({ products });
  } catch (err) {
    console.error('Products GET error:', err);
    return NextResponse.json({ error: 'Failed to load products.' }, { status: 500 });
  }
}
