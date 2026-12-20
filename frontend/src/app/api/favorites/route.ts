export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, favorites, restaurants } from '@food-delivery/database';
import { verifyToken } from '@/lib/auth';
import { eq } from 'drizzle-orm';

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

    const favs = await db.select().from(favorites).where(eq(favorites.userId, Number(payload.userId)));
    const restaurantIds = favs.map((f) => f.restaurantId);
    const restaurantData = restaurantIds.length > 0
      ? await db.select().from(restaurants).where(eq(restaurants.id, restaurantIds[0]))
      : [];

    return NextResponse.json({ success: true, data: favs });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Favoriten konnten nicht geladen werden' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, error: 'Nicht authentifiziert' }, { status: 401 });
    }
    const payload = await verifyToken(authHeader.slice(7));
    if (!payload?.userId) {
      return NextResponse.json({ success: false, error: 'Ungültiger Token' }, { status: 401 });
    }

    const { restaurantId } = await request.json();
    const existing = await db.select().from(favorites)
      .where(eq(favorites.userId, Number(payload.userId)));
    if (existing.find((f) => f.restaurantId === Number(restaurantId))) {
      // Remove
      await db.delete(favorites).where(eq(favorites.restaurantId, Number(restaurantId)));
      return NextResponse.json({ success: true, action: 'removed' });
    }

    const [fav] = await db.insert(favorites).values({
      userId: Number(payload.userId),
      restaurantId: Number(restaurantId),
    }).returning();
    return NextResponse.json({ success: true, data: fav, action: 'added' });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Favorit konnte nicht gespeichert werden' }, { status: 500 });
  }
}
