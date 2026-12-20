export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, restaurants, orders, menuItems } from '@food-delivery/database';
import { verifyToken } from '@/lib/auth';
import { eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, error: 'Nicht authentifiziert' }, { status: 401 });
    }
    const payload = await verifyToken(authHeader.slice(7));
    if (!payload?.userId) {
      return NextResponse.json({ success: false, error: 'Ungültiger Token' }, { status: 401 });
    }

    const restaurantRows = await db.select().from(restaurants).where(eq(restaurants.ownerId, Number(payload.userId)));
    if (restaurantRows.length === 0) {
      return NextResponse.json({ success: true, data: { restaurant: null, orders: [], menuItems: [] } });
    }
    const restaurant = restaurantRows[0];
    const [orderRows, menuRows] = await Promise.all([
      db.select().from(orders).where(eq(orders.restaurantId, restaurant.id)),
      db.select().from(menuItems).where(eq(menuItems.restaurantId, restaurant.id)),
    ]);
    return NextResponse.json({ success: true, data: { restaurant, orders: orderRows, menuItems: menuRows } });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Daten konnten nicht geladen werden' }, { status: 500 });
  }
}
