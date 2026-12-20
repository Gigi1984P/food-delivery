export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, restaurants, menuItems } from '@food-delivery/database';
import { eq } from 'drizzle-orm';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const restaurantId = Number(id);
    if (isNaN(restaurantId)) {
      return NextResponse.json({ success: false, error: 'Ungültige ID' }, { status: 400 });
    }

    const restaurantRows = await db.select().from(restaurants).where(eq(restaurants.id, restaurantId));
    if (restaurantRows.length === 0) {
      return NextResponse.json({ success: false, error: 'Restaurant nicht gefunden' }, { status: 404 });
    }

    const items = await db.select().from(menuItems).where(eq(menuItems.restaurantId, restaurantId));

    return NextResponse.json({
      success: true,
      data: { ...restaurantRows[0], menuItems: items },
    });
  } catch (error) {
    console.error('GET restaurant error:', error);
    return NextResponse.json(
      { success: false, error: 'Restaurant konnte nicht geladen werden' },
      { status: 500 }
    );
  }
}
