export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, restaurants } from '@food-delivery/database';
import { verifyToken } from '@/lib/auth';
import { eq } from 'drizzle-orm';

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
    const restaurantId = Number(id);
    const { isActive, isApproved } = await request.json();

    // Restaurant laden
    const restaurantRows = await db.select().from(restaurants).where(eq(restaurants.id, restaurantId));
    if (restaurantRows.length === 0) {
      return NextResponse.json({ success: false, error: 'Restaurant nicht gefunden' }, { status: 404 });
    }
    const restaurant = restaurantRows[0];

    // Berechtigung prüfen
    const isAdmin = payload.role === 'admin';
    const isOwner = restaurant.ownerId === Number(payload.userId);

    if (!isAdmin && !isOwner) {
      return NextResponse.json({ success: false, error: 'Keine Berechtigung' }, { status: 403 });
    }

    // Nur Admin darf isApproved ändern
    const updates: any = {};
    if (isOwner && typeof isActive === 'boolean') updates.isActive = isActive;
    if (isAdmin && typeof isApproved === 'boolean') updates.isApproved = isApproved;
    if (isAdmin && typeof isActive === 'boolean') updates.isActive = isActive;

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ success: false, error: 'Keine Änderungen' }, { status: 400 });
    }

    const [updated] = await db.update(restaurants).set(updates).where(eq(restaurants.id, restaurantId)).returning();
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Aktualisierung fehlgeschlagen' }, { status: 500 });
  }
}
