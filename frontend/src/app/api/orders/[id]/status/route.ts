export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, orders } from '@food-delivery/database';
import { eq } from 'drizzle-orm';

const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'];

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const orderId = Number(id);
    if (isNaN(orderId)) {
      return NextResponse.json({ success: false, error: 'Ungültige ID' }, { status: 400 });
    }

    const { status } = await request.json();
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, error: `Ungültiger Status. Erlaubt: ${validStatuses.join(', ')}` },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(orders.id, orderId))
      .returning();

    if (!updated) {
      return NextResponse.json({ success: false, error: 'Bestellung nicht gefunden' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('Status update error:', error);
    return NextResponse.json(
      { success: false, error: 'Status konnte nicht aktualisiert werden' },
      { status: 500 }
    );
  }
}
