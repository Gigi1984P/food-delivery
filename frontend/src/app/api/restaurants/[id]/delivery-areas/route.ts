export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, restaurants, deliveryAreas } from '@food-delivery/database';
import { verifyToken } from '@/lib/auth';
import { eq, and } from 'drizzle-orm';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const restaurantId = Number(id);
    if (isNaN(restaurantId)) {
      return NextResponse.json({ success: false, error: 'Ungültige ID' }, { status: 400 });
    }

    const rows = await db.select().from(deliveryAreas).where(eq(deliveryAreas.restaurantId, restaurantId));
    return NextResponse.json({ success: true, data: rows });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Liefergebiete konnten nicht geladen werden' }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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
    const { zipCode } = await request.json();

    if (!zipCode || typeof zipCode !== 'string') {
      return NextResponse.json({ success: false, error: 'PLZ ist erforderlich' }, { status: 400 });
    }

    const normalizedZip = zipCode.trim();
    if (normalizedZip.length < 3 || normalizedZip.length > 10) {
      return NextResponse.json({ success: false, error: 'Ungültige PLZ-Länge' }, { status: 400 });
    }

    const restaurantRows = await db.select().from(restaurants).where(eq(restaurants.id, restaurantId));
    if (restaurantRows.length === 0) {
      return NextResponse.json({ success: false, error: 'Restaurant nicht gefunden' }, { status: 404 });
    }
    const restaurant = restaurantRows[0];
    if (restaurant.ownerId !== Number(payload.userId) && payload.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Keine Berechtigung' }, { status: 403 });
    }

    // Prüfen, ob PLZ bereits existiert
    const existing = await db.select().from(deliveryAreas)
      .where(and(
        eq(deliveryAreas.restaurantId, restaurantId),
        eq(deliveryAreas.zipCode, normalizedZip)
      ));
    if (existing.length > 0) {
      return NextResponse.json({ success: false, error: 'PLZ bereits vorhanden' }, { status: 409 });
    }

    const [created] = await db.insert(deliveryAreas).values({
      restaurantId,
      zipCode: normalizedZip,
    }).returning();

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Liefergebiet konnte nicht hinzugefügt werden' }, { status: 500 });
  }
}
