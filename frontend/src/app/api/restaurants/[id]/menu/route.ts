export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, menuItems } from '@food-delivery/database';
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

    const items = await db.select().from(menuItems).where(eq(menuItems.restaurantId, restaurantId));
    return NextResponse.json({ success: true, data: items });
  } catch (error) {
    console.error('GET menu error:', error);
    return NextResponse.json(
      { success: false, error: 'Menü konnte nicht geladen werden' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const restaurantId = Number(id);
    const { name, description, price, category } = await request.json();

    if (!name || !price) {
      return NextResponse.json(
        { success: false, error: 'Name und Preis sind erforderlich' },
        { status: 400 }
      );
    }

    const [item] = await db
      .insert(menuItems)
      .values({ restaurantId, name, description, price: String(price), category })
      .returning();

    return NextResponse.json({ success: true, data: item }, { status: 201 });
  } catch (error) {
    console.error('POST menu error:', error);
    return NextResponse.json(
      { success: false, error: 'Gericht konnte nicht erstellt werden' },
      { status: 500 }
    );
  }
}
