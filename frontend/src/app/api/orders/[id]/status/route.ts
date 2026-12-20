export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, orders, users, restaurants } from '@food-delivery/database';
import { verifyToken } from '@/lib/auth';
import { eq } from 'drizzle-orm';
import { sendStatusUpdate } from '@/lib/email';

export async function PATCH(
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
    const { status } = await request.json();

    // Order laden
    const orderRows = await db.select().from(orders).where(eq(orders.id, orderId));
    if (orderRows.length === 0) {
      return NextResponse.json({ success: false, error: 'Bestellung nicht gefunden' }, { status: 404 });
    }
    const order = orderRows[0];

    // Berechtigung prüfen
    const restaurantRows = await db.select().from(restaurants).where(eq(restaurants.id, order.restaurantId!));
    const restaurant = restaurantRows[0];
    const isAdmin = payload.role === 'admin';
    const isOwner = restaurant?.ownerId === Number(payload.userId);

    if (!isAdmin && !isOwner) {
      return NextResponse.json({ success: false, error: 'Keine Berechtigung' }, { status: 403 });
    }

    const [updated] = await db.update(orders).set({ status, updatedAt: new Date() }).where(eq(orders.id, orderId)).returning();

    // E-Mail an Kunden senden
    if (order.userId) {
      const userRows = await db.select().from(users).where(eq(users.id, order.userId));
      if (userRows.length > 0) {
        await sendStatusUpdate(userRows[0].email, orderId, status);
      }
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Status konnte nicht aktualisiert werden' }, { status: 500 });
  }
}
