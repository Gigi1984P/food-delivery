export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, restaurants } from '@food-delivery/database';
import { eq } from 'drizzle-orm';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const restaurantId = Number(id);
    const { isActive } = await request.json();

    const [updated] = await db
      .update(restaurants)
      .set({ isActive })
      .where(eq(restaurants.id, restaurantId))
      .returning();

    if (!updated) {
      return NextResponse.json({ success: false, error: 'Restaurant nicht gefunden' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Aktualisierung fehlgeschlagen' }, { status: 500 });
  }
}
