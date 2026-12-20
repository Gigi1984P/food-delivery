export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, orders, orderItems } from '@food-delivery/database';
import { verifyToken } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, error: 'Nicht authentifiziert' }, { status: 401 });
    }
    const token = authHeader.slice(7);
    const payload = await verifyToken(token);
    if (!payload?.userId) {
      return NextResponse.json({ success: false, error: 'Ungültiger Token' }, { status: 401 });
    }

    const userOrders = await db.select().from(orders).where(eq(orders.userId, Number(payload.userId)));
    return NextResponse.json({ success: true, data: userOrders });
  } catch (error) {
    console.error('GET orders error:', error);
    return NextResponse.json(
      { success: false, error: 'Bestellungen konnten nicht geladen werden' },
      { status: 500 }
    );
  }
}

import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, error: 'Nicht authentifiziert' }, { status: 401 });
    }

    const token = authHeader.slice(7);
    const payload = await verifyToken(token);
    if (!payload?.userId) {
      return NextResponse.json({ success: false, error: 'Ungültiger Token' }, { status: 401 });
    }

    const { restaurantId, items, deliveryAddress } = await request.json();

    if (!restaurantId || !items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Restaurant und mindestens ein Gericht erforderlich' },
        { status: 400 }
      );
    }

    const totalAmount = items.reduce(
      (sum: number, item: any) => sum + (Number(item.unitPrice) * item.quantity),
      0
    );

    const [order] = await db
      .insert(orders)
      .values({
        userId: Number(payload.userId),
        restaurantId: Number(restaurantId),
        totalAmount: String(totalAmount),
        deliveryAddress,
      })
      .returning();

    const orderItemValues = items.map((item: any) => ({
      orderId: order.id,
      menuItemId: Number(item.menuItemId),
      quantity: Number(item.quantity),
      unitPrice: String(item.unitPrice),
    }));

    await db.insert(orderItems).values(orderItemValues);

    return NextResponse.json({ success: true, data: order }, { status: 201 });
  } catch (error) {
    console.error('POST order error:', error);
    return NextResponse.json(
      { success: false, error: 'Bestellung konnte nicht erstellt werden' },
      { status: 500 }
    );
  }
}
