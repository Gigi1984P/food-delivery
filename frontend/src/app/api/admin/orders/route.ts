export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { db, orders, orderItems, users, restaurants, menuItems } from '@food-delivery/database';
import { eq, inArray } from 'drizzle-orm';

export async function GET() {
  try {
    const allOrders = await db.select().from(orders).orderBy(orders.createdAt);
    
    if (allOrders.length === 0) {
      return NextResponse.json({ success: true, data: [] });
    }

    // User und Restaurant IDs sammeln
    const userIds = [...new Set(allOrders.map(o => o.userId).filter((id): id is number => id !== null))];
    const restaurantIds = [...new Set(allOrders.map(o => o.restaurantId).filter((id): id is number => id !== null))];
    const orderIds = allOrders.map(o => o.id);

    // Zugehörige Daten laden
    const userRows = userIds.length > 0 
      ? await db.select().from(users).where(inArray(users.id, userIds))
      : [];
    const restaurantRows = restaurantIds.length > 0
      ? await db.select().from(restaurants).where(inArray(restaurants.id, restaurantIds))
      : [];
    const allOrderItems = orderIds.length > 0
      ? await db.select().from(orderItems).where(inArray(orderItems.orderId, orderIds))
      : [];

    const itemIds = [...new Set(allOrderItems.map(i => i.menuItemId))];
    const menuItemRows = itemIds.length > 0
      ? await db.select().from(menuItems).where(inArray(menuItems.id, itemIds))
      : [];

    // Mappen
    const result = allOrders.map(order => ({
      ...order,
      user: userRows.find(u => u.id === order.userId) || null,
      restaurant: restaurantRows.find(r => r.id === order.restaurantId) || null,
      items: allOrderItems
        .filter(oi => oi.orderId === order.id)
        .map(oi => ({
          ...oi,
          menuItem: menuItemRows.find(mi => mi.id === oi.menuItemId) || null,
        })),
    }));

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error('Admin orders error:', error);
    return NextResponse.json(
      { success: false, error: 'Bestellungen konnten nicht geladen werden' },
      { status: 500 }
    );
  }
}
