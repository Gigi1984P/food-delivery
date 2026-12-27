export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, restaurants, menuItems, reviews, deliveryAreas } from '@food-delivery/database';
import { eq } from 'drizzle-orm';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const restaurantId = Number(id);
    if (isNaN(restaurantId)) {
      return NextResponse.json({ success: false, error: 'Ungültige ID' }, { status: 400 });
    }

    const restaurantRows = await db.select().from(restaurants).where(eq(restaurants.id, restaurantId));
    if (restaurantRows.length === 0) {
      return NextResponse.json({ success: false, error: 'Restaurant nicht gefunden' }, { status: 404 });
    }
    const restaurant = restaurantRows[0];

    const [menuRows, reviewRows, areaRows] = await Promise.all([
      db.select().from(menuItems).where(eq(menuItems.restaurantId, restaurantId)),
      db.select().from(reviews).where(eq(reviews.restaurantId, restaurantId)),
      db.select().from(deliveryAreas).where(eq(deliveryAreas.restaurantId, restaurantId)),
    ]);

    return NextResponse.json({ success: true, data: { ...restaurant, menuItems: menuRows, reviews: reviewRows, deliveryAreas: areaRows } });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Restaurant konnte nicht geladen werden' }, { status: 500 });
  }
}
