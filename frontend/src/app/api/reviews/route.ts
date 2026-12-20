export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { db, reviews, orders } from '@food-delivery/database';
import { verifyToken } from '@/lib/auth';
import { eq, and } from 'drizzle-orm';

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

    const { orderId, rating, comment } = await request.json();
    if (!orderId || !rating || rating < 1 || rating > 5) {
      return NextResponse.json({ success: false, error: 'Bewertung muss zwischen 1 und 5 sein' }, { status: 400 });
    }

    // Prüfen ob Bestellung existiert und dem User gehört und delivered ist
    const orderRows = await db.select().from(orders).where(eq(orders.id, Number(orderId)));
    if (orderRows.length === 0) {
      return NextResponse.json({ success: false, error: 'Bestellung nicht gefunden' }, { status: 404 });
    }
    const order = orderRows[0];
    if (order.userId !== Number(payload.userId)) {
      return NextResponse.json({ success: false, error: 'Keine Berechtigung' }, { status: 403 });
    }
    if (order.status !== 'delivered') {
      return NextResponse.json({ success: false, error: 'Nur abgeschlossene Bestellungen können bewertet werden' }, { status: 400 });
    }

    // Prüfen ob schon bewertet
    const existing = await db.select().from(reviews).where(eq(reviews.orderId, Number(orderId)));
    if (existing.length > 0) {
      return NextResponse.json({ success: false, error: 'Bestellung wurde bereits bewertet' }, { status: 400 });
    }

    const [review] = await db.insert(reviews).values({
      orderId: Number(orderId),
      userId: Number(payload.userId),
      restaurantId: order.restaurantId!,
      rating,
      comment,
    }).returning();

    return NextResponse.json({ success: true, data: review }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Bewertung konnte nicht gespeichert werden' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const restaurantId = searchParams.get('restaurantId');
    if (!restaurantId) {
      return NextResponse.json({ success: false, error: 'restaurantId erforderlich' }, { status: 400 });
    }
    const restaurantReviews = await db.select().from(reviews).where(eq(reviews.restaurantId, Number(restaurantId)));
    return NextResponse.json({ success: true, data: restaurantReviews });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Bewertungen konnten nicht geladen werden' }, { status: 500 });
  }
}
