export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, restaurants } from '@food-delivery/database';
import { like, or } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q');

    if (!q) {
      const all = await db.select().from(restaurants);
      return NextResponse.json({ success: true, data: all });
    }

    const pattern = `%${q}%`;
    const results = await db
      .select()
      .from(restaurants)
      .where(or(
        like(restaurants.name, pattern),
        like(restaurants.description, pattern),
        like(restaurants.address, pattern)
      ));

    return NextResponse.json({ success: true, data: results });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { success: false, error: 'Suche fehlgeschlagen' },
      { status: 500 }
    );
  }
}
