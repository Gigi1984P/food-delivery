export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, restaurants, deliveryAreas } from '@food-delivery/database';
import { verifyToken } from '@/lib/auth';
import { eq } from 'drizzle-orm';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; areaId: string }> }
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

    const { id, areaId } = await params;
    const restaurantId = Number(id);
    const areaIdNum = Number(areaId);

    if (isNaN(restaurantId) || isNaN(areaIdNum)) {
      return NextResponse.json({ success: false, error: 'Ungültige ID' }, { status: 400 });
    }

    const restaurantRows = await db.select().from(restaurants).where(eq(restaurants.id, restaurantId));
    if (restaurantRows.length === 0) {
      return NextResponse.json({ success: false, error: 'Restaurant nicht gefunden' }, { status: 404 });
    }
    const restaurant = restaurantRows[0];
    if (restaurant.ownerId !== Number(payload.userId) && payload.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Keine Berechtigung' }, { status: 403 });
    }

    await db.delete(deliveryAreas).where(eq(deliveryAreas.id, areaIdNum));
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Liefergebiet konnte nicht entfernt werden' }, { status: 500 });
  }
}
