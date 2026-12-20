export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, orders, orderItems, menuItems, restaurants, users } from '@food-delivery/database';
import { verifyToken } from '@/lib/auth';
import { eq } from 'drizzle-orm';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, error: 'Nicht authentifiziert' }, { status: 401 });
    }
    const payload = await verifyToken(authHeader.slice(7));
    if (!payload?.userId) {
      return NextResponse.json({ success: false, error: 'Ungültiger Token' }, { status: 401 });
    }

    const { id } = await params;
    const orderId = Number(id);

    const orderRows = await db.select().from(orders).where(eq(orders.id, orderId));
    if (orderRows.length === 0) {
      return NextResponse.json({ success: false, error: 'Bestellung nicht gefunden' }, { status: 404 });
    }
    const order = orderRows[0];

    // Berechtigung prüfen
    if (order.userId !== Number(payload.userId) && payload.role !== 'admin') {
      // Prüfen ob Restaurant-Owner
      const restaurantRows = await db.select().from(restaurants).where(eq(restaurants.id, order.restaurantId!));
      if (restaurantRows.length === 0 || restaurantRows[0].ownerId !== Number(payload.userId)) {
        return NextResponse.json({ success: false, error: 'Keine Berechtigung' }, { status: 403 });
      }
    }

    const [items, restaurant, user] = await Promise.all([
      db.select().from(orderItems).where(eq(orderItems.orderId, orderId)),
      db.select().from(restaurants).where(eq(restaurants.id, order.restaurantId!)).then(r => r[0] || null),
      db.select().from(users).where(eq(users.id, order.userId!)).then(r => r[0] || null),
    ]);

    // Menu Item Namen laden
    const menuItemIds = items.map(i => i.menuItemId);
    const menuData = menuItemIds.length > 0
      ? await db.select().from(menuItems).where(eq(menuItems.id, menuItemIds[0]))
      : [];
    const menuMap = new Map(menuData.map(m => [m.id, m]));

    const itemsWithNames = items.map(i => ({
      ...i,
      name: menuMap.get(i.menuItemId)?.name || 'Unbekannt',
    }));

    return NextResponse.json({
      success: true,
      data: { ...order, items: itemsWithNames, restaurant, user },
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Bestellung konnte nicht geladen werden' }, { status: 500 });
  }
}
