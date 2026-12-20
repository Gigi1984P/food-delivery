export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, menuItems, restaurants } from '@food-delivery/database';
import { verifyToken } from '@/lib/auth';
import { eq, and } from 'drizzle-orm';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; menuItemId: string }> }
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

    const { id, menuItemId } = await params;
    const { isAvailable } = await request.json();

    // Restaurant laden und Berechtigung prüfen
    const restaurantRows = await db.select().from(restaurants).where(eq(restaurants.id, Number(id)));
    if (restaurantRows.length === 0) {
      return NextResponse.json({ success: false, error: 'Restaurant nicht gefunden' }, { status: 404 });
    }
    const restaurant = restaurantRows[0];
    if (restaurant.ownerId !== Number(payload.userId) && payload.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Keine Berechtigung' }, { status: 403 });
    }

    const [updated] = await db
      .update(menuItems)
      .set({ isAvailable })
      .where(eq(menuItems.id, Number(menuItemId)))
      .returning();

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Aktualisierung fehlgeschlagen' }, { status: 500 });
  }
}
