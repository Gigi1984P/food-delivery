export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, menuItems, restaurants } from '@food-delivery/database';
import { verifyToken } from '@/lib/auth';
import { eq } from 'drizzle-orm';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const restaurantId = Number(id);
    if (isNaN(restaurantId)) {
      return NextResponse.json({ success: false, error: 'Ungültige ID' }, { status: 400 });
    }

    const items = await db.select().from(menuItems).where(eq(menuItems.restaurantId, restaurantId));
    return NextResponse.json({ success: true, data: items });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Menü konnte nicht geladen werden' }, { status: 500 });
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
    const { name, description, price, category } = await request.json();

    // Prüfen ob User der Owner oder Admin ist
    const restaurantRows = await db.select().from(restaurants).where(eq(restaurants.id, restaurantId));
    if (restaurantRows.length === 0) {
      return NextResponse.json({ success: false, error: 'Restaurant nicht gefunden' }, { status: 404 });
    }
    const restaurant = restaurantRows[0];
    if (restaurant.ownerId !== Number(payload.userId) && payload.role !== 'admin') {
      return NextResponse.json({ success: false, error: 'Keine Berechtigung' }, { status: 403 });
    }

    if (!name || !price) {
      return NextResponse.json({ success: false, error: 'Name und Preis sind erforderlich' }, { status: 400 });
    }

    const [item] = await db.insert(menuItems).values({
      restaurantId, name, description, price: String(price), category,
    }).returning();

    return NextResponse.json({ success: true, data: item }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Gericht konnte nicht erstellt werden' }, { status: 500 });
  }
}
