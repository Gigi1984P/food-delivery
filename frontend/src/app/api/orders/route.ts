export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, orders, restaurants, users, orderItems, menuItems } from '@food-delivery/database';
import { verifyToken } from '@/lib/auth';
import { eq, desc } from 'drizzle-orm';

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

    const userId = Number(payload.userId);

    if (payload.role === 'restaurant') {
      const userRestaurants = await db.select().from(restaurants).where(eq(restaurants.ownerId, userId));
      if (userRestaurants.length === 0) {
        return NextResponse.json({ success: true, data: [] });
      }
      const restaurantId = userRestaurants[0].id;
      const restaurantOrders = await db.select().from(orders).where(eq(orders.restaurantId, restaurantId)).orderBy(desc(orders.createdAt));
      
      const enriched = [];
      for (const order of restaurantOrders) {
        const customerRows = await db.select().from(users).where(eq(users.id, order.userId || 0));
        const customer = customerRows.length > 0 ? customerRows[0] : null;
        enriched.push({ ...order, user: customer });
      }
      return NextResponse.json({ success: true, data: enriched });
    }

    const userOrders = await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
    return NextResponse.json({ success: true, data: userOrders });
  } catch (error) {
    console.error('Orders GET error:', error);
    return NextResponse.json({ success: false, error: 'Bestellungen konnten nicht geladen werden' }, { status: 500 });
  }
}
